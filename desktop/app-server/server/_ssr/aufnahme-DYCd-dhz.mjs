import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { f as meldeDatenGeaendert, n as OfflineFehler, v as setzeZustand, y as speicher } from "./client-DWPO6PvW.mjs";
import { c as saveVoiceLog, t as auswertungAusKi } from "./voice-store-BFf3nObI.mjs";
import { n as kiAufruf } from "./client-DwD0QBos.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/aufnahme-DYCd-dhz.js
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
var $$splitComponentImporter = () => import("./aufnahme-Oi4ktgk_.mjs");
var Route = createFileRoute("/aufnahme")({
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
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { aufnahmenVerarbeiten as a, aufnahmeVormerken as i, aufnahmeErneut as n, aufnahmenZaehlen as o, aufnahmeVerwerfen as r, offeneAufnahmen as s, Route as t };
