// Sprachprotokolle der Baustelle, gespeichert in Supabase (Tabelle
// sprachprotokolle). Row Level Security sorgt dafür, dass Monteure nur ihre
// eigenen Einträge sehen und Leitung, Büro und Bauleitung alle des Betriebs.

import { supabase } from "@/integrations/supabase/client";
import { DATEN_GEAENDERT } from "@/platform/offline/zustand";
import { istUuid } from "@/lib/utils";
import type { Database, Json } from "@/integrations/supabase/types";

import { parseMinutes } from "./zeit";

export { parseMinutes };

export type ActivityEntry = {
  text: string;
  /** Dauer in Minuten – Pflichtfeld vor dem Speichern. */
  minutes: number;
};

export type GeoPoint = {
  lat: number;
  lng: number;
  accuracy?: number;
  label?: string;
};

export type FreigabeStatus = Database["public"]["Enums"]["freigabe_status"];

export type VoiceLog = {
  id: string;
  orderId: string;
  orderNr: string;
  /** Zugeordnetes Projekt / Auftrag, als lesbarer Snapshot. */
  projectName: string;
  /** Ersteller der Aufnahme (automatisch). */
  createdBy: string;
  /** Zeitpunkt der Aufnahme (ISO, automatisch). */
  recordedAt: string;
  /** Länge der Aufnahme in Sekunden. */
  durationSec: number;
  /** Standort bei Aufnahmebeginn (automatisch, sofern erlaubt). */
  location: GeoPoint | null;
  transcript: string;
  start: string;
  end: string;
  pause: string;
  weather: string;
  crew: string[];
  activities: ActivityEntry[];
  materials: string[];
  issues: string[];
  rework: string[];
  status: FreigabeStatus;
};

export type NeuesVoiceLog = Omit<VoiceLog, "id" | "status"> & { aiRunId?: string | null };

type Row = Database["public"]["Tables"]["sprachprotokolle"]["Row"];

const EVENT = "handwerkos:voicelogs-changed";

function arr<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}

function fromRow(r: Row): VoiceLog {
  const d = (r.daten ?? {}) as Record<string, unknown>;
  const s = (k: string) => (typeof d[k] === "string" ? (d[k] as string) : "");
  return {
    id: r.id,
    orderId: r.auftrag_ref,
    orderNr: r.auftrag_nr,
    projectName: r.projekt_name,
    createdBy: r.erstellt_von_name,
    recordedAt: r.aufgenommen_am,
    durationSec: r.dauer_sek,
    location: (r.standort as GeoPoint | null) ?? null,
    transcript: r.transkript,
    start: s("start"),
    end: s("end"),
    pause: s("pause"),
    weather: s("weather"),
    crew: arr<string>(d["crew"]),
    activities: arr<ActivityEntry>(d["activities"]),
    materials: arr<string>(d["materials"]),
    issues: arr<string>(d["issues"]),
    rework: arr<string>(d["rework"]),
    status: r.status,
  };
}

export async function loadVoiceLogs(limit = 50): Promise<VoiceLog[]> {
  const { data, error } = await supabase
    .from("sprachprotokolle")
    .select("*")
    .order("aufgenommen_am", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []).map(fromRow);
}

export async function voiceLogsForOrder(orderId: string): Promise<VoiceLog[]> {
  const { data, error } = await supabase
    .from("sprachprotokolle")
    .select("*")
    .eq("auftrag_ref", orderId)
    .order("aufgenommen_am", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(fromRow);
}

/** Speichert ein Protokoll als Entwurf. Wirft bei Fehlern – nie still verwerfen. */
export async function saveVoiceLog(betriebId: string, log: NeuesVoiceLog): Promise<VoiceLog> {
  const { data, error } = await supabase
    .from("sprachprotokolle")
    .insert({
      betrieb_id: betriebId,
      auftrag_ref: log.orderId,
      auftrag_id: istUuid(log.orderId) ? log.orderId : null,
      auftrag_nr: log.orderNr,
      projekt_name: log.projectName,
      erstellt_von_name: log.createdBy,
      aufgenommen_am: log.recordedAt,
      dauer_sek: Math.max(0, Math.round(log.durationSec)),
      standort: (log.location as Json) ?? null,
      transkript: log.transcript,
      ai_run_id: log.aiRunId ?? null,
      daten: {
        start: log.start,
        end: log.end,
        pause: log.pause,
        weather: log.weather,
        crew: log.crew,
        activities: log.activities,
        materials: log.materials,
        issues: log.issues,
        rework: log.rework,
      } as Json,
    })
    .select("*")
    .single();
  if (error) throw error;
  window.dispatchEvent(new CustomEvent(EVENT));
  return fromRow(data);
}

/** Meldet Änderungen (eigene Speicherungen) – der Aufrufer lädt dann neu. */
export function subscribeVoiceLogs(listener: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener(EVENT, listener);
  window.addEventListener(DATEN_GEAENDERT, listener);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener(DATEN_GEAENDERT, listener);
  };
}

export function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function formatRecordedAt(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatLocation(loc: GeoPoint | null): string {
  if (!loc) return "Kein Standort erfasst";
  const coords = `${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}`;
  return loc.label ? `${loc.label} (${coords})` : coords;
}

/** Holt den aktuellen Standort; wirft nie, liefert null bei Verweigerung. */
export function captureLocation(): Promise<GeoPoint | null> {
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 },
    );
  });
}

/** Von der KI strukturierte Angaben eines Sprachprotokolls. */
export type Auswertung = {
  start: string;
  end: string;
  pause: string;
  weather: string;
  crew: string[];
  activities: ActivityEntry[];
  materials: string[];
  issues: string[];
  rework: string[];
};

export const leereAuswertung: Auswertung = {
  start: "",
  end: "",
  pause: "",
  weather: "",
  crew: [],
  activities: [],
  materials: [],
  issues: [],
  rework: [],
};

function toList(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => String(x)).filter(Boolean);
  if (typeof v === "string" && v.trim()) return [v.trim()];
  return [];
}

function toActivities(v: unknown): ActivityEntry[] {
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

/** Wandelt die Antwort von /api/extract in eine Auswertung um. */
export function auswertungAusKi(d: Record<string, unknown>): Auswertung {
  return {
    start: String(d["start"] ?? ""),
    end: String(d["end"] ?? ""),
    pause: String(d["pause"] ?? ""),
    weather: String(d["weather"] ?? ""),
    crew: toList(d["crew"]),
    activities: toActivities(d["activities"]),
    materials: toList(d["materials"]),
    issues: toList(d["issues"]),
    rework: toList(d["rework"]),
  };
}
