import { t as parseMinutes } from "./zeit-WV1kfGC0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/aufgaben-Dbgk3jvP.js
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
function toList(v) {
	if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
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
		crew: toList(o["crew"]),
		activities: toActivities(o["activities"]),
		materials: toList(o["materials"]),
		issues: toList(o["issues"]),
		rework: toList(o["rework"])
	};
}
//#endregion
export { EXTRACT_REPORT_PROMPT as n, normalisiereBerichtsDaten as r, AUFGABEN as t };
