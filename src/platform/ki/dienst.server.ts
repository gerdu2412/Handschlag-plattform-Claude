// Zentraler KI-Dienst (serverseitig).
//
// Jeder KI-Aufruf der Plattform läuft hier durch:
//   1. Anmeldung prüfen (Supabase-Token im Authorization-Header)
//   2. Mitgliedschaft und Betrieb laden
//   3. Tageskontingent des Betriebs prüfen
//   4. Anbieter aufrufen, Ergebnis prüfen
//   5. Aufruf in ai_runs und kpi_events protokollieren
//
// Ergebnisse sind immer Entwürfe: Speichern und Freigeben passiert danach
// durch den Menschen (Human in the Loop).

import { createClient } from "@supabase/supabase-js";

import type { Database, Json } from "@/integrations/supabase/types";
import { AUFGABEN, type AufgabeId } from "./aufgaben";
import {
  AnbieterFehler,
  type AnbieterId,
  type AnbieterZugang,
  type Nutzung,
} from "./anbieter/lovable.server";

const STANDARD_TAGESKONTINGENT = 300;

export class KiFehler extends Error {
  constructor(
    /** Meldung für die Oberfläche, ohne interne Details. */
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const OFFLINE_MELDUNG =
  "Keine Internetverbindung. Die KI braucht Internet – bitte später erneut versuchen.";

/** Erkennt Verbindungsfehler (kein Internet, DNS, Zeitüberschreitung). */
export function istNetzfehler(e: unknown): boolean {
  for (let x: unknown = e, i = 0; x && i < 5; i++) {
    const err = x as { name?: string; message?: string; code?: string; cause?: unknown };
    const text = `${err.name ?? ""} ${err.message ?? ""} ${err.code ?? ""}`;
    if (
      /AuthRetryableFetchError|fetch failed|ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENETUNREACH|UND_ERR_CONNECT|network/i.test(
        text,
      )
    ) {
      return true;
    }
    x = err.cause;
  }
  return false;
}

function offlineFehler(): KiFehler {
  return new KiFehler(OFFLINE_MELDUNG, 503);
}

export type KiKontext = {
  userId: string;
  betriebId: string;
  modell: string;
  anbieter: AnbieterId;
  anbieterZugang: AnbieterZugang;
  textModell: string;
  textZugang: AnbieterZugang;
};

type KiEinstellungen = {
  tageskontingent?: number;
  modelle?: Partial<Record<AufgabeId, string>>;
};

function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new KiFehler("Die Plattform ist nicht vollständig konfiguriert.", 500);
  return v;
}

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

/** Prüft Token und Mitgliedschaft. Wirft KiFehler 401/403. */
async function pruefeZugang(request: Request, aufgabe: AufgabeId): Promise<KiKontext> {
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token || token.split(".").length !== 3) {
    throw new KiFehler("Bitte zuerst anmelden.", 401);
  }

