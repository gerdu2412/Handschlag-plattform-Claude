import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { Q as FilePenLine, S as Receipt, X as FolderOpen, Y as Hammer, Z as FileText, a as Truck, et as ExternalLink, tt as Download } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-BiXrvAZ9.mjs";
import { r as dokumente } from "./mock-DlolGrfR.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-FGXhGFaY.mjs";
import { n as PageHeader } from "./ui-kit-DD4ItgUP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/buero.dokumente-DNIiS5XQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var kategorien = [
	{
		typ: "Rechnungen",
		icon: Receipt
	},
	{
		typ: "Angebote",
		icon: FileText
	},
	{
		typ: "Lieferscheine",
		icon: Truck
	},
	{
		typ: "Projekte",
		icon: Hammer
	},
	{
		typ: "Verträge",
		icon: FilePenLine
	}
];
function Dokumente() {
	const [filter, setFilter] = (0, import_react.useState)("Rechnungen");
	const [aktiv, setAktiv] = (0, import_react.useState)(null);
	const liste = dokumente.filter((d) => d.typ === filter);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Dokumente",
			subtitle: "30 Belege automatisch abgelegt – keine manuelle Sortierung mehr."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-5 grid gap-3 sm:grid-cols-3 xl:grid-cols-5",
			children: kategorien.map((k) => {
				const anzahl = dokumente.filter((d) => d.typ === k.typ).length;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setFilter(k.typ),
					className: `rounded-xl border p-4 text-left transition-colors ${filter === k.typ ? "border-primary/40 bg-card shadow-xs" : "border-border bg-card/60 hover:bg-card"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex size-9 items-center justify-center rounded-lg bg-secondary text-primary",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(k.icon, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm font-medium",
							children: k.typ
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [anzahl, " Dokumente"]
						})
					]
				}, k.typ);
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 xl:grid-cols-[1.2fr_1fr]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: filter
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "space-y-2",
				children: liste.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setAktiv(d),
					className: "flex w-full items-center gap-3 rounded-lg border border-border px-3.5 py-2.5 text-left transition-colors hover:bg-secondary/60",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, { className: "size-4 shrink-0 text-muted-foreground" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block truncate text-sm font-medium",
								children: d.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "block text-xs text-muted-foreground",
								children: [
									d.kunde,
									" · ",
									d.projekt
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: d.datum
						})
					]
				}, d.id))
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "KI-Erkennung"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: aktiv ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-1.5 sm:grid-cols-2",
						children: [
							["Dokumenttyp", aktiv.typ],
							["Kunde", aktiv.kunde],
							["Projekt", aktiv.projekt],
							["Datum", aktiv.datum]
						].map(([l, w]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg bg-secondary/70 px-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground",
								children: l
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								children: w
							})]
						}, l))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-1 text-xs font-medium text-muted-foreground uppercase",
						children: "Zusammenfassung"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: aktiv.zusammenfassung
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-4" }), " Öffnen"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "secondary",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" }), " Download"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "secondary",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, { className: "size-4" }), " Projekt anzeigen"]
							})
						]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Dokument auswählen, um die KI-Analyse zu sehen."
			}) })] })]
		})
	] });
}
//#endregion
export { Dokumente as component };
