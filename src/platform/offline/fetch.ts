// Offline-fähiger fetch für den Supabase-Client.
//
// Lesen (GET/HEAD auf /rest/v1): Antwort wird lokal gespeichert. Ohne
// Verbindung kommt die zuletzt gespeicherte Antwort zurück.
// Schreiben (POST/PATCH/DELETE auf Tabellen, freigegebene RPCs, Foto-Upload):
// Ohne Verbindung – oder solange noch ältere Änderungen warten – wird die
// Änderung in die Warteschlange gelegt und sofort eine passende Antwort
// erzeugt. Der Abgleich überträgt sie, sobald die Cloud erreichbar ist.
// Ausstehende Änderungen werden über jedes Leseergebnis gelegt.

import { offlineVerfuegbar, speicher } from "./speicher";
import { ueberlagere, filterAusUrl, passt, type Aenderung, type Zeile } from "./ueberlagerung";
import {
  ausstehendeAenderungen,
  ausstehendeEintraege,
  einreihen,
  warteschlangeLaden,
  type Eintrag,
  type Koerper,
} from "./warteschlange";
import { meldeDatenGeaendert, meldeOffline, meldeOnline } from "./zustand";

/** RPCs, die offline vorgemerkt werden dürfen, und wie sie sich auswirken. */
const RPC_OFFLINE: Record<string, (p: Record<string, unknown>) => Aenderung> = {
  auftrag_status_setzen: (p) => ({
    tabelle: "auftraege",
    art: "update",
    filter: [["id", `eq.${String(p["_auftrag"])}`]],
    zeilen: [{ status: p["_status"] }],
  }),
  auftrag_aufgabe_setzen: (p) => ({
    tabelle: "auftraege",
    art: "aufgabe",
    filter: [["id", `eq.${String(p["_auftrag"])}`]],
    zeilen: [{ aufgabe: p["_aufgabe"], erledigt: p["_erledigt"] }],
  }),
};

/** Werte, die die Datenbank sonst selbst setzt – für die Offline-Anzeige. */
const STANDARDWERTE: Record<string, Zeile> = {
  auftraege: { status: "Neu", nummer: "Nr. folgt", material: [], aufgaben: [], team: [] },
  sprachprotokolle: { status: "entwurf" },
  anfragen: {
    eingang: "manuell",
    kategorie: "Sonstiges",
    prioritaet: "Mittel",
    status: "offen",
    erkannte_daten: [],
  },
  angebote: { status: "entwurf", positionen: [] },
  rechnungen: { status: "entwurf", positionen: [], offene_punkte: [] },
  termine: { status: "geplant", art: "Kunde" },
};

const ZEITLIMIT_LESEN = 10_000;
const ZEITLIMIT_SCHREIBEN = 20_000;
const STORAGE_DIREKT = new Set([
  "sign",
  "list",
  "public",
  "authenticated",
  "info",
  "move",
  "copy",
  "upload",
]);

type GespeicherteAntwort = {
  status: number;
  headers: [string, string][];
  body: string;
  zeit: number;
};

/** Zuletzt gesehene Zeilen je Tabelle/id, um Antworten auf Änderungen zu vervollständigen. */
const bekannteZeilen = new Map<string, Zeile>();

class Netzfehler extends Error {}

function benutzerAusToken(headers: Headers): string {
  const auth = headers.get("authorization") ?? "";
  const teile = auth.replace(/^Bearer\s+/i, "").split(".");
  if (teile.length !== 3) return "anon";
  try {
    const json = JSON.parse(atob(teile[1]!.replace(/-/g, "+").replace(/_/g, "/"))) as {
      sub?: string;
    };
    return json.sub ?? "anon";
  } catch {
    return "anon";
  }
}

async function mitZeitlimit(
  innen: typeof fetch,
  url: string,
  init: RequestInit,
  ms: number,
): Promise<Response> {
  const ctrl = new AbortController();
  const aussen = init.signal;
  if (aussen?.aborted) throw new DOMException("Abgebrochen", "AbortError");
  const weiter = () => ctrl.abort();
  aussen?.addEventListener("abort", weiter);
  const uhr = setTimeout(() => ctrl.abort(), ms);
  try {
    return await innen(url, { ...init, signal: ctrl.signal });
  } catch (e) {
    // Vom Aufrufer abgebrochen: normal weiterwerfen.
    if (aussen?.aborted) throw e;
    throw new Netzfehler(e instanceof Error ? e.message : "Netzwerkfehler");
  } finally {
    clearTimeout(uhr);
    aussen?.removeEventListener("abort", weiter);
  }
}

