import { o as __toESM } from "../_runtime.mjs";
import { i as __exportAll } from "./server-PB3xX7Ij.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { t as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { C as useRouter, _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, p as useRouterState, qt as redirect, v as createFileRoute, x as Navigate, y as createRootRouteWithContext } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { C as warteschlangeLaden, S as versuchGezaehlt, _ as setzeAbgleichAusloeser, a as abgelehnteVerwerfen, b as supabase, c as beiWiederOnline, d as koerperWiederherstellen, f as meldeDatenGeaendert, g as offlineZustand, h as offlineVerfuegbar, i as abgelehnteEintraege, m as meldeOnline, n as OfflineFehler, o as abonniereZustand, p as meldeOffline, r as abgelehnt, s as ausstehendeEintraege, t as DATEN_GEAENDERT, u as erledigt, v as setzeZustand, x as supabaseVerbindung, y as speicher } from "./client-BDXNZ-Sa.mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Toaster$1 } from "../_libs/sonner.mjs";
import { H as LoaderCircle, R as Mic, b as RefreshCw, o as TriangleAlert, rt as CloudOff, t as X } from "../_libs/lucide-react.mjs";
import { n as clsx } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
// node_modules/.nitro/vite/services/ssr/assets/router-BnhyeSjW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Wandelt eine Zeitangabe in Minuten um: "1,5 h" → 90, "1 h 30 min" → 90,
* "90 Min" → 90, "45" → 45. Liefert 0, wenn nichts erkennbar ist.
*/
function parseMinutes(input) {
	if (typeof input === "number" && Number.isFinite(input)) return Math.max(0, Math.round(input));
	if (typeof input !== "string") return 0;
	const s = input.trim().toLowerCase().replace(/,/g, ".");
	if (!s) return 0;
	const stunden = s.match(/(\d+(?:\.\d+)?)\s*(?:h\b|std|stunde)/);
	const minuten = s.match(/(\d+(?:\.\d+)?)\s*(?:m\b|min)/);
	if (stunden || minuten) {
		const h = stunden ? parseFloat(stunden[1] ?? "0") : 0;
		let m = minuten ? parseFloat(minuten[1] ?? "0") : 0;
		if (stunden && !minuten) {
			const rest = s.slice((stunden.index ?? 0) + stunden[0].length).match(/(\d+)/);
			if (rest) m = parseFloat(rest[1] ?? "0");
		}
		return Math.round(h * 60 + m);
	}
	const zahl = s.match(/(\d+(?:\.\d+)?)/);
	return zahl ? Math.round(parseFloat(zahl[1] ?? "0")) : 0;
}
var AUFGABEN = {
	transcribe: {
		id: "transcribe",
		modul: "geselle",
		modell: "openai/gpt-4o-mini-transcribe",
		beschreibung: "Sprachaufnahme der Baustelle in Text umwandeln"
	},
	"extract-report": {
		id: "extract-report",
		modul: "geselle",
		modell: "google/gemini-3.6-flash",
		beschreibung: "Aus dem Transkript Zeiten, Tätigkeiten, Material und Mängel strukturieren"
	},
	"classify-inquiry": {
		id: "classify-inquiry",
		modul: "buero",
		modell: "google/gemini-3.6-flash",
		beschreibung: "Kundenanfrage einordnen: Kunde, Anliegen, Kategorie, Priorität, Daten"
	},
	"draft-reply": {
		id: "draft-reply",
		modul: "buero",
		modell: "google/gemini-3.6-flash",
		beschreibung: "Antwortentwurf auf eine Kundenanfrage schreiben"
	},
	"draft-offer": {
		id: "draft-offer",
		modul: "buero",
		modell: "google/gemini-3.6-flash",
		beschreibung: "Angebotsentwurf mit Positionen aus einer Kundenanfrage erstellen"
	},
	"draft-invoice": {
		id: "draft-invoice",
		modul: "buero",
		modell: "google/gemini-3.6-flash",
		beschreibung: "Rechnungsentwurf aus Angebot und Baustellenbericht, mit offenen Punkten"
	},
	"draft-appointment": {
		id: "draft-appointment",
		modul: "buero",
		modell: "google/gemini-3.6-flash",
		beschreibung: "Terminvorschlag aus einer Kundenanfrage"
	},
	"write-sales-text": {
		id: "write-sales-text",
		modul: "booster",
		modell: "google/gemini-3.6-flash",
		beschreibung: "Verkaufstext und Argumente für eine Visualisierung im Kundengespräch"
	}
};
var EXTRACT_REPORT_PROMPT = `Du bist Assistent für Baustellendokumentation im Handwerk.
Extrahiere aus dem Transkript strukturierte Felder. Antworte ausschließlich mit JSON:
{"start":"HH:MM oder leer","end":"HH:MM oder leer","pause":"z.B. 30 Min oder leer","weather":"kurz oder leer","crew":[],"activities":[{"text":"Tätigkeit","minutes":0}],"materials":[],"issues":[],"rework":[]}
Bei jeder Tätigkeit gibst du in "minutes" die genannte Dauer in Minuten an ("zwei Stunden" = 120).
Wird für eine Tätigkeit keine Dauer genannt, setze minutes auf 0 – niemals schätzen.
Erfinde nichts. Nicht genannte Felder bleiben leer bzw. leere Liste. Deutsch.`;
function toList$1(v) {
	if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
	if (typeof v === "string" && v.trim()) return [v.trim()];
	return [];
}
function toActivities$1(v) {
	if (!Array.isArray(v)) return toList$1(v).map((text) => ({
		text,
		minutes: 0
	}));
	return v.map((item) => {
		if (item && typeof item === "object") {
			const o = item;
			return {
				text: String(o["text"] ?? o["activity"] ?? o["name"] ?? "").trim(),
				minutes: parseMinutes(o["minutes"] ?? o["duration"])
			};
		}
		return {
			text: String(item).trim(),
			minutes: 0
		};
	}).filter((a) => a.text);
}
/**
* Prüft und normalisiert die KI-Antwort für extract-report. Gibt null zurück,
* wenn die Antwort kein JSON-Objekt ist.
*/
function normalisiereBerichtsDaten(raw) {
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
	const o = raw;
	const str = (v) => typeof v === "string" ? v.trim() : "";
	return {
		start: str(o["start"]),
		end: str(o["end"]),
		pause: str(o["pause"]),
		weather: str(o["weather"]),
		crew: toList$1(o["crew"]),
		activities: toActivities$1(o["activities"]),
		materials: toList$1(o["materials"]),
		issues: toList$1(o["issues"]),
		rework: toList$1(o["rework"])
	};
}
var styles_default = "/assets/styles-CFLisYOX.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const message = error instanceof Response ? `Response ${error.status}${error.url ? ` at ${error.url}` : ""}` : error instanceof Error ? error.message : String(error);
	const stack = error instanceof Error ? error.stack : void 0;
	window.__lovableReportRuntimeError?.({
		message,
		...stack !== void 0 && { stack },
		filename: window.location.pathname
	});
}
var AuthContext = import_react.createContext(null);
async function ladeMitgliedschaft(userId) {
	const { data, error } = await supabase.from("mitgliedschaften").select("betrieb_id, rolle, anzeigename, erstellt_am").eq("user_id", userId).order("erstellt_am", { ascending: true }).limit(1).maybeSingle();
	if (error) throw error;
	if (!data) return null;
	const { data: betrieb, error: bErr } = await supabase.from("betriebe").select("name, module").eq("id", data.betrieb_id).single();
	if (bErr) throw bErr;
	return {
		betriebId: data.betrieb_id,
		betriebName: betrieb.name,
		module: betrieb.module,
		rolle: data.rolle,
		anzeigename: data.anzeigename
	};
}
/**
* Ohne Internet kann Supabase eine abgelaufene Sitzung nicht erneuern und
* meldet "keine Sitzung", lässt sie aber gespeichert. Für den Offline-Betrieb
* wird dann die gespeicherte Sitzung weiterverwendet; beim nächsten Abgleich
* erneuert Supabase sie. Nach einer Abmeldung ist der Speicher leer.
*/
function gespeicherteSitzung() {
	if (typeof window === "undefined") return null;
	try {
		const key = supabase.auth.storageKey;
		const roh = key ? window.localStorage.getItem(key) : null;
		if (!roh) return null;
		const s = JSON.parse(roh);
		const sitzung = s.currentSession ?? s;
		return sitzung.access_token && sitzung.user?.id ? sitzung : null;
	} catch {
		return null;
	}
}
function AuthProvider({ children }) {
	const [laedt, setLaedt] = import_react.useState(true);
	const [session, setSession] = import_react.useState(null);
	const [mitgliedschaft, setMitgliedschaft] = import_react.useState(null);
	const [ladefehler, setLadefehler] = import_react.useState(null);
	const aktualisiere = import_react.useCallback(async (neu) => {
		const s = neu ?? gespeicherteSitzung();
		setSession(s);
		if (!s) {
			setMitgliedschaft(null);
			setLadefehler(null);
			setLaedt(false);
			return false;
		}
		try {
			const m = await ladeMitgliedschaft(s.user.id);
			setMitgliedschaft(m);
			setLadefehler(null);
			return m !== null;
		} catch (e) {
			console.error("Mitgliedschaft konnte nicht geladen werden", e);
			setMitgliedschaft(null);
			const m = e && typeof e === "object" && "message" in e ? String(e.message) : String(e);
			setLadefehler(m || "Unbekannter Fehler");
			return false;
		} finally {
			setLaedt(false);
		}
	}, []);
	import_react.useEffect(() => {
		let aktiv = true;
		supabase.auth.getSession().then(({ data }) => {
			if (aktiv) aktualisiere(data.session);
		});
		const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
			setTimeout(() => {
				if (aktiv) aktualisiere(s);
			}, 0);
		});
		return () => {
			aktiv = false;
			sub.subscription.unsubscribe();
		};
	}, [aktualisiere]);
	const wert = import_react.useMemo(() => ({
		laedt,
		session,
		mitgliedschaft,
		ladefehler,
		anzeigename: mitgliedschaft?.anzeigename || session?.user.email || "Unbekannt",
		neuLaden: async () => {
			const { data } = await supabase.auth.getSession();
			return aktualisiere(data.session);
		},
		abmelden: async () => {
			const { error } = await supabase.auth.signOut();
			if (error) {
				const key = supabase.auth.storageKey;
				if (key) window.localStorage.removeItem(key);
				await aktualisiere(null);
			}
		}
	}), [
		laedt,
		session,
		mitgliedschaft,
		ladefehler,
		aktualisiere
	]);
	return /* @__PURE__ */ import_jsx_runtime.jsx(AuthContext.Provider, {
		value: wert,
		children
	});
}
function useAuth() {
	const ctx = import_react.useContext(AuthContext);
	if (!ctx) throw new Error("useAuth muss innerhalb von <AuthProvider> verwendet werden.");
	return ctx;
}
/** Nur innerhalb des AuthGate verwenden: dort ist eine Mitgliedschaft garantiert. */
function useBetrieb() {
	const { mitgliedschaft } = useAuth();
	if (!mitgliedschaft) throw new Error("Kein Betrieb geladen.");
	return mitgliedschaft;
}
/** Seiten, die ohne Anmeldung erreichbar sind. */
var OEFFENTLICH = ["/login"];
/**
* Schützt alle Seiten der App: ohne Sitzung geht es zur Anmeldung, ohne
* Betrieb zur Einrichtung. Die eigentliche Durchsetzung passiert in der
* Datenbank (Row Level Security) und im KI-Dienst; das hier ist die Führung
* durch die Oberfläche.
*/
function AuthGate({ children }) {
	const pfad = useRouterState({ select: (s) => s.location.pathname });
	const { laedt, session, mitgliedschaft, ladefehler, neuLaden, abmelden } = useAuth();
	if (OEFFENTLICH.includes(pfad)) return /* @__PURE__ */ import_jsx_runtime.jsx(import_jsx_runtime.Fragment, { children });
	if (laedt) return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground",
		children: "Wird geladen …"
	});
	if (!session) return /* @__PURE__ */ import_jsx_runtime.jsx(Navigate, {
		to: "/login",
		replace: true
	});
	if (!mitgliedschaft && ladefehler) return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "flex min-h-screen items-center justify-center bg-background p-6",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "max-w-md space-y-3 text-center text-sm",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "font-semibold",
					children: "Die Daten des Betriebs konnten nicht geladen werden."
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-muted-foreground",
					children: ladefehler
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-muted-foreground",
					children: "Bitte Internetverbindung prüfen. Wenn der Fehler bleibt: Sind alle Migrationen im Supabase SQL Editor ausgeführt?"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex justify-center gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: () => void neuLaden(),
						className: "rounded-lg gradient-primary px-4 py-2 font-semibold text-primary-foreground",
						children: "Erneut versuchen"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: () => void abmelden(),
						className: "rounded-lg border border-border px-4 py-2",
						children: "Abmelden"
					})]
				})
			]
		})
	});
	if (!mitgliedschaft && pfad !== "/einrichtung") return /* @__PURE__ */ import_jsx_runtime.jsx(Navigate, {
		to: "/einrichtung",
		replace: true
	});
	if (mitgliedschaft && pfad === "/einrichtung") return /* @__PURE__ */ import_jsx_runtime.jsx(Navigate, {
		to: "/",
		replace: true
	});
	return /* @__PURE__ */ import_jsx_runtime.jsx(import_jsx_runtime.Fragment, { children });
}
var Toaster = ({ ...props }) => {
	return /* @__PURE__ */ import_jsx_runtime.jsx(Toaster$1, {
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
/** true für eine UUID (z. B. Auftrags-ID aus der Datenbank). */
function istUuid(v) {
	return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
}
var EVENT = "handwerkos:voicelogs-changed";
function arr(v) {
	return Array.isArray(v) ? v : [];
}
function fromRow(r) {
	const d = r.daten ?? {};
	const s = (k) => typeof d[k] === "string" ? d[k] : "";
	return {
		id: r.id,
		orderId: r.auftrag_ref,
		orderNr: r.auftrag_nr,
		projectName: r.projekt_name,
		createdBy: r.erstellt_von_name,
		recordedAt: r.aufgenommen_am,
		durationSec: r.dauer_sek,
		location: r.standort ?? null,
		transcript: r.transkript,
		start: s("start"),
		end: s("end"),
		pause: s("pause"),
		weather: s("weather"),
		crew: arr(d["crew"]),
		activities: arr(d["activities"]),
		materials: arr(d["materials"]),
		issues: arr(d["issues"]),
		rework: arr(d["rework"]),
		status: r.status
	};
}
async function loadVoiceLogs(limit = 50) {
	const { data, error } = await supabase.from("sprachprotokolle").select("*").order("aufgenommen_am", { ascending: false }).limit(limit);
	if (error) throw error;
	return (data ?? []).map(fromRow);
}
async function voiceLogsForOrder(orderId) {
	const { data, error } = await supabase.from("sprachprotokolle").select("*").eq("auftrag_ref", orderId).order("aufgenommen_am", { ascending: false });
	if (error) throw error;
	return (data ?? []).map(fromRow);
}
/** Speichert ein Protokoll als Entwurf. Wirft bei Fehlern – nie still verwerfen. */
async function saveVoiceLog(betriebId, log) {
	const { data, error } = await supabase.from("sprachprotokolle").insert({
		betrieb_id: betriebId,
		auftrag_ref: log.orderId,
		auftrag_id: istUuid(log.orderId) ? log.orderId : null,
		auftrag_nr: log.orderNr,
		projekt_name: log.projectName,
		erstellt_von_name: log.createdBy,
		aufgenommen_am: log.recordedAt,
		dauer_sek: Math.max(0, Math.round(log.durationSec)),
		standort: log.location ?? null,
		transkript: log.transcript,
		ai_run_id: log.aiRunId ?? null,
		daten: {
			start: log.start,
			end: log.end,
			pause: log.pause,
			weather: log.weather,
			crew: log.crew,
			activities: log.activities,
			materials: log.materials,
			issues: log.issues,
			rework: log.rework
		}
	}).select("*").single();
	if (error) throw error;
	window.dispatchEvent(new CustomEvent(EVENT));
	return fromRow(data);
}
/** Meldet Änderungen (eigene Speicherungen) – der Aufrufer lädt dann neu. */
function subscribeVoiceLogs(listener) {
	if (typeof window === "undefined") return () => void 0;
	window.addEventListener(EVENT, listener);
	window.addEventListener(DATEN_GEAENDERT, listener);
	return () => {
		window.removeEventListener(EVENT, listener);
		window.removeEventListener(DATEN_GEAENDERT, listener);
	};
}
function formatDuration(sec) {
	const m = Math.floor(sec / 60);
	const s = Math.floor(sec % 60);
	return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
function formatRecordedAt(iso) {
	return new Date(iso).toLocaleString("de-DE", {
		day: "2-digit",
		month: "2-digit",
		year: "2-digit",
		hour: "2-digit",
		minute: "2-digit"
	});
}
function formatLocation(loc) {
	if (!loc) return "Kein Standort erfasst";
	const coords = `${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}`;
	return loc.label ? `${loc.label} (${coords})` : coords;
}
/** Holt den aktuellen Standort; wirft nie, liefert null bei Verweigerung. */
function captureLocation() {
	if (typeof navigator === "undefined" || !navigator.geolocation) return Promise.resolve(null);
	return new Promise((resolve) => {
		navigator.geolocation.getCurrentPosition((pos) => resolve({
			lat: pos.coords.latitude,
			lng: pos.coords.longitude,
			accuracy: pos.coords.accuracy
		}), () => resolve(null), {
			enableHighAccuracy: true,
			timeout: 8e3,
			maximumAge: 6e4
		});
	});
}
var leereAuswertung = {
	start: "",
	end: "",
	pause: "",
	weather: "",
	crew: [],
	activities: [],
	materials: [],
	issues: [],
	rework: []
};
function toList(v) {
	if (Array.isArray(v)) return v.map((x) => String(x)).filter(Boolean);
	if (typeof v === "string" && v.trim()) return [v.trim()];
	return [];
}
function toActivities(v) {
	if (!Array.isArray(v)) return toList(v).map((text) => ({
		text,
		minutes: 0
	}));
	return v.map((item) => {
		if (item && typeof item === "object") {
			const o = item;
			return {
				text: String(o["text"] ?? o["activity"] ?? o["name"] ?? "").trim(),
				minutes: parseMinutes(o["minutes"] ?? o["duration"])
			};
		}
		return {
			text: String(item).trim(),
			minutes: 0
		};
	}).filter((a) => a.text);
}
/** Wandelt die Antwort von /api/extract in eine Auswertung um. */
function auswertungAusKi(d) {
	return {
		start: String(d["start"] ?? ""),
		end: String(d["end"] ?? ""),
		pause: String(d["pause"] ?? ""),
		weather: String(d["weather"] ?? ""),
		crew: toList(d["crew"]),
		activities: toActivities(d["activities"]),
		materials: toList(d["materials"]),
		issues: toList(d["issues"]),
		rework: toList(d["rework"])
	};
}
async function kiAufruf(pfad, init) {
	const { data } = await supabase.auth.getSession();
	const token = data.session?.access_token;
	const headers = new Headers(init.headers);
	if (token) headers.set("Authorization", `Bearer ${token}`);
	let res;
	try {
		res = await fetch(pfad, {
			...init,
			headers
		});
	} catch {
		throw new OfflineFehler();
	}
	const json = await res.json().catch(() => ({}));
	if (json.offline) {
		meldeOffline();
		throw new OfflineFehler(json.error);
	}
	if (!res.ok) throw new Error(json.error ?? "Der KI-Dienst hat nicht geantwortet.");
	meldeOnline();
	return json;
}
/** Ruft eine textbasierte KI-Aufgabe des zentralen KI-Dienstes auf. */
async function kiAufgabe(aufgabe, eingabe) {
	return kiAufruf("/api/ki", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			aufgabe,
			eingabe
		})
	});
}
async function aufnahmenZaehlen() {
	const n = await speicher.anzahl("aufnahmen");
	setzeZustand({ aufnahmen: n });
	return n;
}
async function aufnahmeVormerken(a) {
	await speicher.schreiben("aufnahmen", {
		...a,
		id: crypto.randomUUID()
	});
	await aufnahmenZaehlen();
}
function offeneAufnahmen() {
	return speicher.alle("aufnahmen");
}
async function aufnahmeVerwerfen(id) {
	await speicher.loeschen("aufnahmen", id);
	await aufnahmenZaehlen();
}
/** Gibt eine fehlgeschlagene Aufnahme für den nächsten Abgleich wieder frei. */
async function aufnahmeErneut(id) {
	const a = await speicher.lesen("aufnahmen", id);
	if (a) await speicher.schreiben("aufnahmen", {
		...a,
		fehler: void 0
	});
}
/**
* Wertet alle offenen Aufnahmen aus. Bricht bei fehlender Verbindung ab
* (wird beim nächsten Abgleich fortgesetzt).
*/
async function aufnahmenVerarbeiten() {
	for (const a of await offeneAufnahmen()) {
		if (a.fehler) continue;
		try {
			let text = a.transcript;
			if (!text) {
				const form = new FormData();
				form.append("file", a.audio, "recording.wav");
				text = ((await kiAufruf("/api/transcribe", {
					method: "POST",
					body: form
				})).text ?? "").trim();
				if (!text) throw new Error("Es wurde keine Sprache erkannt.");
				await speicher.schreiben("aufnahmen", {
					...a,
					transcript: text
				});
			}
			const e = await kiAufruf("/api/extract", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ text })
			});
			await saveVoiceLog(a.betriebId, {
				...auswertungAusKi(e),
				aiRunId: e.aiRunId ?? null,
				orderId: a.orderId,
				orderNr: a.orderNr,
				projectName: a.projectName,
				createdBy: a.createdBy,
				recordedAt: a.recordedAt,
				durationSec: a.durationSec,
				location: a.location,
				transcript: text
			});
			await speicher.loeschen("aufnahmen", a.id);
			meldeDatenGeaendert();
		} catch (err) {
			if (err instanceof OfflineFehler) break;
			await speicher.schreiben("aufnahmen", {
				...a,
				fehler: err instanceof Error ? err.message : "Auswertung fehlgeschlagen."
			});
		}
	}
	await aufnahmenZaehlen();
}
var PRUEF_INTERVALL = 2e4;
var MAX_VERSUCHE = 5;
var laeuft = null;
var erneut = false;
var gestartet = false;
async function zugangsToken() {
	const { supabase } = await import("./client-BDXNZ-Sa.mjs").then((n) => n.l).then((n) => n.t);
	const { data } = await supabase.auth.getSession();
	return data.session?.access_token ?? null;
}
async function meldungAus(antwort) {
	const text = await antwort.text().catch(() => "");
	try {
		const j = JSON.parse(text);
		return j.message ?? j.error ?? (text || `Fehler ${antwort.status}`);
	} catch {
		return text || `Fehler ${antwort.status}`;
	}
}
/** Ein Eintrag; true = weiter mit dem nächsten, false = Abgleich anhalten. */
async function uebertrage(e, token) {
	const headers = new Headers(e.headers);
	headers.set("authorization", `Bearer ${token}`);
	let antwort;
	try {
		antwort = await fetch(e.url, {
			method: e.methode,
			headers,
			body: koerperWiederherstellen(e.koerper)
		});
	} catch {
		meldeOffline();
		return false;
	}
	meldeOnline();
	if (antwort.ok) {
		await erledigt(e);
		return true;
	}
	const meldung = await meldungAus(antwort);
	if (antwort.status === 409 || /duplicate|already exists/i.test(meldung)) {
		await erledigt(e);
		return true;
	}
	if (antwort.status === 401 || antwort.status === 408 || antwort.status === 429 || antwort.status >= 500) {
		await versuchGezaehlt(e);
		if (e.versuche >= MAX_VERSUCHE) {
			await abgelehnt(e, meldung);
			return true;
		}
		if (antwort.status === 401) {
			const { supabase } = await import("./client-BDXNZ-Sa.mjs").then((n) => n.l).then((n) => n.t);
			await supabase.auth.refreshSession().catch(() => void 0);
		}
		return false;
	}
	await abgelehnt(e, meldung);
	return true;
}
async function durchlauf() {
	await warteschlangeLaden();
	const eintraege = ausstehendeEintraege();
	if (eintraege.length > 0) {
		const token = await zugangsToken();
		if (!token) return;
		for (const e of eintraege) if (!await uebertrage(e, token)) return;
		meldeDatenGeaendert();
	}
	if (offlineZustand().online) await aufnahmenVerarbeiten();
	setzeZustand({ letzterAbgleich: Date.now() });
}
/** Startet einen Abgleich (oder hängt einen weiteren an einen laufenden an). */
function abgleichen() {
	if (!offlineVerfuegbar()) return Promise.resolve();
	if (laeuft) {
		erneut = true;
		return laeuft;
	}
	setzeZustand({ abgleichLaeuft: true });
	laeuft = (async () => {
		try {
			do {
				erneut = false;
				await durchlauf();
			} while (erneut && offlineZustand().online);
		} catch (e) {
			console.error("[offline] Abgleich fehlgeschlagen", e);
		} finally {
			laeuft = null;
			setzeZustand({ abgleichLaeuft: false });
		}
	})();
	return laeuft;
}
/** Prüft, ob die Cloud erreichbar ist (beliebige HTTP-Antwort zählt). */
async function erreichbar() {
	const { url: basis, key } = supabaseVerbindung();
	if (!basis) return navigator.onLine;
	const ctrl = new AbortController();
	const uhr = setTimeout(() => ctrl.abort(), 6e3);
	try {
		await fetch(`${basis.replace(/\/+$/, "")}/auth/v1/health`, {
			headers: key ? { apikey: key } : {},
			signal: ctrl.signal,
			cache: "no-store"
		});
		return true;
	} catch {
		return false;
	} finally {
		clearTimeout(uhr);
	}
}
async function pruefen() {
	const z = offlineZustand();
	if (z.online && z.ausstehend === 0 && z.aufnahmen === 0) return;
	if (await erreichbar()) {
		meldeOnline();
		abgleichen();
	} else meldeOffline();
}
/** Einmalig beim Start der App im Browser aufrufen. */
function abgleichStarten() {
	if (gestartet || !offlineVerfuegbar()) return;
	gestartet = true;
	setzeAbgleichAusloeser(() => void abgleichen());
	beiWiederOnline(() => void abgleichen());
	window.addEventListener("online", () => void pruefen());
	window.addEventListener("offline", () => meldeOffline());
	setInterval(() => void pruefen(), PRUEF_INTERVALL);
	Promise.all([warteschlangeLaden(), aufnahmenZaehlen()]).then(() => {
		if (!navigator.onLine) meldeOffline();
		pruefen();
		abgleichen();
	});
}
var SERVER_ZUSTAND = {
	online: true,
	ausstehend: 0,
	aufnahmen: 0,
	fehler: 0,
	abgleichLaeuft: false,
	letzterAbgleich: null
};
function anzahl(n, eins, mehr) {
	return `${n} ${n === 1 ? eins : mehr}`;
}
function OfflineAnzeige() {
	const z = import_react.useSyncExternalStore(abonniereZustand, offlineZustand, () => SERVER_ZUSTAND);
	const [offen, setOffen] = import_react.useState(false);
	const [fehler, setFehler] = import_react.useState([]);
	const [aufnahmen, setAufnahmen] = import_react.useState([]);
	import_react.useEffect(() => abgleichStarten(), []);
	import_react.useEffect(() => {
		if (!offen) return;
		abgelehnteEintraege().then(setFehler);
		offeneAufnahmen().then(setAufnahmen);
	}, [
		offen,
		z.fehler,
		z.aufnahmen,
		z.ausstehend
	]);
	const ruhig = z.online && z.ausstehend === 0 && z.aufnahmen === 0 && z.fehler === 0;
	if (ruhig && !offen) return null;
	let text;
	if (!z.online) text = z.ausstehend > 0 ? `Offline · ${anzahl(z.ausstehend, "Änderung wartet", "Änderungen warten")}` : "Offline · Änderungen werden lokal gespeichert";
	else if (z.abgleichLaeuft) text = "Wird abgeglichen …";
	else if (z.fehler > 0) text = anzahl(z.fehler, "Änderung abgelehnt", "Änderungen abgelehnt");
	else if (z.ausstehend > 0) text = anzahl(z.ausstehend, "Änderung wartet", "Änderungen warten");
	else text = anzahl(z.aufnahmen, "Aufnahme wartet auf KI", "Aufnahmen warten auf KI");
	const Symbol = !z.online ? CloudOff : z.abgleichLaeuft ? LoaderCircle : z.fehler > 0 ? TriangleAlert : z.ausstehend > 0 ? RefreshCw : Mic;
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-3",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "pointer-events-auto max-w-md",
			children: [offen && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mb-2 max-h-[60vh] w-[min(28rem,calc(100vw-1.5rem))] overflow-auto rounded-xl border border-border bg-card p-3 text-sm shadow-lg",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mb-2 flex items-center justify-between",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "font-semibold",
							children: "Offline-Betrieb"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => setOffen(false),
							"aria-label": "Schließen",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "h-4 w-4" })
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-muted-foreground",
						children: z.online ? "Verbindung zur Cloud besteht." : "Keine Verbindung zur Cloud. Sie können weiterarbeiten: Änderungen, Fotos und Sprachaufnahmen werden auf diesem PC gespeichert und automatisch übertragen, sobald wieder Internet da ist. KI-Funktionen brauchen Internet."
					}),
					z.ausstehend > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-2",
						children: [anzahl(z.ausstehend, "Änderung wartet", "Änderungen warten"), " auf Übertragung."]
					}),
					z.letzterAbgleich && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: ["Zuletzt abgeglichen: ", new Date(z.letzterAbgleich).toLocaleTimeString("de-DE")]
					}),
					z.online && (z.ausstehend > 0 || z.aufnahmen > 0) && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: () => void abgleichen(),
						className: "mt-2 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold",
						children: "Jetzt abgleichen"
					}),
					aufnahmen.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mt-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "font-semibold",
							children: "Sprachaufnahmen ohne Auswertung"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
							className: "mt-1 space-y-2",
							children: aufnahmen.map((a) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
								className: "rounded-lg border border-border p-2",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "font-medium",
										children: a.projectName
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
										className: "text-xs text-muted-foreground",
										children: [new Date(a.recordedAt).toLocaleString("de-DE"), a.fehler ? ` · ${a.fehler}` : " · wird ausgewertet, sobald Internet da ist"]
									}),
									a.fehler && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "mt-1 flex gap-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											className: "text-xs font-semibold text-primary",
											onClick: () => void aufnahmeErneut(a.id).then(() => {
												aufnahmenZaehlen();
												abgleichen();
											}),
											children: "Erneut auswerten"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											className: "text-xs font-semibold text-destructive",
											onClick: () => void aufnahmeVerwerfen(a.id),
											children: "Verwerfen"
										})]
									})
								]
							}, a.id))
						})]
					}),
					fehler.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mt-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "font-semibold text-destructive",
								children: "Von der Cloud abgelehnt"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
								className: "mt-1 space-y-1",
								children: fehler.map((f, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
									className: "text-xs",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "font-medium",
										children: f.beschreibung
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
										className: "text-muted-foreground",
										children: [
											" ",
											"· ",
											new Date(f.erfasst).toLocaleString("de-DE"),
											" · ",
											f.meldung
										]
									})]
								}, i))
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: () => void abgelehnteVerwerfen().then(() => setFehler([])),
								className: "mt-2 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold",
								children: "Hinweise entfernen"
							})
						]
					})
				]
			}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "flex justify-center",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: () => setOffen((o) => !o),
					className: `flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold shadow-lg ${!z.online ? "bg-amber-500 text-white" : z.fehler > 0 ? "bg-destructive text-destructive-foreground" : "bg-foreground text-background"}`,
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Symbol, { className: `h-4 w-4 ${z.abgleichLaeuft ? "animate-spin" : ""}` }), ruhig ? "Alles abgeglichen" : text]
				})
			})]
		})
	});
}
function NotFoundComponent() {
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "mt-6",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	import_react.useEffect(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Try again"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var Route$44 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "Handschlag mit KI – KI-App für Handwerksbetriebe" },
			{
				name: "description",
				content: "Mobile App für Monteure und Büro: Sprachdokumentation, KI-Berichte, Aufträge, Kunden und Angebote."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		],
		links: [{
			rel: "stylesheet",
			href: styles_default
		}, {
			rel: "icon",
			href: "/favicon.png",
			type: "image/png"
		}]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: import_react.lazy(() => Promise.resolve({ default: ErrorComponent }))
});
function RootShell({ children }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("html", {
		lang: "de",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("head", { children: /* @__PURE__ */ import_jsx_runtime.jsx(HeadContent, {}) }), /* @__PURE__ */ import_jsx_runtime.jsxs("body", { children: [children, /* @__PURE__ */ import_jsx_runtime.jsx(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$44.useRouteContext();
	return /* @__PURE__ */ import_jsx_runtime.jsx(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ import_jsx_runtime.jsxs(AuthProvider, { children: [
			/* @__PURE__ */ import_jsx_runtime.jsx(AuthGate, { children: /* @__PURE__ */ import_jsx_runtime.jsx(Outlet, {}) }),
			/* @__PURE__ */ import_jsx_runtime.jsx(Toaster, {}),
			/* @__PURE__ */ import_jsx_runtime.jsx(OfflineAnzeige, {})
		] })
	});
}
var $$splitComponentImporter$36 = () => import("./routes-BjY7Kolg.mjs");
var Route$43 = createFileRoute("/")({
	head: () => ({ meta: [
		{ title: "Handschlag mit KI – KI-App für Handwerksbetriebe" },
		{
			name: "description",
			content: "Mobile App für Monteure und Büro: Sprachdokumentation, KI-Berichte, Aufträge, Kunden und Angebote in einem Tool."
		},
		{
			property: "og:title",
			content: "Handschlag mit KI – KI-App für Handwerksbetriebe"
		},
		{
			property: "og:description",
			content: "Sprachbasierte Baustellendokumentation, automatische Berichte und KI-Angebote für Heizung, Sanitär, Elektro und Anlagenbau."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$36, "component")
});
var Route$42 = createFileRoute("/anfragen")({ beforeLoad: () => {
	throw redirect({ to: "/buero/anfragen" });
} });
var Route$41 = createFileRoute("/angebote")({ beforeLoad: () => {
	throw redirect({ to: "/buero/angebote" });
} });
var $$splitComponentImporter$35 = () => import("./aufnahme-CNriSVCh.mjs");
var Route$40 = createFileRoute("/aufnahme")({
	validateSearch: (search) => ({ orderId: typeof search["orderId"] === "string" ? search["orderId"] : void 0 }),
	head: () => ({ meta: [
		{ title: "Sprachbasierte Baustellendokumentation | Handschlag mit KI" },
		{
			name: "description",
			content: "Arbeitszeiten, Tätigkeiten und Besonderheiten einfach diktieren – die KI transkribiert und strukturiert automatisch."
		},
		{
			property: "og:title",
			content: "Sprachbasierte Baustellendokumentation | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Nie wieder Berichte nach Feierabend: Aufnahme starten, KI erledigt den Rest."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$35, "component")
});
var $$splitComponentImporter$34 = () => import("./booster-OL8vKBrU.mjs");
var Route$39 = createFileRoute("/booster")({
	head: () => ({ meta: [{ title: "Kreativ-Booster – Verkaufsassistent fürs Handwerk" }, {
		name: "description",
		content: "Visualisierungen, Ideen und Präsentationen für Verkaufsgespräche beim Kunden."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$34, "component")
});
var $$splitComponentImporter$33 = () => import("./buero-CgLxg9i_.mjs");
var Route$38 = createFileRoute("/buero")({
	head: () => ({ meta: [{ title: "Feierabend-Garant – KI-Büroassistent fürs Handwerk" }, {
		name: "description",
		content: "Kundenanfragen, Angebote, Dokumente und Rechnungen automatisiert bearbeiten – bis zu 2 Stunden Bürozeit pro Tag sparen."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$33, "component")
});
var $$splitComponentImporter$32 = () => import("./einrichtung-CwwTAe8e.mjs");
/** Bricht nach `ms` mit einer verständlichen Meldung ab. */
/** Übersetzt typische Supabase-Fehler in einen Hinweis, was zu tun ist. */
var Route$37 = createFileRoute("/einrichtung")({
	head: () => ({ meta: [{ title: "Betrieb einrichten | Digitaler Geselle" }] }),
	component: lazyRouteComponent($$splitComponentImporter$32, "component")
});
var $$splitComponentImporter$31 = () => import("./foto-CrTa7JpD.mjs");
var Route$36 = createFileRoute("/foto")({
	head: () => ({ meta: [
		{ title: "Foto aufnehmen | Handschlag mit KI" },
		{
			name: "description",
			content: "Baustellenfoto mit der Gerätekamera aufnehmen, automatisch mit Ersteller, Zeit und Standort versehen und einem Auftrag für den Bericht zuordnen."
		},
		{
			property: "og:title",
			content: "Foto aufnehmen | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Fotos direkt mit dem Gerät erfassen und dem Auftragsbericht zuordnen."
		}
	] }),
	validateSearch: (search) => ({ orderId: typeof search["orderId"] === "string" ? search["orderId"] : void 0 }),
	component: lazyRouteComponent($$splitComponentImporter$31, "component")
});
var $$splitComponentImporter$30 = () => import("./ki-Biz3GFa0.mjs");
var Route$35 = createFileRoute("/ki")({
	head: () => ({ meta: [
		{ title: "KI-Assistent für Handwerksbetriebe | Handschlag mit KI" },
		{
			name: "description",
			content: "Chat-Assistent, der Berichte schreibt, Kundenanfragen analysiert, Angebote vorbereitet und Termine zusammenfasst."
		},
		{
			property: "og:title",
			content: "KI-Assistent für Handwerksbetriebe | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Fragen stellen, Texte verbessern, Angebote und Berichte automatisch erzeugen."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$30, "component")
});
var $$splitComponentImporter$29 = () => import("./login-B7ASz4Tk.mjs");
/** Übersetzt Supabase-Fehler; unbekannte werden im Wortlaut gezeigt (Fehlersuche). */
var Route$34 = createFileRoute("/login")({
	head: () => ({ meta: [{ title: "Anmelden | Digitaler Geselle" }] }),
	component: lazyRouteComponent($$splitComponentImporter$29, "component")
});
var $$splitComponentImporter$28 = () => import("./material-B4FNByv1.mjs");
var Route$33 = createFileRoute("/material")({
	head: () => ({ meta: [
		{ title: "Material & Fotos erfassen | Handschlag mit KI" },
		{
			name: "description",
			content: "Fotos mit Zeitstempel und GPS, QR- und Barcode-Scan sowie Materialerfassung per Sprache, Suche oder Favoriten."
		},
		{
			property: "og:title",
			content: "Material & Fotos erfassen | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "KI erkennt Material, Schäden und Montagefortschritt direkt aus dem Foto."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$28, "component")
});
var $$splitComponentImporter$27 = () => import("./materialabfrage-BMfSNBCd.mjs");
var Route$32 = createFileRoute("/materialabfrage")({
	head: () => ({ meta: [
		{ title: "Materialabfrage – Bestand & Baumärkte | Handschlag mit KI" },
		{
			name: "description",
			content: "Produkt eingeben, Firmenbestand prüfen und bei fehlendem Lagerbestand Baumärkte im Umkreis mit Preis, Navigation und Angebot finden."
		},
		{
			property: "og:title",
			content: "Materialabfrage | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Bestandsabfrage und Beschaffungsvorschläge inklusive Übernahme in den Auftrag."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$27, "component")
});
var $$splitComponentImporter$26 = () => import("./materialbedarf-CkjBbnhp.mjs");
var Route$31 = createFileRoute("/materialbedarf")({
	head: () => ({ meta: [
		{ title: "Materialbedarf anstehende Aufträge | Handschlag mit KI" },
		{
			name: "description",
			content: "Übersicht des benötigten Materials für alle anstehenden und laufenden Aufträge – gebündelt als Packliste je Auftrag."
		},
		{
			property: "og:title",
			content: "Materialbedarf | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Alle Materialien der anstehenden Aufträge auf einen Blick."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$26, "component")
});
var $$splitComponentImporter$25 = () => import("./profil-B-XSiQ73.mjs");
var Route$30 = createFileRoute("/profil")({
	head: () => ({ meta: [
		{ title: "Profil, Rollen & Einstellungen | Handschlag mit KI" },
		{
			name: "description",
			content: "Benutzer, Rollen und Rechte, Datenschutz, Firmenlogo, Signaturen, KI-Einstellungen und Roadmap der App."
		},
		{
			property: "og:title",
			content: "Profil, Rollen & Einstellungen | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "DSGVO-konform, mehrmandantenfähig, Offline-Modus mit Synchronisation."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$25, "component")
});
var Route$29 = createFileRoute("/api/extract")({ server: { handlers: { POST: async ({ request }) => {
	const { runAiTask, fehlerAntwort } = await import("./dienst.server-BcYSZ9Da.mjs");
	const { chatJson } = await import("./lovable.server-MusMOlnL.mjs").then((n) => n.n).then((n) => n.n);
	try {
		const body = await request.json().catch(() => null);
		const text = typeof body?.text === "string" ? body.text.trim() : "";
		if (!text) return Response.json({ error: "Kein Transkript übergeben." }, { status: 400 });
		if (text.length > 2e4) return Response.json({ error: "Das Transkript ist zu lang. Bitte in kürzeren Abschnitten aufnehmen." }, { status: 400 });
		const { ergebnis, aiRunId } = await runAiTask(request, "extract-report", text.length, async (modell) => {
			const { inhalt, nutzung } = await chatJson(modell, EXTRACT_REPORT_PROMPT, text);
			const bereinigt = inhalt.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
			let roh = null;
			try {
				roh = JSON.parse(bereinigt);
			} catch {
				roh = null;
			}
			return {
				ergebnis: normalisiereBerichtsDaten(roh),
				nutzung
			};
		});
		return Response.json({
			...ergebnis,
			aiRunId
		});
	} catch (e) {
		return fehlerAntwort(e);
	}
} } } });
var KATEGORIEN = [
	"Angebot",
	"Wartung",
	"Störung",
	"Reklamation",
	"Termin",
	"Rechnung",
	"Sonstiges"
];
var PRIORITAETEN = [
	"Hoch",
	"Mittel",
	"Niedrig"
];
var TERMINARTEN = [
	"Baustelle",
	"Kunde",
	"Wartung",
	"Notdienst",
	"Intern"
];
var str = (v, max = 2e3) => typeof v === "string" ? v.trim().slice(0, max) : "";
var zahl = (v) => {
	const n = typeof v === "number" ? v : typeof v === "string" ? parseFloat(v.replace(",", ".")) : NaN;
	return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 0;
};
var obj = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : null;
var positionenAus = (v) => (Array.isArray(v) ? v : []).map((p) => obj(p)).filter((p) => !!p).map((p) => ({
	text: str(p["text"], 300),
	menge: zahl(p["menge"]) || 1,
	einheit: str(p["einheit"], 20) || "psch",
	einzelpreis: zahl(p["einzelpreis"])
})).filter((p) => p.text).slice(0, 60);
var anfrageText = (e) => {
	const t = str(obj(e)?.["text"], 12001);
	return t && t.length <= 12e3 ? t : null;
};
var DRAFT_INVOICE = {
	system: `Du erstellst Rechnungsentwürfe für einen Handwerksbetrieb.
Grundlage sind das freigegebene Angebot und der freigegebene Baustellenbericht.
Regeln:
- Übernimm die Angebotspositionen mit ihren Preisen.
- Weicht der Bericht ab (mehr Stunden, zusätzliches Material, Nacharbeiten), passe Mengen an oder ergänze Positionen.
  Neue Positionen ohne Preis im Angebot bekommen einzelpreis 0.
- Arbeitszeit aus dem Bericht als Position in Std, wenn das Angebot Stundenpositionen hat.
- Schreibe in offene_punkte, was vor der Freigabe geklärt werden muss: Material ohne Nachweis,
  Abweichungen zum Angebot, fehlende Preise, Nacharbeiten, die evtl. nicht berechnet werden dürfen.
- Erfinde keine Preise, Mengen oder Leistungen.
Antworte ausschließlich mit JSON:
{"titel":"","positionen":[{"text":"","menge":1,"einheit":"psch|Std|m|m²|Stk","einzelpreis":0}],"hinweise":"Text für die Rechnung, z.B. Leistungszeitraum","offene_punkte":[""]}
Deutsch.`,
	nachricht: (e) => {
		const o = obj(e);
		if (!o) return null;
		const bericht = str(o["bericht"], 20001);
		const angebot = obj(o["angebot"]);
		const positionen = angebot ? positionenAus(angebot["positionen"]) : [];
		if (!bericht && positionen.length === 0) return null;
		const text = [
			`Kunde: ${str(o["kunde"], 200) || "unbekannt"}`,
			angebot ? `Angebot "${str(angebot["titel"], 200)}":\n${positionen.map((p) => `- ${p.menge} ${p.einheit} ${p.text} à ${p.einzelpreis} EUR`).join("\n")}` : "Kein Angebot vorhanden.",
			bericht ? `Baustellenbericht:\n${bericht}` : "Kein freigegebener Baustellenbericht vorhanden."
		].join("\n\n");
		return text.length <= 2e4 ? text : null;
	},
	pruefe: (raw) => {
		const o = obj(raw);
		if (!o) return null;
		const positionen = positionenAus(o["positionen"]);
		if (positionen.length === 0) return null;
		const offen = Array.isArray(o["offene_punkte"]) ? o["offene_punkte"] : [];
		return {
			titel: str(o["titel"], 200),
			positionen,
			hinweise: str(o["hinweise"], 2e3),
			offene_punkte: offen.map((p) => str(p, 300)).filter(Boolean).slice(0, 20)
		};
	}
};
var DRAFT_APPOINTMENT = {
	system: `Du schlägst aus einer Kundenanfrage einen Termin für einen Handwerksbetrieb vor.
Antworte ausschließlich mit JSON:
{"titel":"kurz, z.B. Aufmaß Bad Weber","art":"Baustelle|Kunde|Wartung|Notdienst|Intern","dauer_minuten":60,"wunschtermin":"YYYY-MM-DDTHH:MM oder leer","zeitfenster":[{"von":"YYYY-MM-DDTHH:MM","bis":"YYYY-MM-DDTHH:MM","text":"wie im Text, z.B. Dienstag nachmittag"}],"ort":"Adresse oder leer","notiz":"was mitzubringen oder zu klären ist"}
zeitfenster: ALLE Tage und Zeiträume, die der Kunde als möglich nennt, höchstens 6, frühestes zuerst.
Relative Angaben ("nächsten Dienstag", "Anfang nächster Woche") rechnest du ab dem genannten heutigen
Datum um. Vormittag = 08:00-12:00, nachmittag = 12:00-17:00, ganzer Tag/ohne Uhrzeit = 07:00-17:00,
"ab 15 Uhr" = 15:00-18:00, feste Uhrzeit = diese Uhrzeit bis Uhrzeit plus Dauer.
Zeiten, an denen der Kunde NICHT kann, gehören nicht hinein. Nennt er nichts, bleibt die Liste leer.
wunschtermin = Beginn des ersten Zeitfensters, sonst leer.
Art Notdienst bei Ausfall von Heizung, Wasser oder Strom. Erfinde keine Adresse. Deutsch.`,
	nachricht: (e) => {
		const o = obj(e);
		const t = anfrageText(e);
		if (!o || !t) return null;
		return [
			`Heute: ${str(o["heute"], 40)}`,
			str(o["zusammenfassung"]) ? `Zusammenfassung: ${str(o["zusammenfassung"])}` : "",
			"Anfrage:",
			t
		].filter(Boolean).join("\n");
	},
	pruefe: (raw) => {
		const o = obj(raw);
		if (!o) return null;
		const art = str(o["art"]);
		const wunsch = str(o["wunschtermin"], 16);
		const dauer = Math.round(zahl(o["dauer_minuten"]));
		return {
			titel: str(o["titel"], 200) || "Termin",
			art: TERMINARTEN.includes(art) ? art : "Kunde",
			dauer_minuten: dauer >= 15 && dauer <= 600 ? dauer : 60,
			wunschtermin: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(wunsch) ? wunsch : "",
			ort: str(o["ort"], 300),
			notiz: str(o["notiz"], 1e3),
			zeitfenster: zeitfensterAus(o["zeitfenster"])
		};
	}
};
var ZEIT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
function zeitfensterAus(v) {
	return (Array.isArray(v) ? v : []).map((z) => obj(z)).filter((z) => !!z).map((z) => ({
		von: str(z["von"], 16),
		bis: str(z["bis"], 16),
		text: str(z["text"], 120)
	})).filter((z) => ZEIT.test(z.von) && ZEIT.test(z.bis) && z.bis > z.von).slice(0, 6);
}
var BUERO_AUFGABEN = {
	"classify-inquiry": {
		system: `Du ordnest Kundenanfragen für einen Handwerksbetrieb (SHK, Elektro, Ausbau) ein.
Antworte ausschließlich mit JSON:
{"kunde_name":"","kontakt":"Telefon oder E-Mail, falls genannt","anliegen":"max. 8 Wörter","kategorie":"Angebot|Wartung|Störung|Reklamation|Termin|Rechnung|Sonstiges","prioritaet":"Hoch|Mittel|Niedrig","zusammenfassung":"2-3 Sätze","erkannte_daten":[{"label":"z.B. Adresse, Objekt, Wunschtermin, Gerät","wert":""}]}
Priorität Hoch bei Ausfall von Heizung, Wasser oder Strom, Gefahr oder Wasserschaden.
Erfinde nichts. Was nicht im Text steht, bleibt leer. Deutsch.`,
		nachricht: anfrageText,
		pruefe: (raw) => {
			const o = obj(raw);
			if (!o) return null;
			const kat = str(o["kategorie"]);
			const prio = str(o["prioritaet"]);
			const daten = Array.isArray(o["erkannte_daten"]) ? o["erkannte_daten"] : [];
			return {
				kunde_name: str(o["kunde_name"], 200),
				kontakt: str(o["kontakt"], 200),
				anliegen: str(o["anliegen"], 120),
				kategorie: KATEGORIEN.includes(kat) ? kat : "Sonstiges",
				prioritaet: PRIORITAETEN.includes(prio) ? prio : "Mittel",
				zusammenfassung: str(o["zusammenfassung"], 1e3),
				erkannte_daten: daten.map((d) => obj(d)).filter((d) => !!d).map((d) => ({
					label: str(d["label"], 60),
					wert: str(d["wert"], 300)
				})).filter((d) => d.label && d.wert).slice(0, 12)
			};
		}
	},
	"draft-reply": {
		system: `Du schreibst Antwortentwürfe auf Kundenanfragen für einen Handwerksbetrieb.
Freundlich, kurz, sachlich, in Sie-Form, auf Deutsch. Keine Preise, Termine oder Zusagen erfinden:
wo etwas offen ist, kündige eine Rückmeldung an oder frage nach. Unterschreibe mit dem Absender.
Antworte ausschließlich mit JSON: {"antwort":"..."}`,
		nachricht: (e) => {
			const o = obj(e);
			const t = anfrageText(e);
			if (!o || !t) return null;
			return [
				`Betrieb: ${str(o["betrieb"], 200)}`,
				`Absender: ${str(o["absender"], 200)}`,
				str(o["termin"], 200) ? `Vom Büro bestätigter Termin (in der Antwort verbindlich zusagen): ${str(o["termin"], 200)}` : "",
				str(o["zusammenfassung"]) ? `Zusammenfassung: ${str(o["zusammenfassung"])}` : "",
				"Anfrage:",
				t
			].filter(Boolean).join("\n");
		},
		pruefe: (raw) => {
			const antwort = str(obj(raw)?.["antwort"], 6e3);
			return antwort ? { antwort } : null;
		}
	},
	"draft-offer": {
		system: `Du erstellst Angebotsentwürfe für einen Handwerksbetrieb aus einer Kundenanfrage.
Gliedere die Leistung in sinnvolle Positionen (Demontage, Material, Montage, Nebenarbeiten).
Antworte ausschließlich mit JSON:
{"titel":"kurz","einleitung":"2-3 Sätze an den Kunden","positionen":[{"text":"","menge":1,"einheit":"psch|Std|m|m²|Stk","einzelpreis":0}],"hinweise":"offene Punkte für das Büro"}
Preise nur übernehmen, wenn sie in der Anfrage genannt sind, sonst einzelpreis 0 – das Büro trägt sie ein.
Mengen nur aus der Anfrage, sonst 1. Erfinde keine Maße. Deutsch.`,
		nachricht: (e) => {
			const o = obj(e);
			const t = anfrageText(e);
			if (!o || !t) return null;
			return [
				str(o["kunde"]) ? `Kunde: ${str(o["kunde"], 200)}` : "",
				str(o["zusammenfassung"]) ? `Zusammenfassung: ${str(o["zusammenfassung"])}` : "",
				"Anfrage:",
				t
			].filter(Boolean).join("\n");
		},
		pruefe: (raw) => {
			const o = obj(raw);
			if (!o || !Array.isArray(o["positionen"])) return null;
			const positionen = positionenAus(o["positionen"]);
			if (positionen.length === 0) return null;
			return {
				titel: str(o["titel"], 200),
				einleitung: str(o["einleitung"], 2e3),
				positionen,
				hinweise: str(o["hinweise"], 2e3)
			};
		}
	},
	"draft-invoice": DRAFT_INVOICE,
	"draft-appointment": DRAFT_APPOINTMENT
};
/** Entfernt Markdown-Codezäune und parst JSON; null bei Fehler. */
function parseKiJson(inhalt) {
	const bereinigt = inhalt.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
	try {
		return JSON.parse(bereinigt);
	} catch {
		return null;
	}
}
var liste = (v, max) => (Array.isArray(v) ? v : []).map((x) => str(x, 300)).filter(Boolean).slice(0, max);
var BOOSTER_AUFGABEN = { "write-sales-text": {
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
			str(o["bemerkung"]) ? `Bemerkung: ${str(o["bemerkung"], 1e3)}` : ""
		].filter(Boolean).join("\n");
	},
	pruefe: (raw) => {
		const o = obj(raw);
		const text = str(o?.["text"], 1500);
		if (!o || !text) return null;
		return {
			ueberschrift: str(o["ueberschrift"], 120),
			text,
			argumente: liste(o["argumente"], 6),
			rueckfragen: liste(o["rueckfragen"], 4)
		};
	}
} };
/** Alle textbasierten Aufgaben, die über /api/ki laufen. */
var TEXT_AUFGABEN = {
	...BUERO_AUFGABEN,
	...BOOSTER_AUFGABEN
};
function istTextAufgabe(v) {
	return typeof v === "string" && Object.hasOwn(TEXT_AUFGABEN, v);
}
/**
* Allgemeiner Einstieg in den zentralen KI-Dienst für textbasierte Aufgaben.
* Body: { aufgabe: <Büro- oder Booster-Aufgabe>, eingabe: {...} }
*/
var Route$28 = createFileRoute("/api/ki")({ server: { handlers: { POST: async ({ request }) => {
	const { runAiTask, fehlerAntwort } = await import("./dienst.server-BcYSZ9Da.mjs");
	const { chatJson } = await import("./lovable.server-MusMOlnL.mjs").then((n) => n.n).then((n) => n.n);
	try {
		const body = await request.json().catch(() => null);
		if (!istTextAufgabe(body?.aufgabe)) return Response.json({ error: "Unbekannte KI-Aufgabe." }, { status: 400 });
		const aufgabe = body.aufgabe;
		const def = TEXT_AUFGABEN[aufgabe];
		const nachricht = def.nachricht(body.eingabe);
		if (!nachricht) return Response.json({ error: "Die Eingabe fehlt oder ist zu lang." }, { status: 400 });
		const { ergebnis, aiRunId } = await runAiTask(request, AUFGABEN[aufgabe].id, nachricht.length, async (modell) => {
			const { inhalt, nutzung } = await chatJson(modell, def.system, nachricht);
			return {
				ergebnis: def.pruefe(parseKiJson(inhalt)),
				nutzung
			};
		});
		return Response.json({
			ergebnis,
			aiRunId
		});
	} catch (e) {
		return fehlerAntwort(e);
	}
} } } });
/**
* E-Mail-Anbindung des Büros.
* Body: { aktion: "abrufen" } | { aktion: "testen" } | { aktion: "senden", anfrageId }
*   | { aktion: "kalender_belegt", von, bis } | { aktion: "kalender_eintragen", termin }
*/
var Route$27 = createFileRoute("/api/mail")({ server: { handlers: { POST: async ({ request }) => {
	const dienst = await import("./dienst.server-Bbqh3Th9.mjs");
	try {
		const body = await request.json().catch(() => null);
		const datum = (v) => {
			const d = typeof v === "string" ? new Date(v) : null;
			return d && !Number.isNaN(d.getTime()) ? d : null;
		};
		const text = (v, max) => typeof v === "string" ? v.slice(0, max) : "";
		switch (body?.aktion) {
			case "abrufen": return Response.json(await dienst.mailsAbrufen(request));
			case "testen": return Response.json(await dienst.verbindungTesten(request));
			case "senden":
				if (typeof body.anfrageId !== "string") return Response.json({ error: "Anfrage fehlt." }, { status: 400 });
				return Response.json(await dienst.antwortSenden(request, body.anfrageId));
			case "kalender_belegt": {
				const von = datum(body.von);
				const bis = datum(body.bis);
				if (!von || !bis || bis <= von) return Response.json({ error: "Zeitraum fehlt." }, { status: 400 });
				return Response.json(await dienst.kalenderBelegt(request, von, bis));
			}
			case "kalender_eintragen": {
				const t = body.termin;
				const beginn = datum(t?.beginn);
				const ende = datum(t?.ende);
				if (!t || !beginn || !ende || ende <= beginn) return Response.json({ error: "Termin unvollständig." }, { status: 400 });
				return Response.json(await dienst.kalenderEintragen(request, {
					titel: text(t.titel, 200) || "Termin",
					beginn,
					ende,
					ort: text(t.ort, 300),
					notiz: text(t.notiz, 2e3)
				}));
			}
			default: return Response.json({ error: "Unbekannte Aktion." }, { status: 400 });
		}
	} catch (e) {
		return dienst.mailFehlerAntwort(e);
	}
} } } });
var Route$26 = createFileRoute("/api/transcribe")({ server: { handlers: { POST: async ({ request }) => {
	const { runAiTask, fehlerAntwort } = await import("./dienst.server-BcYSZ9Da.mjs");
	const { transkribiere } = await import("./lovable.server-MusMOlnL.mjs").then((n) => n.n).then((n) => n.n);
	try {
		const audio = (await request.formData().catch(() => null))?.get("file");
		if (!(audio instanceof File) || audio.size < 2048) return Response.json({ error: "Die Aufnahme war leer oder zu kurz. Bitte erneut aufnehmen." }, { status: 400 });
		if (audio.size > 20971520) return Response.json({ error: "Die Aufnahme ist zu groß. Bitte in kürzeren Abschnitten aufnehmen." }, { status: 400 });
		const { ergebnis, aiRunId } = await runAiTask(request, "transcribe", null, async (modell) => {
			const { text } = await transkribiere(modell, audio, "de");
			return {
				ergebnis: text,
				nutzung: null
			};
		});
		return Response.json({
			text: ergebnis,
			aiRunId
		});
	} catch (e) {
		return fehlerAntwort(e);
	}
} } } });
var $$splitComponentImporter$24 = () => import("./auftraege-DytUbxpf.mjs");
var Route$25 = createFileRoute("/auftraege/")({
	head: () => ({ meta: [
		{ title: "Aufträge verwalten | Handschlag mit KI" },
		{
			name: "description",
			content: "Alle Aufträge nach Status filtern: Neu, Geplant, Unterwegs, In Arbeit, Abgeschlossen und Abgerechnet."
		},
		{
			property: "og:title",
			content: "Aufträge verwalten | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Auftragsliste mit Status, Terminen, Kunden und KI-Dokumentation."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$24, "component")
});
var $$splitComponentImporter$23 = () => import("../_orderId-D00EhUnA.mjs");
var Route$24 = createFileRoute("/auftraege/$orderId")({
	head: () => ({ meta: [
		{ title: "Auftragsdetail | Handschlag mit KI" },
		{
			name: "description",
			content: "Auftrag mit Zeiten, Material, Fotos, Sprachprotokollen und automatischem KI-Baustellenbericht."
		},
		{
			property: "og:title",
			content: "Auftragsdetail | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Alle Baustellendaten eines Auftrags an einem Ort – inklusive KI-Bericht."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$23, "component")
});
/** Nächster Arbeitsschritt, den auch Monteure melden dürfen. */
var $$splitComponentImporter$22 = () => import("./neu-BbWTEOXm.mjs");
var Route$23 = createFileRoute("/auftraege/neu")({
	validateSearch: (s) => typeof s["angebotId"] === "string" ? { angebotId: s["angebotId"] } : {},
	head: () => ({ meta: [{ title: "Neuer Auftrag | Handschlag mit KI" }] }),
	component: lazyRouteComponent($$splitComponentImporter$22, "component")
});
var $$splitComponentImporter$21 = () => import("./bericht._orderId-BdQOg6-h.mjs");
var Route$22 = createFileRoute("/bericht/$orderId")({
	head: () => ({ meta: [
		{ title: "Automatischer Baustellenbericht | Handschlag mit KI" },
		{
			name: "description",
			content: "Die KI kombiniert Sprache, Material, Fotos und Zeiten zu einem fertigen Baustellenbericht mit PDF-, Word- und E-Mail-Export."
		},
		{
			property: "og:title",
			content: "Automatischer Baustellenbericht | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Ein Klick, fertiger Bericht inklusive Fotodokumentation und Unterschrift."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$21, "component")
});
var $$splitComponentImporter$20 = () => import("./booster.index-YgkJdQJZ.mjs");
var Route$21 = createFileRoute("/booster/")({
	head: () => ({ meta: [
		{ title: "Dashboard – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "KI-Design- und Verkaufsassistent für Handwerksbetriebe: Projekte, Visualisierungen, Angebote und Verkaufs-KPIs auf einen Blick."
		},
		{
			property: "og:title",
			content: "Kreativ- & Verkaufs-Booster – Dashboard"
		},
		{
			property: "og:description",
			content: "Zeigen statt erklären. Begeistern statt überzeugen. Der KI-Verkaufsassistent für das Handwerk."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$20, "component")
});
var $$splitComponentImporter$19 = () => import("./booster.angebote-BfHxzAvy.mjs");
var Route$20 = createFileRoute("/booster/angebote")({
	head: () => ({ meta: [
		{ title: "Angebote – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "Angebote mit Visualisierung, Preisvarianten und Premium-Optionen als PDF."
		},
		{
			property: "og:title",
			content: "Angebote"
		},
		{
			property: "og:description",
			content: "Emotionale Angebote mit fotorealistischen Projektvorschauen."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$19, "component")
});
var $$splitComponentImporter$18 = () => import("./booster.auswertung-BmMgy1W4.mjs");
var Route$19 = createFileRoute("/booster/auswertung")({
	head: () => ({ meta: [
		{ title: "Verkaufsauswertung – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "KPIs zu Abschlussquote, Premiumverkauf, Auftragswert und Bearbeitungszeit."
		},
		{
			property: "og:title",
			content: "Verkaufsauswertung"
		},
		{
			property: "og:description",
			content: "Messbar mehr Abschlüsse durch KI-Visualisierungen."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$18, "component")
});
var $$splitComponentImporter$17 = () => import("./booster.einstellungen-LTUx5Sfi.mjs");
var Route$18 = createFileRoute("/booster/einstellungen")({
	head: () => ({ meta: [
		{ title: "Einstellungen – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "Corporate Design, Promptbibliothek, Rollen, Integrationen und KI-Anbieter."
		},
		{
			property: "og:title",
			content: "Einstellungen"
		},
		{
			property: "og:description",
			content: "Betrieb, Design und KI-Anbindung konfigurieren."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$17, "component")
});
var $$splitComponentImporter$16 = () => import("./booster.ideen-C5JuBKXo.mjs");
var Route$17 = createFileRoute("/booster/ideen")({
	head: () => ({ meta: [
		{ title: "Ideenbibliothek – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "Inspirationen nach Stil, Material, Budget und Trend für Kundengespräche."
		},
		{
			property: "og:title",
			content: "Ideenbibliothek"
		},
		{
			property: "og:description",
			content: "Stile, Materialien und Trends für jedes Gewerk."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$16, "component")
});
var $$splitComponentImporter$15 = () => import("./booster.kunden-D_LWAm-9.mjs");
var Route$16 = createFileRoute("/booster/kunden")({
	head: () => ({ meta: [
		{ title: "Kundenverwaltung – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "Alle Kunden mit Projektstatus, Visualisierungen, Angeboten und Berater."
		},
		{
			property: "og:title",
			content: "Kundenverwaltung"
		},
		{
			property: "og:description",
			content: "Kunden, Projekte und Angebote zentral im Blick."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$15, "component")
});
var $$splitComponentImporter$14 = () => import("./booster.visualisierungen-DEXIHV5q.mjs");
var Route$15 = createFileRoute("/booster/visualisierungen")({
	head: () => ({ meta: [
		{ title: "Visualisierungen – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "Alle KI-Visualisierungen mit Varianten, Vorher-Nachher-Vergleich und Lightbox."
		},
		{
			property: "og:title",
			content: "Visualisierungen"
		},
		{
			property: "og:description",
			content: "Fotorealistische Entwürfe für jedes Kundenprojekt."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$14, "component")
});
var Route$14 = createFileRoute("/buero/")({ beforeLoad: () => {
	throw redirect({ to: "/buero/dashboard" });
} });
var $$splitComponentImporter$13 = () => import("./buero.anfragen-CFdpUE0e.mjs");
/** Automatischer Abruf, solange die Seite offen ist. */
var Route$13 = createFileRoute("/buero/anfragen")({
	head: () => ({ meta: [{ title: "Kundenanfragen – Feierabend-Garant" }, {
		name: "description",
		content: "Eingehende Kundenanfragen mit KI-Zusammenfassung und vorbereiteter Antwort."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$13, "component")
});
/** Anfrage einem Kunden der Plattform zuordnen oder daraus einen neuen Kunden anlegen. */
/** Ergebnis des Terminabgleichs: Wunschfenster, Konflikte, Auswahl. */
var $$splitComponentImporter$12 = () => import("./buero.angebote-Cfe6FLyB.mjs");
var Route$12 = createFileRoute("/buero/angebote")({
	validateSearch: (s) => typeof s["id"] === "string" ? { id: s["id"] } : {},
	head: () => ({ meta: [{ title: "Angebotsassistent – Feierabend-Garant" }, {
		name: "description",
		content: "Angebotsentwürfe aus Kundenanfragen prüfen, bearbeiten und freigeben."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$12, "component")
});
var $$splitComponentImporter$11 = () => import("./buero.auswertungen-DjLTfEpw.mjs");
var Route$11 = createFileRoute("/buero/auswertungen")({
	head: () => ({ meta: [
		{ title: "Auswertungen – Feierabend-Garant" },
		{
			name: "description",
			content: "Zeitersparnis, Bearbeitungszeit, Antwortzeit und Top-Zeitfresser im Überblick."
		},
		{
			property: "og:title",
			content: "Auswertungen – Feierabend-Garant"
		},
		{
			property: "og:description",
			content: "Zeitersparnis und Kennzahlen Ihres Büros im Überblick."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$11, "component")
});
var $$splitComponentImporter$10 = () => import("./buero.dashboard-BRwhRKtr.mjs");
var Route$10 = createFileRoute("/buero/dashboard")({
	head: () => ({ meta: [
		{ title: "Dashboard – Feierabend-Garant" },
		{
			name: "description",
			content: "Heutige Aufgaben, Zeitersparnis und Automatisierungen auf einen Blick."
		},
		{
			property: "og:title",
			content: "Dashboard – Feierabend-Garant"
		},
		{
			property: "og:description",
			content: "Heutige Aufgaben, Zeitersparnis und Automatisierungen auf einen Blick."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./buero.dokumente-Cl6PYheK.mjs");
var Route$9 = createFileRoute("/buero/dokumente")({
	head: () => ({ meta: [
		{ title: "Dokumente – Feierabend-Garant" },
		{
			name: "description",
			content: "Automatische Dokumentenablage: KI erkennt Typ, Kunde, Projekt und Datum."
		},
		{
			property: "og:title",
			content: "Dokumente – Feierabend-Garant"
		},
		{
			property: "og:description",
			content: "Automatische Dokumentenablage mit KI-Erkennung."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./buero.einstellungen-X95wdOuV.mjs");
var Route$8 = createFileRoute("/buero/einstellungen")({
	head: () => ({ meta: [
		{ title: "Einstellungen – Feierabend-Garant" },
		{
			name: "description",
			content: "Firmendaten, Stundensätze, Textbausteine, KI-Provider, Rollen und Integrationen."
		},
		{
			property: "og:title",
			content: "Einstellungen – Feierabend-Garant"
		},
		{
			property: "og:description",
			content: "Firmendaten, KI-Provider, Rollen und Integrationen verwalten."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var $$splitComponentImporter$7 = () => import("./buero.rechnungen-DXcmu-cY.mjs");
var Route$7 = createFileRoute("/buero/rechnungen")({
	validateSearch: (s) => typeof s["id"] === "string" ? { id: s["id"] } : {},
	head: () => ({ meta: [{ title: "Rechnungen – Feierabend-Garant" }, {
		name: "description",
		content: "Vom Baustellenbericht zum Rechnungsentwurf – mit Ampelsystem für Vollständigkeit."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
/** Baustellenbericht eines Auftrags als Text für die KI, nur aus freigegebenen Protokollen. */
var $$splitComponentImporter$6 = () => import("./buero.termine-vxtqtJqw.mjs");
var Route$6 = createFileRoute("/buero/termine")({
	validateSearch: (s) => typeof s["id"] === "string" ? { id: s["id"] } : {},
	head: () => ({ meta: [{ title: "Termine – Feierabend-Garant" }, {
		name: "description",
		content: "Baustellen-, Kunden- und Wartungstermine, auf Wunsch aus Anfragen vorgeschlagen."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./kunden-DAhhQAL4.mjs");
var Route$5 = createFileRoute("/kunden/")({
	head: () => ({ meta: [
		{ title: "Kundenverwaltung | Handschlag mit KI" },
		{
			name: "description",
			content: "Stammdaten, Ansprechpartner, Standorte und komplette Historie aller Kunden im Handwerksbetrieb."
		},
		{
			property: "og:title",
			content: "Kundenverwaltung | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Kunden, Angebote, Aufträge und Rechnungen übersichtlich auf dem Smartphone."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("../_customerId-RpaYRLhX.mjs");
var Route$4 = createFileRoute("/kunden/$customerId")({
	head: () => ({ meta: [
		{ title: "Kundenakte | Handschlag mit KI" },
		{
			name: "description",
			content: "Kundenakte mit Stammdaten, Ansprechpartnern, Aufträgen, Angeboten und Historie."
		},
		{
			property: "og:title",
			content: "Kundenakte | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Alle Vorgänge eines Kunden auf einen Blick – mobil verfügbar."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var $$splitComponentImporter$3 = () => import("./booster.praesentation._id-B0sXyNUV.mjs");
var Route$3 = createFileRoute("/booster/praesentation/$id")({
	head: () => ({ meta: [
		{ title: "Live-Beratung – Kundenmodus" },
		{
			name: "description",
			content: "Vollbild-Präsentationsmodus für das Kundengespräch mit sofortigen KI-Varianten."
		},
		{
			property: "og:title",
			content: "Live-Beratung im Kundenmodus"
		},
		{
			property: "og:description",
			content: "Der Kunde sieht nur die Visualisierung – Feedback erzeugt sofort neue Varianten."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./booster.projekte.index-CppvVoNu.mjs");
var Route$2 = createFileRoute("/booster/projekte/")({
	head: () => ({ meta: [
		{ title: "Projekte – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "Alle Kundenprojekte mit Fotos, Status, Budget und Visualisierungen."
		},
		{
			property: "og:title",
			content: "Projekte"
		},
		{
			property: "og:description",
			content: "Kundenprojekte anlegen, visualisieren und verkaufen."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./booster.projekte._id-BWCgSfg6.mjs");
var Route$1 = createFileRoute("/booster/projekte/$id")({
	head: () => ({ meta: [
		{ title: "Projektansicht – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "Projektfoto, KI-Varianten, Materialkonfigurator, Moodboard und Angebot."
		},
		{
			property: "og:title",
			content: "Projektansicht"
		},
		{
			property: "og:description",
			content: "Vom Projektfoto zur fotorealistischen Verkaufsvorlage."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./booster.projekte.neu-Dvkh_5Cz.mjs");
var Route = createFileRoute("/booster/projekte/neu")({
	head: () => ({ meta: [
		{ title: "Neues Projekt anlegen – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "Kundenprojekt mit Gewerk, Projektart, Budget und Stilrichtung anlegen."
		},
		{
			property: "og:title",
			content: "Neues Projekt anlegen"
		},
		{
			property: "og:description",
			content: "In wenigen Schritten zum visualisierten Kundenprojekt."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
var IndexRoute = Route$43.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$44
});
var AnfragenRoute = Route$42.update({
	id: "/anfragen",
	path: "/anfragen",
	getParentRoute: () => Route$44
});
var AngeboteRoute = Route$41.update({
	id: "/angebote",
	path: "/angebote",
	getParentRoute: () => Route$44
});
var AufnahmeRoute = Route$40.update({
	id: "/aufnahme",
	path: "/aufnahme",
	getParentRoute: () => Route$44
});
var BoosterRoute = Route$39.update({
	id: "/booster",
	path: "/booster",
	getParentRoute: () => Route$44
});
var BueroRoute = Route$38.update({
	id: "/buero",
	path: "/buero",
	getParentRoute: () => Route$44
});
var EinrichtungRoute = Route$37.update({
	id: "/einrichtung",
	path: "/einrichtung",
	getParentRoute: () => Route$44
});
var FotoRoute = Route$36.update({
	id: "/foto",
	path: "/foto",
	getParentRoute: () => Route$44
});
var KiRoute = Route$35.update({
	id: "/ki",
	path: "/ki",
	getParentRoute: () => Route$44
});
var LoginRoute = Route$34.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$44
});
var MaterialRoute = Route$33.update({
	id: "/material",
	path: "/material",
	getParentRoute: () => Route$44
});
var MaterialabfrageRoute = Route$32.update({
	id: "/materialabfrage",
	path: "/materialabfrage",
	getParentRoute: () => Route$44
});
var MaterialbedarfRoute = Route$31.update({
	id: "/materialbedarf",
	path: "/materialbedarf",
	getParentRoute: () => Route$44
});
var ProfilRoute = Route$30.update({
	id: "/profil",
	path: "/profil",
	getParentRoute: () => Route$44
});
var ApiExtractRoute = Route$29.update({
	id: "/api/extract",
	path: "/api/extract",
	getParentRoute: () => Route$44
});
var ApiKiRoute = Route$28.update({
	id: "/api/ki",
	path: "/api/ki",
	getParentRoute: () => Route$44
});
var ApiMailRoute = Route$27.update({
	id: "/api/mail",
	path: "/api/mail",
	getParentRoute: () => Route$44
});
var ApiTranscribeRoute = Route$26.update({
	id: "/api/transcribe",
	path: "/api/transcribe",
	getParentRoute: () => Route$44
});
var AuftraegeIndexRoute = Route$25.update({
	id: "/auftraege/",
	path: "/auftraege/",
	getParentRoute: () => Route$44
});
var AuftraegeOrderIdRoute = Route$24.update({
	id: "/auftraege/$orderId",
	path: "/auftraege/$orderId",
	getParentRoute: () => Route$44
});
var AuftraegeNeuRoute = Route$23.update({
	id: "/auftraege/neu",
	path: "/auftraege/neu",
	getParentRoute: () => Route$44
});
var BerichtOrderIdRoute = Route$22.update({
	id: "/bericht/$orderId",
	path: "/bericht/$orderId",
	getParentRoute: () => Route$44
});
var BoosterIndexRoute = Route$21.update({
	id: "/",
	path: "/",
	getParentRoute: () => BoosterRoute
});
var BoosterAngeboteRoute = Route$20.update({
	id: "/angebote",
	path: "/angebote",
	getParentRoute: () => BoosterRoute
});
var BoosterAuswertungRoute = Route$19.update({
	id: "/auswertung",
	path: "/auswertung",
	getParentRoute: () => BoosterRoute
});
var BoosterEinstellungenRoute = Route$18.update({
	id: "/einstellungen",
	path: "/einstellungen",
	getParentRoute: () => BoosterRoute
});
var BoosterIdeenRoute = Route$17.update({
	id: "/ideen",
	path: "/ideen",
	getParentRoute: () => BoosterRoute
});
var BoosterKundenRoute = Route$16.update({
	id: "/kunden",
	path: "/kunden",
	getParentRoute: () => BoosterRoute
});
var BoosterVisualisierungenRoute = Route$15.update({
	id: "/visualisierungen",
	path: "/visualisierungen",
	getParentRoute: () => BoosterRoute
});
var BueroIndexRoute = Route$14.update({
	id: "/",
	path: "/",
	getParentRoute: () => BueroRoute
});
var BueroAnfragenRoute = Route$13.update({
	id: "/anfragen",
	path: "/anfragen",
	getParentRoute: () => BueroRoute
});
var BueroAngeboteRoute = Route$12.update({
	id: "/angebote",
	path: "/angebote",
	getParentRoute: () => BueroRoute
});
var BueroAuswertungenRoute = Route$11.update({
	id: "/auswertungen",
	path: "/auswertungen",
	getParentRoute: () => BueroRoute
});
var BueroDashboardRoute = Route$10.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => BueroRoute
});
var BueroDokumenteRoute = Route$9.update({
	id: "/dokumente",
	path: "/dokumente",
	getParentRoute: () => BueroRoute
});
var BueroEinstellungenRoute = Route$8.update({
	id: "/einstellungen",
	path: "/einstellungen",
	getParentRoute: () => BueroRoute
});
var BueroRechnungenRoute = Route$7.update({
	id: "/rechnungen",
	path: "/rechnungen",
	getParentRoute: () => BueroRoute
});
var BueroTermineRoute = Route$6.update({
	id: "/termine",
	path: "/termine",
	getParentRoute: () => BueroRoute
});
var KundenIndexRoute = Route$5.update({
	id: "/kunden/",
	path: "/kunden/",
	getParentRoute: () => Route$44
});
var KundenCustomerIdRoute = Route$4.update({
	id: "/kunden/$customerId",
	path: "/kunden/$customerId",
	getParentRoute: () => Route$44
});
var BoosterPraesentationIdRoute = Route$3.update({
	id: "/praesentation/$id",
	path: "/praesentation/$id",
	getParentRoute: () => BoosterRoute
});
var BoosterProjekteIndexRoute = Route$2.update({
	id: "/projekte/",
	path: "/projekte/",
	getParentRoute: () => BoosterRoute
});
var BoosterRouteChildren = {
	BoosterAngeboteRoute,
	BoosterAuswertungRoute,
	BoosterEinstellungenRoute,
	BoosterIdeenRoute,
	BoosterKundenRoute,
	BoosterVisualisierungenRoute,
	BoosterIndexRoute,
	BoosterPraesentationIdRoute,
	BoosterProjekteIdRoute: Route$1.update({
		id: "/projekte/$id",
		path: "/projekte/$id",
		getParentRoute: () => BoosterRoute
	}),
	BoosterProjekteNeuRoute: Route.update({
		id: "/projekte/neu",
		path: "/projekte/neu",
		getParentRoute: () => BoosterRoute
	}),
	BoosterProjekteIndexRoute
};
var BoosterRouteWithChildren = BoosterRoute._addFileChildren(BoosterRouteChildren);
var BueroRouteChildren = {
	BueroAnfragenRoute,
	BueroAngeboteRoute,
	BueroAuswertungenRoute,
	BueroDashboardRoute,
	BueroDokumenteRoute,
	BueroEinstellungenRoute,
	BueroRechnungenRoute,
	BueroTermineRoute,
	BueroIndexRoute
};
var rootRouteChildren = {
	IndexRoute,
	AnfragenRoute,
	AngeboteRoute,
	AufnahmeRoute,
	BoosterRoute: BoosterRouteWithChildren,
	BueroRoute: BueroRoute._addFileChildren(BueroRouteChildren),
	EinrichtungRoute,
	FotoRoute,
	KiRoute,
	LoginRoute,
	MaterialRoute,
	MaterialabfrageRoute,
	MaterialbedarfRoute,
	ProfilRoute,
	ApiExtractRoute,
	ApiKiRoute,
	ApiMailRoute,
	ApiTranscribeRoute,
	AuftraegeOrderIdRoute,
	AuftraegeNeuRoute,
	BerichtOrderIdRoute,
	KundenCustomerIdRoute,
	AuftraegeIndexRoute,
	KundenIndexRoute
};
var routeTree = Route$44._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
var getRouter = () => {
	const queryClient = new QueryClient();
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
export { useAuth as A, leereAuswertung as C, voiceLogsForOrder as D, subscribeVoiceLogs as E, AUFGABEN as M, parseMinutes as N, cn as O, formatRecordedAt as S, saveVoiceLog as T, kiAufruf as _, Route$6 as a, formatDuration as b, Route$22 as c, TERMINARTEN as f, kiAufgabe as g, aufnahmeVormerken as h, Route$4 as i, useBetrieb as j, istUuid as k, Route$23 as l, Route$40 as m, Route$1 as n, Route$7 as o, Route$36 as p, Route$3 as r, Route$12 as s, router_exports as t, Route$24 as u, auswertungAusKi as v, loadVoiceLogs as w, formatLocation as x, captureLocation as y };
