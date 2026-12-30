import { useEffect, useState } from "react";
import type { GespeichertesProjekt } from "@/modules/booster/components/NeuesProjektDialog";

const KEY = "kv-booster.eigene-projekte";

function read(): GespeichertesProjekt[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as GespeichertesProjekt[]) : [];
  } catch {
    return [];
  }
}

/** Persistiert eigene Projekte im Browser (SSR-sicher, erst nach Hydration geladen). */
export function useEigeneProjekte() {
  const [projekte, setProjekte] = useState<GespeichertesProjekt[]>([]);
  const [geladen, setGeladen] = useState(false);

  useEffect(() => {
    setProjekte(read());
    setGeladen(true);
  }, []);

  useEffect(() => {
    if (!geladen) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(projekte));
    } catch {
      /* Speicher voll o. ä. – Projekte bleiben in der Sitzung erhalten */
    }
  }, [projekte, geladen]);

  const add = (p: GespeichertesProjekt) => setProjekte((prev) => [p, ...prev]);
  const remove = (id: string) => setProjekte((prev) => prev.filter((p) => p.id !== id));

  return { projekte, add, remove };
}
