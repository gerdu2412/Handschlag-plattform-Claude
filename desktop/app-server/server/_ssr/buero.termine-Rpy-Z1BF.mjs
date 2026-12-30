import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as useBetrieb } from "./auth-context-DOW6BsMq.mjs";
import { T as Plus, dt as Check, f as Sparkles, i as User, rt as Clock, t as X, z as MapPin } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Button } from "./button-BiXrvAZ9.mjs";
import { t as Input } from "./input-quBBeq5J.mjs";
import { r as TERMINARTEN, t as Route } from "./buero.termine-qcINnsUr.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-FGXhGFaY.mjs";
import { n as PageHeader } from "./ui-kit-DD4ItgUP.mjs";
import { g as terminSpeichern, h as terminAnlegen, o as fehlertext, u as ladeTermine } from "./store-mU-N1UQU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/buero.termine-Rpy-Z1BF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var statusLabel = {
	vorschlag: "KI-Vorschlag",
	geplant: "Geplant",
	bestaetigt: "Bestätigt",
	erledigt: "Erledigt",
	abgesagt: "Abgesagt"
};
var PLANER = [
	"administrator",
	"geschaeftsfuehrer",
	"buero",
	"bauleiter",
	"verkauf"
];
function tagSchluessel(iso) {
	const d = new Date(iso);
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function tagTitel(schluessel) {
	const heute = tagSchluessel((/* @__PURE__ */ new Date()).toISOString());
	const morgen = tagSchluessel(new Date(Date.now() + 864e5).toISOString());
	if (schluessel === heute) return "Heute";
	if (schluessel === morgen) return "Morgen";
	return (/* @__PURE__ */ new Date(`${schluessel}T12:00`)).toLocaleDateString("de-DE", {
		weekday: "long",
		day: "2-digit",
		month: "2-digit"
	});
}
var uhrzeit = (iso) => new Date(iso).toLocaleTimeString("de-DE", {
	hour: "2-digit",
	minute: "2-digit"
});
var leer = () => ({
	titel: "",
	art: "Kunde",
	datum: tagSchluessel((/* @__PURE__ */ new Date()).toISOString()),
	von: "08:00",
	bis: "09:00",
	ort: "",
	kundeName: "",
	zustaendig: "",
	notiz: ""
});
function Termine() {
	const { id } = Route.useSearch();
	const { betriebId, rolle } = useBetrieb();
	const darfPlanen = PLANER.includes(rolle);
	const [liste, setListe] = (0, import_react.useState)([]);
	const [laedt, setLaedt] = (0, import_react.useState)(true);
	const [neu, setNeu] = (0, import_react.useState)(null);
	const [beschaeftigt, setBeschaeftigt] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let aktiv = true;
		ladeTermine().then((t) => aktiv && setListe(t)).catch(() => toast.error("Termine konnten nicht geladen werden.")).finally(() => aktiv && setLaedt(false));
		return () => {
			aktiv = false;
		};
	}, []);
	const tage = (0, import_react.useMemo)(() => {
		const gruppen = /* @__PURE__ */ new Map();
		for (const t of liste) {
			const k = tagSchluessel(t.beginn);
			gruppen.set(k, [...gruppen.get(k) ?? [], t]);
		}
		return [...gruppen.entries()];
	}, [liste]);
	const vorschlaege = liste.filter((t) => t.status === "vorschlag").length;
	async function anlegen() {
		if (!neu) return;
		const beginn = /* @__PURE__ */ new Date(`${neu.datum}T${neu.von}`);
		const ende = /* @__PURE__ */ new Date(`${neu.datum}T${neu.bis}`);
		if (!neu.titel.trim() || Number.isNaN(beginn.getTime()) || !(ende > beginn)) {
			toast.error("Bitte Titel, Datum und eine Endzeit nach der Startzeit angeben.");
			return;
		}
		setBeschaeftigt(true);
		try {
			const t = await terminAnlegen(betriebId, {
				anfrageId: null,
				titel: neu.titel.trim(),
				art: neu.art,
				beginn: beginn.toISOString(),
				ende: ende.toISOString(),
				ort: neu.ort,
				kundeName: neu.kundeName,
				zustaendig: neu.zustaendig,
				notiz: neu.notiz,
				status: "geplant"
			});
			setListe((l) => [...l, t].sort((a, b) => a.beginn.localeCompare(b.beginn)));
			setNeu(null);
			toast.success("Termin angelegt");
		} catch (e) {
			toast.error(fehlertext(e, "Termin konnte nicht angelegt werden."));
		} finally {
			setBeschaeftigt(false);
		}
	}
	async function status(t, s) {
		try {
			const n = await terminSpeichern(t.id, { status: s });
			setListe((l) => l.map((x) => x.id === n.id ? n : x));
		} catch (e) {
			toast.error(fehlertext(e, "Termin konnte nicht geändert werden."));
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Termine",
			subtitle: "Termine planen und abstimmen. Aus einer Kundenanfrage schlägt die KI einen Termin vor.",
			action: darfPlanen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "secondary",
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/buero/anfragen",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" }), " Aus Anfrage"]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => setNeu(neu ? null : leer()),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), " Neuer Termin"]
				})]
			}) : void 0
		}),
		vorschlaege > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mb-4 rounded-xl border border-warning/50 bg-warning/10 p-3 text-sm",
			children: [vorschlaege === 1 ? "1 Terminvorschlag" : `${vorschlaege} Terminvorschläge`, " der KI warten auf Ihre Prüfung. Uhrzeit und Ort bitte mit Kunde und Monteur abstimmen."]
		}),
		neu && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "mb-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Neuer Termin"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "grid gap-2 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "sm:col-span-2",
						placeholder: "Titel",
						value: neu.titel,
						onChange: (e) => setNeu({
							...neu,
							titel: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: "h-9 rounded-md border border-input bg-background px-2 text-sm",
						value: neu.art,
						onChange: (e) => setNeu({
							...neu,
							art: e.target.value
						}),
						"aria-label": "Art",
						children: TERMINARTEN.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: a }, a))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "date",
						value: neu.datum,
						onChange: (e) => setNeu({
							...neu,
							datum: e.target.value
						}),
						"aria-label": "Datum"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "time",
						value: neu.von,
						onChange: (e) => setNeu({
							...neu,
							von: e.target.value
						}),
						"aria-label": "Von"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "time",
						value: neu.bis,
						onChange: (e) => setNeu({
							...neu,
							bis: e.target.value
						}),
						"aria-label": "Bis"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Kunde",
						value: neu.kundeName,
						onChange: (e) => setNeu({
							...neu,
							kundeName: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Zuständig",
						value: neu.zustaendig,
						onChange: (e) => setNeu({
							...neu,
							zustaendig: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "sm:col-span-2",
						placeholder: "Ort",
						value: neu.ort,
						onChange: (e) => setNeu({
							...neu,
							ort: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "sm:col-span-2",
						placeholder: "Notiz",
						value: neu.notiz,
						onChange: (e) => setNeu({
							...neu,
							notiz: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2 sm:col-span-2 lg:col-span-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							disabled: beschaeftigt,
							onClick: () => void anlegen(),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4" }), " Speichern"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							onClick: () => setNeu(null),
							children: "Abbrechen"
						})]
					})
				]
			})]
		}),
		laedt ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Wird geladen …"
		}) : tage.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Keine anstehenden Termine."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-4 lg:grid-cols-2",
			children: tage.map(([tag, termine]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: tagTitel(tag)
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "space-y-2",
				children: termine.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `rounded-xl border p-3.5 ${t.id === id ? "border-primary" : t.status === "vorschlag" ? "border-dashed border-warning" : "border-border"} ${t.status === "abgesagt" ? "opacity-50" : ""}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								children: t.titel
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rounded-full bg-secondary px-2.5 py-0.5 text-[11px] text-muted-foreground",
								children: [
									t.art,
									" · ",
									statusLabel[t.status]
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "size-3.5" }),
										" ",
										uhrzeit(t.beginn),
										" – ",
										uhrzeit(t.ende)
									]
								}),
								(t.kundeName || t.ort) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-3.5" }),
										" ",
										[t.kundeName, t.ort].filter(Boolean).join(", ")
									]
								}),
								t.zustaendig && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "size-3.5" }),
										" ",
										t.zustaendig
									]
								})
							]
						}),
						t.notiz && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-xs",
							children: t.notiz
						}),
						darfPlanen && t.status !== "erledigt" && t.status !== "abgesagt" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex flex-wrap gap-1.5",
							children: [
								t.status === "vorschlag" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									onClick: () => void status(t, "geplant"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" }), " Übernehmen"]
								}),
								t.status === "geplant" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "secondary",
									onClick: () => void status(t, "bestaetigt"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" }), " Kunde hat bestätigt"]
								}),
								t.status !== "vorschlag" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "secondary",
									onClick: () => void status(t, "erledigt"),
									children: "Erledigt"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "ghost",
									onClick: () => void status(t, "abgesagt"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" }), t.status === "vorschlag" ? "Verwerfen" : "Absagen"]
								})
							]
						})
					]
				}, t.id))
			})] }, tag))
		})
	] });
}
//#endregion
export { Termine as component };
