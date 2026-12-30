import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as Card, t as AppShell } from "./AppShell-CdskEvkK.mjs";
import { a as PROJEKTARTEN, c as STILE, t as GEWERKE, v as kunden } from "./data-BgVEQVaw.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booster.projekte.neu-B8Kydk8q.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function NeuesProjekt() {
	const navigate = useNavigate();
	const [foto, setFoto] = (0, import_react.useState)(null);
	const [gespeichert, setGespeichert] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: "Neues Projekt",
		subtitle: "Kundenprojekt anlegen und Projektfoto hochladen",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "grid max-w-5xl gap-6 lg:grid-cols-2",
			onSubmit: (e) => {
				e.preventDefault();
				setGespeichert(true);
				setTimeout(() => navigate({
					to: "/booster/projekte/$id",
					params: { id: "p1" }
				}), 900);
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Kunde",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "input",
							children: kunden.slice(0, 15).map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: k.name }, k.id))
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Gewerk",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "input",
							children: GEWERKE.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: g }, g))
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Projektart",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "input",
							children: PROJEKTARTEN.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: a }, a))
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Budget",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "input",
								type: "number",
								defaultValue: 25e3
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Stilrichtung",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: "input",
								children: STILE.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Bemerkungen",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "input min-h-24",
							placeholder: "Wünsche des Kunden, Besonderheiten …"
						})
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "flex flex-col",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "mb-2 text-sm font-medium",
						children: "Projektfoto"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-1 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-muted/40 p-6 text-center transition-colors hover:border-ring",
						children: [foto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: foto,
							alt: "Projektfoto",
							className: "max-h-72 rounded-xl object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-sm text-muted-foreground",
							children: [
								"Foto hierher ziehen oder klicken",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs",
									children: "JPG, PNG · max. 20 MB"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "file",
							accept: "image/*",
							className: "hidden",
							onChange: (e) => {
								const file = e.target.files?.[0];
								if (file) setFoto(URL.createObjectURL(file));
							}
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "mt-6 rounded-xl bg-gradient-brand px-5 py-3 text-sm font-medium text-primary-foreground shadow-soft",
						children: gespeichert ? "Projekt angelegt ✓" : "Projekt anlegen"
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: `.input{width:100%;border-radius:0.75rem;border:1px solid var(--input);background:var(--background);padding:0.625rem 0.875rem;font-size:0.875rem;outline:none}` })]
	});
}
function Field({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mb-1.5 block text-sm font-medium",
			children: label
		}), children]
	});
}
//#endregion
export { NeuesProjekt as component };
