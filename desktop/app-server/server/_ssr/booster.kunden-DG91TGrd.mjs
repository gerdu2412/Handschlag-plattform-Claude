import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as Badge, r as Card, t as AppShell } from "./AppShell-CdskEvkK.mjs";
import { T as visualisierungenFor, f as beraterById, l as angebotFor, v as kunden, x as projekte } from "./data-BgVEQVaw.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booster.kunden-DG91TGrd.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function KundenPage() {
	const [q, setQ] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)("Alle");
	const rows = (0, import_react.useMemo)(() => kunden.map((k) => {
		return {
			kunde: k,
			projekt: projekte.find((p) => p.kundeId === k.id)
		};
	}).filter(({ kunde, projekt }) => {
		const matchQ = (kunde.name + kunde.ort + (projekt?.titel ?? "")).toLowerCase().includes(q.toLowerCase());
		const matchS = status === "Alle" || projekt?.status === status;
		return matchQ && matchS;
	}), [q, status]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: "Kunden",
		subtitle: `${kunden.length} Kunden · ${projekte.length} Projekte`,
		actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/booster/projekte/neu",
			className: "rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft",
			children: "Neues Projekt"
		}),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "mb-6 flex flex-wrap gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				value: q,
				onChange: (e) => setQ(e.target.value),
				placeholder: "Suche nach Kunde, Ort oder Projekt",
				className: "min-w-60 flex-1 rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				value: status,
				onChange: (e) => setStatus(e.target.value),
				className: "rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring",
				children: [
					"Alle",
					"Neu",
					"Visualisierung",
					"Angebot",
					"Abgeschlossen",
					"Verloren"
				].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
			className: "overflow-x-auto p-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full min-w-4xl text-left text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
					className: "border-b border-border text-xs uppercase tracking-wider text-muted-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: [
						"Name",
						"Projekt",
						"Status",
						"Visualisierung",
						"Angebot",
						"Berater"
					].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-5 py-3 font-medium",
						children: h
					}, h)) })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
					className: "divide-y divide-border",
					children: rows.map(({ kunde, projekt }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "transition-colors hover:bg-muted/40",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-5 py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium",
									children: kunde.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: kunde.ort
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-5 py-3",
								children: projekt ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/booster/projekte/$id",
									params: { id: projekt.id },
									className: "text-accent hover:underline",
									children: projekt.titel
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "—"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-5 py-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									tone: projekt?.status === "Abgeschlossen" ? "green" : "neutral",
									children: projekt?.status ?? "Kein Projekt"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-5 py-3 text-muted-foreground",
								children: projekt ? `${visualisierungenFor(projekt.id).length} Entwürfe` : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-5 py-3 text-muted-foreground",
								children: projekt ? angebotFor(projekt.id)?.nummer ?? "—" : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-5 py-3 text-muted-foreground",
								children: beraterById(kunde.beraterId)?.name
							})
						]
					}, kunde.id))
				})]
			})
		})]
	});
}
//#endregion
export { KundenPage as component };
