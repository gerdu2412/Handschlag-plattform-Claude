import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as useBetrieb } from "./auth-context-DOW6BsMq.mjs";
import { T as Plus, _ as Search, _t as Building2 } from "../_libs/lucide-react.mjs";
import { n as Card, t as AppShell } from "./app-shell-CUkJL-aY.mjs";
import { i as kundeAnlegen, l as useKunden } from "./stammdaten-DRe_X6nB.mjs";
import { t as BeispieldatenHinweis } from "./beispieldaten-hinweis-CnC9F0zC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/kunden-Fv9eI9dh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CustomersPage() {
	const [q, setQ] = (0, import_react.useState)("");
	const { daten, laedt, fehler, neuLaden } = useKunden();
	const customers = daten.kunden;
	const list = customers.filter((c) => (c.name + c.contact + c.address).toLowerCase().includes(q.toLowerCase()));
	const { betriebId, rolle } = useBetrieb();
	const darfAnlegen = rolle !== "monteur";
	const [neu, setNeu] = (0, import_react.useState)(null);
	const [speichertFehler, setSpeichertFehler] = (0, import_react.useState)(null);
	async function anlegen() {
		if (!neu?.name.trim()) {
			setSpeichertFehler("Bitte einen Namen angeben.");
			return;
		}
		try {
			await kundeAnlegen(betriebId, {
				...neu,
				name: neu.name.trim()
			});
			setNeu(null);
			setSpeichertFehler(null);
			neuLaden();
		} catch {
			setSpeichertFehler("Kunde konnte nicht angelegt werden.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: "Kunden",
		subtitle: `${customers.length} Kunden`,
		action: darfAnlegen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			onClick: () => setNeu(neu ? null : { name: "" }),
			"aria-label": "Neuer Kunde",
			className: "flex h-10 w-10 items-center justify-center rounded-full gradient-primary text-primary-foreground shadow-float",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-5 w-5" })
		}) : void 0,
		children: [
			neu && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mb-4 space-y-2",
				children: [
					[
						["name", "Name / Firma"],
						["typ", "Art, z. B. Privat · Sanitär"],
						["ansprechpartner", "Ansprechpartner"],
						["telefon", "Telefon"],
						["email", "E-Mail"],
						["adresse", "Adresse"]
					].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						placeholder: label,
						value: neu[k] ?? "",
						onChange: (e) => setNeu({
							...neu,
							[k]: e.target.value
						}),
						className: "w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring/40"
					}, k)),
					speichertFehler && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-destructive",
						children: speichertFehler
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => void anlegen(),
						className: "w-full rounded-xl gradient-primary py-2.5 text-sm font-semibold text-primary-foreground",
						children: "Kunde speichern"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: q,
					onChange: (e) => setQ(e.target.value),
					placeholder: "Kunde suchen",
					className: "w-full rounded-xl border border-border bg-card py-3 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring/40"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 space-y-3",
				children: [
					list.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/kunden/$customerId",
						params: { customerId: c.id },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "mb-3 flex items-center gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-5 w-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate font-semibold",
										children: c.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-sm text-muted-foreground",
										children: c.type
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-semibold",
										children: c.openOrders
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-muted-foreground",
										children: "offen"
									})]
								})
							]
						})
					}, c.id)),
					laedt && customers.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-10 text-center text-sm text-muted-foreground",
						children: "Wird geladen …"
					}),
					fehler && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-10 text-center text-sm text-destructive",
						children: fehler
					}),
					!laedt && !fehler && customers.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BeispieldatenHinweis, {
						text: "Noch keine Kunden angelegt.",
						onAngelegt: neuLaden
					})
				]
			})
		]
	});
}
//#endregion
export { CustomersPage as component };
