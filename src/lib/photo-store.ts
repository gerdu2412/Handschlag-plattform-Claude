// Baustellenfotos: Datei im privaten Storage-Bucket "baustelle"
// (<betrieb_id>/fotos/<id>.jpg), Metadaten in der Tabelle fotos.

import { supabase } from "@/integrations/supabase/client";
import { DATEN_GEAENDERT } from "@/platform/offline/zustand";
import { offlineVerfuegbar, speicher } from "@/platform/offline/speicher";
import { istUuid } from "@/lib/utils";
import type { Database, Json } from "@/integrations/supabase/types";
import type { GeoPoint } from "./voice-store";

const BUCKET = "baustelle";
const EVENT = "handwerkos:photos-changed";
/** Gültigkeit der Anzeige-Links in Sekunden. */
const LINK_GUELTIG = 60 * 60;

export type SitePhoto = {
  id: string;
  orderId: string;
  orderNr: string;
  projectName: string;
  createdBy: string;
  takenAt: string;
  location: GeoPoint | null;
  note: string;
  /** Pfad im Storage-Bucket. */
  path: string;
  /** Zeitlich begrenzter Link zur Anzeige. */
  url: string;
};

export type NeuesFoto = Omit<SitePhoto, "id" | "path" | "url"> & { bild: Blob };

type Row = Database["public"]["Tables"]["fotos"]["Row"];

/** Lokale Kopien der Fotos (PC-App, offline). Schlüssel: "<bucket>/<pfad>". */
const lokaleUrls = new Map<string, string>();
const MAX_VORAB = 150;

async function lokaleUrl(pfad: string): Promise<string | null> {
  const schluessel = `${BUCKET}/${pfad}`;
  const vorhanden = lokaleUrls.get(schluessel);
  if (vorhanden) return vorhanden;
  if (!offlineVerfuegbar()) return null;
  const blob = await speicher.lesen<Blob>("bilder", schluessel).catch(() => undefined);
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  lokaleUrls.set(schluessel, url);
  return url;
}

/** Lädt angezeigte Fotos im Hintergrund in den lokalen Speicher (für offline). */
function vorabLaden(links: { pfad: string; url: string }[]) {
  if (!offlineVerfuegbar()) return;
  void (async () => {
    for (const { pfad, url } of links.slice(0, MAX_VORAB)) {
      const schluessel = `${BUCKET}/${pfad}`;
      if (lokaleUrls.has(schluessel)) continue;
      const da = await speicher.lesen<Blob>("bilder", schluessel).catch(() => undefined);
      if (da) continue;
      try {
        const res = await fetch(url);
        if (res.ok) await speicher.schreiben("bilder", await res.blob(), schluessel);
      } catch {
        return; // Verbindung weg – beim nächsten Laden weiter
      }
    }
  })();
}

async function mitLinks(rows: Row[]): Promise<SitePhoto[]> {
  if (rows.length === 0) return [];
  const lokal = new Map<string, string>();
  await Promise.all(
    rows.map(async (r) => {
      const u = await lokaleUrl(r.speicherpfad);
      if (u) lokal.set(r.speicherpfad, u);
    }),
  );
  const fehlend = rows.map((r) => r.speicherpfad).filter((p) => !lokal.has(p));
  const links = new Map<string, string>();
  if (fehlend.length > 0) {
    const { data, error } = await supabase.storage
      .from(BUCKET)
      .createSignedUrls(fehlend, LINK_GUELTIG);
    // Ohne Verbindung: Fotos ohne lokale Kopie bleiben vorerst ohne Bild.
    if (!error) {
      for (const d of data ?? []) if (d.path && d.signedUrl) links.set(d.path, d.signedUrl);
      vorabLaden([...links].map(([pfad, url]) => ({ pfad, url })));
    } else if (lokal.size === 0 && !offlineVerfuegbar()) {
      throw error;
    }
  }
  return rows.map((r) => ({
    id: r.id,
    orderId: r.auftrag_ref,
    orderNr: r.auftrag_nr,
    projectName: r.projekt_name,
    createdBy: r.erstellt_von_name,
    takenAt: r.aufgenommen_am,
    location: (r.standort as GeoPoint | null) ?? null,
    note: r.notiz,
    path: r.speicherpfad,
    url: lokal.get(r.speicherpfad) ?? links.get(r.speicherpfad) ?? "",
  }));
}

export async function loadPhotos(limit = 60): Promise<SitePhoto[]> {
  const { data, error } = await supabase
    .from("fotos")
    .select("*")
    .order("aufgenommen_am", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return mitLinks(data ?? []);
}

export async function photosForOrder(orderId: string): Promise<SitePhoto[]> {
  const { data, error } = await supabase
    .from("fotos")
    .select("*")
    .eq("auftrag_ref", orderId)
    .order("aufgenommen_am", { ascending: false });
  if (error) throw error;
  return mitLinks(data ?? []);
}

/** Lädt das Foto hoch und legt den Eintrag an. Wirft bei Fehlern. */
export async function savePhoto(betriebId: string, foto: NeuesFoto): Promise<void> {
  const id = crypto.randomUUID();
  const pfad = `${betriebId}/fotos/${id}.jpg`;
  const { error: upErr } = await supabase.storage
    .from(BUCKET)
    .upload(pfad, foto.bild, { contentType: "image/jpeg", upsert: false });
  if (upErr) throw upErr;

  const { error } = await supabase.from("fotos").insert({
    id,
    betrieb_id: betriebId,
    auftrag_ref: foto.orderId,
    auftrag_id: istUuid(foto.orderId) ? foto.orderId : null,
    auftrag_nr: foto.orderNr,
    projekt_name: foto.projectName,
    erstellt_von_name: foto.createdBy,
    aufgenommen_am: foto.takenAt,
    standort: (foto.location as Json) ?? null,
    notiz: foto.note,
    speicherpfad: pfad,
  });
  if (error) {
    await supabase.storage.from(BUCKET).remove([pfad]);
    throw error;
  }
  window.dispatchEvent(new CustomEvent(EVENT));
}

export async function deletePhoto(photo: Pick<SitePhoto, "id" | "path">): Promise<void> {
  const { error } = await supabase.from("fotos").delete().eq("id", photo.id);
  if (error) throw error;
  await supabase.storage.from(BUCKET).remove([photo.path]);
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function subscribePhotos(listener: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener(EVENT, listener);
  window.addEventListener(DATEN_GEAENDERT, listener);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener(DATEN_GEAENDERT, listener);
  };
}

/** Skaliert und komprimiert eine Bilddatei zu einer Data-URL (Vorschau). */
export function fileToDataUrl(file: File, maxSize = 1600): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Bild konnte nicht gelesen werden."));
    reader.onload = () => {
      const src = String(reader.result);
      const img = new Image();
      img.onerror = () => reject(new Error("Bildformat wird nicht unterstützt."));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Bild konnte nicht verarbeitet werden."));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}
