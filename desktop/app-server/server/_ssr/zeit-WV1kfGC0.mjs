//#region node_modules/.nitro/vite/services/ssr/assets/zeit-WV1kfGC0.js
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
//#endregion
export { parseMinutes as t };
