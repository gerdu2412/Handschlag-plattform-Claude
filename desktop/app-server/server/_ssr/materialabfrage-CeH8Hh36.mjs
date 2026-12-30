import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { $ as ExternalLink, F as Navigation, N as Package, P as PackageSearch, _ as Search, dt as Check, z as MapPin } from "../_libs/lucide-react.mjs";
import { i as SectionTitle, n as Card, r as Pill, t as AppShell } from "./app-shell-CUkJL-aY.mjs";
import { s as useAuftraege } from "./stammdaten-DRe_X6nB.mjs";
import { a as navigationUrl, n as findStock, o as saveMaterialRequest, r as findStoreOffers, t as companyStock } from "./material-catalog-CrUDOkHs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/materialabfrage-CeH8Hh36.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function MaterialabfragePage() {
	const [query, setQuery] = (0, import_react.useState)("");
	const [submitted, setSubmitted] = (0, import_react.useState)("");
	const { daten: orders } = useAuftraege();
	const [orderId, setOrderId] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!orderId && orders[0]) setOrderId(orders[0].id);
	}, [orderId, orders]);
	const [qty, setQty] = (0, import_react.useState)("1");
	const [taken, setTaken] = (0, import_react.useState)(null);
	const available = (submitted ? findStock(submitted) : []).filter((s) => s.qty > 0);
	const offers = submitted && available.length === 0 ? findStoreOffers(submitted) : [];
	const take = (product, source, price, offerUrl) => {
		saveMaterialRequest({
			orderId,
			product,
			qty,
			source,
			...price !== void 0 ? { price } : {},
			...offerUrl !== void 0 ? { offerUrl } : {}
		});
		setTaken(`${product} · ${source}`);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: "Materialabfrage",
		subtitle: "Bestand & Beschaffung",
		back: "/",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "mb-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: (e) => {
					e.preventDefault();
					setSubmitted(query);
					setTaken(null);
				},
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: query,
						onChange: (e) => setQuery(e.target.value),
						placeholder: "Produkt eingeben, z. B. Kupferrohr 22 mm",
						className: "w-full rounded-xl border border-border bg-background py-3 pl-9 pr-3 text-sm outline-none focus:border-primary"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: "rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground",
					children: "Suchen"
				})]
			}), !submitted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: companyStock.slice(0, 4).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						setQuery(s.product);
						setSubmitted(s.product);
					},
					className: "rounded-full bg-muted px-3 py-1.5 text-xs font-medium",
					children: s.product
				}, s.product))
			})]
		}), submitted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Bestand im Betrieb" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "mb-5",
				children: available.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PackageSearch, { className: "mt-0.5 h-5 w-5 text-warning" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold",
						children: "Kein Bestand vorhanden"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							"„",
							submitted,
							"\" ist aktuell nicht im Lager. Unten Baumärkte im Umkreis."
						]
					})] })]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-border",
					children: available.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "py-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex min-w-0 items-center gap-2 text-sm font-semibold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, { className: "h-4 w-4 shrink-0 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: s.product
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Pill, {
									className: "bg-success/15 text-success",
									children: [
										s.qty,
										" ",
										s.unit
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: [
									s.location,
									" · Stand ",
									s.updatedAt
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => take(s.product, `Lager: ${s.location}`),
								className: "mt-2 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold",
								children: "In Auftrag übernehmen"
							})
						]
					}, s.product))
				})
			}),
			offers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Baumärkte im Umkreis" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-5 space-y-3",
				children: offers.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate text-sm font-semibold",
								children: o.store
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "flex items-center gap-1 text-xs text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3.5 w-3.5" }),
									" ",
									o.address,
									" · ",
									o.distanceKm,
									" km"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: o.availability
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "shrink-0 text-sm font-bold",
						children: o.price.toLocaleString("de-DE", {
							style: "currency",
							currency: "EUR"
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: navigationUrl(o.address),
							target: "_blank",
							rel: "noreferrer",
							className: "flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, { className: "h-3.5 w-3.5" }), " Navigation"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: o.offerUrl,
							target: "_blank",
							rel: "noreferrer",
							className: "flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3.5 w-3.5" }), " Angebot"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => take(submitted, o.store, o.price, o.offerUrl),
							className: "rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground",
							children: "In Auftrag übernehmen"
						})
					]
				})] }, o.store))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Übernahme in Auftrag" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mb-1 block text-xs font-medium text-muted-foreground",
					children: "Auftrag"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: orderId,
					onChange: (e) => setOrderId(e.target.value),
					className: "mb-3 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm",
					children: orders.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: o.id,
						children: [
							o.nr,
							" · ",
							o.title
						]
					}, o.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mb-1 block text-xs font-medium text-muted-foreground",
					children: "Menge"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: qty,
					onChange: (e) => setQty(e.target.value),
					placeholder: "z. B. 14 m",
					className: "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
				}),
				taken && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 flex items-center gap-1.5 text-xs font-semibold text-success",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }),
						" ",
						taken,
						" für den Auftrag vorgemerkt"
					]
				})
			] })
		] })]
	});
}
//#endregion
export { MaterialabfragePage as component };