  const url = env("SUPABASE_URL");
  const key = env("SUPABASE_PUBLISHABLE_KEY");
  const nutzerClient = createClient<Database>(url, key, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
  });

  const { data: claims, error } = await nutzerClient.auth.getClaims(token);
  const userId = claims?.claims?.sub;
  if (error && istNetzfehler(error)) throw offlineFehler();
  if (error || !userId) throw new KiFehler("Sitzung abgelaufen. Bitte neu anmelden.", 401);

  // Über den Nutzer-Client gelesen, damit RLS greift.
  const { data: mitglied, error: mErr } = await nutzerClient
    .from("mitgliedschaften")
    .select("betrieb_id, erstellt_am")
    .eq("user_id", userId)
    .order("erstellt_am", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (mErr && istNetzfehler(mErr)) throw offlineFehler();
  if (!mitglied) throw new KiFehler("Kein Betrieb zugeordnet.", 403);

  const { data: betrieb, error: bErr } = await nutzerClient
    .from("betriebe")
    .select("module, ki_einstellungen")
    .eq("id", mitglied.betrieb_id)
    .single();
  if (bErr && istNetzfehler(bErr)) throw offlineFehler();
  const definition = AUFGABEN[aufgabe];
  if (!betrieb || !betrieb.module.includes(definition.modul)) {
    throw new KiFehler("Dieses Modul ist für den Betrieb nicht freigeschaltet.", 403);
  }

  const einstellungen = (betrieb.ki_einstellungen ?? {}) as KiEinstellungen;
  const kontingent = einstellungen.tageskontingent ?? STANDARD_TAGESKONTINGENT;
  const seit = new Date();
  seit.setUTCHours(0, 0, 0, 0);
  const db = await admin();
  const [textResult, transcriptionResult] = await Promise.all([
    db
      .from("betrieb_ki_anbieter")
      .select("anbieter,api_key,basis_url,modell_text")
      .eq("betrieb_id", mitglied.betrieb_id)
      .eq("text_aktiv", true)
      .maybeSingle(),
    db
      .from("betrieb_ki_anbieter")
      .select("anbieter,api_key,basis_url,modell_transkription")
      .eq("betrieb_id", mitglied.betrieb_id)
      .eq("transkription_aktiv", true)
      .maybeSingle(),
  ]);
  const legacy: AnbieterZugang = {
    id: "compatible",
    apiKey: process.env["KI_API_KEY"] || process.env["LOVABLE_API_KEY"] || "",
    basisUrl: process.env["KI_BASIS_URL"] || "https://ai.gateway.lovable.dev/v1",
  };
  const textZugang: AnbieterZugang = textResult.data?.anbieter
    ? {
        id: textResult.data.anbieter as AnbieterId,
        apiKey: textResult.data.api_key || legacy.apiKey,
        basisUrl: textResult.data.basis_url || "",
      }
    : legacy;
  const transcriptionZugang: AnbieterZugang = transcriptionResult.data?.anbieter
    ? {
        id: transcriptionResult.data.anbieter as AnbieterId,
        apiKey: transcriptionResult.data.api_key || legacy.apiKey,
        basisUrl: transcriptionResult.data.basis_url || "",
      }
    : legacy;
  const textModell =
    textResult.data?.modell_text || process.env["KI_MODELL_TEXT"] || "google/gemini-3.6-flash";
  const transcriptionModell =
    transcriptionResult.data?.modell_transkription ||
    process.env["KI_MODELL_TRANSKRIPTION"] ||
    AUFGABEN.transcribe.modell;
  const istTranskription = aufgabe === "transcribe";
  const { count } = await db
    .from("ai_runs")
    .select("id", { count: "exact", head: true })
    .eq("betrieb_id", mitglied.betrieb_id)
    .gte("erstellt_am", seit.toISOString());
  if ((count ?? 0) >= kontingent) {
    throw new KiFehler("Das KI-Tageskontingent des Betriebs ist aufgebraucht.", 429);
  }

  return {
    userId,
    betriebId: mitglied.betrieb_id,
    modell:
      einstellungen.modelle?.[aufgabe] ||
      (istTranskription ? transcriptionModell : textModell) ||
      definition.modell,
    anbieter: istTranskription ? transcriptionZugang.id : textZugang.id,
    anbieterZugang: istTranskription ? transcriptionZugang : textZugang,
    textModell,
    textZugang,
  };
}

