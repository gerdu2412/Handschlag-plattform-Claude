// Sprachaufnahmen, die ohne Internet gemacht wurden. Die Aufnahme wird lokal
// gespeichert; sobald wieder Verbindung besteht, transkribiert und
// strukturiert die KI sie und legt ein Protokoll als Entwurf an.

import { auswertungAusKi, saveVoiceLog, type GeoPoint } from "@/lib/voice-store";
import { kiAufruf } from "@/platform/ki/client";
import { speicher } from "./speicher";
import { OfflineFehler, meldeDatenGeaendert, setzeZustand } from "./zustand";

export type OffeneAufnahme = {
  id: string;
  audio: Blob;
  betriebId: string;
  orderId: string;
  orderNr: string;
  projectName: string;
  createdBy: string;
  recordedAt: string;
  durationSec: number;
  location: GeoPoint | null;
  /** Bereits vorhandenes Transkript (falls nur die Strukturierung fehlte). */
  transcript: string;
  /** Letzte Fehlermeldung, falls die Auswertung nicht klappte. */
  fehler?: string;
};

export async function aufnahmenZaehlen(): Promise<number> {
  const n = await speicher.anzahl("aufnahmen");
  setzeZustand({ aufnahmen: n });
  return n;
}

export async function aufnahmeVormerken(a: Omit<OffeneAufnahme, "id">): Promise<void> {
  await speicher.schreiben("aufnahmen", { ...a, id: crypto.randomUUID() });
  await aufnahmenZaehlen();
}

export function offeneAufnahmen(): Promise<OffeneAufnahme[]> {
  return speicher.alle<OffeneAufnahme>("aufnahmen");
}

export async function aufnahmeVerwerfen(id: string): Promise<void> {
  await speicher.loeschen("aufnahmen", id);
  await aufnahmenZaehlen();
}

/** Gibt eine fehlgeschlagene Aufnahme für den nächsten Abgleich wieder frei. */
export async function aufnahmeErneut(id: string): Promise<void> {
  const a = await speicher.lesen<OffeneAufnahme>("aufnahmen", id);
  if (a) await speicher.schreiben("aufnahmen", { ...a, fehler: undefined });
}

/**
 * Wertet alle offenen Aufnahmen aus. Bricht bei fehlender Verbindung ab
 * (wird beim nächsten Abgleich fortgesetzt).
 */
export async function aufnahmenVerarbeiten(): Promise<void> {
  for (const a of await offeneAufnahmen()) {
    // Fehlgeschlagene Auswertungen nur auf Wunsch erneut (kostet KI-Aufrufe).
    if (a.fehler) continue;
    try {
      let text = a.transcript;
      if (!text) {
        const form = new FormData();
        form.append("file", a.audio, "recording.wav");
        const t = await kiAufruf<{ text?: string }>("/api/transcribe", {
          method: "POST",
          body: form,
        });
        text = (t.text ?? "").trim();
        if (!text) throw new Error("Es wurde keine Sprache erkannt.");
        await speicher.schreiben("aufnahmen", { ...a, transcript: text });
      }
      const e = await kiAufruf<Record<string, unknown> & { aiRunId?: string | null }>(
        "/api/extract",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        },
      );
      await saveVoiceLog(a.betriebId, {
        ...auswertungAusKi(e),
        aiRunId: e.aiRunId ?? null,
        orderId: a.orderId,
        orderNr: a.orderNr,
        projectName: a.projectName,
        createdBy: a.createdBy,
        recordedAt: a.recordedAt,
        durationSec: a.durationSec,
        location: a.location,
        transcript: text,
      });
      await speicher.loeschen("aufnahmen", a.id);
      meldeDatenGeaendert();
    } catch (err) {
      if (err instanceof OfflineFehler) break;
      await speicher.schreiben("aufnahmen", {
        ...a,
        fehler: err instanceof Error ? err.message : "Auswertung fehlgeschlagen.",
      });
    }
  }
  await aufnahmenZaehlen();
}
