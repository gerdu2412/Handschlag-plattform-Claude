// Aufgabenkatalog des zentralen KI-Dienstes.
//
// Jede KI-Funktion der Plattform ist eine benannte Aufgabe mit festem Prompt,
// festem Ausgabeformat und Standardmodell. Module rufen nie selbst einen
// KI-Anbieter auf, sondern immer den KI-Dienst mit einer dieser Aufgaben.
//
// Bildvarianten (generate-variants) folgen, sobald ein Bild-KI-Anbieter
// angebunden ist; bis dahin erzeugt der Booster Beispielbilder.

import { parseMinutes } from "@/lib/zeit";

export type AufgabeId =
  | "transcribe"
  | "extract-report"
  | "classify-inquiry"
  | "draft-reply"
  | "draft-offer"
  | "draft-invoice"
  | "draft-appointment"
  | "write-sales-text";

export type Modul = "geselle" | "buero" | "booster";

export type AufgabeDefinition = {
  id: AufgabeId;
  modul: Modul;
  /** Standardmodell; pro Betrieb über betriebe.ki_einstellungen.modelle überschreibbar. */
  modell: string;
  beschreibung: string;
};

export const AUFGABEN: Record<AufgabeId, AufgabeDefinition> = {
  transcribe: {
    id: "transcribe",
    modul: "geselle",
    modell: "openai/gpt-4o-mini-transcribe",
    beschreibung: "Sprachaufnahme der Baustelle in Text umwandeln",
  },
  "extract-report": {
    id: "extract-report",
    modul: "geselle",
    modell: "google/gemini-3.6-flash",
    beschreibung: "Aus dem Transkript Zeiten, Tätigkeiten, Material und Mängel strukturieren",
  },
  "classify-inquiry": {
    id: "classify-inquiry",
    modul: "buero",
    modell: "google/gemini-3.6-flash",
    beschreibung: "Kundenanfrage einordnen: Kunde, Anliegen, Kategorie, Priorität, Daten",
  },
  "draft-reply": {
    id: "draft-reply",
    modul: "buero",
    modell: "google/gemini-3.6-flash",
    beschreibung: "Antwortentwurf auf eine Kundenanfrage schreiben",
  },
  "draft-offer": {
    id: "draft-offer",
    modul: "buero",
    modell: "google/gemini-3.6-flash",
    beschreibung: "Angebotsentwurf mit Positionen aus einer Kundenanfrage erstellen",
  },
  "draft-invoice": {
    id: "draft-invoice",
    modul: "buero",
    modell: "google/gemini-3.6-flash",
    beschreibung: "Rechnungsentwurf aus Angebot und Baustellenbericht, mit offenen Punkten",
  },
  "draft-appointment": {
    id: "draft-appointment",
    modul: "buero",
    modell: "google/gemini-3.6-flash",
    beschreibung: "Terminvorschlag aus einer Kundenanfrage",
  },
  "write-sales-text": {
    id: "write-sales-text",
    modul: "booster",
    modell: "google/gemini-3.6-flash",
    beschreibung: "Verkaufstext und Argumente für eine Visualisierung im Kundengespräch",
  },
};

export const EXTRACT_REPORT_PROMPT = `Du bist Assistent für Baustellendokumentation im Handwerk.
Extrahiere aus dem Transkript strukturierte Felder. Antworte ausschließlich mit JSON:
{"start":"HH:MM oder leer","end":"HH:MM oder leer","pause":"z.B. 30 Min oder leer","weather":"kurz oder leer","crew":[],"activities":[{"text":"Tätigkeit","minutes":0}],"materials":[],"issues":[],"rework":[]}
Bei jeder Tätigkeit gibst du in "minutes" die genannte Dauer in Minuten an ("zwei Stunden" = 120).
Wird für eine Tätigkeit keine Dauer genannt, setze minutes auf 0 – niemals schätzen.
Erfinde nichts. Nicht genannte Felder bleiben leer bzw. leere Liste. Deutsch.`;

/** Höchstlänge des Transkripts für extract-report (Zeichen). */
export const MAX_TRANSKRIPT_ZEICHEN = 20_000;

/** Höchstgröße einer Aufnahme für transcribe (Bytes). */
export const MAX_AUDIO_BYTES = 20 * 1024 * 1024;

export type Taetigkeit = { text: string; minutes: number };

export type BerichtsDaten = {
  start: string;
  end: string;
  pause: string;
  weather: string;
  crew: string[];
  activities: Taetigkeit[];
  materials: string[];
  issues: string[];
  rework: string[];
};

function toList(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
  if (typeof v === "string" && v.trim()) return [v.trim()];
  return [];
}

function toActivities(v: unknown): Taetigkeit[] {
  if (!Array.isArray(v)) return toList(v).map((text) => ({ text, minutes: 0 }));
  return v
    .map((item) => {
      if (item && typeof item === "object") {
        const o = item as Record<string, unknown>;
        const text = String(o["text"] ?? o["activity"] ?? o["name"] ?? "").trim();
        return { text, minutes: parseMinutes(o["minutes"] ?? o["duration"]) };
      }
      return { text: String(item).trim(), minutes: 0 };
    })
    .filter((a) => a.text);
}

/**
 * Prüft und normalisiert die KI-Antwort für extract-report. Gibt null zurück,
 * wenn die Antwort kein JSON-Objekt ist.
 */
export function normalisiereBerichtsDaten(raw: unknown): BerichtsDaten | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  return {
    start: str(o["start"]),
    end: str(o["end"]),
    pause: str(o["pause"]),
    weather: str(o["weather"]),
    crew: toList(o["crew"]),
    activities: toActivities(o["activities"]),
    materials: toList(o["materials"]),
    issues: toList(o["issues"]),
    rework: toList(o["rework"]),
  };
}
