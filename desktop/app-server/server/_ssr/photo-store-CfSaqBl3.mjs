import { n as istUuid } from "./utils-Bl4ZjpoY.mjs";
import { b as supabase, h as offlineVerfuegbar, t as DATEN_GEAENDERT, y as speicher } from "./client-DWPO6PvW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/photo-store-CfSaqBl3.js
var BUCKET = "baustelle";
var EVENT = "handwerkos:photos-changed";
/** Gültigkeit der Anzeige-Links in Sekunden. */
var LINK_GUELTIG = 3600;
/** Lokale Kopien der Fotos (PC-App, offline). Schlüssel: "<bucket>/<pfad>". */
var lokaleUrls = /* @__PURE__ */ new Map();
var MAX_VORAB = 150;
async function lokaleUrl(pfad) {
	const schluessel = `${BUCKET}/${pfad}`;
	const vorhanden = lokaleUrls.get(schluessel);
	if (vorhanden) return vorhanden;
	if (!offlineVerfuegbar()) return null;
	const blob = await speicher.lesen("bilder", schluessel).catch(() => void 0);
	if (!blob) return null;
	const url = URL.createObjectURL(blob);
	lokaleUrls.set(schluessel, url);
	return url;
}
/** Lädt angezeigte Fotos im Hintergrund in den lokalen Speicher (für offline). */
function vorabLaden(links) {
	if (!offlineVerfuegbar()) return;
	(async () => {
		for (const { pfad, url } of links.slice(0, MAX_VORAB)) {
			const schluessel = `${BUCKET}/${pfad}`;
			if (lokaleUrls.has(schluessel)) continue;
			if (await speicher.lesen("bilder", schluessel).catch(() => void 0)) continue;
			try {
				const res = await fetch(url);
				if (res.ok) await speicher.schreiben("bilder", await res.blob(), schluessel);
			} catch {
				return;
			}
		}
	})();
}
async function mitLinks(rows) {
	if (rows.length === 0) return [];
	const lokal = /* @__PURE__ */ new Map();
	await Promise.all(rows.map(async (r) => {
		const u = await lokaleUrl(r.speicherpfad);
		if (u) lokal.set(r.speicherpfad, u);
	}));
	const fehlend = rows.map((r) => r.speicherpfad).filter((p) => !lokal.has(p));
	const links = /* @__PURE__ */ new Map();
	if (fehlend.length > 0) {
		const { data, error } = await supabase.storage.from(BUCKET).createSignedUrls(fehlend, LINK_GUELTIG);
		if (!error) {
			for (const d of data ?? []) if (d.path && d.signedUrl) links.set(d.path, d.signedUrl);
			vorabLaden([...links].map(([pfad, url]) => ({
				pfad,
				url
			})));
		} else if (lokal.size === 0 && !offlineVerfuegbar()) throw error;
	}
	return rows.map((r) => ({
		id: r.id,
		orderId: r.auftrag_ref,
		orderNr: r.auftrag_nr,
		projectName: r.projekt_name,
		createdBy: r.erstellt_von_name,
		takenAt: r.aufgenommen_am,
		location: r.standort ?? null,
		note: r.notiz,
		path: r.speicherpfad,
		url: lokal.get(r.speicherpfad) ?? links.get(r.speicherpfad) ?? ""
	}));
}
async function loadPhotos(limit = 60) {
	const { data, error } = await supabase.from("fotos").select("*").order("aufgenommen_am", { ascending: false }).limit(limit);
	if (error) throw error;
	return mitLinks(data ?? []);
}
async function photosForOrder(orderId) {
	const { data, error } = await supabase.from("fotos").select("*").eq("auftrag_ref", orderId).order("aufgenommen_am", { ascending: false });
	if (error) throw error;
	return mitLinks(data ?? []);
}
/** Lädt das Foto hoch und legt den Eintrag an. Wirft bei Fehlern. */
async function savePhoto(betriebId, foto) {
	const id = crypto.randomUUID();
	const pfad = `${betriebId}/fotos/${id}.jpg`;
	const { error: upErr } = await supabase.storage.from(BUCKET).upload(pfad, foto.bild, {
		contentType: "image/jpeg",
		upsert: false
	});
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
		standort: foto.location ?? null,
		notiz: foto.note,
		speicherpfad: pfad
	});
	if (error) {
		await supabase.storage.from(BUCKET).remove([pfad]);
		throw error;
	}
	window.dispatchEvent(new CustomEvent(EVENT));
}
async function deletePhoto(photo) {
	const { error } = await supabase.from("fotos").delete().eq("id", photo.id);
	if (error) throw error;
	await supabase.storage.from(BUCKET).remove([photo.path]);
	window.dispatchEvent(new CustomEvent(EVENT));
}
function subscribePhotos(listener) {
	if (typeof window === "undefined") return () => void 0;
	window.addEventListener(EVENT, listener);
	window.addEventListener(DATEN_GEAENDERT, listener);
	return () => {
		window.removeEventListener(EVENT, listener);
		window.removeEventListener(DATEN_GEAENDERT, listener);
	};
}
/** Skaliert und komprimiert eine Bilddatei zu einer Data-URL (Vorschau). */
function fileToDataUrl(file, maxSize = 1600) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onerror = () => reject(/* @__PURE__ */ new Error("Bild konnte nicht gelesen werden."));
		reader.onload = () => {
			const src = String(reader.result);
			const img = new Image();
			img.onerror = () => reject(/* @__PURE__ */ new Error("Bildformat wird nicht unterstützt."));
			img.onload = () => {
				const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
				const w = Math.round(img.width * scale);
				const h = Math.round(img.height * scale);
				const canvas = document.createElement("canvas");
				canvas.width = w;
				canvas.height = h;
				const ctx = canvas.getContext("2d");
				if (!ctx) return reject(/* @__PURE__ */ new Error("Bild konnte nicht verarbeitet werden."));
				ctx.drawImage(img, 0, 0, w, h);
				resolve(canvas.toDataURL("image/jpeg", .82));
			};
			img.src = src;
		};
		reader.readAsDataURL(file);
	});
}
async function dataUrlToBlob(dataUrl) {
	return (await fetch(dataUrl)).blob();
}
//#endregion
export { photosForOrder as a, loadPhotos as i, deletePhoto as n, savePhoto as o, fileToDataUrl as r, subscribePhotos as s, dataUrlToBlob as t };
