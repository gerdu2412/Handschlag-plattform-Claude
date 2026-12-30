// Legt noch nicht übertragene Änderungen über gelesene Daten, damit die App
// offline sofort zeigt, was erfasst wurde. Versteht die einfachen
// PostgREST-Filter, die die App verwendet (eq, neq, is, in, not.…).

export type Zeile = Record<string, unknown>;

export type Aenderung = {
  tabelle: string;
  /** "aufgabe": Haken einer Auftragsaufgabe (zeilen[0] = { aufgabe, erledigt }). */
  art: "insert" | "update" | "delete" | "aufgabe";
  /** Filter der Änderung (bei update/delete), z. B. id=eq.… */
  filter: [string, string][];
  /** Neue Zeilen (insert) oder geänderte Felder (update). */
  zeilen: Zeile[];
};

const KEINE_FILTER = new Set(["select", "order", "limit", "offset", "on_conflict", "columns"]);

export function filterAusUrl(url: URL): [string, string][] {
  const f: [string, string][] = [];
  url.searchParams.forEach((wert, schluessel) => {
    if (!KEINE_FILTER.has(schluessel)) f.push([schluessel, wert]);
  });
  return f;
}

function text(v: unknown): string {
  if (v === null || v === undefined) return "null";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

/** Prüft einen Filterausdruck; null = unbekannter Operator. */
function pruefe(wert: unknown, ausdruck: string): boolean | null {
  if (ausdruck.startsWith("not.")) {
    const r = pruefe(wert, ausdruck.slice(4));
    return r === null ? null : !r;
  }
  const punkt = ausdruck.indexOf(".");
  if (punkt < 0) return null;
  const op = ausdruck.slice(0, punkt);
  const arg = ausdruck.slice(punkt + 1);
  switch (op) {
    case "eq":
      return text(wert) === arg;
    case "neq":
      return text(wert) !== arg;
    case "is":
      if (arg === "null") return wert === null || wert === undefined;
      if (arg === "true") return wert === true;
      if (arg === "false") return wert === false;
      return null;
    case "in": {
      const liste = arg
        .replace(/^\(/, "")
        .replace(/\)$/, "")
        .split(",")
        .map((s) => s.replace(/^"|"$/g, ""));
      return liste.includes(text(wert));
    }
    case "gt":
    case "gte":
    case "lt":
    case "lte": {
      if (wert === null || wert === undefined) return false;
      const a = text(wert);
      const v = a < arg ? -1 : a > arg ? 1 : 0;
      return op === "gt" ? v > 0 : op === "gte" ? v >= 0 : op === "lt" ? v < 0 : v <= 0;
    }
    default:
      return null;
  }
}

/** true nur, wenn alle Filter sicher erfüllt sind. */
export function passt(zeile: Zeile, filter: [string, string][]): boolean {
  for (const [spalte, ausdruck] of filter) {
    if (spalte === "or" || spalte === "and") return false;
    if (pruefe(zeile[spalte], ausdruck) !== true) return false;
  }
  return true;
}

function sortiere(zeilen: Zeile[], order: string | null): Zeile[] {
  if (!order) return zeilen;
  const [spalte, richtung] = order.split(",")[0]!.split(".");
  if (!spalte) return zeilen;
  const absteigend = richtung === "desc";
  return [...zeilen].sort((a, b) => {
    const x = a[spalte];
    const y = b[spalte];
    if (x === y) return 0;
    if (x === null || x === undefined) return 1;
    if (y === null || y === undefined) return -1;
    const v = text(x) < text(y) ? -1 : 1;
    return absteigend ? -v : v;
  });
}

/**
 * Wendet ausstehende Änderungen auf ein Leseergebnis an.
 * `daten` ist ein Array (Liste) oder ein Objekt/null (single/maybeSingle).
 */
export function ueberlagere(
  url: URL,
  tabelle: string,
  daten: unknown,
  aenderungen: Aenderung[],
): { daten: unknown; geaendert: boolean } {
  const relevant = aenderungen.filter((a) => a.tabelle === tabelle);
  if (relevant.length === 0) return { daten, geaendert: false };
  const filter = filterAusUrl(url);
  const einzeln = !Array.isArray(daten);
  let zeilen: Zeile[] = einzeln ? (daten ? [daten as Zeile] : []) : [...(daten as Zeile[])];

  for (const a of relevant) {
    if (a.art === "insert") {
      for (const neu of a.zeilen) {
        const i = zeilen.findIndex((z) => z["id"] !== undefined && z["id"] === neu["id"]);
        if (i >= 0) zeilen[i] = { ...zeilen[i], ...neu };
        else if (passt(neu, filter)) zeilen.unshift(neu);
      }
    } else if (a.art === "update") {
      const felder = a.zeilen[0] ?? {};
      zeilen = zeilen.map((z) => (passt(z, a.filter) ? { ...z, ...felder } : z));
    } else if (a.art === "aufgabe") {
      const { aufgabe, erledigt } = (a.zeilen[0] ?? {}) as { aufgabe?: string; erledigt?: boolean };
      zeilen = zeilen.map((z) => {
        if (!passt(z, a.filter) || !Array.isArray(z["aufgaben"])) return z;
        const aufgaben = (z["aufgaben"] as Zeile[]).map((t) =>
          t["id"] === aufgabe ? { ...t, erledigt: !!erledigt } : t,
        );
        return { ...z, aufgaben };
      });
    } else {
      zeilen = zeilen.filter((z) => !passt(z, a.filter));
    }
  }

  zeilen = sortiere(zeilen, url.searchParams.get("order"));
  const limit = Number(url.searchParams.get("limit"));
  if (limit > 0) zeilen = zeilen.slice(0, limit);
  return { daten: einzeln ? (zeilen[0] ?? null) : zeilen, geaendert: true };
}
