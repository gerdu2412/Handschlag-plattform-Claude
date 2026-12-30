import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/buero-aufgaben-BGQN-3_t.js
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
	"draft-invoice": {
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
	},
	"draft-appointment": {
		system: `Du schlägst aus einer Kundenanfrage einen Termin für einen Handwerksbetrieb vor.
Antworte ausschließlich mit JSON:
{"titel":"kurz, z.B. Aufmaß Bad Weber","art":"Baustelle|Kunde|Wartung|Notdienst|Intern","dauer_minuten":60,"wunschtermin":"YYYY-MM-DDTHH:MM oder leer","ort":"Adresse oder leer","notiz":"was mitzubringen oder zu klären ist"}
wunschtermin nur, wenn die Anfrage einen konkreten Tag nennt; relative Angaben ("nächsten Dienstag")
rechnest du ab dem genannten heutigen Datum um. Ohne Uhrzeit nimm 08:00. Sonst leer lassen.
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
				notiz: str(o["notiz"], 1e3)
			};
		}
	}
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
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/buero.termine-qcINnsUr.js
var $$splitComponentImporter = () => import("./buero.termine-Rpy-Z1BF.mjs");
var Route = createFileRoute("/buero/termine")({
	validateSearch: (s) => typeof s["id"] === "string" ? { id: s["id"] } : {},
	head: () => ({ meta: [{ title: "Termine – Feierabend-Garant" }, {
		name: "description",
		content: "Baustellen-, Kunden- und Wartungstermine, auf Wunsch aus Anfragen vorgeschlagen."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { parseKiJson as a, obj as i, BUERO_AUFGABEN as n, str as o, TERMINARTEN as r, Route as t };
