import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { b as supabase } from "./client-DWPO6PvW.mjs";
import { n as useAuth } from "./auth-context-DOW6BsMq.mjs";
import { n as Card, t as AppShell } from "./app-shell-CUkJL-aY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/einrichtung-BefspqXa.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var inputCls = "w-full rounded-lg border border-border bg-card px-3 py-2.5 text-base outline-none focus:border-primary";
function EinrichtungPage() {
	const { neuLaden, abmelden, session } = useAuth();
	const [betrieb, setBetrieb] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)("");
	const [fehler, setFehler] = (0, import_react.useState)(null);
	const [sendet, setSendet] = (0, import_react.useState)(false);
	async function absenden(e) {
		e.preventDefault();
		setFehler(null);
		setSendet(true);
		const { error } = await supabase.rpc("betrieb_anlegen", {
			_name: betrieb,
			_anzeigename: name || null
		});
		if (error) {
			setFehler("Der Betrieb konnte nicht angelegt werden. Bitte erneut versuchen.");
			setSendet(false);
			return;
		}
		await neuLaden();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, {
		title: "Betrieb einrichten",
		subtitle: session?.user.email ?? "",
		hideNav: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Lege deinen Betrieb an. Du wirst automatisch Administrator und kannst später Mitarbeitende mit ihren Rollen hinzufügen. Wenn dein Betrieb schon existiert, bitte den Administrator, dich einzuladen."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: absenden,
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block space-y-1 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "Name des Betriebs"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								required: true,
								minLength: 2,
								value: betrieb,
								onChange: (e) => setBetrieb(e.target.value),
								className: inputCls
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block space-y-1 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "Dein Name (für Berichte)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: name,
								onChange: (e) => setName(e.target.value),
								className: inputCls
							})]
						}),
						fehler && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-destructive",
							children: fehler
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: sendet,
							className: "w-full rounded-xl gradient-primary py-3 font-semibold text-primary-foreground disabled:opacity-60",
							children: sendet ? "Wird angelegt …" : "Betrieb anlegen"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => void abmelden(),
					className: "w-full text-center text-sm text-muted-foreground",
					children: "Abmelden"
				})
			]
		})
	});
}
//#endregion
export { EinrichtungPage as component };
