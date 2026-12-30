import { b as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { t as Route } from "./_customerId-BEBWzDht.mjs";
import { B as Mail, O as Phone, X as FileText, i as User, it as ClipboardList, z as MapPin } from "./_libs/lucide-react.mjs";
import { i as SectionTitle, n as Card, r as Pill, t as AppShell } from "./_ssr/app-shell-CUkJL-aY.mjs";
import { n as statusTone } from "./_ssr/auftrag-typen-Dv8_Fixm.mjs";
import { l as useKunden } from "./_ssr/stammdaten-DRe_X6nB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_customerId-pTkV7GhE.js
var import_jsx_runtime = require_jsx_runtime();
function CustomerDetail() {
	const { customerId } = Route.useParams();
	const { daten, laedt, fehler } = useKunden();
	const c = daten.kunden.find((k) => k.id === customerId);
	if (!c) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, {
		title: "Kunde",
		back: "/kunden",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-10 text-center text-sm text-muted-foreground",
			children: laedt ? "Wird geladen …" : fehler ?? "Dieser Kunde wurde nicht gefunden."
		})
	});
	const customerOrders = daten.auftraege.filter((o) => o.customerId === c.id);
	const abgeschlossen = customerOrders.length - c.openOrders;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: c.name,
		subtitle: c.type,
		back: "/kunden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "space-y-2 text-sm text-muted-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-4 w-4" }),
							" ",
							c.contact
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-4 w-4" }),
							" ",
							c.phone
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4" }),
							" ",
							c.email
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4" }),
							" ",
							c.address
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-2xl font-semibold",
					children: c.openOrders
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "offene Aufträge"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-2xl font-semibold",
					children: abgeschlossen
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "abgeschlossene Aufträge"
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Aufträge" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: customerOrders.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/auftraege/$orderId",
					params: { orderId: o.id },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "mb-3 flex items-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "h-4 w-4 text-muted-foreground" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-sm font-semibold",
									children: o.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										o.nr,
										" · ",
										o.date
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
								className: statusTone(o.status),
								children: o.status
							})
						]
					})
				}, o.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Angebote & Rechnungen" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/buero/angebote",
				className: "flex items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-4 w-4 text-muted-foreground" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "flex-1 text-sm",
						children: "Angebote des Kunden ansehen"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-semibold text-primary",
						children: "Öffnen"
					})
				]
			}) })
		]
	});
}
//#endregion
export { CustomerDetail as component };
