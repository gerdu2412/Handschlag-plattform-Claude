//#region node_modules/.nitro/vite/services/ssr/assets/mock-DlolGrfR.js
var mitarbeiter = [
	{
		id: "m1",
		name: "Stefan Krüger",
		rolle: "Geschäftsführer",
		kuerzel: "SK"
	},
	{
		id: "m2",
		name: "Anja Lehmann",
		rolle: "Büro",
		kuerzel: "AL"
	},
	{
		id: "m3",
		name: "Tobias Frank",
		rolle: "Meister",
		kuerzel: "TF"
	},
	{
		id: "m4",
		name: "Nina Sommer",
		rolle: "Büro",
		kuerzel: "NS"
	},
	{
		id: "m5",
		name: "Markus Reiter",
		rolle: "Administrator",
		kuerzel: "MR"
	}
];
var kunden = [
	["Müller", "Bad Homburg"],
	["Weber", "Friedberg"],
	["Bauer", "Gießen"],
	["Schmidt", "Wetzlar"],
	["Hoffmann", "Marburg"],
	["Wagner", "Butzbach"],
	["Becker", "Usingen"],
	["Schulz", "Karben"],
	["Koch", "Nidda"],
	["Richter", "Hungen"],
	["Klein", "Lich"],
	["Wolf", "Pohlheim"],
	["Neumann", "Linden"],
	["Schwarz", "Grünberg"],
	["Zimmermann", "Laubach"],
	["Braun", "Alsfeld"],
	["Krüger", "Homberg"],
	["Hartmann", "Fulda"],
	["Lange", "Hanau"],
	["Werner", "Offenbach"]
].map((entry, i) => {
	const [name, ort] = entry;
	return {
		id: `k${i + 1}`,
		name: `${name} ${i % 3 === 0 ? "GmbH" : ""}`.trim(),
		ort,
		ansprechpartner: `${[
			"Peter",
			"Sabine",
			"Jens",
			"Claudia",
			"Ralf"
		][i % 5]} ${name}`,
		telefon: `06031 / 9${String(1e3 + i * 7).slice(0, 4)}`
	};
});
Array.from({ length: 15 }, (_, i) => ({
	id: `an${i + 1}`,
	nummer: `AN-2026-${String(120 + i).padStart(4, "0")}`,
	kunde: kunden[i % kunden.length].name,
	leistung: [
		"Badsanierung",
		"Heizungstausch",
		"Wartungsvertrag",
		"Elektroinstallation",
		"Dachrinne erneuern"
	][i % 5],
	summe: 2400 + i * 830,
	status: [
		"Entwurf",
		"Geprüft",
		"Versendet",
		"Angenommen"
	][i % 4],
	datum: `${String(i % 27 + 1).padStart(2, "0")}.02.2026`
}));
Array.from({ length: 12 }, (_, i) => ({
	id: `re${i + 1}`,
	nummer: `RE-2026-${String(310 + i).padStart(4, "0")}`,
	kunde: kunden[i * 3 % kunden.length].name,
	projekt: `Projekt ${[
		"Bad EG",
		"Heizung Altbau",
		"Neubau Nord",
		"Sanierung Schule",
		"Werkstatt"
	][i % 5]}`,
	betrag: 890 + i * 640,
	ampel: [
		"gruen",
		"gelb",
		"rot"
	][i % 3],
	hinweis: [
		"vollständig",
		"Material fehlt",
		"Freigabe fehlt"
	][i % 3]
}));
var projekte = Array.from({ length: 10 }, (_, i) => ({
	id: `p${i + 1}`,
	name: `${[
		"Bad EG",
		"Heizung Altbau",
		"Neubau Nord",
		"Sanierung Schule",
		"Werkstatt",
		"Dach Süd",
		"Kita Umbau",
		"Praxis Umbau",
		"Halle 2",
		"Wohnanlage"
	][i]}`,
	kunde: kunden[i].name,
	status: [
		"In Arbeit",
		"Geplant",
		"Abgeschlossen"
	][i % 3],
	fortschritt: 15 + i * 8
}));
var dokTypen = [
	"Rechnungen",
	"Angebote",
	"Lieferscheine",
	"Projekte",
	"Verträge"
];
var dokumente = Array.from({ length: 30 }, (_, i) => {
	const typ = dokTypen[i % 5];
	return {
		id: `d${i + 1}`,
		name: `${typ.slice(0, -1)}_${kunden[i % kunden.length].name.replace(/\s/g, "_")}_2026-${String(i % 12 + 1).padStart(2, "0")}.pdf`,
		typ,
		kunde: kunden[i % kunden.length].name,
		projekt: projekte[i % projekte.length].name,
		datum: `${String(i % 27 + 1).padStart(2, "0")}.0${i % 9 + 1}.2026`,
		zusammenfassung: `KI-Erkennung: ${typ.slice(0, -1)} mit ${3 + i % 8} Positionen, automatisch dem Projekt „${projekte[i % projekte.length].name}" zugeordnet.`
	};
});
Array.from({ length: 8 }, (_, i) => ({
	id: `t${i + 1}`,
	titel: [
		"Notdienst Heizung",
		"Aufmaß Bad",
		"Wartung",
		"Baubesprechung",
		"Übergabe",
		"Angebotstermin",
		"Materialanlieferung",
		"Abnahme"
	][i],
	kunde: kunden[i].name,
	zeit: `${String(8 + i).padStart(2, "0")}:00 – ${String(9 + i).padStart(2, "0")}:30`,
	tag: i < 4 ? "Heute" : "Morgen",
	art: [
		"Baustelle",
		"Kunde",
		"Intern"
	][i % 3]
}));
Array.from({ length: 40 }, (_, i) => ({
	id: `e${i + 1}`,
	von: kunden[i % kunden.length].ansprechpartner,
	betreff: [
		"Anfrage Angebot",
		"Störung",
		"Terminwunsch",
		"Rückfrage Rechnung",
		"Materialliste"
	][i % 5],
	kategorie: [
		"Anfrage",
		"Störung",
		"Termin",
		"Rechnung",
		"Sonstiges"
	][i % 5],
	prioritaet: [
		"Hoch",
		"Mittel",
		"Niedrig"
	][i % 3],
	eingang: `${String(i % 23 + 1).padStart(2, "0")}:${String(i * 7 % 60).padStart(2, "0")}`
}));
var zeitersparnis = {
	heute: "1 h 48 min",
	woche: "7 h 20 min",
	monat: "28 h 05 min",
	verlauf: [
		{
			tag: "Mo",
			minuten: 62
		},
		{
			tag: "Di",
			minuten: 84
		},
		{
			tag: "Mi",
			minuten: 71
		},
		{
			tag: "Do",
			minuten: 95
		},
		{
			tag: "Fr",
			minuten: 108
		},
		{
			tag: "Sa",
			minuten: 24
		}
	]
};
var automatisierungen = [
	{
		text: "6 Kundenanfragen bearbeitet",
		zeit: "42 min"
	},
	{
		text: "3 Angebote vorbereitet",
		zeit: "35 min"
	},
	{
		text: "4 Dokumente abgelegt",
		zeit: "18 min"
	},
	{
		text: "2 Rechnungen vorbereitet",
		zeit: "13 min"
	}
];
var integrationen = [
	"Outlook",
	"Microsoft 365",
	"SharePoint",
	"HERO",
	"plancraft",
	"DATEV",
	"Lexoffice",
	"SevDesk",
	"Google Workspace",
	"Dropbox",
	"OneDrive"
];
var auswertungen = {
	bearbeitungszeit: [
		{
			monat: "Okt",
			vorher: 22,
			nachher: 14
		},
		{
			monat: "Nov",
			vorher: 21,
			nachher: 12
		},
		{
			monat: "Dez",
			vorher: 23,
			nachher: 10
		},
		{
			monat: "Jan",
			vorher: 20,
			nachher: 8
		},
		{
			monat: "Feb",
			vorher: 19,
			nachher: 7
		}
	],
	antwortzeit: [
		{
			monat: "Okt",
			stunden: 9.2
		},
		{
			monat: "Nov",
			stunden: 7.4
		},
		{
			monat: "Dez",
			stunden: 5.1
		},
		{
			monat: "Jan",
			stunden: 3.2
		},
		{
			monat: "Feb",
			stunden: 1.9
		}
	],
	automatisierungenProMonat: [
		{
			monat: "Okt",
			anzahl: 96
		},
		{
			monat: "Nov",
			anzahl: 132
		},
		{
			monat: "Dez",
			anzahl: 168
		},
		{
			monat: "Jan",
			anzahl: 210
		},
		{
			monat: "Feb",
			anzahl: 254
		}
	],
	zeitfresser: [
		{
			thema: "E-Mails sortieren",
			minuten: 320
		},
		{
			thema: "Angebote schreiben",
			minuten: 280
		},
		{
			thema: "Dokumente ablegen",
			minuten: 195
		},
		{
			thema: "Rechnungen prüfen",
			minuten: 160
		},
		{
			thema: "Rückrufe",
			minuten: 120
		}
	]
};
//#endregion
export { mitarbeiter as a, integrationen as i, automatisierungen as n, zeitersparnis as o, dokumente as r, auswertungen as t };
