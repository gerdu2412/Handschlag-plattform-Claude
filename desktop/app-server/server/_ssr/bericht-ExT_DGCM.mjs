//#region node_modules/.nitro/vite/services/ssr/assets/bericht-ExT_DGCM.js
function eindeutig(werte) {
	const gesehen = /* @__PURE__ */ new Set();
	const out = [];
	for (const w of werte) {
		const t = w.trim();
		const k = t.toLowerCase();
		if (t && !gesehen.has(k)) {
			gesehen.add(k);
			out.push(t);
		}
	}
	return out;
}
function minutenText(min) {
	if (min <= 0) return "";
	const h = Math.floor(min / 60);
	const m = min % 60;
	return h > 0 ? `${h} h${m ? ` ${m} Min` : ""}` : `${m} Min`;
}
function berichtAusProtokollen(order, logs) {
	const sortiert = [...logs].sort((a, b) => a.recordedAt.localeCompare(b.recordedAt));
	const starts = sortiert.map((l) => l.start).filter(Boolean).sort();
	const ends = sortiert.map((l) => l.end).filter(Boolean).sort();
	const pausen = eindeutig(sortiert.map((l) => l.pause));
	const gesamtMin = sortiert.reduce((sum, l) => sum + l.activities.reduce((s, a) => s + (a.minutes > 0 ? a.minutes : 0), 0), 0);
	const worktime = [
		starts.length || ends.length ? `${starts[0] ?? "?"} – ${ends.at(-1) ?? "?"}` : "",
		pausen.length ? `Pause ${pausen.join(", ")}` : "",
		gesamtMin ? `Tätigkeiten gesamt ${minutenText(gesamtMin)}` : ""
	].filter(Boolean).join(" · ");
	const letzte = sortiert.at(-1);
	return {
		project: order.title,
		customer: `${order.customer}, ${order.address}`,
		date: letzte ? new Date(letzte.recordedAt).toLocaleDateString("de-DE", {
			day: "2-digit",
			month: "2-digit",
			year: "numeric"
		}) : order.date,
		worktime,
		crew: eindeutig([...sortiert.flatMap((l) => l.crew), ...sortiert.map((l) => l.createdBy)]).join(", "),
		activities: sortiert.flatMap((l) => l.activities).map((a) => a.minutes > 0 ? `${a.text} (${minutenText(a.minutes)})` : a.text).join(" · "),
		materials: eindeutig([...order.materials.map((m) => `${m.name} (${m.qty})`), ...sortiert.flatMap((l) => l.materials)]).join(" · "),
		issues: eindeutig(sortiert.flatMap((l) => l.issues)).join(" · "),
		rework: eindeutig(sortiert.flatMap((l) => l.rework)).join(" · "),
		notes: ""
	};
}
//#endregion
export { berichtAusProtokollen as t };
