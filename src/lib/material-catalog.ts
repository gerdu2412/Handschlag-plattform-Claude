export type StockItem = {
  product: string;
  unit: string;
  qty: number;
  location: string;
  updatedAt: string;
};

export type StoreOffer = {
  store: string;
  address: string;
  distanceKm: number;
  price: number;
  availability: string;
  offerUrl: string;
};

/** Firmenlager (Demo-Bestände) */
export const companyStock: StockItem[] = [
  { product: "Kupferrohr 22 mm", unit: "m", qty: 48, location: "Lager Halle A · Regal 3", updatedAt: "Heute, 06:40" },
  { product: "Kupferrohr 28 mm", unit: "m", qty: 6, location: "Lager Halle A · Regal 3", updatedAt: "Heute, 06:40" },
  { product: "Pressfitting T-Stück", unit: "Stk", qty: 120, location: "Lager Halle A · Kleinteile", updatedAt: "Gestern" },
  { product: "Filterset G4", unit: "Set", qty: 9, location: "Servicewagen 2", updatedAt: "Gestern" },
  { product: "Umwälzpumpe Ersatz", unit: "Stk", qty: 2, location: "Lager Halle B", updatedAt: "04.08." },
  { product: "NYM-J 5x6", unit: "m", qty: 0, location: "Lager Halle B", updatedAt: "01.08." },
  { product: "Wallbox 11 kW", unit: "Stk", qty: 0, location: "Lager Halle B", updatedAt: "01.08." },
  { product: "Pufferspeicher 800 l", unit: "Stk", qty: 0, location: "Lager Außenfläche", updatedAt: "28.07." },
];

/** Baumärkte / Großhändler im Umkreis (Demo) */
const baseStores = [
  {
    store: "Bauhaus Lindau",
    address: "Robert-Bosch-Str. 4, 88131 Lindau",
    distanceKm: 3.2,
    availability: "Auf Lager – Abholung heute",
  },
  {
    store: "OBI Bregenz",
    address: "Josef-Huter-Str. 8, 6900 Bregenz",
    distanceKm: 11.8,
    availability: "Auf Lager – 2 Stk",
  },
  {
    store: "GC Gruppe Fachhandel Wangen",
    address: "Industriestr. 22, 88239 Wangen",
    distanceKm: 21.4,
    availability: "Bestellware – morgen abholbereit",
  },
];

function priceFor(query: string, index: number) {
  const seed = [...query.toLowerCase()].reduce((a, c) => a + c.charCodeAt(0), 0);
  const base = 12 + (seed % 240);
  return Math.round((base * (1 + index * 0.07)) * 100) / 100;
}

export function findStock(query: string): StockItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return companyStock.filter((s) => s.product.toLowerCase().includes(q));
}

export function findStoreOffers(query: string): StoreOffer[] {
  const q = query.trim();
  if (!q) return [];
  return baseStores.map((s, i) => ({
    ...s,
    price: priceFor(q, i),
    offerUrl: `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(q + " " + s.store)}`,
  }));
}

export function navigationUrl(address: string) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
}

/* ---- vorgemerkte Materialien je Auftrag ---- */

export type MaterialRequest = {
  id: string;
  orderId: string;
  product: string;
  qty: string;
  source: string;
  price?: number;
  offerUrl?: string;
  createdAt: string;
};

const KEY = "wp_material_requests";
const EVENT = "wp-material-requests-changed";

export function loadMaterialRequests(): MaterialRequest[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "[]") as MaterialRequest[];
  } catch {
    return [];
  }
}

export function saveMaterialRequest(req: Omit<MaterialRequest, "id" | "createdAt">) {
  const all = loadMaterialRequests();
  const entry: MaterialRequest = {
    ...req,
    id: `mr_${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  window.localStorage.setItem(KEY, JSON.stringify([entry, ...all]));
  window.dispatchEvent(new CustomEvent(EVENT));
  return entry;
}

export function subscribeMaterialRequests(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}
