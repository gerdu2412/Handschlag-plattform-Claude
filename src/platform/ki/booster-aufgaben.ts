// KI-Aufgaben des Verkaufsmoduls (Kreativ-Booster). Aufruf über /api/ki.

import { obj, str } from "./buero-aufgaben";

export type Verkaufstext = {
  ueberschrift: string;
  text: string;
  argumente: string[];
  rueckfragen: string[];
};

export type BoosterEingaben = {
  "write-sales-text": {
    projekt: string;
    gewerk: string;
    stil: string;
    material: string;
    palette: string;
    budget: number;
    bemerkung: string;
    kunde: string;
  };
};

export type BoosterErgebnisse = {
  "write-sales-text": Verkaufstext;
};

export type BoosterAufgabe = keyof BoosterEingaben;

type Definition<K extends BoosterAufgabe> = {
  system: string;
  nachricht: (e: unknown) => string | null;
  pruefe: (raw: unknown) => BoosterErgebnisse[K] | null;
};

const liste = (v: unknown, max: number) =>
  (Array.isArray(v) ? v : [])
    .map((x) => str(x, 300))
    .filter(Boolean)
    .slice(0, max);

export const BOOSTER_AUFGABEN: { [K in BoosterAufgabe]: Definition<K> } = {
  "write-sales-text": {
    system: `Du hilfst einem Handwerksbetrieb im Verkaufsgespräch beim Kunden.
Schreibe zu einer Visualisierung einen kurzen, ehrlichen Verkaufstext in Sie-Form.
Keine Superlative, keine erfundenen Eigenschaften, Preise, Garantien oder Lieferzeiten.
Nur was aus Projekt, Stil, Material und Bemerkung hervorgeht.
Antworte ausschließlich mit JSON:
{"ueberschrift":"max. 8 Wörter","text":"3-4 Sätze","argumente":["3-5 kurze Nutzenargumente"],"rueckfragen":["2-3 Fragen an den Kunden, um das Angebot zu präzisieren"]}
Deutsch.`,
    nachricht: (e) => {
      const o = obj(e);
      if (!o || !str(o["projekt"])) return null;
      const budget = typeof o["budget"] === "number" && o["budget"] > 0 ? o["budget"] : 0;
      return [
        `Projekt: ${str(o["projekt"], 200)}`,
        `Gewerk: ${str(o["gewerk"], 100)}`,
        `Kunde: ${str(o["kunde"], 200)}`,
        `Stil: ${str(o["stil"], 100)}`,
        `Material: ${str(o["material"], 100)}`,
        `Farbwelt: ${str(o["palette"], 100)}`,
        budget ? `Budgetrahmen des Kunden: ${budget} EUR` : "",
        str(o["bemerkung"]) ? `Bemerkung: ${str(o["bemerkung"], 1000)}` : "",
      ]
        .filter(Boolean)
        .join("\n");
    },
    pruefe: (raw) => {
      const o = obj(raw);
      const text = str(o?.["text"], 1500);
      if (!o || !text) return null;
      return {
        ueberschrift: str(o["ueberschrift"], 120),
        text,
        argumente: liste(o["argumente"], 6),
        rueckfragen: liste(o["rueckfragen"], 4),
      };
    },
  },
};