async function protokolliere(
  ctx: KiKontext,
  aufgabe: AufgabeId,
  status: "ok" | "fehler" | "ungueltig",
  dauerMs: number,
  eingabeZeichen: number | null,
  nutzung: Nutzung | null,
  fehler: string | null,
): Promise<string | null> {
  try {
    const db = await admin();
    const { data } = await db
      .from("ai_runs")
      .insert({
        betrieb_id: ctx.betriebId,
        user_id: ctx.userId,
        aufgabe,
        anbieter: ctx.anbieter,
        modell: ctx.modell,
        status,
        dauer_ms: dauerMs,
        eingabe_zeichen: eingabeZeichen,
        tokens_ein: nutzung?.tokensEin ?? null,
        tokens_aus: nutzung?.tokensAus ?? null,
        fehler,
      })
      .select("id")
      .single();
    await db.from("kpi_events").insert({
      betrieb_id: ctx.betriebId,
      user_id: ctx.userId,
      ereignis: status === "ok" ? "ki_entwurf_erzeugt" : "ki_fehler",
      modul: AUFGABEN[aufgabe].modul,
      objekt_id: data?.id ?? null,
      werte: { aufgabe, dauer_ms: dauerMs } as Json,
    });
    return data?.id ?? null;
  } catch (e) {
    // Protokollierung darf den Nutzer nie blockieren.
    console.error("[ki] Protokollierung fehlgeschlagen", e);
    return null;
  }
}

export type KiErgebnis<T> = { ergebnis: T; aiRunId: string | null };

/**
 * Führt eine KI-Aufgabe für den angemeldeten Nutzer aus.
 * `ausfuehren` ruft den Anbieter auf und liefert Ergebnis plus Nutzung;
 * gibt sie `null` als Ergebnis zurück, gilt die Antwort als ungültig.
 */
export async function runAiTask<T>(
  request: Request,
  aufgabe: AufgabeId,
  eingabeZeichen: number | null,
  ausfuehren: (
    modell: string,
    ctx: KiKontext,
  ) => Promise<{ ergebnis: T | null; nutzung: Nutzung | null }>,
): Promise<KiErgebnis<T>> {
  const ctx = await pruefeZugang(request, aufgabe);
  const start = Date.now();
  try {
    const { ergebnis, nutzung } = await ausfuehren(ctx.modell, ctx);
    const dauer = Date.now() - start;
    if (ergebnis === null) {
      await protokolliere(
        ctx,
        aufgabe,
        "ungueltig",
        dauer,
        eingabeZeichen,
        nutzung,
        "Antwort ungültig",
      );
      throw new KiFehler(
        "Die KI-Antwort konnte nicht gelesen werden. Bitte erneut versuchen.",
        502,
      );
    }
    const aiRunId = await protokolliere(ctx, aufgabe, "ok", dauer, eingabeZeichen, nutzung, null);
    return { ergebnis, aiRunId };
  } catch (e) {
    if (e instanceof KiFehler) throw e;
    if (istNetzfehler(e)) throw offlineFehler();
    const dauer = Date.now() - start;
    const intern = e instanceof Error ? e.message : String(e);
    console.error(`[ki] ${aufgabe} fehlgeschlagen`, intern);
    await protokolliere(ctx, aufgabe, "fehler", dauer, eingabeZeichen, null, intern.slice(0, 1000));
    const status = e instanceof AnbieterFehler && e.status === 429 ? 429 : 502;
    throw new KiFehler(
      status === 429
        ? "Der KI-Dienst ist gerade ausgelastet. Bitte gleich noch einmal versuchen."
        : "Der KI-Dienst ist gerade nicht erreichbar. Bitte erneut versuchen.",
      status,
    );
  }
}

/** Wandelt einen Fehler in eine JSON-Antwort ohne interne Details um. */
export function fehlerAntwort(e: unknown): Response {
  if (e instanceof KiFehler) {
    return Response.json(
      { error: e.message, ...(e.status === 503 ? { offline: true } : {}) },
      { status: e.status },
    );
  }
  if (istNetzfehler(e)) {
    return Response.json({ error: OFFLINE_MELDUNG, offline: true }, { status: 503 });
  }
  console.error("[ki] unerwarteter Fehler", e);
  return Response.json({ error: "Unerwarteter Fehler. Bitte erneut versuchen." }, { status: 500 });
}
