import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as useBetrieb } from "./auth-context-DOW6BsMq.mjs";
import { Q as FileDown, dt as Check, f as Sparkles, ot as CircleCheck, t as X, v as Save, w as Printer, y as RotateCcw } from "../_libs/lucide-react.mjs";
import { s as useAuftraege } from "./stammdaten-DRe_X6nB.mjs";
import { u as voiceLogsForOrder } from "./voice-store-BFf3nObI.mjs";
import { t as kiAufgabe } from "./client-DwD0QBos.mjs";
import { t as berichtAusProtokollen } from "./bericht-ExT_DGCM.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Button } from "./button-BiXrvAZ9.mjs";
import { t as Input } from "./input-quBBeq5J.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-FGXhGFaY.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, s as Textarea, t as Table } from "./table-BqL-s5zW.mjs";
import { a as WorkflowSteps, n as PageHeader, t as Ampel } from "./ui-kit-DD4ItgUP.mjs";
import { a as euro, c as ladeAngebote, d as rechnungAnlegen, f as rechnungSpeichern, l as ladeRechnungen, m as summeNetto, o as fehlertext, p as rechnungsAmpel } from "./store-mU-N1UQU.mjs";
import { t as PositionenEditor } from "./PositionenEditor-KnIcZ6_H.mjs";
import { t as Route } from "./buero.rechnungen-CB8xYByp.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/buero.rechnungen-C1ALywK_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FREIGABE_ROLLEN = [
	"administrator",
	"geschaeftsfuehrer",
	"buero"
];
function csv(r) {
	const feld = (v) => `"${String(v).replace(/"/g, "\"\"")}"`;
	return "﻿" + [[
		"Rechnung",
		"Kunde",
		"Position",
		"Menge",
		"Einheit",
		"Einzelpreis netto",
		"Gesamt netto"
	], ...r.positionen.map((p) => [
		r.nummer,
		r.kundeName,
		p.text,
		String(p.menge).replace(".", ","),
		p.einheit,
		p.einzelpreis.toFixed(2).replace(".", ","),
		(p.menge * p.einzelpreis).toFixed(2).replace(".", ",")
	])].map((z) => z.map(feld).join(";")).join("\r\n");
}
function herunterladen(name, inhalt) {
	const url = URL.createObjectURL(new Blob([inhalt], { type: "text/csv;charset=utf-8" }));
	const a = document.createElement("a");
	a.href = url;
	a.download = name;
	a.click();
	URL.revokeObjectURL(url);
}
/** Baustellenbericht eines Auftrags als Text für die KI, nur aus freigegebenen Protokollen. */
async function berichtText(order) {
	const logs = (await voiceLogsForOrder(order.id)).filter((l) => l.status !== "verworfen");
	const frei = logs.filter((l) => l.status === "freigegeben");
	const offen = [];
	if (logs.length === 0) offen.push("Kein Baustellenbericht zum Auftrag vorhanden.");
	else if (frei.length < logs.length) offen.push(`${logs.length - frei.length} Sprachprotokolle sind noch nicht freigegeben.`);
	if (frei.length === 0) return {
		text: "",
		offen
	};
	const b = berichtAusProtokollen(order, frei);
	return {
		text: [
			`Projekt: ${b.project}`,
			`Kunde: ${b.customer}`,
			`Datum: ${b.date}`,
			`Arbeitszeit: ${b.worktime}`,
			`Team: ${b.crew}`,
			`Tätigkeiten: ${b.activities}`,
			`Material: ${b.materials}`,
			b.issues ? `Probleme: ${b.issues}` : "",
			b.rework ? `Nacharbeiten: ${b.rework}` : ""
		].filter(Boolean).join("\n"),
		offen
	};
}
function Rechnungen() {
	const { id } = Route.useSearch();
	const navigate = useNavigate();
	const { betriebId, rolle } = useBetrieb();
	const [liste, setListe] = (0, import_react.useState)([]);
	const [angebote, setAngebote] = (0, import_react.useState)([]);
	const [laedt, setLaedt] = (0, import_react.useState)(true);
	const [angebotId, setAngebotId] = (0, import_react.useState)("");
	const [auftragId, setAuftragId] = (0, import_react.useState)("");
	const [form, setForm] = (0, import_react.useState)(null);
	const [beschaeftigt, setBeschaeftigt] = (0, import_react.useState)(null);
	const { daten: orders } = useAuftraege();
	(0, import_react.useEffect)(() => {
		let aktiv = true;
		Promise.all([ladeRechnungen(), ladeAngebote()]).then(([r, a]) => {
			if (!aktiv) return;
			setListe(r);
			setAngebote(a.filter((x) => x.status === "freigegeben"));
		}).catch(() => toast.error("Rechnungen konnten nicht geladen werden.")).finally(() => aktiv && setLaedt(false));
		return () => {
			aktiv = false;
		};
	}, []);
	const auswahl = (0, import_react.useMemo)(() => liste.find((r) => r.id === id), [liste, id]);
	(0, import_react.useEffect)(() => {
		setForm(auswahl ? {
			kundeName: auswahl.kundeName,
			titel: auswahl.titel,
			hinweise: auswahl.hinweise,
			offenePunkte: [...auswahl.offenePunkte],
			positionen: auswahl.positionen.map((p) => ({ ...p }))
		} : null);
	}, [auswahl]);
	const zaehlen = (a) => liste.filter((r) => rechnungsAmpel(r).ampel === a).length;
	const ersetzen = (neu) => setListe((l) => l.map((r) => r.id === neu.id ? neu : r));
	async function entwerfen() {
		const angebot = angebote.find((a) => a.id === angebotId) ?? null;
		if (!angebot && !auftragId) {
			toast.error("Bitte ein Angebot oder einen Auftrag wählen.");
			return;
		}
		setBeschaeftigt("entwurf");
		try {
			const order = orders.find((o) => o.id === auftragId);
			const { text, offen } = order ? await berichtText(order) : {
				text: "",
				offen: ["Kein Baustellenbericht gewählt."]
			};
			const kunde = angebot?.kundeName || order?.customer || "";
			const { ergebnis, aiRunId } = await kiAufgabe("draft-invoice", {
				kunde,
				angebot: angebot ? {
					titel: angebot.titel,
					positionen: angebot.positionen
				} : null,
				bericht: text
			});
			const neu = await rechnungAnlegen(betriebId, {
				angebotId: angebot?.id ?? null,
				auftragId: order?.id ?? null,
				auftragRef: order?.nr ?? "",
				kundeName: kunde
			}, {
				...ergebnis,
				offene_punkte: [...offen, ...ergebnis.offene_punkte]
			}, aiRunId);
			setListe((l) => [neu, ...l]);
			toast.success(`Rechnungsentwurf ${neu.nummer} erstellt`);
			navigate({
				to: "/buero/rechnungen",
				search: { id: neu.id }
			});
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Entwurf konnte nicht erstellt werden.");
		} finally {
			setBeschaeftigt(null);
		}
	}
	async function speichern(extra = {}, meldung) {
		if (!auswahl || !form) return;
		setBeschaeftigt("speichern");
		try {
			const inhalt = auswahl.status === "freigegeben" ? {} : {
				...form,
				positionen: form.positionen.filter((p) => p.text.trim())
			};
			const neu = await rechnungSpeichern(auswahl.id, {
				...inhalt,
				...extra
			});
			ersetzen(neu);
			toast.success(meldung);
		} catch (e) {
			toast.error(fehlertext(e, "Rechnung konnte nicht gespeichert werden."));
		} finally {
			setBeschaeftigt(null);
		}
	}
	async function exportieren() {
		if (!auswahl) return;
		herunterladen(`${auswahl.nummer}.csv`, csv(auswahl));
		if (!auswahl.exportiertAm) await speichern({ exportiert: true }, "Als exportiert markiert");
	}
	const gesperrt = !auswahl || auswahl.status === "freigegeben";
	const darfFreigeben = FREIGABE_ROLLEN.includes(rolle);
	const formAmpel = form && auswahl ? rechnungsAmpel({
		...form,
		status: auswahl.status
	}) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Rechnungen",
			subtitle: "Die KI baut den Entwurf aus Angebot und Baustellenbericht und markiert, was noch fehlt."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
			className: "mb-4 print:hidden",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "py-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkflowSteps, { steps: [
					"Angebot",
					"Baustellenbericht",
					"KI-Entwurf",
					"Offene Punkte",
					"Freigabe",
					"Export"
				] })
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-4 grid gap-3 sm:grid-cols-3 print:hidden",
			children: [
				{
					l: "Freigegeben",
					a: "gruen",
					t: "bereit zum Export"
				},
				{
					l: "Unvollständig",
					a: "gelb",
					t: "Angaben nachtragen"
				},
				{
					l: "Freigabe fehlt",
					a: "rot",
					t: "zur Prüfung bereit"
				}
			].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "flex items-center gap-3 py-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ampel, { status: s.a }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-2xl leading-none font-semibold",
					children: zaehlen(s.a)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-xs text-muted-foreground",
					children: [
						s.l,
						" · ",
						s.t
					]
				})] })]
			}) }, s.l))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "mb-4 print:hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Neuer Rechnungsentwurf"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "flex flex-wrap items-end gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1 text-xs text-muted-foreground",
						children: ["Freigegebenes Angebot", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "h-9 min-w-[220px] rounded-md border border-input bg-background px-2 text-sm text-foreground",
							value: angebotId,
							onChange: (e) => setAngebotId(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "– ohne Angebot –"
							}), angebote.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: a.id,
								children: [
									a.nummer,
									" · ",
									a.kundeName || a.titel
								]
							}, a.id))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1 text-xs text-muted-foreground",
						children: ["Auftrag mit Baustellenbericht", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "h-9 min-w-[220px] rounded-md border border-input bg-background px-2 text-sm text-foreground",
							value: auftragId,
							onChange: (e) => setAuftragId(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "– ohne Bericht –"
							}), orders.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: o.id,
								children: [
									o.nr,
									" · ",
									o.title
								]
							}, o.id))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						disabled: beschaeftigt !== null,
						onClick: () => void entwerfen(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" }), beschaeftigt === "entwurf" ? "KI arbeitet …" : "Entwurf mit KI erstellen"]
					})
				]
			})]
		}),
		auswahl && form && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "mb-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "flex flex-wrap items-center gap-2 text-base",
				children: [
					formAmpel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ampel, { status: formAmpel.ampel }),
					"Rechnung ",
					auswahl.nummer,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs font-normal text-muted-foreground",
						children: [formAmpel?.hinweis, auswahl.exportiertAm ? ` · exportiert am ${new Date(auswahl.exportiertAm).toLocaleDateString("de-DE")}` : ""]
					})
				]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3",
				children: [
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
					form.offenePunkte.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-warning/50 bg-warning/10 p-3 print:hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-2 text-sm font-medium",
							children: "Vor der Freigabe klären"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-1.5",
							children: form.offenePunkte.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-start justify-between gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: p }), !gesperrt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "ghost",
									className: "h-7 shrink-0",
									onClick: () => setForm({
										...form,
										offenePunkte: form.offenePunkte.filter((_, j) => j !== i)
									}),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" }), " Erledigt"]
								})]
							}, i))
						})]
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
						placeholder: "Hinweise (Leistungszeitraum, Zahlungsziel …)",
						rows: 2,
						disabled: gesperrt,
						onChange: (e) => setForm({
							...form,
							hinweise: e.target.value
						})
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
								children: euro(summeNetto(form.positionen))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: ["inkl. 19 % MwSt.: ", euro(summeNetto(form.positionen) * 1.19)]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 print:hidden",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "secondary",
								onClick: () => window.print(),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "size-4" }), " PDF / Drucken"]
							}), gesperrt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "secondary",
								disabled: beschaeftigt !== null,
								onClick: () => void exportieren(),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileDown, { className: "size-4" }), " CSV-Export"]
							}), !auswahl.exportiertAm && (rolle === "administrator" || rolle === "geschaeftsfuehrer") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "secondary",
								disabled: beschaeftigt !== null,
								onClick: () => void speichern({ status: "entwurf" }, "Rechnung zurück in Bearbeitung"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-4" }), " Zurück in Bearbeitung"]
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "secondary",
								disabled: beschaeftigt !== null,
								onClick: () => void speichern({}, "Rechnung gespeichert"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "size-4" }), " Speichern"]
							}), darfFreigeben && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								disabled: beschaeftigt !== null || formAmpel?.ampel === "gelb",
								onClick: () => void speichern({ status: "freigegeben" }, `Rechnung ${auswahl.nummer} freigegeben`),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4" }), " Prüfen und freigeben"]
							})] })]
						})]
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "overflow-hidden print:hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Rechnungsentwürfe"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Nummer" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Kunde" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Titel" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Betrag netto" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Export"
				})
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [
				liste.map((r) => {
					const a = rechnungsAmpel(r);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
						className: `cursor-pointer ${r.id === auswahl?.id ? "bg-muted/60" : ""}`,
						onClick: () => void navigate({
							to: "/buero/rechnungen",
							search: { id: r.id }
						}),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2 text-xs text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ampel, { status: a.ampel }),
									" ",
									a.hinweis
								]
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "font-medium",
								children: r.nummer
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-muted-foreground",
								children: r.kundeName || "–"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-muted-foreground",
								children: r.titel || "–"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: euro(r.summeNetto) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-right text-xs text-muted-foreground",
								children: r.exportiertAm ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 text-success",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-3.5" }), " exportiert"]
								}) : "–"
							})
						]
					}, r.id);
				}),
				!laedt && liste.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 6,
					className: "text-sm text-muted-foreground",
					children: "Noch keine Rechnungen. Wählen Sie oben ein freigegebenes Angebot oder einen Auftrag."
				}) }),
				laedt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 6,
					className: "text-sm text-muted-foreground",
					children: "Wird geladen …"
				}) })
			] })] })]
		})
	] });
}
//#endregion
export { Rechnungen as component };
