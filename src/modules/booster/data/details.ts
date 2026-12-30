/** Ableitung von Kaufobjekten und Arbeiten aus einer Ideen-Vorlage. */
export interface Kaufobjekt {
  id: string;
  bezeichnung: string;
  preis: number;
  quelle: string;
}

export interface Arbeit {
  id: string;
  bezeichnung: string;
  aufwand: string;
  kosten: number;
}

const OBJEKTE: Record<string, { bezeichnung: string; preis: number; quelle: string }[]> = {
  Badezimmer: [
    { bezeichnung: "Waschtisch Eiche massiv, 120 cm", preis: 1290, quelle: "Burgbad · Fachhandel" },
    { bezeichnung: "Aufsatzbecken Keramik matt", preis: 340, quelle: "Duravit" },
    { bezeichnung: "Regendusche Unterputz-Set", preis: 780, quelle: "Hansgrohe" },
    { bezeichnung: "Großformatfliese 120×60 Steinoptik", preis: 62, quelle: "Fliesenmax (pro m²)" },
    { bezeichnung: "Spiegelschrank mit LED", preis: 520, quelle: "Keuco" },
  ],
  Küche: [
    {
      bezeichnung: "Küchenzeile Fronten Eiche furniert",
      preis: 8900,
      quelle: "Küchenstudio Partner",
    },
    { bezeichnung: "Arbeitsplatte Naturstein 3 cm", preis: 2400, quelle: "Steinwerk Nord" },
    { bezeichnung: "Induktionskochfeld mit Muldenlüfter", preis: 1990, quelle: "Bora" },
    { bezeichnung: "Pendelleuchten 3er-Set", preis: 460, quelle: "Nordlux" },
  ],
  Terrasse: [
    { bezeichnung: "Terrassendielen Thermoesche", preis: 89, quelle: "Holzland (pro m²)" },
    { bezeichnung: "Unterkonstruktion Alu", preis: 24, quelle: "Holzland (pro m²)" },
    { bezeichnung: "Lounge-Set Outdoor 4-teilig", preis: 2190, quelle: "Dedon Outlet" },
    { bezeichnung: "Outdoor-Leuchten Bodeneinbau", preis: 390, quelle: "Paulmann" },
  ],
  Garten: [
    { bezeichnung: "Natursteinweg Granit", preis: 74, quelle: "Galabau Süd (pro m²)" },
    { bezeichnung: "Bepflanzungspaket Gräser & Stauden", preis: 860, quelle: "Baumschule Meyer" },
    { bezeichnung: "Hochbeet Cortenstahl", preis: 640, quelle: "Metallbau Regional" },
  ],
  Fassade: [
    { bezeichnung: "Fassadenfarbe Silikonharz", preis: 9, quelle: "Caparol (pro m²)" },
    { bezeichnung: "Holzverschalung Lärche sägerau", preis: 48, quelle: "Holzland (pro m²)" },
    { bezeichnung: "Hausnummer-Leuchte Edelstahl", preis: 180, quelle: "Konstsmide" },
  ],
  Wohnzimmer: [
    { bezeichnung: "Sofa 3-Sitzer Bouclé", preis: 2490, quelle: "Rolf Benz" },
    { bezeichnung: "Sideboard Eiche geölt", preis: 1450, quelle: "Tischlerei intern" },
    { bezeichnung: "Eichenparkett Landhausdiele", preis: 78, quelle: "Parkett Direkt (pro m²)" },
    { bezeichnung: "Stehleuchte Messing", preis: 320, quelle: "Gubi" },
  ],
};

const ARBEITEN: Record<string, { bezeichnung: string; aufwand: string; kosten: number }[]> = {
  Badezimmer: [
    { bezeichnung: "Demontage Altbestand & Entsorgung", aufwand: "1,5 Tage", kosten: 890 },
    { bezeichnung: "Sanitärinstallation anpassen", aufwand: "2 Tage", kosten: 1650 },
    { bezeichnung: "Abdichtung & Fliesenarbeiten", aufwand: "3 Tage", kosten: 2400 },
    { bezeichnung: "Elektro: Spots und Spiegelanschluss", aufwand: "0,5 Tage", kosten: 480 },
  ],
  Küche: [
    { bezeichnung: "Aufmaß & Planung", aufwand: "0,5 Tage", kosten: 350 },
    { bezeichnung: "Demontage alte Küche", aufwand: "1 Tag", kosten: 620 },
    { bezeichnung: "Montage Möbel & Geräte", aufwand: "2,5 Tage", kosten: 1980 },
    { bezeichnung: "Anschlüsse Wasser/Strom", aufwand: "1 Tag", kosten: 740 },
  ],
  Terrasse: [
    { bezeichnung: "Untergrund vorbereiten & Punktfundamente", aufwand: "2 Tage", kosten: 1450 },
    { bezeichnung: "Dielenverlegung", aufwand: "2 Tage", kosten: 1680 },
    { bezeichnung: "Abschlussleisten & Reinigung", aufwand: "0,5 Tage", kosten: 320 },
  ],
  Garten: [
    { bezeichnung: "Erdarbeiten & Modellierung", aufwand: "2 Tage", kosten: 1580 },
    { bezeichnung: "Wegebau & Pflasterung", aufwand: "2 Tage", kosten: 1720 },
    { bezeichnung: "Pflanzarbeiten", aufwand: "1 Tag", kosten: 690 },
  ],
  Fassade: [
    { bezeichnung: "Gerüststellung", aufwand: "1 Tag", kosten: 1200 },
    { bezeichnung: "Untergrundvorbereitung", aufwand: "1,5 Tage", kosten: 940 },
    { bezeichnung: "Anstrich / Verschalung", aufwand: "3 Tage", kosten: 2600 },
  ],
  Wohnzimmer: [
    { bezeichnung: "Malerarbeiten Wände & Decke", aufwand: "2 Tage", kosten: 1240 },
    { bezeichnung: "Bodenverlegung inkl. Sockelleisten", aufwand: "1,5 Tage", kosten: 1380 },
    { bezeichnung: "Möbelmontage & Feinjustage", aufwand: "0,5 Tage", kosten: 420 },
  ],
};

export function kaufobjekteFor(kategorie: string): Kaufobjekt[] {
  const list = OBJEKTE[kategorie] ?? OBJEKTE["Wohnzimmer"]!;
  return list.map((o, i) => ({ id: `ko-${kategorie}-${i}`, ...o }));
}

export function arbeitenFor(kategorie: string): Arbeit[] {
  const list = ARBEITEN[kategorie] ?? ARBEITEN["Wohnzimmer"]!;
  return list.map((a, i) => ({ id: `ar-${kategorie}-${i}`, ...a }));
}
