import { o as __toESM } from "../_runtime.mjs";
import { S as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as Card, t as AppShell } from "./app-shell-o0Qm8NAb.mjs";
import { b as supabase } from "./client-BDXNZ-Sa.mjs";
import { j as useBetrieb, l as Route$23 } from "./router-BnhyeSjW.mjs";
import { a as ladeKundenRoh, i as kundeAnlegen, n as auftragAnlegen } from "./stammdaten-DvFQGigL.mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/neu-BbWTEOXm.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var feld = "w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring/40";
function NeuerAuftrag() {
	const { angebotId } = Route$23.useSearch();
	const navigate = useNavigate();
	const { betriebId } = useBetrieb();
	const [kunden, setKunden] = import_react.useState([]);
	const [kundeId, setKundeId] = import_react.useState("");
	const [neuerKunde, setNeuerKunde] = import_react.useState("");
	const [titel, setTitel] = import_react.useState("");
	const [adresse, setAdresse] = import_react.useState("");
	const [datum, setDatum] = import_react.useState("");
	const [zeitfenster, setZeitfenster] = import_react.useState("");
	const [team, setTeam] = import_react.useState("");
	const [aufgaben, setAufgaben] = import_react.useState("");
	const [beschreibung, setBeschreibung] = import_react.useState("");
	const [fehler, setFehler] = import_react.useState(null);
	const [laeuft, setLaeuft] = import_react.useState(false);
	import_react.useEffect(() => {
		ladeKundenRoh().then((k) => setKunden(k.map(({ id, name, adresse }) => ({
			id,
			name,
			adresse
		})))).catch(() => setFehler("Kunden konnten nicht geladen werden."));
	}, []);
	import_react.useEffect(() => {
		if (!angebotId) return;
		supabase.from("angebote").select("titel, kunde_id, kunde_name, positionen").eq("id", angebotId).maybeSingle().then(({ data }) => {
			if (!data) return;
			setTitel(data.titel);
			if (data.kunde_id) setKundeId(data.kunde_id);
			else if (data.kunde_name) setNeuerKunde(data.kunde_name);
			const pos = Array.isArray(data.positionen) ? data.positionen : [];
			setAufgaben(pos.map((p) => p.text ?? "").filter(Boolean).join("\n"));
		});
	}, [angebotId]);
	async function speichern() {
		if (!titel.trim()) {
			setFehler("Bitte einen Titel angeben.");
			return;
		}
		setLaeuft(true);
		setFehler(null);
		try {
			let kid = kundeId || null;
			if (!kid && neuerKunde.trim()) kid = (await kundeAnlegen(betriebId, {
				name: neuerKunde.trim(),
				adresse: adresse || ""
			})).id;
			const id = await auftragAnlegen(betriebId, {
				titel: titel.trim(),
				kundeId: kid,
				adresse: adresse || kunden.find((k) => k.id === kid)?.adresse || "",
				geplantAm: datum || null,
				zeitfenster,
				team: team.split(",").map((t) => t.trim()).filter(Boolean),
				aufgaben: aufgaben.split("\n").map((t) => t.trim()).filter(Boolean),
				beschreibung,
				angebotId: angebotId ?? null
			});
			navigate({
				to: "/auftraege/$orderId",
				params: { orderId: id }
			});
		} catch {
			setFehler("Auftrag konnte nicht angelegt werden. Fehlen dir die Rechte dafür?");
		} finally {
			setLaeuft(false);
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsx(AppShell, {
		title: "Neuer Auftrag",
		subtitle: angebotId ? "aus Angebot" : "",
		back: "/auftraege",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("input", {
					className: feld,
					placeholder: "Titel, z. B. Badsanierung EG",
					value: titel,
					onChange: (e) => setTitel(e.target.value)
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("select", {
					className: feld,
					value: kundeId,
					onChange: (e) => {
						setKundeId(e.target.value);
						const k = kunden.find((x) => x.id === e.target.value);
						if (k?.adresse && !adresse) setAdresse(k.adresse);
					},
					"aria-label": "Kunde",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
						value: "",
						children: "– neuer Kunde –"
					}), kunden.map((k) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
						value: k.id,
						children: k.name
					}, k.id))]
				}),
				!kundeId && /* @__PURE__ */ import_jsx_runtime.jsx("input", {
					className: feld,
					placeholder: "Name des neuen Kunden (optional)",
					value: neuerKunde,
					onChange: (e) => setNeuerKunde(e.target.value)
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("input", {
					className: feld,
					placeholder: "Adresse der Baustelle",
					value: adresse,
					onChange: (e) => setAdresse(e.target.value)
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-2 gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "date",
						className: feld,
						value: datum,
						onChange: (e) => setDatum(e.target.value),
						"aria-label": "Geplant am"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						className: feld,
						placeholder: "z. B. 08:00 – 16:00",
						value: zeitfenster,
						onChange: (e) => setZeitfenster(e.target.value),
						"aria-label": "Zeitfenster"
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("input", {
					className: feld,
					placeholder: "Team, mit Komma getrennt",
					value: team,
					onChange: (e) => setTeam(e.target.value)
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
					className: feld,
					rows: 4,
					placeholder: "Aufgaben, eine pro Zeile",
					value: aufgaben,
					onChange: (e) => setAufgaben(e.target.value)
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
					className: feld,
					rows: 3,
					placeholder: "Beschreibung (optional)",
					value: beschreibung,
					onChange: (e) => setBeschreibung(e.target.value)
				}),
				fehler && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm text-destructive",
					children: fehler
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					onClick: () => void speichern(),
					disabled: laeuft,
					className: "w-full rounded-xl gradient-primary py-3 font-semibold text-primary-foreground disabled:opacity-60",
					children: laeuft ? "Wird angelegt …" : "Auftrag anlegen"
				})
			]
		})
	});
}
export { NeuerAuftrag as component };
