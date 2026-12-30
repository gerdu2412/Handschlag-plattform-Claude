import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useNavigate, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as useBetrieb } from "./auth-context-DOW6BsMq.mjs";
import { Q as FileDown, dt as Check, f as Sparkles, it as ClipboardList, v as Save, y as RotateCcw } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Button } from "./button-BiXrvAZ9.mjs";
import { t as Input } from "./input-quBBeq5J.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-FGXhGFaY.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, s as Textarea, t as Table } from "./table-BqL-s5zW.mjs";
import { a as WorkflowSteps, i as StatusChip, n as PageHeader } from "./ui-kit-DD4ItgUP.mjs";
import { a as euro, c as ladeAngebote, i as angebotSpeichern, m as summeNetto, o as fehlertext } from "./store-mU-N1UQU.mjs";
import { t as Route } from "./buero.angebote-DqvoHxTj.mjs";
import { t as PositionenEditor } from "./PositionenEditor-KnIcZ6_H.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/buero.angebote-C55QHX14.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var statusLabel = {
	entwurf: "Entwurf",
	geprueft: "In Prüfung",
	freigegeben: "Geprüft",
	verworfen: "Verworfen"
};
/** Wer überhaupt freigeben darf; die Betragsgrenze prüft die Datenbank. */
var FREIGABE_ROLLEN = [
	"administrator",
	"geschaeftsfuehrer",
	"buero"
];
function Angebote() {
	const { id } = Route.useSearch();
	const navigate = useNavigate();
	const { rolle } = useBetrieb();
	const [liste, setListe] = (0, import_react.useState)([]);
	const [laedt, setLaedt] = (0, import_react.useState)(true);
	const [form, setForm] = (0, import_react.useState)(null);
	const [beschaeftigt, setBeschaeftigt] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let aktiv = true;
		ladeAngebote().then((a) => aktiv && setListe(a)).catch(() => toast.error("Angebote konnten nicht geladen werden.")).finally(() => aktiv && setLaedt(false));
		return () => {
			aktiv = false;
		};
	}, []);
	const auswahl = (0, import_react.useMemo)(() => liste.find((a) => a.id === id) ?? (id ? void 0 : liste[0]), [liste, id]);
	(0, import_react.useEffect)(() => {
		setForm(auswahl ? {
			kundeName: auswahl.kundeName,
			titel: auswahl.titel,
			einleitung: auswahl.einleitung,
			hinweise: auswahl.hinweise,
			positionen: auswahl.positionen.map((p) => ({ ...p }))
		} : null);
	}, [auswahl]);
	const gesperrt = !auswahl || auswahl.status === "freigegeben";
	const netto = summeNetto(form?.positionen ?? []);
	const ohnePreis = (form?.positionen ?? []).filter((p) => p.einzelpreis <= 0).length;
	const ersetzen = (neu) => setListe((l) => l.map((a) => a.id === neu.id ? neu : a));
	async function speichern(status) {
		if (!auswahl || !form) return;
		setBeschaeftigt(true);
		try {
			const positionen = form.positionen.filter((p) => p.text.trim());
			const neu = await angebotSpeichern(auswahl.id, {
				...auswahl.status === "freigegeben" ? {} : {
					...form,
					positionen
				},
				...status ? { status } : {}
			});
			ersetzen(neu);
			toast.success(status === "freigegeben" ? `Angebot ${neu.nummer} freigegeben` : status === "entwurf" ? "Angebot zurück in Bearbeitung" : "Angebot gespeichert");
		} catch (e) {
			toast.error(fehlertext(e, "Angebot konnte nicht gespeichert werden."));
		} finally {
			setBeschaeftigt(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Angebotsassistent",
			subtitle: "Die KI entwirft das Angebot aus der Anfrage. Preise und Mengen prüfen Sie, bevor es rausgeht.",
			action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/buero/anfragen",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" }), " Angebot aus Anfrage"]
				})
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
			className: "mb-4 print:hidden",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "py-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkflowSteps, { steps: [
					"Kundenanfrage",
					"KI-Entwurf",
					"Preise prüfen",
					"Freigabe",
					"Versand"
				] })
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 xl:grid-cols-[1.3fr_1fr]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: auswahl ? `Angebot ${auswahl.nummer} · ${statusLabel[auswahl.status]}` : "Kein Angebot ausgewählt"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "space-y-3",
				children: laedt ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Wird geladen …"
				}) : !auswahl || !form ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: id ? "Dieses Angebot wurde nicht gefunden." : "Noch keine Angebote. Öffnen Sie eine Kundenanfrage und wählen Sie „Angebot entwerfen“."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: form.kundeName,
							placeholder: "Kunde",
							disabled: gesperrt,
							onChange: (e) => setForm({
								...form,
								kundeName: e.target.value
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: form.titel,
							placeholder: "Titel",
							disabled: gesperrt,
							onChange: (e) => setForm({
								...form,
								titel: e.target.value
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						value: form.einleitung,
						placeholder: "Einleitung",
						rows: 3,
						disabled: gesperrt,
						onChange: (e) => setForm({
							...form,
							einleitung: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PositionenEditor, {
						positionen: form.positionen,
						gesperrt,
						onChange: (positionen) => setForm({
							...form,
							positionen
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						value: form.hinweise,
						placeholder: "Hinweise (Gültigkeit, Zahlungsbedingungen …)",
						rows: 2,
						disabled: gesperrt,
						onChange: (e) => setForm({
							...form,
							hinweise: e.target.value
						})
					}),
					ohnePreis > 0 && !gesperrt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-warning print:hidden",
						children: [
							ohnePreis === 1 ? "1 Position hat noch keinen Preis." : `${ohnePreis} Positionen haben noch keinen Preis.`,
							" ",
							"Die KI setzt keine Preise, die nicht in der Anfrage stehen."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Netto"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-2xl font-semibold",
								children: euro(netto)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: ["inkl. 19 % MwSt.: ", euro(netto * 1.19)]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 print:hidden",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "secondary",
									onClick: () => window.print(),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileDown, { className: "size-4" }), " PDF / Drucken"]
								}),
								auswahl.status === "freigegeben" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "secondary",
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/auftraege/neu",
										search: { angebotId: auswahl.id },
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "size-4" }), " Auftrag anlegen"]
									})
								}),
								gesperrt ? rolle !== "buero" && FREIGABE_ROLLEN.includes(rolle) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "secondary",
									disabled: beschaeftigt,
									onClick: () => void speichern("entwurf"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-4" }), " Zurück in Bearbeitung"]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "secondary",
									disabled: beschaeftigt,
									onClick: () => void speichern(),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "size-4" }), " Speichern"]
								}), FREIGABE_ROLLEN.includes(rolle) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									disabled: beschaeftigt || ohnePreis > 0,
									onClick: () => void speichern("freigegeben"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4" }), " Prüfen und freigeben"]
								})] })
							]
						})]
					})
				] })
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "overflow-hidden print:hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Alle Angebote"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Nummer" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Kunde" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Summe" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" })
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [liste.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
					className: `cursor-pointer ${a.id === auswahl?.id ? "bg-muted/60" : ""}`,
					onClick: () => void navigate({
						to: "/buero/angebote",
						search: { id: a.id }
					}),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "font-medium",
							children: a.nummer
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-muted-foreground",
							children: a.kundeName || "–"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: euro(a.summeNetto) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusChip, { status: statusLabel[a.status] }) })
					]
				}, a.id)), !laedt && liste.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 4,
					className: "text-sm text-muted-foreground",
					children: "Noch keine Angebote."
				}) })] })] })]
			})]
		})
	] });
}
//#endregion
export { Angebote as component };