function jsonAntwort(daten: unknown, status = 200, extra?: HeadersInit): Response {
  const headers = new Headers(extra);
  headers.set("content-type", "application/json; charset=utf-8");
  headers.set("x-handschlag-offline", "1");
  return new Response(daten === undefined ? null : JSON.stringify(daten), { status, headers });
}

function leereAntwort(status: number): Response {
  return new Response(null, { status, headers: { "x-handschlag-offline": "1" } });
}

function merkeZeilen(tabelle: string, daten: unknown) {
  const liste = Array.isArray(daten) ? daten : daten ? [daten] : [];
  for (const z of liste as Zeile[]) {
    if (z && typeof z === "object" && typeof z["id"] === "string") {
      bekannteZeilen.set(`${tabelle}:${z["id"]}`, {
        ...bekannteZeilen.get(`${tabelle}:${z["id"]}`),
        ...z,
      });
    }
  }
}

function einzelObjektGewuenscht(headers: Headers): boolean {
  return (headers.get("accept") ?? "").includes("vnd.pgrst.object");
}

function cacheSchluessel(methode: string, url: URL, headers: Headers): string {
  return [
    benutzerAusToken(headers),
    methode,
    url.pathname + url.search,
    headers.get("accept") ?? "",
    headers.get("prefer") ?? "",
  ].join("|");
}

/** Baut die Antwort für ein Leseergebnis (ggf. überlagert). */
function leseAntwort(
  url: URL,
  tabelle: string,
  headers: Headers,
  gespeichert: GespeicherteAntwort | null,
): Response | null {
  const einzeln = einzelObjektGewuenscht(headers);
  let daten: unknown = einzeln ? null : [];
  if (gespeichert) {
    try {
      daten = gespeichert.body ? JSON.parse(gespeichert.body) : daten;
    } catch {
      return new Response(gespeichert.body, {
        status: gespeichert.status,
        headers: gespeichert.headers,
      });
    }
  }
  const { daten: neu, geaendert } = ueberlagere(url, tabelle, daten, ausstehendeAenderungen());
  merkeZeilen(tabelle, neu);
  if (!gespeichert && !geaendert) return null;
  if (!gespeichert && Array.isArray(neu) && neu.length === 0) return null;
  if (einzeln && neu === null) {
    return jsonAntwort(
      {
        code: "PGRST116",
        details: "The result contains 0 rows",
        hint: null,
        message: "JSON object requested, multiple (or no) rows returned",
      },
      406,
    );
  }
  const kopf = new Headers(gespeichert?.headers);
  kopf.delete("content-length");
  kopf.delete("content-encoding");
  return jsonAntwort(
    neu,
    gespeichert?.status && gespeichert.status < 300 ? gespeichert.status : 200,
    kopf,
  );
}

async function lesen(
  innen: typeof fetch,
  url: URL,
  methode: string,
  init: RequestInit,
  headers: Headers,
): Promise<Response> {
  const tabelle = url.pathname.slice("/rest/v1/".length);
  const schluessel = cacheSchluessel(methode, url, headers);
  try {
    const antwort = await mitZeitlimit(innen, url.href, init, ZEITLIMIT_LESEN);
    meldeOnline();
    if (!antwort.ok || methode === "HEAD") {
      if (antwort.ok) {
        void speicher.schreiben(
          "antworten",
          { status: antwort.status, headers: [...antwort.headers], body: "", zeit: Date.now() },
          schluessel,
        );
      }
      return antwort;
    }
    const body = await antwort.text();
    const gespeichert: GespeicherteAntwort = {
      status: antwort.status,
      headers: [...antwort.headers],
      body,
      zeit: Date.now(),
    };
    void speicher.schreiben("antworten", gespeichert, schluessel).catch(() => undefined);
    return (
      leseAntwort(url, tabelle, headers, gespeichert) ??
      new Response(body, { status: antwort.status, headers: antwort.headers })
    );
  } catch (e) {
    if (!(e instanceof Netzfehler)) throw e;
    meldeOffline();
    const gespeichert =
      (await speicher.lesen<GespeicherteAntwort>("antworten", schluessel).catch(() => undefined)) ??
      null;
    if (methode === "HEAD" && gespeichert) {
      return new Response(null, { status: gespeichert.status, headers: gespeichert.headers });
    }
    const antwort = leseAntwort(url, tabelle, headers, gespeichert);
    if (antwort) return antwort;
    throw new TypeError("Keine Internetverbindung und keine gespeicherten Daten.");
  }
}

