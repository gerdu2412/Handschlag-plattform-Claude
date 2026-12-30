import { n as istUuid } from "./utils-Bl4ZjpoY.mjs";
import { b as supabase, t as DATEN_GEAENDERT } from "./client-DWPO6PvW.mjs";
import { t as parseMinutes } from "./zeit-WV1kfGC0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/voice-store-BFf3nObI.js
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
//#endregion
export { formatRecordedAt as a, saveVoiceLog as c, formatLocation as i, subscribeVoiceLogs as l, captureLocation as n, leereAuswertung as o, formatDuration as r, loadVoiceLogs as s, auswertungAusKi as t, voiceLogsForOrder as u };
