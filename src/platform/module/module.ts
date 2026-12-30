// Module der Plattform. Welche ein Betrieb sieht, steht in betriebe.module.

export type ModulId = "geselle" | "buero" | "booster";

export type ModulInfo = {
  id: ModulId;
  name: string;
  kurz: string;
  /** Einstiegsseite; null = noch nicht in der Plattform enthalten. */
  start: "/" | "/buero" | "/booster" | null;
};

export const MODULE: ModulInfo[] = [
  { id: "geselle", name: "Digitaler Geselle", kurz: "Baustelle", start: "/" },
  { id: "buero", name: "Feierabend-Garant", kurz: "Büro", start: "/buero" },
  { id: "booster", name: "Kreativ-Booster", kurz: "Verkauf", start: "/booster" },
];

export function modulFreigeschaltet(module: string[], id: ModulId): boolean {
  return module.includes(id);
}
