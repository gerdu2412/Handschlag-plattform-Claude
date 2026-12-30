// Verbindungs- und Abgleichstatus für die Anzeige in der App.

export type OfflineZustand = {
  /** Cloud (Supabase) zuletzt erreichbar. */
  online: boolean;
  /** Änderungen, die noch übertragen werden müssen. */
  ausstehend: number;
  /** Sprachaufnahmen, die noch ausgewertet werden müssen. */
  aufnahmen: number;
  /** Änderungen, die die Cloud abgelehnt hat. */
  fehler: number;
  abgleichLaeuft: boolean;
  letzterAbgleich: number | null;
};

let zustand: OfflineZustand = {
  online: typeof navigator === "undefined" ? true : navigator.onLine,
  ausstehend: 0,
  aufnahmen: 0,
  fehler: 0,
  abgleichLaeuft: false,
  letzterAbgleich: null,
};
const hoerer = new Set<() => void>();
const wiederOnline = new Set<() => void>();

export function offlineZustand(): OfflineZustand {
  return zustand;
}

export function setzeZustand(teil: Partial<OfflineZustand>) {
  const vorher = zustand;
  zustand = { ...zustand, ...teil };
  hoerer.forEach((h) => h());
  if (!vorher.online && zustand.online) wiederOnline.forEach((h) => h());
}

export function abonniereZustand(h: () => void): () => void {
  hoerer.add(h);
  return () => hoerer.delete(h);
}

/** Wird aufgerufen, sobald die Cloud nach einer Unterbrechung wieder erreichbar ist. */
export function beiWiederOnline(h: () => void): () => void {
  wiederOnline.add(h);
  return () => wiederOnline.delete(h);
}

export function meldeOffline() {
  if (zustand.online) setzeZustand({ online: false });
}

export function meldeOnline() {
  if (!zustand.online) setzeZustand({ online: true });
}

/** Ereignis, nach dem geladene Daten neu gelesen werden sollen. */
export const DATEN_GEAENDERT = "handschlag:daten-geaendert";

export function meldeDatenGeaendert() {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(DATEN_GEAENDERT));
}

export class OfflineFehler extends Error {
  constructor(
    message = "Keine Internetverbindung. Diese Funktion braucht Internet und ist offline nicht verfügbar.",
  ) {
    super(message);
    this.name = "OfflineFehler";
  }
}
