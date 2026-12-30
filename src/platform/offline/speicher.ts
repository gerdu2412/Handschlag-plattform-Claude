// Kleiner IndexedDB-Speicher für den Offline-Betrieb der App.
//   antworten     – zuletzt geladene Antworten der Datenbank (Lesecache)
//   warteschlange – Änderungen, die noch zur Cloud übertragen werden müssen
//   bilder        – Baustellenfotos als Blob (Anzeige ohne Internet)
//   aufnahmen     – Sprachaufnahmen, die noch ausgewertet werden müssen
//   fehler        – Änderungen, die die Cloud abgelehnt hat

const DB_NAME = "handschlag-offline";
const DB_VERSION = 1;
export type Ablage = "antworten" | "warteschlange" | "bilder" | "aufnahmen" | "fehler";

let dbVersprechen: Promise<IDBDatabase> | null = null;

export function offlineVerfuegbar(): boolean {
  return typeof window !== "undefined" && typeof indexedDB !== "undefined";
}

function oeffnen(): Promise<IDBDatabase> {
  if (dbVersprechen) return dbVersprechen;
  dbVersprechen = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      db.createObjectStore("antworten");
      db.createObjectStore("warteschlange", { keyPath: "nr", autoIncrement: true });
      db.createObjectStore("bilder");
      db.createObjectStore("aufnahmen", { keyPath: "id" });
      db.createObjectStore("fehler", { keyPath: "nr", autoIncrement: true });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbVersprechen = null;
      reject(req.error ?? new Error("Lokaler Speicher nicht verfügbar"));
    };
  });
  return dbVersprechen;
}

function anfrage<T>(
  ablage: Ablage,
  modus: IDBTransactionMode,
  aktion: (s: IDBObjectStore) => IDBRequest,
): Promise<T> {
  return oeffnen().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(ablage, modus);
        const req = aktion(tx.objectStore(ablage));
        tx.oncomplete = () => resolve(req.result as T);
        tx.onerror = () => reject(tx.error ?? req.error);
        tx.onabort = () => reject(tx.error ?? new Error("Abgebrochen"));
      }),
  );
}

export const speicher = {
  lesen<T>(ablage: Ablage, schluessel: IDBValidKey): Promise<T | undefined> {
    return anfrage<T | undefined>(ablage, "readonly", (s) => s.get(schluessel));
  },
  schreiben(ablage: Ablage, wert: unknown, schluessel?: IDBValidKey): Promise<IDBValidKey> {
    return anfrage<IDBValidKey>(ablage, "readwrite", (s) =>
      schluessel === undefined ? s.put(wert) : s.put(wert, schluessel),
    );
  },
  loeschen(ablage: Ablage, schluessel: IDBValidKey): Promise<void> {
    return anfrage<void>(ablage, "readwrite", (s) => s.delete(schluessel));
  },
  alle<T>(ablage: Ablage): Promise<T[]> {
    return anfrage<T[]>(ablage, "readonly", (s) => s.getAll());
  },
  schluessel(ablage: Ablage): Promise<IDBValidKey[]> {
    return anfrage<IDBValidKey[]>(ablage, "readonly", (s) => s.getAllKeys());
  },
  anzahl(ablage: Ablage): Promise<number> {
    return anfrage<number>(ablage, "readonly", (s) => s.count());
  },
};
