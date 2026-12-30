import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { i as SectionTitle, n as Badge, r as Card, t as AppShell } from "./AppShell-CdskEvkK.mjs";
import { _ as kundeById, b as projektById, p as formatEuro, u as angebote } from "./data-BgVEQVaw.mjs";
import { t as exportService } from "./visualization-DSrzFCMO.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booster.angebote-CleIW6ba.js
var import_jsx_runtime = require_jsx_runtime();
function AngebotePage() {
	const total = angebote.reduce((s, a) => s + a.summe, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: "Angebote",
		subtitle: `${angebote.length} Angebote · Volumen ${formatEuro(total)}`,
		actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			onClick: () => exportService.export("PDF", "Angebotsuebersicht"),
			className: "rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-muted",
			children: "Export PDF"
		}),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-6 lg:grid-cols-3",
			children: angebote.slice(0, 18).map((a) => {
				const projekt = projektById(a.projektId);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "animate-rise flex flex-col gap-3 p-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: projekt.bild,
						alt: projekt.titel,
						width: 1280,
						height: 860,
						loading: "lazy",
						className: "aspect-[16/9] w-full rounded-t-2xl object-cover"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-1 flex-col gap-2 p-5 pt-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: a.nummer
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									tone: a.status === "Angenommen" ? "green" : "neutral",
									children: a.status
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-lg font-semibold",
								children: projekt.titel
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: kundeById(projekt.kundeId)?.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-auto flex items-end justify-between pt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-display text-xl font-semibold",
									children: formatEuro(a.summe)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-accent",
									children: ["Premium +", formatEuro(a.premium)]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/booster/projekte/$id",
									params: { id: projekt.id },
									className: "rounded-xl bg-muted px-3 py-2 text-xs font-medium hover:bg-secondary",
									children: "Angebot öffnen"
								})]
							})
						]
					})]
				}, a.id);
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "mt-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Angebotsaufbau" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-3 lg:grid-cols-6",
				children: [
					"Titelbild",
					"Vorher / Nachher",
					"Materialliste",
					"Optionen",
					"Preisvarianten",
					"Haftungshinweis"
				].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-xl bg-muted px-4 py-3 text-center text-sm",
					children: s
				}, s))
			})]
		})]
	});
}
//#endregion
export { AngebotePage as component };
