import badImg from "@/assets/booster/vis-bad.jpg";
import terrasseImg from "@/assets/booster/vis-terrasse.jpg";
import kuecheImg from "@/assets/booster/vis-kueche.jpg";
import vorherImg from "@/assets/booster/vis-vorher.jpg";

export const IMAGES = {
  bad: badImg,
  terrasse: terrasseImg,
  kueche: kuecheImg,
  vorher: vorherImg,
};

/** Deterministic pseudo random so mock data is stable between SSR and client. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}
const rand = rng(42);
const pick = <T>(arr: readonly T[], i: number) => arr[i % arr.length] as T;

export type Status = "Neu" | "Visualisierung" | "Angebot" | "Abgeschlossen" | "Verloren";

export const GEWERKE = [
  "Tischler & Schreiner",
  "Maler",
  "Garten- & Landschaftsbau",
  "Bad- & Innenausbau",
  "Küchenstudio",
  "Bodenleger",
  "Fensterbau",
  "Raumausstatter",
] as const;

export const PROJEKTARTEN = [
  "Badezimmer",
  "Terrasse",
  "Küche",
  "Fassade",
  "Wohnzimmer",
  "Garten",
] as const;
export const STILE = [
  "Modern",
  "Landhaus",
  "Premium",
  "Minimalistisch",
  "Skandinavisch",
  "Industrial",
] as const;
export const MATERIALIEN = ["Holz", "Stein", "Beton", "Glas", "Metall"] as const;
export const PALETTEN = [
  "Modern",
  "Warm",
  "Skandinavisch",
  "Industrial",
  "Mediterran",
  "Natürlich",
] as const;
export const ROLLEN = ["Administrator", "Geschäftsführer", "Verkäufer", "Meister", "Büro"] as const;

const VORNAMEN = [
  "Anna",
  "Markus",
  "Julia",
  "Stefan",
  "Lena",
  "Tobias",
  "Sabine",
  "Jonas",
  "Nina",
  "Peter",
];
const NACHNAMEN = [
  "Berger",
  "Hoffmann",
  "Wagner",
  "Krüger",
  "Schmid",
  "Bauer",
  "Lehmann",
  "Vogel",
  "Roth",
  "Keller",
];

export function imageFor(art: string) {
  if (art === "Terrasse" || art === "Garten" || art === "Fassade") return IMAGES.terrasse;
  if (art === "Küche" || art === "Wohnzimmer") return IMAGES.kueche;
  return IMAGES.bad;
}

export interface Berater {
  id: string;
  name: string;
  rolle: string;
}
export const berater: Berater[] = Array.from({ length: 10 }, (_, i) => ({
  id: `b${i + 1}`,
  name: `${pick(VORNAMEN, i + 3)} ${pick(NACHNAMEN, i + 5)}`,
  rolle: pick(ROLLEN, i),
}));

export interface Kunde {
  id: string;
  name: string;
  ort: string;
  email: string;
  telefon: string;
  beraterId: string;
}
const ORTE = ["Hamburg", "München", "Köln", "Leipzig", "Bremen", "Stuttgart", "Dresden", "Kiel"];
export const kunden: Kunde[] = Array.from({ length: 40 }, (_, i) => {
  const name = `${pick(VORNAMEN, i)} ${pick(NACHNAMEN, i * 3)}`;
  return {
    id: `k${i + 1}`,
    name,
    ort: pick(ORTE, i * 2),
    email: `${name.toLowerCase().replace(/[^a-z]/g, ".")}@mail.de`,
    telefon: `+49 ${150 + (i % 30)} ${1000000 + i * 7919}`,
    beraterId: berater[i % berater.length]!.id,
  };
});

export interface Variante {
  id: string;
  name: string;
  stil: string;
  favorit: boolean;
  bild: string;
  material: string;
  palette: string;
}

export interface Visualisierung {
  id: string;
  projektId: string;
  titel: string;
  erstellt: string;
  vorher: string;
  varianten: Variante[];
}

export interface Projekt {
  id: string;
  kundeId: string;
  titel: string;
  gewerk: string;
  art: string;
  status: Status;
  budget: number;
  stil: string;
  bemerkung: string;
  erstellt: string;
  beraterId: string;
  bild: string;
}

const STATUS: Status[] = ["Neu", "Visualisierung", "Angebot", "Abgeschlossen", "Verloren"];

export const projekte: Projekt[] = Array.from({ length: 30 }, (_, i) => {
  const art = pick(PROJEKTARTEN, i);
  const kunde = kunden[i % kunden.length]!;
  return {
    id: `p${i + 1}`,
    kundeId: kunde.id,
    titel: `${art} ${kunde.name.split(" ")[1]!}`,
    gewerk: pick(GEWERKE, i),
    art,
    status: pick(STATUS, i + Math.floor(rand() * 3)),
    budget: 8000 + ((i * 3719) % 62000),
    stil: pick(STILE, i * 2),
    bemerkung: "Kunde wünscht hochwertige Materialien und eine helle Raumwirkung.",
    erstellt: `2026-${String(1 + (i % 7)).padStart(2, "0")}-${String(3 + (i % 25)).padStart(2, "0")}`,
    beraterId: kunde.beraterId,
    bild: imageFor(art),
  };
});

export const visualisierungen: Visualisierung[] = Array.from({ length: 120 }, (_, i) => {
  const projekt = projekte[i % projekte.length]!;
  return {
    id: `v${i + 1}`,
    projektId: projekt.id,
    titel: `${projekt.art} – Entwurf ${Math.floor(i / projekte.length) + 1}`,
    erstellt: projekt.erstellt,
    vorher: IMAGES.vorher,
    varianten: ["Modern", "Landhaus", "Premium", "Minimalistisch"].map((stil, j) => ({
      id: `v${i + 1}-${j}`,
      name: `Variante ${String.fromCharCode(65 + j)}`,
      stil,
      favorit: j === 0 && i % 4 === 0,
      bild: projekt.bild,
      material: pick(MATERIALIEN, i + j),
      palette: pick(PALETTEN, i + j),
    })),
  };
});

export interface Angebot {
  id: string;
  projektId: string;
  nummer: string;
  summe: number;
  premium: number;
  status: "Entwurf" | "Versendet" | "Angenommen" | "Abgelehnt";
  datum: string;
}
export const angebote: Angebot[] = Array.from({ length: 80 }, (_, i) => {
  const projekt = projekte[i % projekte.length]!;
  return {
    id: `a${i + 1}`,
    projektId: projekt.id,
    nummer: `AG-2026-${String(1000 + i)}`,
    summe: projekt.budget + ((i * 811) % 9000),
    premium: (i * 431) % 6000,
    status: (["Entwurf", "Versendet", "Angenommen", "Abgelehnt"] as const)[i % 4]!,
    datum: projekt.erstellt,
  };
});

export interface Moodboard {
  id: string;
  projektId: string;
  titel: string;
  farben: string[];
  materialien: string[];
  bild: string;
}
const FARBSETS = [
  ["#1B2A41", "#2E5E4E", "#F4F1EC", "#8A7B6B", "#C9C2B6"],
  ["#22303C", "#4B7F6C", "#EFE9E1", "#A88C6A", "#D7CFC4"],
  ["#101820", "#3E6B5C", "#FFFFFF", "#6E6259", "#B9B2A8"],
];
export const moodboards: Moodboard[] = Array.from({ length: 15 }, (_, i) => {
  const projekt = projekte[i * 2]!;
  return {
    id: `m${i + 1}`,
    projektId: projekt.id,
    titel: `Moodboard ${projekt.art}`,
    farben: FARBSETS[i % FARBSETS.length]!,
    materialien: [pick(MATERIALIEN, i), pick(MATERIALIEN, i + 1), pick(MATERIALIEN, i + 2)],
    bild: projekt.bild,
  };
});

export interface Prompt {
  id: string;
  kategorie: string;
  titel: string;
  beschreibung: string;
  stil: string;
  material: string;
  licht: string;
  kamera: string;
  tags: string[];
}
export const PROMPT_KATEGORIEN = [
  "Wohnzimmer",
  "Bad",
  "Küche",
  "Terrasse",
  "Fassade",
  "Garten",
  "Fenster",
  "Innenausbau",
] as const;

export const prompts: Prompt[] = Array.from({ length: 20 }, (_, i) => {
  const kategorie = pick(PROMPT_KATEGORIEN, i);
  const stil = pick(STILE, i);
  return {
    id: `pr${i + 1}`,
    kategorie,
    titel: `${kategorie} · ${stil}`,
    beschreibung: `Fotorealistische ${kategorie}-Visualisierung im Stil ${stil}, hochwertige Verarbeitung, aufgeräumte Komposition.`,
    stil,
    material: pick(MATERIALIEN, i + 1),
    licht: pick(["Tageslicht", "Abendlicht", "Warmes Kunstlicht", "Diffuses Nordlicht"], i),
    kamera: pick(["Weitwinkel 24mm", "35mm Reportage", "50mm Detail", "Drohne"], i),
    tags: [stil, pick(MATERIALIEN, i), kategorie],
  };
});

export const ideen = Array.from({ length: 24 }, (_, i) => {
  const art = pick(PROJEKTARTEN, i);
  return {
    id: `i${i + 1}`,
    titel: `${pick(STILE, i)} ${art}`,
    kategorie: art,
    stil: pick(STILE, i),
    material: pick(MATERIALIEN, i),
    budget: 10000 + ((i * 4700) % 50000),
    trend: i % 3 === 0,
    bild: imageFor(art),
  };
});

export const kundeById = (id: string) => kunden.find((k) => k.id === id);
export const beraterById = (id: string) => berater.find((b) => b.id === id);
export const projektById = (id: string) => projekte.find((p) => p.id === id);
export const visualisierungenFor = (projektId: string) =>
  visualisierungen.filter((v) => v.projektId === projektId);
export const angebotFor = (projektId: string) => angebote.find((a) => a.projektId === projektId);

export const kpis = {
  visualisierungen: 38,
  angebote: 25,
  abschluesse: 17,
  quoteVorher: 34,
  quoteNachher: 68,
  premiumUplift: 18,
  durchschnittswert: 28400,
  bearbeitungszeitVorher: 6.4,
  bearbeitungszeitNachher: 1.8,
};

export const topProjekte = [
  { name: "Badezimmer", wert: 92 },
  { name: "Terrasse", wert: 78 },
  { name: "Küche", wert: 64 },
  { name: "Fassade", wert: 41 },
];

export const formatEuro = (v: number) =>
  new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(v);
