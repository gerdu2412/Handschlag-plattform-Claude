import { h as imageFor } from "./data-BgVEQVaw.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/visualization-DSrzFCMO.js
/**
* Service layer. Alle Datenzugriffe laufen über diese Schnittstellen,
* damit später Supabase (Persistenz/CRM) und ein Bildgenerierungsdienst
* (z. B. OpenAI Images) ohne Architekturänderung angebunden werden können.
*/
/** Mock-Provider – wird später durch einen echten Bildgenerierungsdienst ersetzt. */
var mockImageProvider = { async generate(req) {
	await new Promise((r) => setTimeout(r, 1400));
	return [
		"Modern",
		"Landhaus",
		"Premium",
		"Minimalistisch"
	].map((stil, i) => ({
		id: `gen-${Date.now()}-${i}`,
		name: `Variante ${String.fromCharCode(65 + i)}`,
		stil: req.stil || stil,
		favorit: false,
		bild: imageFor(req.projektArt),
		material: req.material ?? "Holz",
		palette: req.palette ?? "Modern"
	}));
} };
var exportService = { async export(format, label) {
	await new Promise((r) => setTimeout(r, 600));
	return `${label}.${format.toLowerCase()}`;
} };
//#endregion
export { mockImageProvider as n, exportService as t };
