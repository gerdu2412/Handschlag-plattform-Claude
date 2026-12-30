import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { N as Package, gt as CalendarDays, z as MapPin } from "../_libs/lucide-react.mjs";
import { i as SectionTitle, n as Card, r as Pill, t as AppShell } from "./app-shell-CUkJL-aY.mjs";
import { n as statusTone } from "./auftrag-typen-Dv8_Fixm.mjs";
import { s as useAuftraege } from "./stammdaten-DRe_X6nB.mjs";
import { i as loadMaterialRequests, s as subscribeMaterialRequests } from "./material-catalog-CrUDOkHs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/materialbedarf-CXNM7kRo.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function MaterialBedarfPage() {
	const [reqs, setReqs] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		const sync = () => setReqs(loadMaterialRequests());
		sync();
		return subscribeMaterialRequests(sync);
	}, []);
	const { daten: orders } = useAuftraege();
	const upcoming = orders.filter((o) => o.status !== "Abgeschlossen" && o.status !== "Abgerechnet");
	const summary = /* @__PURE__ */ new Map();
	for (const o of upcoming) for (const m of o.materials) summary.set(m.name, [...summary.get(m.name) ?? [], m.qty]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: "Materialbedarf",
		subtitle: "Anstehende Aufträge",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Gesamtbedarf" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "mb-5",
				children: summary.size === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Kein Material für anstehende Aufträge hinterlegt."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-border",
					children: [...summary.entries()].map(([name, qtys]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between gap-3 py-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex min-w-0 items-center gap-2 text-sm font-medium",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, { className: "h-4 w-4 shrink-0 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: name
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "shrink-0 text-sm font-semibold text-muted-foreground",
							children: qtys.join(" + ")
						})]
					}, name))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Je Auftrag" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: upcoming.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-2 flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-medium text-muted-foreground",
								children: o.nr
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/auftraege/$orderId",
								params: { orderId: o.id },
								className: "block truncate text-sm font-semibold",
								children: o.title
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
							className: statusTone(o.status),
							children: o.status
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "h-3.5 w-3.5" }),
								" ",
								o.date,
								" · ",
								o.time
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3.5 w-3.5" }),
								" ",
								o.address
							]
						})]
					}),
					o.materials.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Kein Material hinterlegt."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-1.5",
						children: o.materials.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-3 rounded-lg bg-muted/60 px-3 py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: m.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "shrink-0 font-semibold",
								children: m.qty
							})]
						}, m.name))
					}),
					reqs.filter((r) => r.orderId === o.id).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 space-y-1.5",
						children: reqs.filter((r) => r.orderId === o.id).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-lg border border-dashed border-border px-3 py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: r.product
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "shrink-0 font-semibold",
									children: r.qty
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									"Vorgemerkt · ",
									r.source,
									r.price !== void 0 ? ` · ${r.price.toLocaleString("de-DE", {
										style: "currency",
										currency: "EUR"
									})}` : ""
								]
							})]
						}, r.id))
					})
				] }, o.id))
			})
		]
	});
}
//#endregion
export { MaterialBedarfPage as component };
