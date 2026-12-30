import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as supabase, t as DATEN_GEAENDERT } from "./client-DWPO6PvW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/stammdaten-DRe_X6nB.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var liste = (v) => Array.isArray(v) ? v : [];
function datumAnzeige(iso) {
	if (!iso) return "ohne Termin";
	const d = /* @__PURE__ */ new Date(`${iso}T12:00`);
	const heute = /* @__PURE__ */ new Date();
	heute.setHours(12, 0, 0, 0);
	const tage = Math.round((d.getTime() - heute.getTime()) / 864e5);
	if (tage === 0) return "Heute";
	if (tage === 1) return "Morgen";
	return d.toLocaleDateString("de-DE", {
		...tage > 0 && tage < 7 ? { weekday: "short" } : {},
		day: "2-digit",
		month: "2-digit"
	});
}
function auftragAus(r, kunde, z) {
	return {
		id: r.id,
		nr: r.nummer,
		title: r.titel,
		customerId: r.kunde_id ?? "",
		customer: kunde?.name ?? "Ohne Kunde",
		address: r.adresse ?? kunde?.adresse ?? "",
		contact: kunde?.ansprechpartner ?? "",
		status: r.status,
		date: datumAnzeige(r.geplant_am),
		time: r.zeitfenster,
		crew: r.team,
		hours: Math.round((z?.minuten ?? 0) / 60 * 10) / 10,
		materials: liste(r.material).map((m) => ({
			name: m.name,
			qty: m.menge
		})),
		photos: z?.fotos ?? 0,
		voiceLogs: z?.logs ?? 0,
		documents: 0,
		aiReport: (z?.logs ?? 0) > 0,
		tasks: liste(r.aufgaben).map((a) => ({
			id: a.id,
			label: a.text,
			done: a.erledigt
		}))
	};
}
async function zaehler() {
	const [logs, fotos] = await Promise.all([supabase.from("sprachprotokolle").select("auftrag_id, daten").not("auftrag_id", "is", null), supabase.from("fotos").select("auftrag_id").not("auftrag_id", "is", null)]);
	const m = /* @__PURE__ */ new Map();
	const z = (id) => {
		let e = m.get(id);
		if (!e) m.set(id, e = {
			logs: 0,
			fotos: 0,
			minuten: 0
		});
		return e;
	};
	for (const l of logs.data ?? []) {
		if (!l.auftrag_id) continue;
		const e = z(l.auftrag_id);
		e.logs++;
		const daten = l.daten;
		for (const a of daten?.activities ?? []) e.minuten += a.minutes && a.minutes > 0 ? a.minutes : 0;
	}
	for (const f of fotos.data ?? []) if (f.auftrag_id) z(f.auftrag_id).fotos++;
	return m;
}
async function ladeKundenRoh() {
	const { data, error } = await supabase.from("kunden").select("*").order("name").limit(1e3);
	if (error) throw error;
	return data ?? [];
}
async function ladeAuftraege() {
	const [{ data, error }, kunden, z] = await Promise.all([
		supabase.from("auftraege").select("*").order("geplant_am", {
			ascending: false,
			nullsFirst: true
		}).limit(500),
		ladeKundenRoh(),
		zaehler()
	]);
	if (error) throw error;
	const k = new Map(kunden.map((x) => [x.id, x]));
	return (data ?? []).map((r) => auftragAus(r, r.kunde_id ? k.get(r.kunde_id) : void 0, z.get(r.id)));
}
async function ladeAuftrag(id) {
	const { data, error } = await supabase.from("auftraege").select("*").eq("id", id).maybeSingle();
	if (error) throw error;
	if (!data) return null;
	const [kunde, z] = await Promise.all([data.kunde_id ? supabase.from("kunden").select("*").eq("id", data.kunde_id).maybeSingle() : Promise.resolve({ data: null }), zaehler()]);
	return {
		...auftragAus(data, kunde.data ?? void 0, z.get(id)),
		geplantAm: data.geplant_am,
		beschreibung: data.beschreibung,
		angebotId: data.angebot_id
	};
}
function kundeAus(r, auftraege) {
	const eigene = auftraege.filter((o) => o.customerId === r.id);
	return {
		id: r.id,
		name: r.name,
		type: r.typ ?? "",
		contact: r.ansprechpartner ?? "",
		phone: r.telefon ?? "",
		email: r.email ?? "",
		address: r.adresse ?? "",
		openOrders: eigene.filter((o) => o.status !== "Abgeschlossen" && o.status !== "Abgerechnet").length,
		revenue: "",
		history: eigene.slice(0, 5).map((o) => ({
			date: o.date,
			label: `${o.nr} ${o.title} (${o.status})`
		}))
	};
}
async function ladeKunden() {
	const [roh, auftraege] = await Promise.all([ladeKundenRoh(), ladeAuftraege()]);
	return {
		kunden: roh.map((r) => kundeAus(r, auftraege)),
		auftraege
	};
}
async function kundeAnlegen(betriebId, k) {
	const { data, error } = await supabase.from("kunden").insert({
		betrieb_id: betriebId,
		...k
	}).select("*").single();
	if (error) throw error;
	return data;
}
async function auftragAnlegen(betriebId, a) {
	const { data, error } = await supabase.from("auftraege").insert({
		betrieb_id: betriebId,
		titel: a.titel,
		kunde_id: a.kundeId,
		adresse: a.adresse ?? null,
		geplant_am: a.geplantAm ?? null,
		zeitfenster: a.zeitfenster ?? "",
		team: a.team ?? [],
		beschreibung: a.beschreibung ?? "",
		angebot_id: a.angebotId ?? null,
		status: a.status ?? (a.geplantAm ? "Geplant" : "Neu"),
		material: a.material ?? [],
		aufgaben: (a.aufgaben ?? []).map((text, i) => ({
			id: `t${i + 1}`,
			text,
			erledigt: false
		}))
	}).select("id").single();
	if (error) throw error;
	return data.id;
}
async function aufgabeSetzen(auftragId, aufgabeId, erledigt) {
	const { error } = await supabase.rpc("auftrag_aufgabe_setzen", {
		_auftrag: auftragId,
		_aufgabe: aufgabeId,
		_erledigt: erledigt
	});
	if (error) throw error;
}
async function statusSetzen(auftragId, status) {
	const { error } = await supabase.rpc("auftrag_status_setzen", {
		_auftrag: auftragId,
		_status: status
	});
	if (error) throw error;
}
async function beispieldatenAnlegen(betriebId) {
	const { data, error } = await supabase.rpc("beispieldaten_anlegen", { _betrieb: betriebId });
	if (error) throw error;
	return data ?? 0;
}
function useLaden(laden, start, deps) {
	const [daten, setDaten] = (0, import_react.useState)(start);
	const [laedt, setLaedt] = (0, import_react.useState)(true);
	const [fehler, setFehler] = (0, import_react.useState)(null);
	const [runde, setRunde] = (0, import_react.useState)(0);
	const ladenCb = (0, import_react.useCallback)(laden, deps);
	(0, import_react.useEffect)(() => {
		let aktiv = true;
		setLaedt(true);
		ladenCb().then((d) => {
			if (!aktiv) return;
			setDaten(d);
			setFehler(null);
		}).catch(() => aktiv && setFehler("Daten konnten nicht geladen werden.")).finally(() => aktiv && setLaedt(false));
		return () => {
			aktiv = false;
		};
	}, [ladenCb, runde]);
	(0, import_react.useEffect)(() => {
		const neu = () => setRunde((r) => r + 1);
		window.addEventListener(DATEN_GEAENDERT, neu);
		return () => window.removeEventListener(DATEN_GEAENDERT, neu);
	}, []);
	return {
		daten,
		laedt,
		fehler,
		neuLaden: () => setRunde((r) => r + 1)
	};
}
function useAuftraege() {
	return useLaden(ladeAuftraege, [], []);
}
function useAuftrag(id) {
	return useLaden(() => ladeAuftrag(id), null, [id]);
}
function useKunden() {
	return useLaden(ladeKunden, {
		kunden: [],
		auftraege: []
	}, []);
}
//#endregion
export { ladeKundenRoh as a, useAuftrag as c, kundeAnlegen as i, useKunden as l, auftragAnlegen as n, statusSetzen as o, beispieldatenAnlegen as r, useAuftraege as s, aufgabeSetzen as t };
