import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { i as SectionTitle, n as Badge, r as Card, t as AppShell } from "./AppShell-CdskEvkK.mjs";
import { S as prompts, d as berater, o as PROMPT_KATEGORIEN, s as ROLLEN } from "./data-BgVEQVaw.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booster.einstellungen-6kpYJ30V.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var INTEGRATIONEN = [
	"plancraft",
	"Outlook",
	"Microsoft 365",
	"SharePoint",
	"HubSpot",
	"Pipedrive",
	"Canva",
	"Adobe Express"
];
function Einstellungen() {
	const [kategorie, setKategorie] = (0, import_react.useState)(PROMPT_KATEGORIEN[0]);
	const list = prompts.filter((p) => p.kategorie === kategorie);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, {
		title: "Einstellungen",
		subtitle: "Corporate Design, Prompts, Rollen und Integrationen",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-6 lg:grid-cols-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Corporate Design" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid size-16 place-items-center rounded-2xl bg-gradient-brand text-primary-foreground",
							children: "Logo"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "rounded-xl border border-border px-4 py-2 text-sm hover:bg-muted",
							children: "Logo ändern"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-5 mb-2 text-sm font-medium",
						children: "Farbpalette"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-2",
						children: [
							"bg-primary",
							"bg-accent",
							"bg-background border border-border",
							"bg-foreground"
						].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `size-12 rounded-xl ${c}` }, c))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-5 mb-2 text-sm font-medium",
						children: "Schriftarten"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Sora (Überschriften) · Manrope (Fließtext)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-5 mb-2 text-sm font-medium",
						children: "Haftungshinweis"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: "w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:border-ring",
						defaultValue: "Visualisierungen sind unverbindliche Darstellungen und können vom Endergebnis abweichen."
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "KI-Anbieter" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3 text-sm",
						children: [
							["Bildgenerierung", "Mock-Provider (vorbereitet für OpenAI Images)"],
							["Textassistent", "Mock-Provider"],
							["Speicherung", "Lokal (vorbereitet für Cloud-Backend)"]
						].map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between rounded-xl bg-muted px-4 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: k }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: v
							})]
						}, k))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Rollen" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-5 flex flex-wrap gap-2",
						children: [...ROLLEN, "Kunde (Präsentationsmodus)"].map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							tone: "navy",
							children: r
						}, r))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Team" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2 text-sm",
						children: berater.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex justify-between rounded-xl bg-muted px-4 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: b.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: b.rolle
							})]
						}, b.id))
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "lg:col-span-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
							hint: "Vorlagen",
							children: "Promptbibliothek"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mb-4 flex flex-wrap gap-2",
							children: PROMPT_KATEGORIEN.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setKategorie(k),
								className: `rounded-full px-4 py-2 text-sm transition-colors ${kategorie === k ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-secondary"}`,
								children: k
							}, k))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 md:grid-cols-2",
							children: [list.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-border p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-medium",
											children: p.titel
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											className: "rounded-lg bg-muted px-3 py-1.5 text-xs hover:bg-secondary",
											children: "Prompt bearbeiten"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm text-muted-foreground",
										children: p.beschreibung
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
										className: "mt-3 grid grid-cols-2 gap-2 text-xs text-muted-foreground",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Stil: ", p.stil] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Material: ", p.material] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Licht: ", p.licht] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Kamera: ", p.kamera] })
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-3 flex flex-wrap gap-1.5",
										children: p.tags.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: t }, t))
									})
								]
							}, p.id)), list.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Noch keine Vorlagen in dieser Kategorie."
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "lg:col-span-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
						hint: "Platzhalter",
						children: "Integrationen"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-3 sm:grid-cols-3 lg:grid-cols-4",
						children: INTEGRATIONEN.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between rounded-xl border border-border px-4 py-3 text-sm",
							children: [i, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: "bereit"
							})]
						}, i))
					})]
				})
			]
		})
	});
}
//#endregion
export { Einstellungen as component };
