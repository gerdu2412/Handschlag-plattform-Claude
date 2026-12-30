import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { i as SectionTitle, r as Card, t as AppShell } from "./AppShell-CdskEvkK.mjs";
import { C as topProjekte, g as kpis, p as formatEuro, u as angebote, x as projekte } from "./data-BgVEQVaw.mjs";
import { t as exportService } from "./visualization-DSrzFCMO.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booster.auswertung-C4dB8ZJU.js
var import_jsx_runtime = require_jsx_runtime();
function Auswertung() {
	const premium = angebote.reduce((s, a) => s + a.premium, 0);
	const kacheln = [
		["Angebote", String(angebote.length)],
		["Visualisierungen", "120"],
		["Abschlussquote", `${kpis.quoteNachher} %`],
		["Ø Projektgröße", formatEuro(projekte.reduce((s, p) => s + p.budget, 0) / projekte.length)],
		["Premiumverkauf", formatEuro(premium)],
		["Ø Auftragswert", formatEuro(kpis.durchschnittswert)],
		["Bearbeitungszeit", `${kpis.bearbeitungszeitNachher} Tage`],
		["Upselling", `+${kpis.premiumUplift} %`]
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: "Verkaufsauswertung",
		subtitle: "Wirkung der KI-Visualisierungen auf den Verkaufsprozess",
		actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex gap-2",
			children: [
				"PDF",
				"PowerPoint",
				"PNG",
				"JPEG"
			].map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => exportService.export(f, "Verkaufsauswertung"),
				className: "rounded-xl border border-border px-3 py-2 text-xs font-medium hover:bg-muted",
				children: f
			}, f))
		}),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-4",
			children: kacheln.map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "animate-rise",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 font-display text-2xl font-semibold",
					children: value
				})]
			}, label))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-6 grid gap-6 lg:grid-cols-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
					hint: "Vorher / Nachher",
					children: "Abschlussquote"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex h-52 items-end gap-10 pt-2",
					children: [["Vorher", kpis.quoteVorher], ["Nachher", kpis.quoteNachher]].map(([l, v], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-1 flex-col items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-sm font-medium",
								children: [v, " %"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `w-full rounded-t-2xl ${i === 0 ? "bg-muted-foreground/25" : "bg-gradient-brand"}`,
								style: { height: `${v * 2}px` }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: l
							})
						]
					}, l))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
					hint: "Tage bis Angebot",
					children: "Bearbeitungszeit"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-5 pt-4",
					children: [[
						"Vorher",
						kpis.bearbeitungszeitVorher,
						"bg-muted-foreground/25"
					], [
						"Nachher",
						kpis.bearbeitungszeitNachher,
						"bg-accent"
					]].map(([l, v, cls]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: l }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-medium",
							children: [v, " Tage"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 h-3 overflow-hidden rounded-full bg-muted",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `h-full rounded-full ${cls}`,
							style: { width: `${v / 7 * 100}%` }
						})
					})] }, l))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "lg:col-span-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Top-Gewerke nach Abschlusswert" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-48 items-end gap-6",
						children: topProjekte.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-1 flex-col items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: t.wert
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-full rounded-t-2xl bg-gradient-brand",
									style: { height: `${t.wert * 1.4}px` }
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs",
									children: t.name
								})
							]
						}, t.name))
					})]
				})
			]
		})]
	});
}
//#endregion
export { Auswertung as component };