async function koerperSichern(body: BodyInit | null | undefined): Promise<Koerper> {
  if (body === null || body === undefined) return { art: "leer" };
  if (typeof body === "string") return { art: "text", text: body };
  if (body instanceof Blob) return { art: "blob", blob: body };
  if (body instanceof FormData) {
    const teile: { name: string; wert: string | Blob; datei?: string }[] = [];
    body.forEach((wert, name) => {
      if (typeof wert === "string") teile.push({ name, wert });
      else teile.push({ name, wert: new Blob([wert], { type: wert.type }), datei: wert.name });
    });
    return { art: "form", teile };
  }
  if (body instanceof ArrayBuffer || ArrayBuffer.isView(body)) {
    return { art: "blob", blob: new Blob([body as BlobPart]) };
  }
  if (body instanceof URLSearchParams) return { art: "text", text: body.toString() };
  throw new Error("Dieser Inhalt kann offline nicht gespeichert werden.");
}

export function koerperWiederherstellen(k: Koerper): BodyInit | null {
  switch (k.art) {
    case "leer":
      return null;
    case "text":
      return k.text;
    case "blob":
      return k.blob;
    case "form": {
      const f = new FormData();
      for (const t of k.teile) {
        if (typeof t.wert === "string") f.append(t.name, t.wert);
        else f.append(t.name, t.wert, t.datei ?? "datei");
      }
      return f;
    }
  }
}

function neueId(): string {
  return crypto.randomUUID();
}

/** Bereitet eine Schreibanfrage für die Warteschlange vor und erzeugt die Antwort. */
async function vormerken(
  url: URL,
  methode: string,
  headers: Headers,
  body: BodyInit | null | undefined,
): Promise<Response> {
  const pfad = url.pathname;
  const kopf = new Headers(headers);
  kopf.delete("authorization"); // beim Übertragen mit aktuellem Token neu gesetzt
  const benutzer = benutzerAusToken(headers);
  let koerper = await koerperSichern(body);
  let aenderung: Aenderung | null = null;
  let antwort: Response;
  let beschreibung = `${methode} ${pfad}`;

  if (pfad.startsWith("/storage/v1/object/")) {
    // Foto-Upload oder Löschen im Speicher
    const rest = pfad.slice("/storage/v1/object/".length);
    if (methode === "DELETE") {
      antwort = jsonAntwort([]);
      beschreibung = "Datei löschen";
    } else {
      kopf.delete("content-type"); // FormData setzt die Grenze selbst
      const datei =
        koerper.art === "blob"
          ? koerper.blob
          : koerper.art === "form"
            ? (koerper.teile.find((t) => typeof t.wert !== "string")?.wert as Blob | undefined)
            : undefined;
      if (datei) await speicher.schreiben("bilder", datei, rest);
      antwort = jsonAntwort({ Id: neueId(), Key: rest });
      beschreibung = "Foto hochladen";
    }
  } else if (pfad.startsWith("/rest/v1/rpc/")) {
    const name = pfad.slice("/rest/v1/rpc/".length);
    const params =
      koerper.art === "text" ? (JSON.parse(koerper.text) as Record<string, unknown>) : {};
    aenderung = RPC_OFFLINE[name]?.(params) ?? null;
    antwort = leereAntwort(204);
    beschreibung = name === "auftrag_status_setzen" ? "Auftragsstatus ändern" : "Aufgabe abhaken";
  } else {
    const tabelle = pfad.slice("/rest/v1/".length);
    const prefer = headers.get("prefer") ?? "";
    const mitDaten = prefer.includes("return=representation");
    const einzeln = einzelObjektGewuenscht(headers);
    const jetzt = new Date().toISOString();
    const eingabe =
      koerper.art === "text" && koerper.text ? (JSON.parse(koerper.text) as Zeile | Zeile[]) : {};
    const filter = filterAusUrl(url);

    let zeilen: Zeile[] = [];
    if (methode === "POST") {
      const liste = (Array.isArray(eingabe) ? eingabe : [eingabe]).map((z) => ({
        ...z,
        id: (z["id"] as string | undefined) ?? neueId(),
      }));
      koerper = { art: "text", text: JSON.stringify(Array.isArray(eingabe) ? liste : liste[0]) };
      zeilen = liste.map((z) => ({
        erstellt_am: jetzt,
        aktualisiert_am: jetzt,
        erstellt_von: benutzer === "anon" ? null : benutzer,
        ...STANDARDWERTE[tabelle],
        ...bekannteZeilen.get(`${tabelle}:${String(z["id"])}`),
        ...z,
      }));
      aenderung = { tabelle, art: "insert", filter: [], zeilen };
      beschreibung = `Neuer Eintrag (${tabelle})`;
    } else if (methode === "PATCH" || methode === "PUT") {
      const felder = { ...(eingabe as Zeile), aktualisiert_am: jetzt };
      aenderung = { tabelle, art: "update", filter, zeilen: [felder] };
      const treffer = [...bekannteZeilen.entries()]
        .filter(([k, z]) => k.startsWith(`${tabelle}:`) && passt(z, filter))
        .map(([, z]) => ({ ...z, ...felder }));
      zeilen = treffer.length ? treffer : [felder];
      beschreibung = `Änderung (${tabelle})`;
    } else {
      aenderung = { tabelle, art: "delete", filter, zeilen: [] };
      zeilen = [...bekannteZeilen.entries()]
        .filter(([k, z]) => k.startsWith(`${tabelle}:`) && passt(z, filter))
        .map(([, z]) => z);
      beschreibung = `Löschen (${tabelle})`;
    }
    merkeZeilen(tabelle, methode === "DELETE" ? [] : zeilen);
    antwort = !mitDaten
      ? leereAntwort(methode === "POST" ? 201 : 204)
      : jsonAntwort(einzeln ? (zeilen[0] ?? null) : zeilen, methode === "POST" ? 201 : 200);
  }

  const eintrag: Eintrag = {
    url: url.href,
    methode,
    headers: [...kopf],
    koerper,
    erfasst: Date.now(),
    versuche: 0,
    aenderung,
    beschreibung,
  };
  await einreihen(eintrag);
  meldeDatenGeaendert();
  return antwort;
}

