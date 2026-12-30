import { o as __toESM } from "../_runtime.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as Badge, t as AppShell } from "./AppShell-C4bU4r8t.mjs";
import { _ as kundeById, a as PROJEKTARTEN, p as formatEuro, x as projekte } from "./data-Du4DSmyw.mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/booster.projekte.index-CppvVoNu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ProjektePage() {
	const [art, setArt] = import_react.useState("Alle");
	const list = projekte.filter((p) => art === "Alle" || p.art === art);
	return /* @__PURE__ */ import_jsx_runtime.jsxs(AppShell, {
		title: "Projekte",
		subtitle: "Fotos hochladen, visualisieren, Angebote erzeugen",
		actions: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
			to: "/booster/projekte/neu",
			className: "rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft",
			children: "Neues Projekt"
		}),
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "mb-6 flex flex-wrap gap-2",
			children: ["Alle", ...PROJEKTARTEN].map((a) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
				onClick: () => setArt(a),
				className: `rounded-full px-4 py-2 text-sm transition-colors ${art === a ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-secondary"}`,
				children: a
			}, a))
		}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "grid gap-6 sm:grid-cols-2 xl:grid-cols-3",
			children: list.map((p) => /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
				to: "/booster/projekte/$id",
				params: { id: p.id },
				className: "group animate-rise overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all hover:shadow-lift",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "aspect-[16/10] overflow-hidden",
					children: /* @__PURE__ */ import_jsx_runtime.jsx("img", {
						src: p.bild,
						alt: p.titel,
						width: 1280,
						height: 860,
						loading: "lazy",
						className: "size-full object-cover transition-transform duration-500 group-hover:scale-105"
					})
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "p-5",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
								className: "font-display text-lg font-semibold",
								children: p.titel
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
								tone: p.status === "Abgeschlossen" ? "green" : "neutral",
								children: p.status
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: [
								kundeById(p.kundeId)?.name,
								" · ",
								p.gewerk
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-3 text-sm font-medium",
							children: formatEuro(p.budget)
						})
					]
				})]
			}, p.id))
		})]
	});
}
export { ProjektePage as component };
