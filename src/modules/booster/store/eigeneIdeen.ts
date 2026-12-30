import { useEffect, useState } from "react";

export interface Gegenstand {
  id: string;
  bezeichnung: string;
  preis: number;
  quelle: string;
  link: string;
}

export interface Idee {
  id: string;
  titel: string;
  kategorie: string;
  stil: string;
  material: string;
  budget: number;
  trend: boolean;
  bild: string;
  attribute: string[];
  gegenstaende: Gegenstand[];
}

const KEY = "kv-booster.eigene-ideen";

function read(fallback: Idee[]): Idee[] {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Idee[]) : fallback;
  } catch {
    return fallback;
  }
}

/** Speichert neue, bearbeitete und gelöschte Ideen dauerhaft im Browser. */
export function useEigeneIdeen(seed: Idee[]) {
  const [ideen, setIdeen] = useState<Idee[]>(seed);
  const [geladen, setGeladen] = useState(false);

  useEffect(() => {
    setIdeen(read(seed));
    setGeladen(true);
  }, [seed]);

  useEffect(() => {
    if (!geladen) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(ideen));
    } catch {
      /* Speicher voll o. ä. – Ideen bleiben zumindest in dieser Sitzung erhalten. */
    }
  }, [ideen, geladen]);

  return { ideen, setIdeen };
}
