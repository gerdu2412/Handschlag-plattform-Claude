// Warteschlange der Änderungen, die offline erfasst wurden. Liegt in
// IndexedDB und zusätzlich im Speicher, damit Leseergebnisse sofort
// überlagert werden können.

import { speicher } from "./speicher";
import type { Aenderung, Zeile } from "./ueberlagerung";
import { setzeZustand } from "./zustand";

export type Koerper =
  | { art: "leer" }
  | { art: "text"; text: string }
  | { art: "blob"; blob: Blob }
  | { art: "form"; teile: { name: string; wert: string | Blob; datei?: string }[] };

export type Eintrag = {
  nr?: number;
  url: string;
  methode: string;
  headers: [string, string][];
  koerper: Koerper;
  erfasst: number;
  versuche: number;
  /** Für die Überlagerung der Leseergebnisse (falls zutreffend). */
  aenderung: Aenderung | null;
  /** Kurzbeschreibung für Fehlermeldungen. */
  beschreibung: string;
};

export type FehlerEintrag = Eintrag & { meldung: string; abgelehnt: number };

let eintraege: Eintrag[] = [];
let geladen: Promise<void> | null = null;

export function warteschlangeLaden(): Promise<void> {
  if (!geladen) {
    geladen = Promise.all([
      speicher.alle<Eintrag>("warteschlange"),
      speicher.anzahl("fehler"),
    ]).then(([liste, fehler]) => {
      eintraege = liste.sort((a, b) => (a.nr ?? 0) - (b.nr ?? 0));
      setzeZustand({ ausstehend: eintraege.length, fehler });
    });
  }
  return geladen;
}

export function ausstehendeAenderungen(): Aenderung[] {
  return eintraege.flatMap((e) => (e.aenderung ? [e.aenderung] : []));
}

export function ausstehendeEintraege(): Eintrag[] {
  return [...eintraege];
}

export async function einreihen(e: Eintrag): Promise<void> {
  await warteschlangeLaden();
  const nr = await speicher.schreiben("warteschlange", e);
  eintraege.push({ ...e, nr: Number(nr) });
  setzeZustand({ ausstehend: eintraege.length });
}

export async function erledigt(e: Eintrag): Promise<void> {
  if (e.nr !== undefined) await speicher.loeschen("warteschlange", e.nr);
  eintraege = eintraege.filter((x) => x.nr !== e.nr);
  setzeZustand({ ausstehend: eintraege.length });
}

export async function versuchGezaehlt(e: Eintrag): Promise<void> {
  e.versuche += 1;
  await speicher.schreiben("warteschlange", e);
}

export async function abgelehnt(e: Eintrag, meldung: string): Promise<void> {
  const { nr: _nr, ...rest } = e;
  await speicher.schreiben("fehler", { ...rest, meldung, abgelehnt: Date.now() });
  await erledigt(e);
  setzeZustand({ fehler: await speicher.anzahl("fehler") });
}

export async function abgelehnteEintraege(): Promise<FehlerEintrag[]> {
  return speicher.alle<FehlerEintrag>("fehler");
}

export async function abgelehnteVerwerfen(): Promise<void> {
  const schluessel = await speicher.schluessel("fehler");
  await Promise.all(schluessel.map((k) => speicher.loeschen("fehler", k)));
  setzeZustand({ fehler: 0 });
}

export type { Zeile };
