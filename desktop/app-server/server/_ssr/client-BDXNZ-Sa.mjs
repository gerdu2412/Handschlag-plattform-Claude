import { r as __exportAll } from "../_runtime.mjs";
import { i as __exportAll$1 } from "./server-PB3xX7Ij.mjs";
import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
// node_modules/.nitro/vite/services/ssr/assets/client-BDXNZ-Sa.js
var client_BDXNZ_Sa_exports = /* @__PURE__ */ __exportAll({ t: () => client_exports });
var RESULT = "lovable-preview-auth:result";
function readBrokerReply(data, requestId) {
	if (typeof data !== "object" || data === null) return null;
	if (!("type" in data) || data.type !== RESULT) return null;
	if (!("requestId" in data) || data.requestId !== requestId) return null;
	return {
		ok: "ok" in data && Boolean(data.ok),
		value: "value" in data && typeof data.value === "string" ? data.value : null
	};
}
/** Undefined when the browser blocks storage, so Supabase keeps the session in memory. */
function safeLocalStorage() {
	try {
		const storage = localStorage;
		storage.getItem("__lovable_storage_probe__");
		return storage;
	} catch {
		return;
	}
}
/**
* On a Lovable preview surface, broker the auth session to the editor over
* postMessage so the project's preview surfaces share one login; else localStorage.
*/
function brokeredPreviewStorage() {
	if (typeof window === "undefined") return void 0;
	const host = location.hostname;
	const onPreviewZone = [
		"lovableproject.com",
		"lovableproject-dev.com",
		"lovable.app",
		"gpt-eng.com",
		"gptengineer.run"
	].some((z) => host === z || host.endsWith("." + z));
	const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
	const projectId = onPreviewZone ? new RegExp("^(?:id-preview(?:-[a-z0-9]+)?|project)--(" + UUID + ")(?:-dev)?(?=\\.|$)", "i").exec(host)?.[1] ?? new RegExp("^live--(" + UUID + ")(?:-thr_[a-z0-9]+)?(?=\\.|$)", "i").exec(host)?.[1] ?? new RegExp("^(" + UUID + ")(?=[.-])", "i").exec(host)?.[1] : void 0;
	const parentWindow = window.parent;
	if (!projectId || !(parentWindow !== null && parentWindow !== window)) return safeLocalStorage();
	const dev = host.endsWith(".lovableproject-dev.com") || host.endsWith(".gpt-eng.com");
	const EDITOR = dev ? /^https:\/\/([a-z0-9-]+\.)*(lovable\.dev|gptengineer\.app)$|^http:\/\/localhost:3000$/ : /^https:\/\/([a-z0-9-]+\.)*(lovable\.dev|gptengineer\.app)$/;
	const ancestor = location.ancestorOrigins?.[0] ?? (document.referrer ? new URL(document.referrer).origin : "");
	const editorOrigins = ancestor && EDITOR.test(ancestor) ? [ancestor] : dev ? ["https://lovable.dev", "http://localhost:3000"] : ["https://lovable.dev"];
	const TIMEOUT = 2e3;
	const newId = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
	const request = (type, key, value) => new Promise((resolve) => {
		const requestId = newId();
		let done = false;
		const finish = (reply) => {
			if (done) return;
			done = true;
			clearTimeout(timer);
			window.removeEventListener("message", onMessage);
			resolve(reply);
		};
		const onMessage = (e) => {
			if (!editorOrigins.includes(e.origin)) return;
			const reply = readBrokerReply(e.data, requestId);
			if (reply) finish(reply);
		};
		window.addEventListener("message", onMessage);
		const timer = setTimeout(() => {
			finish(null);
		}, TIMEOUT);
		const msg = {
			type,
			requestId,
			projectId,
			key
		};
		if (value !== void 0) msg.value = value;
		for (const origin of editorOrigins) window.parent.postMessage(msg, origin);
	});
	let firstGet = true;
	const RETRY_DELAY = 250;
	const readLocal = (key) => {
		try {
			return localStorage.getItem(key);
		} catch {
			return;
		}
	};
	return {
		getItem: async (key) => {
			const local = readLocal(key);
			let res = await request("lovable-preview-auth:get", key, local ?? void 0);
			if (!res && firstGet) {
				await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));
				res = await request("lovable-preview-auth:get", key, local ?? void 0);
			}
			firstGet = false;
			if (res?.ok && res.value !== null) {
				if (res.value === "") {
					if (local !== void 0 && readLocal(key) === local) try {
						localStorage.removeItem(key);
					} catch {}
					return null;
				}
				if (local === null && readLocal(key) === null) try {
					localStorage.setItem(key, res.value);
				} catch {}
				return res.value;
			}
			return readLocal(key) ?? null;
		},
		setItem: (key, value) => {
			try {
				localStorage.setItem(key, value);
			} catch {}
			return request("lovable-preview-auth:set", key, value).then((res) => {
				if (res?.ok && res.value !== null && readLocal(key) === value) try {
					if (res.value === "") localStorage.removeItem(key);
					else localStorage.setItem(key, res.value);
				} catch {}
			});
		},
		removeItem: (key) => {
			const local = readLocal(key);
			try {
				localStorage.removeItem(key);
			} catch {}
			return request("lovable-preview-auth:remove", key, local ?? void 0).then(() => {});
		}
	};
}
var DB_NAME = "handschlag-offline";
var DB_VERSION = 1;
var dbVersprechen = null;
function offlineVerfuegbar() {
	return typeof window !== "undefined" && typeof indexedDB !== "undefined";
}
function oeffnen() {
	if (dbVersprechen) return dbVersprechen;
	dbVersprechen = new Promise((resolve, reject) => {
		const req = indexedDB.open(DB_NAME, DB_VERSION);
		req.onupgradeneeded = () => {
			const db = req.result;
			db.createObjectStore("antworten");
			db.createObjectStore("warteschlange", {
				keyPath: "nr",
				autoIncrement: true
			});
			db.createObjectStore("bilder");
			db.createObjectStore("aufnahmen", { keyPath: "id" });
			db.createObjectStore("fehler", {
				keyPath: "nr",
				autoIncrement: true
			});
		};
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => {
			dbVersprechen = null;
			reject(req.error ?? /* @__PURE__ */ new Error("Lokaler Speicher nicht verfügbar"));
		};
	});
	return dbVersprechen;
}
function anfrage(ablage, modus, aktion) {
	return oeffnen().then((db) => new Promise((resolve, reject) => {
		const tx = db.transaction(ablage, modus);
		const req = aktion(tx.objectStore(ablage));
		tx.oncomplete = () => resolve(req.result);
		tx.onerror = () => reject(tx.error ?? req.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Abgebrochen"));
	}));
}
var speicher = {
	lesen(ablage, schluessel) {
		return anfrage(ablage, "readonly", (s) => s.get(schluessel));
	},
	schreiben(ablage, wert, schluessel) {
		return anfrage(ablage, "readwrite", (s) => schluessel === void 0 ? s.put(wert) : s.put(wert, schluessel));
	},
	loeschen(ablage, schluessel) {
		return anfrage(ablage, "readwrite", (s) => s.delete(schluessel));
	},
	alle(ablage) {
		return anfrage(ablage, "readonly", (s) => s.getAll());
	},
	schluessel(ablage) {
		return anfrage(ablage, "readonly", (s) => s.getAllKeys());
	},
	anzahl(ablage) {
		return anfrage(ablage, "readonly", (s) => s.count());
	}
};
var KEINE_FILTER = /* @__PURE__ */ new Set([
	"select",
	"order",
	"limit",
	"offset",
	"on_conflict",
	"columns"
]);
function filterAusUrl(url) {
	const f = [];
	url.searchParams.forEach((wert, schluessel) => {
		if (!KEINE_FILTER.has(schluessel)) f.push([schluessel, wert]);
	});
	return f;
}
function text(v) {
	if (v === null || v === void 0) return "null";
	if (typeof v === "object") return JSON.stringify(v);
	return String(v);
}
/** Prüft einen Filterausdruck; null = unbekannter Operator. */
function pruefe(wert, ausdruck) {
	if (ausdruck.startsWith("not.")) {
		const r = pruefe(wert, ausdruck.slice(4));
		return r === null ? null : !r;
	}
	const punkt = ausdruck.indexOf(".");
	if (punkt < 0) return null;
	const op = ausdruck.slice(0, punkt);
	const arg = ausdruck.slice(punkt + 1);
	switch (op) {
		case "eq": return text(wert) === arg;
		case "neq": return text(wert) !== arg;
		case "is":
			if (arg === "null") return wert === null || wert === void 0;
			if (arg === "true") return wert === true;
			if (arg === "false") return wert === false;
			return null;
		case "in": return arg.replace(/^\(/, "").replace(/\)$/, "").split(",").map((s) => s.replace(/^"|"$/g, "")).includes(text(wert));
		case "gt":
		case "gte":
		case "lt":
		case "lte": {
			if (wert === null || wert === void 0) return false;
			const a = text(wert);
			const v = a < arg ? -1 : a > arg ? 1 : 0;
			return op === "gt" ? v > 0 : op === "gte" ? v >= 0 : op === "lt" ? v < 0 : v <= 0;
		}
		default: return null;
	}
}
/** true nur, wenn alle Filter sicher erfüllt sind. */
function passt(zeile, filter) {
	for (const [spalte, ausdruck] of filter) {
		if (spalte === "or" || spalte === "and") return false;
		if (pruefe(zeile[spalte], ausdruck) !== true) return false;
	}
	return true;
}
function sortiere(zeilen, order) {
	if (!order) return zeilen;
	const [spalte, richtung] = order.split(",")[0].split(".");
	if (!spalte) return zeilen;
	const absteigend = richtung === "desc";
	return [...zeilen].sort((a, b) => {
		const x = a[spalte];
		const y = b[spalte];
		if (x === y) return 0;
		if (x === null || x === void 0) return 1;
		if (y === null || y === void 0) return -1;
		const v = text(x) < text(y) ? -1 : 1;
		return absteigend ? -v : v;
	});
}
/**
* Wendet ausstehende Änderungen auf ein Leseergebnis an.
* `daten` ist ein Array (Liste) oder ein Objekt/null (single/maybeSingle).
*/
function ueberlagere(url, tabelle, daten, aenderungen) {
	const relevant = aenderungen.filter((a) => a.tabelle === tabelle);
	if (relevant.length === 0) return {
		daten,
		geaendert: false
	};
	const filter = filterAusUrl(url);
	const einzeln = !Array.isArray(daten);
	let zeilen = einzeln ? daten ? [daten] : [] : [...daten];
	for (const a of relevant) if (a.art === "insert") for (const neu of a.zeilen) {
		const i = zeilen.findIndex((z) => z["id"] !== void 0 && z["id"] === neu["id"]);
		if (i >= 0) zeilen[i] = {
			...zeilen[i],
			...neu
		};
		else if (passt(neu, filter)) zeilen.unshift(neu);
	}
	else if (a.art === "update") {
		const felder = a.zeilen[0] ?? {};
		zeilen = zeilen.map((z) => passt(z, a.filter) ? {
			...z,
			...felder
		} : z);
	} else if (a.art === "aufgabe") {
		const { aufgabe, erledigt } = a.zeilen[0] ?? {};
		zeilen = zeilen.map((z) => {
			if (!passt(z, a.filter) || !Array.isArray(z["aufgaben"])) return z;
			const aufgaben = z["aufgaben"].map((t) => t["id"] === aufgabe ? {
				...t,
				erledigt: !!erledigt
			} : t);
			return {
				...z,
				aufgaben
			};
		});
	} else zeilen = zeilen.filter((z) => !passt(z, a.filter));
	zeilen = sortiere(zeilen, url.searchParams.get("order"));
	const limit = Number(url.searchParams.get("limit"));
	if (limit > 0) zeilen = zeilen.slice(0, limit);
	return {
		daten: einzeln ? zeilen[0] ?? null : zeilen,
		geaendert: true
	};
}
var zustand = {
	online: typeof navigator === "undefined" ? true : navigator.onLine,
	ausstehend: 0,
	aufnahmen: 0,
	fehler: 0,
	abgleichLaeuft: false,
	letzterAbgleich: null
};
var hoerer = /* @__PURE__ */ new Set();
var wiederOnline = /* @__PURE__ */ new Set();
function offlineZustand() {
	return zustand;
}
function setzeZustand(teil) {
	const vorher = zustand;
	zustand = {
		...zustand,
		...teil
	};
	hoerer.forEach((h) => h());
	if (!vorher.online && zustand.online) wiederOnline.forEach((h) => h());
}
function abonniereZustand(h) {
	hoerer.add(h);
	return () => hoerer.delete(h);
}
/** Wird aufgerufen, sobald die Cloud nach einer Unterbrechung wieder erreichbar ist. */
function beiWiederOnline(h) {
	wiederOnline.add(h);
	return () => wiederOnline.delete(h);
}
function meldeOffline() {
	if (zustand.online) setzeZustand({ online: false });
}
function meldeOnline() {
	if (!zustand.online) setzeZustand({ online: true });
}
/** Ereignis, nach dem geladene Daten neu gelesen werden sollen. */
var DATEN_GEAENDERT = "handschlag:daten-geaendert";
function meldeDatenGeaendert() {
	if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(DATEN_GEAENDERT));
}
var OfflineFehler = class extends Error {
	constructor(message = "Keine Internetverbindung. Diese Funktion braucht Internet und ist offline nicht verfügbar.") {
		super(message);
		this.name = "OfflineFehler";
	}
};
var eintraege = [];
var geladen = null;
function warteschlangeLaden() {
	if (!geladen) geladen = Promise.all([speicher.alle("warteschlange"), speicher.anzahl("fehler")]).then(([liste, fehler]) => {
		eintraege = liste.sort((a, b) => (a.nr ?? 0) - (b.nr ?? 0));
		setzeZustand({
			ausstehend: eintraege.length,
			fehler
		});
	});
	return geladen;
}
function ausstehendeAenderungen() {
	return eintraege.flatMap((e) => e.aenderung ? [e.aenderung] : []);
}
function ausstehendeEintraege() {
	return [...eintraege];
}
async function einreihen(e) {
	await warteschlangeLaden();
	const nr = await speicher.schreiben("warteschlange", e);
	eintraege.push({
		...e,
		nr: Number(nr)
	});
	setzeZustand({ ausstehend: eintraege.length });
}
async function erledigt(e) {
	if (e.nr !== void 0) await speicher.loeschen("warteschlange", e.nr);
	eintraege = eintraege.filter((x) => x.nr !== e.nr);
	setzeZustand({ ausstehend: eintraege.length });
}
async function versuchGezaehlt(e) {
	e.versuche += 1;
	await speicher.schreiben("warteschlange", e);
}
async function abgelehnt(e, meldung) {
	const { nr: _nr, ...rest } = e;
	await speicher.schreiben("fehler", {
		...rest,
		meldung,
		abgelehnt: Date.now()
	});
	await erledigt(e);
	setzeZustand({ fehler: await speicher.anzahl("fehler") });
}
async function abgelehnteEintraege() {
	return speicher.alle("fehler");
}
async function abgelehnteVerwerfen() {
	const schluessel = await speicher.schluessel("fehler");
	await Promise.all(schluessel.map((k) => speicher.loeschen("fehler", k)));
	setzeZustand({ fehler: 0 });
}
/** RPCs, die offline vorgemerkt werden dürfen, und wie sie sich auswirken. */
var RPC_OFFLINE = {
	auftrag_status_setzen: (p) => ({
		tabelle: "auftraege",
		art: "update",
		filter: [["id", `eq.${String(p["_auftrag"])}`]],
		zeilen: [{ status: p["_status"] }]
	}),
	auftrag_aufgabe_setzen: (p) => ({
		tabelle: "auftraege",
		art: "aufgabe",
		filter: [["id", `eq.${String(p["_auftrag"])}`]],
		zeilen: [{
			aufgabe: p["_aufgabe"],
			erledigt: p["_erledigt"]
		}]
	})
};
/** Werte, die die Datenbank sonst selbst setzt – für die Offline-Anzeige. */
var STANDARDWERTE = {
	auftraege: {
		status: "Neu",
		nummer: "Nr. folgt",
		material: [],
		aufgaben: [],
		team: []
	},
	sprachprotokolle: { status: "entwurf" },
	anfragen: {
		eingang: "manuell",
		kategorie: "Sonstiges",
		prioritaet: "Mittel",
		status: "offen",
		erkannte_daten: []
	},
	angebote: {
		status: "entwurf",
		positionen: []
	},
	rechnungen: {
		status: "entwurf",
		positionen: [],
		offene_punkte: []
	},
	termine: {
		status: "geplant",
		art: "Kunde"
	}
};
var ZEITLIMIT_LESEN = 1e4;
var ZEITLIMIT_SCHREIBEN = 2e4;
var STORAGE_DIREKT = /* @__PURE__ */ new Set([
	"sign",
	"list",
	"public",
	"authenticated",
	"info",
	"move",
	"copy",
	"upload"
]);
/** Zuletzt gesehene Zeilen je Tabelle/id, um Antworten auf Änderungen zu vervollständigen. */
var bekannteZeilen = /* @__PURE__ */ new Map();
var Netzfehler = class extends Error {};
function benutzerAusToken(headers) {
	const teile = (headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").split(".");
	if (teile.length !== 3) return "anon";
	try {
		return JSON.parse(atob(teile[1].replace(/-/g, "+").replace(/_/g, "/"))).sub ?? "anon";
	} catch {
		return "anon";
	}
}
async function mitZeitlimit(innen, url, init, ms) {
	const ctrl = new AbortController();
	const aussen = init.signal;
	if (aussen?.aborted) throw new DOMException("Abgebrochen", "AbortError");
	const weiter = () => ctrl.abort();
	aussen?.addEventListener("abort", weiter);
	const uhr = setTimeout(() => ctrl.abort(), ms);
	try {
		return await innen(url, {
			...init,
			signal: ctrl.signal
		});
	} catch (e) {
		if (aussen?.aborted) throw e;
		throw new Netzfehler(e instanceof Error ? e.message : "Netzwerkfehler");
	} finally {
		clearTimeout(uhr);
		aussen?.removeEventListener("abort", weiter);
	}
}
function jsonAntwort(daten, status = 200, extra) {
	const headers = new Headers(extra);
	headers.set("content-type", "application/json; charset=utf-8");
	headers.set("x-handschlag-offline", "1");
	return new Response(daten === void 0 ? null : JSON.stringify(daten), {
		status,
		headers
	});
}
function leereAntwort(status) {
	return new Response(null, {
		status,
		headers: { "x-handschlag-offline": "1" }
	});
}
function merkeZeilen(tabelle, daten) {
	const liste = Array.isArray(daten) ? daten : daten ? [daten] : [];
	for (const z of liste) if (z && typeof z === "object" && typeof z["id"] === "string") bekannteZeilen.set(`${tabelle}:${z["id"]}`, {
		...bekannteZeilen.get(`${tabelle}:${z["id"]}`),
		...z
	});
}
function einzelObjektGewuenscht(headers) {
	return (headers.get("accept") ?? "").includes("vnd.pgrst.object");
}
function cacheSchluessel(methode, url, headers) {
	return [
		benutzerAusToken(headers),
		methode,
		url.pathname + url.search,
		headers.get("accept") ?? "",
		headers.get("prefer") ?? ""
	].join("|");
}
/** Baut die Antwort für ein Leseergebnis (ggf. überlagert). */
function leseAntwort(url, tabelle, headers, gespeichert) {
	const einzeln = einzelObjektGewuenscht(headers);
	let daten = einzeln ? null : [];
	if (gespeichert) try {
		daten = gespeichert.body ? JSON.parse(gespeichert.body) : daten;
	} catch {
		return new Response(gespeichert.body, {
			status: gespeichert.status,
			headers: gespeichert.headers
		});
	}
	const { daten: neu, geaendert } = ueberlagere(url, tabelle, daten, ausstehendeAenderungen());
	merkeZeilen(tabelle, neu);
	if (!gespeichert && !geaendert) return null;
	if (!gespeichert && Array.isArray(neu) && neu.length === 0) return null;
	if (einzeln && neu === null) return jsonAntwort({
		code: "PGRST116",
		details: "The result contains 0 rows",
		hint: null,
		message: "JSON object requested, multiple (or no) rows returned"
	}, 406);
	const kopf = new Headers(gespeichert?.headers);
	kopf.delete("content-length");
	kopf.delete("content-encoding");
	return jsonAntwort(neu, gespeichert?.status && gespeichert.status < 300 ? gespeichert.status : 200, kopf);
}
async function lesen(innen, url, methode, init, headers) {
	const tabelle = url.pathname.slice(9);
	const schluessel = cacheSchluessel(methode, url, headers);
	try {
		const antwort = await mitZeitlimit(innen, url.href, init, ZEITLIMIT_LESEN);
		meldeOnline();
		if (!antwort.ok || methode === "HEAD") {
			if (antwort.ok) speicher.schreiben("antworten", {
				status: antwort.status,
				headers: [...antwort.headers],
				body: "",
				zeit: Date.now()
			}, schluessel);
			return antwort;
		}
		const body = await antwort.text();
		const gespeichert = {
			status: antwort.status,
			headers: [...antwort.headers],
			body,
			zeit: Date.now()
		};
		speicher.schreiben("antworten", gespeichert, schluessel).catch(() => void 0);
		return leseAntwort(url, tabelle, headers, gespeichert) ?? new Response(body, {
			status: antwort.status,
			headers: antwort.headers
		});
	} catch (e) {
		if (!(e instanceof Netzfehler)) throw e;
		meldeOffline();
		const gespeichert = await speicher.lesen("antworten", schluessel).catch(() => void 0) ?? null;
		if (methode === "HEAD" && gespeichert) return new Response(null, {
			status: gespeichert.status,
			headers: gespeichert.headers
		});
		const antwort = leseAntwort(url, tabelle, headers, gespeichert);
		if (antwort) return antwort;
		throw new TypeError("Keine Internetverbindung und keine gespeicherten Daten.");
	}
}
async function koerperSichern(body) {
	if (body === null || body === void 0) return { art: "leer" };
	if (typeof body === "string") return {
		art: "text",
		text: body
	};
	if (body instanceof Blob) return {
		art: "blob",
		blob: body
	};
	if (body instanceof FormData) {
		const teile = [];
		body.forEach((wert, name) => {
			if (typeof wert === "string") teile.push({
				name,
				wert
			});
			else teile.push({
				name,
				wert: new Blob([wert], { type: wert.type }),
				datei: wert.name
			});
		});
		return {
			art: "form",
			teile
		};
	}
	if (body instanceof ArrayBuffer || ArrayBuffer.isView(body)) return {
		art: "blob",
		blob: new Blob([body])
	};
	if (body instanceof URLSearchParams) return {
		art: "text",
		text: body.toString()
	};
	throw new Error("Dieser Inhalt kann offline nicht gespeichert werden.");
}
function koerperWiederherstellen(k) {
	switch (k.art) {
		case "leer": return null;
		case "text": return k.text;
		case "blob": return k.blob;
		case "form": {
			const f = new FormData();
			for (const t of k.teile) if (typeof t.wert === "string") f.append(t.name, t.wert);
			else f.append(t.name, t.wert, t.datei ?? "datei");
			return f;
		}
	}
}
function neueId() {
	return crypto.randomUUID();
}
/** Bereitet eine Schreibanfrage für die Warteschlange vor und erzeugt die Antwort. */
async function vormerken(url, methode, headers, body) {
	const pfad = url.pathname;
	const kopf = new Headers(headers);
	kopf.delete("authorization");
	const benutzer = benutzerAusToken(headers);
	let koerper = await koerperSichern(body);
	let aenderung = null;
	let antwort;
	let beschreibung = `${methode} ${pfad}`;
	if (pfad.startsWith("/storage/v1/object/")) {
		const rest = pfad.slice(19);
		if (methode === "DELETE") {
			antwort = jsonAntwort([]);
			beschreibung = "Datei löschen";
		} else {
			kopf.delete("content-type");
			const datei = koerper.art === "blob" ? koerper.blob : koerper.art === "form" ? koerper.teile.find((t) => typeof t.wert !== "string")?.wert : void 0;
			if (datei) await speicher.schreiben("bilder", datei, rest);
			antwort = jsonAntwort({
				Id: neueId(),
				Key: rest
			});
			beschreibung = "Foto hochladen";
		}
	} else if (pfad.startsWith("/rest/v1/rpc/")) {
		const name = pfad.slice(13);
		const params = koerper.art === "text" ? JSON.parse(koerper.text) : {};
		aenderung = RPC_OFFLINE[name]?.(params) ?? null;
		antwort = leereAntwort(204);
		beschreibung = name === "auftrag_status_setzen" ? "Auftragsstatus ändern" : "Aufgabe abhaken";
	} else {
		const tabelle = pfad.slice(9);
		const mitDaten = (headers.get("prefer") ?? "").includes("return=representation");
		const einzeln = einzelObjektGewuenscht(headers);
		const jetzt = (/* @__PURE__ */ new Date()).toISOString();
		const eingabe = koerper.art === "text" && koerper.text ? JSON.parse(koerper.text) : {};
		const filter = filterAusUrl(url);
		let zeilen = [];
		if (methode === "POST") {
			const liste = (Array.isArray(eingabe) ? eingabe : [eingabe]).map((z) => ({
				...z,
				id: z["id"] ?? neueId()
			}));
			koerper = {
				art: "text",
				text: JSON.stringify(Array.isArray(eingabe) ? liste : liste[0])
			};
			zeilen = liste.map((z) => ({
				erstellt_am: jetzt,
				aktualisiert_am: jetzt,
				erstellt_von: benutzer === "anon" ? null : benutzer,
				...STANDARDWERTE[tabelle],
				...bekannteZeilen.get(`${tabelle}:${String(z["id"])}`),
				...z
			}));
			aenderung = {
				tabelle,
				art: "insert",
				filter: [],
				zeilen
			};
			beschreibung = `Neuer Eintrag (${tabelle})`;
		} else if (methode === "PATCH" || methode === "PUT") {
			const felder = {
				...eingabe,
				aktualisiert_am: jetzt
			};
			aenderung = {
				tabelle,
				art: "update",
				filter,
				zeilen: [felder]
			};
			const treffer = [...bekannteZeilen.entries()].filter(([k, z]) => k.startsWith(`${tabelle}:`) && passt(z, filter)).map(([, z]) => ({
				...z,
				...felder
			}));
			zeilen = treffer.length ? treffer : [felder];
			beschreibung = `Änderung (${tabelle})`;
		} else {
			aenderung = {
				tabelle,
				art: "delete",
				filter,
				zeilen: []
			};
			zeilen = [...bekannteZeilen.entries()].filter(([k, z]) => k.startsWith(`${tabelle}:`) && passt(z, filter)).map(([, z]) => z);
			beschreibung = `Löschen (${tabelle})`;
		}
		merkeZeilen(tabelle, methode === "DELETE" ? [] : zeilen);
		antwort = !mitDaten ? leereAntwort(methode === "POST" ? 201 : 204) : jsonAntwort(einzeln ? zeilen[0] ?? null : zeilen, methode === "POST" ? 201 : 200);
	}
	await einreihen({
		url: url.href,
		methode,
		headers: [...kopf],
		koerper,
		erfasst: Date.now(),
		versuche: 0,
		aenderung,
		beschreibung
	});
	meldeDatenGeaendert();
	return antwort;
}
var abgleichAnstossen = () => void 0;
/** Vom Abgleich gesetzt, damit neue Einträge sofort übertragen werden. */
function setzeAbgleichAusloeser(f) {
	abgleichAnstossen = f;
}
async function schreiben(innen, url, methode, init, headers, vormerkbar) {
	if (vormerkbar && ausstehendeEintraege().length > 0) {
		const r = await vormerken(url, methode, headers, init.body);
		abgleichAnstossen();
		return r;
	}
	const sicherung = vormerkbar ? init.body : void 0;
	try {
		const antwort = await mitZeitlimit(innen, url.href, init, ZEITLIMIT_SCHREIBEN);
		meldeOnline();
		return antwort;
	} catch (e) {
		if (!(e instanceof Netzfehler)) throw e;
		meldeOffline();
		if (!vormerkbar) throw new TypeError("Keine Internetverbindung. Diese Aktion ist offline nicht möglich.");
		return vormerken(url, methode, headers, sicherung);
	}
}
/**
* Hüllt das fetch des Supabase-Clients ein. Läuft nur im Browser/der PC-App;
* auf dem Server wird unverändert durchgereicht.
*/
function offlineFetch(innen) {
	return async (input, init) => {
		if (!offlineVerfuegbar() || input instanceof Request) return innen(input, init);
		const url = new URL(typeof input === "string" ? input : input.href);
		const methode = (init?.method ?? "GET").toUpperCase();
		const headers = new Headers(init?.headers);
		const pfad = url.pathname;
		const initSicher = {
			...init,
			headers
		};
		if (pfad.startsWith("/rest/v1/")) {
			await warteschlangeLaden().catch(() => void 0);
			if (methode === "GET" || methode === "HEAD") return lesen(innen, url, methode, initSicher, headers);
			return schreiben(innen, url, methode, initSicher, headers, !pfad.startsWith("/rest/v1/rpc/") || pfad.slice(13) in RPC_OFFLINE);
		}
		if (pfad.startsWith("/storage/v1/object/")) {
			await warteschlangeLaden().catch(() => void 0);
			const erstes = pfad.slice(19).split("/")[0] ?? "";
			const vormerkbar = !STORAGE_DIREKT.has(erstes) && (methode === "POST" || methode === "DELETE");
			if (methode === "GET" || !vormerkbar) try {
				const r = await mitZeitlimit(innen, url.href, initSicher, ZEITLIMIT_SCHREIBEN);
				meldeOnline();
				return r;
			} catch (e) {
				if (e instanceof Netzfehler) meldeOffline();
				throw e instanceof Netzfehler ? /* @__PURE__ */ new TypeError("Keine Internetverbindung.") : e;
			}
			return schreiben(innen, url, methode, initSicher, headers, true);
		}
		try {
			const r = await innen(url.href, initSicher);
			meldeOnline();
			return r;
		} catch (e) {
			if (!initSicher.signal?.aborted) meldeOffline();
			throw e;
		}
	};
}
function supabaseVerbindung() {
	if (typeof window !== "undefined") {
		const k = window.handschlagKonfig;
		if (k?.supabaseUrl && k.supabasePublishableKey) return {
			url: k.supabaseUrl,
			key: k.supabasePublishableKey
		};
		return {
			url: {
				"BASE_URL": "/",
				"DEV": false,
				"MODE": "production",
				"PROD": true,
				"SSR": true,
				"TSS_DEV_SERVER": "false",
				"TSS_DEV_SSR_STYLES_BASEPATH": "/",
				"TSS_DEV_SSR_STYLES_ENABLED": "true",
				"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
				"TSS_INLINE_CSS_ENABLED": "false",
				"TSS_ROUTER_BASEPATH": "",
				"TSS_SERVER_FN_BASE": "/_serverFn/",
				"VITE_SUPABASE_PROJECT_ID": "cgjujokseumcylsxeqxp",
				"VITE_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_zHeCSurqS0Jw70u0Dg38rw_LN2yolXe",
				"VITE_SUPABASE_URL": "https://cgjujokseumcylsxeqxp.supabase.co"
			}["VITE_SUPABASE_URL"],
			key: {
				"BASE_URL": "/",
				"DEV": false,
				"MODE": "production",
				"PROD": true,
				"SSR": true,
				"TSS_DEV_SERVER": "false",
				"TSS_DEV_SSR_STYLES_BASEPATH": "/",
				"TSS_DEV_SSR_STYLES_ENABLED": "true",
				"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
				"TSS_INLINE_CSS_ENABLED": "false",
				"TSS_ROUTER_BASEPATH": "",
				"TSS_SERVER_FN_BASE": "/_serverFn/",
				"VITE_SUPABASE_PROJECT_ID": "cgjujokseumcylsxeqxp",
				"VITE_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_zHeCSurqS0Jw70u0Dg38rw_LN2yolXe",
				"VITE_SUPABASE_URL": "https://cgjujokseumcylsxeqxp.supabase.co"
			}["VITE_SUPABASE_PUBLISHABLE_KEY"]
		};
	}
	return {
		url: process.env["SUPABASE_URL"] || {
			"BASE_URL": "/",
			"DEV": false,
			"MODE": "production",
			"PROD": true,
			"SSR": true,
			"TSS_DEV_SERVER": "false",
			"TSS_DEV_SSR_STYLES_BASEPATH": "/",
			"TSS_DEV_SSR_STYLES_ENABLED": "true",
			"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
			"TSS_INLINE_CSS_ENABLED": "false",
			"TSS_ROUTER_BASEPATH": "",
			"TSS_SERVER_FN_BASE": "/_serverFn/",
			"VITE_SUPABASE_PROJECT_ID": "cgjujokseumcylsxeqxp",
			"VITE_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_zHeCSurqS0Jw70u0Dg38rw_LN2yolXe",
			"VITE_SUPABASE_URL": "https://cgjujokseumcylsxeqxp.supabase.co"
		}["VITE_SUPABASE_URL"],
		key: process.env["SUPABASE_PUBLISHABLE_KEY"] || {
			"BASE_URL": "/",
			"DEV": false,
			"MODE": "production",
			"PROD": true,
			"SSR": true,
			"TSS_DEV_SERVER": "false",
			"TSS_DEV_SSR_STYLES_BASEPATH": "/",
			"TSS_DEV_SSR_STYLES_ENABLED": "true",
			"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
			"TSS_INLINE_CSS_ENABLED": "false",
			"TSS_ROUTER_BASEPATH": "",
			"TSS_SERVER_FN_BASE": "/_serverFn/",
			"VITE_SUPABASE_PROJECT_ID": "cgjujokseumcylsxeqxp",
			"VITE_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_zHeCSurqS0Jw70u0Dg38rw_LN2yolXe",
			"VITE_SUPABASE_URL": "https://cgjujokseumcylsxeqxp.supabase.co"
		}["VITE_SUPABASE_PUBLISHABLE_KEY"]
	};
}
var client_exports = /* @__PURE__ */ __exportAll$1({ supabase: () => supabase });
function isNewSupabaseApiKey(value) {
	return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}
function createSupabaseFetch(supabaseKey) {
	const netz = offlineFetch((i, o) => fetch(i, o));
	return (input, init) => {
		const headers = new Headers(typeof Request !== "undefined" && input instanceof Request ? input.headers : void 0);
		if (init?.headers) new Headers(init.headers).forEach((value, key) => headers.set(key, value));
		if (isNewSupabaseApiKey(supabaseKey) && headers.get("Authorization") === `Bearer ${supabaseKey}`) headers.delete("Authorization");
		headers.set("apikey", supabaseKey);
		return netz(input, {
			...init,
			headers
		});
	};
}
function createSupabaseClient() {
	const { url: SUPABASE_URL, key: SUPABASE_PUBLISHABLE_KEY } = supabaseVerbindung();
	if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
		const message = `Missing Supabase environment variable(s): ${[...!SUPABASE_URL ? ["SUPABASE_URL"] : [], ...!SUPABASE_PUBLISHABLE_KEY ? ["SUPABASE_PUBLISHABLE_KEY"] : []].join(", ")}. Connect Supabase in Lovable Cloud.`;
		console.error(`[Supabase] ${message}`);
		throw new Error(message);
	}
	return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
		global: { fetch: createSupabaseFetch(SUPABASE_PUBLISHABLE_KEY) },
		auth: {
			storage: brokeredPreviewStorage(),
			persistSession: true,
			autoRefreshToken: true
		}
	});
}
var _supabase;
var supabase = new Proxy({}, { get(_, prop, receiver) {
	if (!_supabase) _supabase = createSupabaseClient();
	return Reflect.get(_supabase, prop, receiver);
} });
export { warteschlangeLaden as C, versuchGezaehlt as S, setzeAbgleichAusloeser as _, abgelehnteVerwerfen as a, supabase as b, beiWiederOnline as c, koerperWiederherstellen as d, meldeDatenGeaendert as f, offlineZustand as g, offlineVerfuegbar as h, abgelehnteEintraege as i, client_BDXNZ_Sa_exports as l, meldeOnline as m, OfflineFehler as n, abonniereZustand as o, meldeOffline as p, abgelehnt as r, ausstehendeEintraege as s, DATEN_GEAENDERT as t, erledigt as u, setzeZustand as v, supabaseVerbindung as x, speicher as y };
