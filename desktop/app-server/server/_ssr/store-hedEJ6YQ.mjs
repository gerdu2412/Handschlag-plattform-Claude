import { b as supabase } from "./client-BDXNZ-Sa.mjs";
// node_modules/.nitro/vite/services/ssr/assets/store-hedEJ6YQ.js
function anfrageAus(r) {
	return {
		id: r.id,
		kundeId: r.kunde_id,
		eingang: r.eingang,
		originaltext: r.originaltext,
		kundeName: r.kunde_name,
		kontakt: r.kontakt,
		anliegen: r.anliegen,
		kategorie: r.kategorie,
		prioritaet: r.prioritaet,
		zusammenfassung: r.zusammenfassung,
		erkannteDaten: Array.isArray(r.erkannte_daten) ? r.erkannte_daten : [],
		antwortEntwurf: r.antwort_entwurf,
		status: r.status,
		erstelltAm: r.erstellt_am,
		mailAbsender: r.mail_absender ?? null,
		versendetAm: r.versendet_am ?? null
	};
}
function angebotAus(r) {
	return {
		id: r.id,
		kundeId: r.kunde_id,
		anfrageId: r.anfrage_id,
		nummer: r.nummer,
		kundeName: r.kunde_name,
		titel: r.titel,
		einleitung: r.einleitung,
		positionen: Array.isArray(r.positionen) ? r.positionen : [],
		hinweise: r.hinweise,
		summeNetto: Number(r.summe_netto),
		status: r.status,
		erstelltAm: r.erstellt_am
	};
}
async function ladeAnfragen() {
	const { data, error } = await supabase.from("anfragen").select("*").order("erstellt_am", { ascending: false }).limit(200);
	if (error) throw error;
	return (data ?? []).map(anfrageAus);
}
async function anfrageAnlegen(betriebId, eingang, originaltext, einordnung, aiRunId) {
	const { data, error } = await supabase.from("anfragen").insert({
		betrieb_id: betriebId,
		eingang,
		originaltext,
		ai_run_id: aiRunId,
		...einordnung ? {
			kunde_name: einordnung.kunde_name,
			kontakt: einordnung.kontakt,
			anliegen: einordnung.anliegen,
			kategorie: einordnung.kategorie,
			prioritaet: einordnung.prioritaet,
			zusammenfassung: einordnung.zusammenfassung,
			erkannte_daten: einordnung.erkannte_daten
		} : {}
	}).select("*").single();
	if (error) throw error;
	return anfrageAus(data);
}
/** Trägt die KI-Einordnung nachträglich ein (z. B. für Mails aus dem Postfach). */
async function anfrageEinordnen(id, einordnung, aiRunId) {
	const { data, error } = await supabase.from("anfragen").update({
		ai_run_id: aiRunId,
		...einordnung.kunde_name ? { kunde_name: einordnung.kunde_name } : {},
		...einordnung.kontakt ? { kontakt: einordnung.kontakt } : {},
		anliegen: einordnung.anliegen,
		kategorie: einordnung.kategorie,
		prioritaet: einordnung.prioritaet,
		zusammenfassung: einordnung.zusammenfassung,
		erkannte_daten: einordnung.erkannte_daten
	}).eq("id", id).select("*").single();
	if (error) throw error;
	return anfrageAus(data);
}
async function anfrageAktualisieren(id, aenderung) {
	const { data, error } = await supabase.from("anfragen").update({
		...aenderung.antwortEntwurf !== void 0 ? { antwort_entwurf: aenderung.antwortEntwurf } : {},
		...aenderung.status !== void 0 ? { status: aenderung.status } : {},
		...aenderung.kundeId !== void 0 ? { kunde_id: aenderung.kundeId } : {}
	}).eq("id", id).select("*").single();
	if (error) throw error;
	return anfrageAus(data);
}
async function ladeAngebote() {
	const { data, error } = await supabase.from("angebote").select("*").order("erstellt_am", { ascending: false }).limit(200);
	if (error) throw error;
	return (data ?? []).map(angebotAus);
}
async function angebotAnlegen(betriebId, anfrage, entwurf, aiRunId) {
	const { data, error } = await supabase.from("angebote").insert({
		betrieb_id: betriebId,
		anfrage_id: anfrage?.id ?? null,
		kunde_id: anfrage?.kundeId ?? null,
		kunde_name: anfrage?.kundeName ?? "",
		titel: entwurf.titel,
		einleitung: entwurf.einleitung,
		positionen: entwurf.positionen,
		hinweise: entwurf.hinweise,
		ai_run_id: aiRunId
	}).select("*").single();
	if (error) throw error;
	return angebotAus(data);
}
async function angebotSpeichern(id, aenderung) {
	const { data, error } = await supabase.from("angebote").update({
		...aenderung.titel !== void 0 ? { titel: aenderung.titel } : {},
		...aenderung.kundeName !== void 0 ? { kunde_name: aenderung.kundeName } : {},
		...aenderung.einleitung !== void 0 ? { einleitung: aenderung.einleitung } : {},
		...aenderung.positionen !== void 0 ? { positionen: aenderung.positionen } : {},
		...aenderung.hinweise !== void 0 ? { hinweise: aenderung.hinweise } : {},
		...aenderung.status !== void 0 ? { status: aenderung.status } : {}
	}).eq("id", id).select("*").single();
	if (error) throw error;
	return angebotAus(data);
}
function rechnungAus(r) {
	return {
		id: r.id,
		angebotId: r.angebot_id,
		auftragRef: r.auftrag_ref,
		nummer: r.nummer,
		kundeName: r.kunde_name,
		titel: r.titel,
		positionen: Array.isArray(r.positionen) ? r.positionen : [],
		hinweise: r.hinweise,
		offenePunkte: Array.isArray(r.offene_punkte) ? r.offene_punkte.filter((p) => typeof p === "string") : [],
		summeNetto: Number(r.summe_netto),
		status: r.status,
		exportiertAm: r.exportiert_am,
		erstelltAm: r.erstellt_am
	};
}
/** Ampel der Rechnung: grün = freigegeben, gelb = Angaben fehlen, rot = Freigabe fehlt. */
function rechnungsAmpel(r) {
	if (r.status === "freigegeben") return {
		ampel: "gruen",
		hinweis: "Freigegeben"
	};
	const ohnePreis = r.positionen.filter((p) => p.einzelpreis <= 0).length;
	if (r.offenePunkte.length > 0 || ohnePreis > 0 || r.positionen.length === 0) return {
		ampel: "gelb",
		hinweis: [
			r.offenePunkte.length > 0 ? `${r.offenePunkte.length} offene Punkte` : "",
			ohnePreis > 0 ? `${ohnePreis} ohne Preis` : "",
			r.positionen.length === 0 ? "keine Positionen" : ""
		].filter(Boolean).join(", ")
	};
	return {
		ampel: "rot",
		hinweis: "Freigabe fehlt"
	};
}
async function ladeRechnungen() {
	const { data, error } = await supabase.from("rechnungen").select("*").order("erstellt_am", { ascending: false }).limit(200);
	if (error) throw error;
	return (data ?? []).map(rechnungAus);
}
async function rechnungAnlegen(betriebId, quelle, entwurf, aiRunId) {
	const { data, error } = await supabase.from("rechnungen").insert({
		betrieb_id: betriebId,
		angebot_id: quelle.angebotId,
		auftrag_id: quelle.auftragId,
		auftrag_ref: quelle.auftragRef,
		kunde_name: quelle.kundeName,
		titel: entwurf.titel,
		positionen: entwurf.positionen,
		hinweise: entwurf.hinweise,
		offene_punkte: entwurf.offene_punkte,
		ai_run_id: aiRunId
	}).select("*").single();
	if (error) throw error;
	return rechnungAus(data);
}
async function rechnungSpeichern(id, aenderung) {
	const { data, error } = await supabase.from("rechnungen").update({
		...aenderung.titel !== void 0 ? { titel: aenderung.titel } : {},
		...aenderung.kundeName !== void 0 ? { kunde_name: aenderung.kundeName } : {},
		...aenderung.positionen !== void 0 ? { positionen: aenderung.positionen } : {},
		...aenderung.hinweise !== void 0 ? { hinweise: aenderung.hinweise } : {},
		...aenderung.offenePunkte !== void 0 ? { offene_punkte: aenderung.offenePunkte } : {},
		...aenderung.status !== void 0 ? { status: aenderung.status } : {},
		...aenderung.exportiert ? { exportiert_am: (/* @__PURE__ */ new Date()).toISOString() } : {}
	}).eq("id", id).select("*").single();
	if (error) throw error;
	return rechnungAus(data);
}
function terminAus(r) {
	return {
		id: r.id,
		anfrageId: r.anfrage_id,
		titel: r.titel,
		art: r.art,
		beginn: r.beginn,
		ende: r.ende,
		ort: r.ort,
		kundeName: r.kunde_name,
		zustaendig: r.zustaendig,
		notiz: r.notiz,
		status: r.status
	};
}
function terminZeile(t) {
	return {
		...t.anfrageId !== void 0 ? { anfrage_id: t.anfrageId } : {},
		...t.titel !== void 0 ? { titel: t.titel } : {},
		...t.art !== void 0 ? { art: t.art } : {},
		...t.beginn !== void 0 ? { beginn: t.beginn } : {},
		...t.ende !== void 0 ? { ende: t.ende } : {},
		...t.ort !== void 0 ? { ort: t.ort } : {},
		...t.kundeName !== void 0 ? { kunde_name: t.kundeName } : {},
		...t.zustaendig !== void 0 ? { zustaendig: t.zustaendig } : {},
		...t.notiz !== void 0 ? { notiz: t.notiz } : {},
		...t.status !== void 0 ? { status: t.status } : {}
	};
}
/** Termine ab dem angegebenen Zeitpunkt (Standard: heute 0 Uhr). */
async function ladeTermine(ab) {
	const start = ab ?? new Date((/* @__PURE__ */ new Date()).setHours(0, 0, 0, 0));
	const { data, error } = await supabase.from("termine").select("*").gte("ende", start.toISOString()).order("beginn", { ascending: true }).limit(300);
	if (error) throw error;
	return (data ?? []).map(terminAus);
}
async function terminAnlegen(betriebId, t, aiRunId = null) {
	const { data, error } = await supabase.from("termine").insert({
		betrieb_id: betriebId,
		ai_run_id: aiRunId,
		titel: t.titel,
		beginn: t.beginn,
		ende: t.ende,
		...terminZeile(t)
	}).select("*").single();
	if (error) throw error;
	return terminAus(data);
}
async function terminSpeichern(id, t) {
	const { data, error } = await supabase.from("termine").update(terminZeile(t)).eq("id", id).select("*").single();
	if (error) throw error;
	return terminAus(data);
}
/** Lesbare Meldung für Datenbankfehler (z. B. Freigaberegeln aus dem Trigger). */
function fehlertext(e, standard) {
	const msg = e && typeof e === "object" && "message" in e ? String(e.message) : "";
	if (msg.startsWith("Freigabe nicht erlaubt") || msg.startsWith("Freigegebene ") || msg.startsWith("Exportierte ")) return msg;
	return standard;
}
function summeNetto(positionen) {
	return positionen.reduce((s, p) => s + p.menge * p.einzelpreis, 0);
}
function euro(betrag) {
	return betrag.toLocaleString("de-DE", {
		style: "currency",
		currency: "EUR"
	});
}
export { terminSpeichern as _, angebotSpeichern as a, ladeAnfragen as c, ladeTermine as d, rechnungAnlegen as f, terminAnlegen as g, summeNetto as h, angebotAnlegen as i, ladeAngebote as l, rechnungsAmpel as m, anfrageAnlegen as n, euro as o, rechnungSpeichern as p, anfrageEinordnen as r, fehlertext as s, anfrageAktualisieren as t, ladeRechnungen as u };
