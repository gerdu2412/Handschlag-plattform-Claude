// Abgleich: überträgt die Warteschlange in der erfassten Reihenfolge zur
// Cloud und wertet offene Sprachaufnahmen aus, sobald Verbindung besteht.

import { aufnahmenVerarbeiten, aufnahmenZaehlen } from "./aufnahmen";
import { koerperWiederherstellen, setzeAbgleichAusloeser } from "./fetch";
import { offlineVerfuegbar } from "./speicher";
import {
  abgelehnt,
  ausstehendeEintraege,
  erledigt,
  versuchGezaehlt,
  warteschlangeLaden,
  type Eintrag,
} from "./warteschlange";
import {
  beiWiederOnline,
  meldeDatenGeaendert,
  meldeOffline,
  meldeOnline,
  offlineZustand,
  setzeZustand,
} from "./zustand";

const PRUEF_INTERVALL = 20_000;
const MAX_VERSUCHE = 5;

let laeuft: Promise<void> | null = null;
let erneut = false;
let gestartet = false;

async function zugangsToken(): Promise<string | null> {
  const { supabase } = await import("@/integrations/supabase/client");
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

async function meldungAus(antwort: Response): Promise<string> {
  const text = await antwort.text().catch(() => "");
  try {
    const j = JSON.parse(text) as { message?: string; error?: string };
    return j.message ?? j.error ?? (text || `Fehler ${antwort.status}`);
  } catch {
    return text || `Fehler ${antwort.status}`;
  }
}

/** Ein Eintrag; true = weiter mit dem nächsten, false = Abgleich anhalten. */
async function uebertrage(e: Eintrag, token: string): Promise<boolean> {
  const headers = new Headers(e.headers);
  headers.set("authorization", `Bearer ${token}`);
  let antwort: Response;
  try {
    antwort = await fetch(e.url, {
      method: e.methode,
      headers,
      body: koerperWiederherstellen(e.koerper),
    });
  } catch {
    meldeOffline();
    return false;
  }
  meldeOnline();

  if (antwort.ok) {
    await erledigt(e);
    return true;
  }
  const meldung = await meldungAus(antwort);
  // Schon übertragen (z. B. Verbindung brach nach dem Speichern ab).
  if (antwort.status === 409 || /duplicate|already exists/i.test(meldung)) {
    await erledigt(e);
    return true;
  }
  if (
    antwort.status === 401 ||
    antwort.status === 408 ||
    antwort.status === 429 ||
    antwort.status >= 500
  ) {
    await versuchGezaehlt(e);
    if (e.versuche >= MAX_VERSUCHE) {
      await abgelehnt(e, meldung);
      return true;
    }
    if (antwort.status === 401) {
      const { supabase } = await import("@/integrations/supabase/client");
      await supabase.auth.refreshSession().catch(() => undefined);
    }
    return false;
  }
  // Von der Datenbank abgelehnt (Rechte, Prüfregeln): beiseitelegen.
  await abgelehnt(e, meldung);
  return true;
}

async function durchlauf(): Promise<void> {
  await warteschlangeLaden();
  const eintraege = ausstehendeEintraege();
  if (eintraege.length > 0) {
    const token = await zugangsToken();
    if (!token) return; // offline mit abgelaufener Sitzung oder abgemeldet
    for (const e of eintraege) {
      if (!(await uebertrage(e, token))) return;
    }
    meldeDatenGeaendert();
  }
  if (offlineZustand().online) await aufnahmenVerarbeiten();
  setzeZustand({ letzterAbgleich: Date.now() });
}

/** Startet einen Abgleich (oder hängt einen weiteren an einen laufenden an). */
export function abgleichen(): Promise<void> {
  if (!offlineVerfuegbar()) return Promise.resolve();
  if (laeuft) {
    erneut = true;
    return laeuft;
  }
  setzeZustand({ abgleichLaeuft: true });
  laeuft = (async () => {
    try {
      do {
        erneut = false;
        await durchlauf();
      } while (erneut && offlineZustand().online);
    } catch (e) {
      console.error("[offline] Abgleich fehlgeschlagen", e);
    } finally {
      laeuft = null;
      setzeZustand({ abgleichLaeuft: false });
    }
  })();
  return laeuft;
}

/** Prüft, ob die Cloud erreichbar ist (beliebige HTTP-Antwort zählt). */
async function erreichbar(): Promise<boolean> {
  const basis = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
  const key = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined;
  if (!basis) return navigator.onLine;
  const ctrl = new AbortController();
  const uhr = setTimeout(() => ctrl.abort(), 6000);
  try {
    await fetch(`${basis.replace(/\/+$/, "")}/auth/v1/health`, {
      headers: key ? { apikey: key } : {},
      signal: ctrl.signal,
      cache: "no-store",
    });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(uhr);
  }
}

async function pruefen() {
  const z = offlineZustand();
  if (z.online && z.ausstehend === 0 && z.aufnahmen === 0) return;
  if (await erreichbar()) {
    meldeOnline();
    void abgleichen();
  } else {
    meldeOffline();
  }
}

/** Einmalig beim Start der App im Browser aufrufen. */
export function abgleichStarten() {
  if (gestartet || !offlineVerfuegbar()) return;
  gestartet = true;
  setzeAbgleichAusloeser(() => void abgleichen());
  beiWiederOnline(() => void abgleichen());
  window.addEventListener("online", () => void pruefen());
  window.addEventListener("offline", () => meldeOffline());
  setInterval(() => void pruefen(), PRUEF_INTERVALL);
  void Promise.all([warteschlangeLaden(), aufnahmenZaehlen()]).then(() => {
    if (!navigator.onLine) meldeOffline();
    void pruefen();
    void abgleichen();
  });
}
