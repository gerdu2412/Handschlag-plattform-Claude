//#region node_modules/.nitro/vite/services/ssr/assets/data-BgVEQVaw.js
var IMAGES = {
	bad: "/assets/vis-bad-DTmnoXYB.jpg",
	terrasse: "/assets/vis-terrasse-Duu2O4pK.jpg",
	kueche: "/assets/vis-kueche-iK8cmEC5.jpg",
	vorher: "/assets/vis-vorher-Bl-Lv7Bo.jpg"
};
/** Deterministic pseudo random so mock data is stable between SSR and client. */
function rng(seed) {
	let s = seed;
	return () => {
		s = (s * 1103515245 + 12345) % 2147483648;
		return s / 2147483648;
	};
}
var rand = rng(42);
var pick = (arr, i) => arr[i % arr.length];
var GEWERKE = [
	"Tischler & Schreiner",
	"Maler",
	"Garten- & Landschaftsbau",
	"Bad- & Innenausbau",
	"Küchenstudio",
	"Bodenleger",
	"Fensterbau",
	"Raumausstatter"
];
var PROJEKTARTEN = [
	"Badezimmer",
	"Terrasse",
	"Küche",
	"Fassade",
	"Wohnzimmer",
	"Garten"
];
var STILE = [
	"Modern",
	"Landhaus",
	"Premium",
	"Minimalistisch",
	"Skandinavisch",
	"Industrial"
];
var MATERIALIEN = [
	"Holz",
	"Stein",
	"Beton",
	"Glas",
	"Metall"
];
var PALETTEN = [
	"Modern",
	"Warm",
	"Skandinavisch",
	"Industrial",
	"Mediterran",
	"Natürlich"
];
var ROLLEN = [
	"Administrator",
	"Geschäftsführer",
	"Verkäufer",
	"Meister",
	"Büro"
];
var VORNAMEN = [
	"Anna",
	"Markus",
	"Julia",
	"Stefan",
	"Lena",
	"Tobias",
	"Sabine",
	"Jonas",
	"Nina",
	"Peter"
];
var NACHNAMEN = [
	"Berger",
	"Hoffmann",
	"Wagner",
	"Krüger",
	"Schmid",
	"Bauer",
	"Lehmann",
	"Vogel",
	"Roth",
	"Keller"
];
function imageFor(art) {
	if (art === "Terrasse" || art === "Garten" || art === "Fassade") return IMAGES.terrasse;
	if (art === "Küche" || art === "Wohnzimmer") return IMAGES.kueche;
	return IMAGES.bad;
}
var berater = Array.from({ length: 10 }, (_, i) => ({
	id: `b${i + 1}`,
	name: `${pick(VORNAMEN, i + 3)} ${pick(NACHNAMEN, i + 5)}`,
	rolle: pick(ROLLEN, i)
}));
var ORTE = [
	"Hamburg",
	"München",
	"Köln",
	"Leipzig",
	"Bremen",
	"Stuttgart",
	"Dresden",
	"Kiel"
];
var kunden = Array.from({ length: 40 }, (_, i) => {
	const name = `${pick(VORNAMEN, i)} ${pick(NACHNAMEN, i * 3)}`;
	return {
		id: `k${i + 1}`,
		name,
		ort: pick(ORTE, i * 2),
		email: `${name.toLowerCase().replace(/[^a-z]/g, ".")}@mail.de`,
		telefon: `+49 ${150 + i % 30} ${1e6 + i * 7919}`,
		beraterId: berater[i % berater.length].id
	};
});
var STATUS = [
	"Neu",
	"Visualisierung",
	"Angebot",
	"Abgeschlossen",
	"Verloren"
];
var projekte = Array.from({ length: 30 }, (_, i) => {
	const art = pick(PROJEKTARTEN, i);
	const kunde = kunden[i % kunden.length];
	return {
		id: `p${i + 1}`,
		kundeId: kunde.id,
		titel: `${art} ${kunde.name.split(" ")[1]}`,
		gewerk: pick(GEWERKE, i),
		art,
		status: pick(STATUS, i + Math.floor(rand() * 3)),
		budget: 8e3 + i * 3719 % 62e3,
		stil: pick(STILE, i * 2),
		bemerkung: "Kunde wünscht hochwertige Materialien und eine helle Raumwirkung.",
		erstellt: `2026-${String(1 + i % 7).padStart(2, "0")}-${String(3 + i % 25).padStart(2, "0")}`,
		beraterId: kunde.beraterId,
		bild: imageFor(art)
	};
});
var visualisierungen = Array.from({ length: 120 }, (_, i) => {
	const projekt = projekte[i % projekte.length];
	return {
		id: `v${i + 1}`,
		projektId: projekt.id,
		titel: `${projekt.art} – Entwurf ${Math.floor(i / projekte.length) + 1}`,
		erstellt: projekt.erstellt,
		vorher: IMAGES.vorher,
		varianten: [
			"Modern",
			"Landhaus",
			"Premium",
			"Minimalistisch"
		].map((stil, j) => ({
			id: `v${i + 1}-${j}`,
			name: `Variante ${String.fromCharCode(65 + j)}`,
			stil,
			favorit: j === 0 && i % 4 === 0,
			bild: projekt.bild,
			material: pick(MATERIALIEN, i + j),
			palette: pick(PALETTEN, i + j)
		}))
	};
});
var angebote = Array.from({ length: 80 }, (_, i) => {
	const projekt = projekte[i % projekte.length];
	return {
		id: `a${i + 1}`,
		projektId: projekt.id,
		nummer: `AG-2026-${String(1e3 + i)}`,
		summe: projekt.budget + i * 811 % 9e3,
		premium: i * 431 % 6e3,
		status: [
			"Entwurf",
			"Versendet",
			"Angenommen",
			"Abgelehnt"
		][i % 4],
		datum: projekt.erstellt
	};
});
var FARBSETS = [
	[
		"#1B2A41",
		"#2E5E4E",
		"#F4F1EC",
		"#8A7B6B",
		"#C9C2B6"
	],
	[
		"#22303C",
		"#4B7F6C",
		"#EFE9E1",
		"#A88C6A",
		"#D7CFC4"
	],
	[
		"#101820",
		"#3E6B5C",
		"#FFFFFF",
		"#6E6259",
		"#B9B2A8"
	]
];
var moodboards = Array.from({ length: 15 }, (_, i) => {
	const projekt = projekte[i * 2];
	return {
		id: `m${i + 1}`,
		projektId: projekt.id,
		titel: `Moodboard ${projekt.art}`,
		farben: FARBSETS[i % FARBSETS.length],
		materialien: [
			pick(MATERIALIEN, i),
			pick(MATERIALIEN, i + 1),
			pick(MATERIALIEN, i + 2)
		],
		bild: projekt.bild
	};
});
var PROMPT_KATEGORIEN = [
	"Wohnzimmer",
	"Bad",
	"Küche",
	"Terrasse",
	"Fassade",
	"Garten",
	"Fenster",
	"Innenausbau"
];
var prompts = Array.from({ length: 20 }, (_, i) => {
	const kategorie = pick(PROMPT_KATEGORIEN, i);
	const stil = pick(STILE, i);
	return {
		id: `pr${i + 1}`,
		kategorie,
		titel: `${kategorie} · ${stil}`,
		beschreibung: `Fotorealistische ${kategorie}-Visualisierung im Stil ${stil}, hochwertige Verarbeitung, aufgeräumte Komposition.`,
		stil,
		material: pick(MATERIALIEN, i + 1),
		licht: pick([
			"Tageslicht",
			"Abendlicht",
			"Warmes Kunstlicht",
			"Diffuses Nordlicht"
		], i),
		kamera: pick([
			"Weitwinkel 24mm",
			"35mm Reportage",
			"50mm Detail",
			"Drohne"
		], i),
		tags: [
			stil,
			pick(MATERIALIEN, i),
			kategorie
		]
	};
});
var ideen = Array.from({ length: 24 }, (_, i) => {
	const art = pick(PROJEKTARTEN, i);
	return {
		id: `i${i + 1}`,
		titel: `${pick(STILE, i)} ${art}`,
		kategorie: art,
		stil: pick(STILE, i),
		material: pick(MATERIALIEN, i),
		budget: 1e4 + i * 4700 % 5e4,
		trend: i % 3 === 0,
		bild: imageFor(art)
	};
});
var kundeById = (id) => kunden.find((k) => k.id === id);
var beraterById = (id) => berater.find((b) => b.id === id);
var projektById = (id) => projekte.find((p) => p.id === id);
var visualisierungenFor = (projektId) => visualisierungen.filter((v) => v.projektId === projektId);
var angebotFor = (projektId) => angebote.find((a) => a.projektId === projektId);
var kpis = {
	visualisierungen: 38,
	angebote: 25,
	abschluesse: 17,
	quoteVorher: 34,
	quoteNachher: 68,
	premiumUplift: 18,
	durchschnittswert: 28400,
	bearbeitungszeitVorher: 6.4,
	bearbeitungszeitNachher: 1.8
};
var topProjekte = [
	{
		name: "Badezimmer",
		wert: 92
	},
	{
		name: "Terrasse",
		wert: 78
	},
	{
		name: "Küche",
		wert: 64
	},
	{
		name: "Fassade",
		wert: 41
	}
];
var formatEuro = (v) => new Intl.NumberFormat("de-DE", {
	style: "currency",
	currency: "EUR",
	maximumFractionDigits: 0
}).format(v);
//#endregion
export { topProjekte as C, prompts as S, visualisierungenFor as T, kundeById as _, PROJEKTARTEN as a, projektById as b, STILE as c, berater as d, beraterById as f, kpis as g, imageFor as h, PALETTEN as i, angebotFor as l, ideen as m, IMAGES as n, PROMPT_KATEGORIEN as o, formatEuro as p, MATERIALIEN as r, ROLLEN as s, GEWERKE as t, angebote as u, kunden as v, visualisierungen as w, projekte as x, moodboards as y };
