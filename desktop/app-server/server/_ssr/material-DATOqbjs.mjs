import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as cn } from "./utils-Bl4ZjpoY.mjs";
import { C as QrCode, G as Image, L as Mic, T as Plus, _ as Search, bt as Barcode, f as Sparkles, pt as Camera, rt as Clock, u as Star, z as MapPin } from "../_libs/lucide-react.mjs";
import { i as SectionTitle, n as Card, r as Pill, t as AppShell } from "./app-shell-CUkJL-aY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/material-DATOqbjs.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var favorites = [
	"Kupferrohr 22 mm",
	"Pressfitting T-Stück",
	"Filterset G4",
	"Wallbox 11 kW"
];
var catalog = [
	"Pufferspeicher 800 l",
	"Umwälzpumpe Grundfos",
	"NYM-J 5x6",
	"Kugelhahn 1 Zoll"
];
function MaterialPage() {
	const [items, setItems] = (0, import_react.useState)([{
		name: "Kupferrohr 28 mm",
		qty: "14 m"
	}]);
	const [q, setQ] = (0, import_react.useState)("");
	const [photos, setPhotos] = (0, import_react.useState)(2);
	const add = (name) => setItems((p) => [...p, {
		name,
		qty: "1 Stk"
	}]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: "Material & Fotos",
		subtitle: "Auftrag A-2310",
		back: "/auftraege/o1",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "h-5 w-5" }),
						label: "Foto aufnehmen",
						onClick: () => setPhotos((p) => p + 1),
						primary: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "h-5 w-5" }),
						label: "Galerie",
						onClick: () => setPhotos((p) => p + 1)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "h-5 w-5" }),
						label: "QR scannen"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Barcode, { className: "h-5 w-5" }),
						label: "Barcode scannen"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SectionTitle, {
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
					className: "bg-primary/12 text-primary",
					children: "KI-Analyse"
				}),
				children: [
					"Fotos (",
					photos,
					")"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-3 gap-2",
				children: Array.from({ length: photos }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border border-border bg-secondary text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "h-5 w-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[10px]",
						children: ["11:4", i]
					})]
				}, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mt-3 space-y-2 text-sm text-muted-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-4 w-4" }), " Zeitstempel automatisch"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4" }), " GPS: 47.5461, 9.6845 (optional)"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-primary" }), " Erkannt: Pressfitting, Montage fortgeschritten, kein Schaden"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Material erfassen" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: q,
						onChange: (e) => setQ(e.target.value),
						placeholder: "Material suchen",
						className: "w-full rounded-xl border border-border bg-card py-3 pl-9 pr-12 text-sm outline-none focus:ring-2 focus:ring-ring/40"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-primary/12 text-primary",
						"aria-label": "Material diktieren",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "h-4 w-4" })
					})
				]
			}),
			q && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "mt-2 divide-y divide-border p-0",
				children: catalog.filter((c) => c.toLowerCase().includes(q.toLowerCase())).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => {
						add(c);
						setQ("");
					},
					className: "flex w-full items-center gap-2 p-3 text-left text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4 text-primary" }),
						" ",
						c
					]
				}, c))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: favorites.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => add(f),
					className: "inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-2 text-xs font-medium",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-3.5 w-3.5 text-warning" }),
						" ",
						f
					]
				}, f))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Erfasstes Material" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "divide-y divide-border p-0",
				children: items.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "flex-1 text-sm",
						children: m.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						defaultValue: m.qty,
						className: "w-20 rounded-lg border border-border bg-background px-2 py-1 text-right text-sm outline-none"
					})]
				}, `${m.name}-${i}`))
			})
		]
	});
}
function Tile({ icon, label, onClick, primary }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		onClick,
		className: cn("card-surface flex h-24 flex-col justify-between p-4 text-left", primary && "gradient-primary border-0 text-primary-foreground shadow-float"),
		children: [icon, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-sm font-semibold",
			children: label
		})]
	});
}
//#endregion
export { MaterialPage as component };
