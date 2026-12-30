import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as cn } from "./utils-Bl4ZjpoY.mjs";
import { r as useBetrieb } from "./auth-context-DOW6BsMq.mjs";
import { T as Plus, _ as Search } from "../_libs/lucide-react.mjs";
import { n as Card, r as Pill, t as AppShell } from "./app-shell-CUkJL-aY.mjs";
import { n as statusTone, t as orderStatuses } from "./auftrag-typen-Dv8_Fixm.mjs";
import { s as useAuftraege } from "./stammdaten-DRe_X6nB.mjs";
import { t as BeispieldatenHinweis } from "./beispieldaten-hinweis-CnC9F0zC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auftraege-BHBLQpQ3.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function OrdersPage() {
	const [filter, setFilter] = (0, import_react.useState)("Alle");
	const [q, setQ] = (0, import_react.useState)("");
	const { daten: orders, laedt, fehler, neuLaden } = useAuftraege();
	const { rolle } = useBetrieb();
	const darfAnlegen = [
		"administrator",
		"geschaeftsfuehrer",
		"buero",
		"bauleiter"
	].includes(rolle);
	const list = orders.filter((o) => (filter === "Alle" || o.status === filter) && (o.title + o.customer + o.nr).toLowerCase().includes(q.toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: "Aufträge",
		subtitle: `${orders.length} Aufträge gesamt`,
		action: darfAnlegen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/auftraege/neu",
			"aria-label": "Neuer Auftrag",
			className: "flex h-10 w-10 items-center justify-center rounded-full gradient-primary text-primary-foreground shadow-float",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-5 w-5" })
		}) : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: q,
					onChange: (e) => setQ(e.target.value),
					placeholder: "Auftrag, Kunde oder Nummer suchen",
					className: "w-full rounded-xl border border-border bg-card py-3 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring/40"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1",
				children: ["Alle", ...orderStatuses].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setFilter(s),
					className: cn("shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors", filter === s ? "border-transparent bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground"),
					children: s
				}, s))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 space-y-3",
				children: [
					list.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/auftraege/$orderId",
						params: { orderId: o.id },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "mb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-medium text-muted-foreground",
											children: [
												o.nr,
												" · ",
												o.date,
												" · ",
												o.time
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "truncate font-semibold",
											children: o.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "truncate text-sm text-muted-foreground",
											children: [
												o.customer,
												" · ",
												o.address.split(",")[0]
											]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
									className: statusTone(o.status),
									children: o.status
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex gap-4 text-xs text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [o.photos, " Fotos"] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [o.voiceLogs, " Sprachlogs"] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [o.crew.length, " Mitarbeiter"] })
								]
							})]
						})
					}, o.id)),
					laedt && orders.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-10 text-center text-sm text-muted-foreground",
						children: "Wird geladen …"
					}),
					fehler && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-10 text-center text-sm text-destructive",
						children: fehler
					}),
					!laedt && !fehler && orders.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BeispieldatenHinweis, {
						text: "Noch keine Aufträge angelegt.",
						onAngelegt: neuLaden
					}),
					!laedt && orders.length > 0 && list.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-10 text-center text-sm text-muted-foreground",
						children: "Keine Aufträge gefunden."
					})
				]
			})
		]
	});
}
//#endregion
export { OrdersPage as component };