let abgleichAnstossen: () => void = () => undefined;
/** Vom Abgleich gesetzt, damit neue Einträge sofort übertragen werden. */
export function setzeAbgleichAusloeser(f: () => void) {
  abgleichAnstossen = f;
}

async function schreiben(
  innen: typeof fetch,
  url: URL,
  methode: string,
  init: RequestInit,
  headers: Headers,
  vormerkbar: boolean,
): Promise<Response> {
  // Reihenfolge wahren: warten schon Änderungen, kommt diese dahinter.
  if (vormerkbar && ausstehendeEintraege().length > 0) {
    const r = await vormerken(url, methode, headers, init.body);
    abgleichAnstossen();
    return r;
  }
  // Body vorab sichern: ein Stream/FormData ist nach dem Versuch evtl. verbraucht.
  const sicherung = vormerkbar ? init.body : undefined;
  try {
    const antwort = await mitZeitlimit(innen, url.href, init, ZEITLIMIT_SCHREIBEN);
    meldeOnline();
    return antwort;
  } catch (e) {
    if (!(e instanceof Netzfehler)) throw e;
    meldeOffline();
    if (!vormerkbar) {
      throw new TypeError("Keine Internetverbindung. Diese Aktion ist offline nicht möglich.");
    }
    return vormerken(url, methode, headers, sicherung);
  }
}

/**
 * Hüllt das fetch des Supabase-Clients ein. Läuft nur im Browser/der PC-App;
 * auf dem Server wird unverändert durchgereicht.
 */
export function offlineFetch(innen: typeof fetch): typeof fetch {
  return async (input, init) => {
    if (!offlineVerfuegbar() || input instanceof Request) return innen(input, init);
    const url = new URL(typeof input === "string" ? input : input.href);
    const methode = (init?.method ?? "GET").toUpperCase();
    const headers = new Headers(init?.headers);
    const pfad = url.pathname;
    const initSicher: RequestInit = { ...init, headers };

    if (pfad.startsWith("/rest/v1/")) {
      await warteschlangeLaden().catch(() => undefined);
      if (methode === "GET" || methode === "HEAD")
        return lesen(innen, url, methode, initSicher, headers);
      const istRpc = pfad.startsWith("/rest/v1/rpc/");
      const vormerkbar = !istRpc || pfad.slice("/rest/v1/rpc/".length) in RPC_OFFLINE;
      return schreiben(innen, url, methode, initSicher, headers, vormerkbar);
    }

    if (pfad.startsWith("/storage/v1/object/")) {
      await warteschlangeLaden().catch(() => undefined);
      const erstes = pfad.slice("/storage/v1/object/".length).split("/")[0] ?? "";
      const vormerkbar =
        !STORAGE_DIREKT.has(erstes) && (methode === "POST" || methode === "DELETE");
      if (methode === "GET" || !vormerkbar) {
        try {
          const r = await mitZeitlimit(innen, url.href, initSicher, ZEITLIMIT_SCHREIBEN);
          meldeOnline();
          return r;
        } catch (e) {
          if (e instanceof Netzfehler) meldeOffline();
          throw e instanceof Netzfehler ? new TypeError("Keine Internetverbindung.") : e;
        }
      }
      return schreiben(innen, url, methode, initSicher, headers, true);
    }

    // Anmeldung u. a.: durchreichen, aber Verbindungsstatus mitführen.
    try {
      const r = await innen(url.href, initSicher);
      meldeOnline();
      return r;
    } catch (e) {
      if (!initSicher.signal?.aborted) meldeOffline();
      throw e;
    }
  };
}
