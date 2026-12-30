import { o as __toESM } from "../_runtime.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as supabase } from "./client-BDXNZ-Sa.mjs";
import { A as useAuth, j as useBetrieb } from "./router-BnhyeSjW.mjs";
import { t as MODULE } from "./module-Nm3s1cv-.mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/modul-gesperrt-CY7DGj7r.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var BESCHREIBUNG = {
	geselle: "Baustellendokumentation mit Sprachprotokollen, Fotos und Berichten",
	buero: "Das Büro-Modul mit Kundenanfragen, Angeboten, Rechnungen und Terminen",
	booster: "Der Verkaufsassistent mit Visualisierungen, Ideen und Präsentationen"
};
/** Hinweis, wenn der Betrieb ein Modul nicht freigeschaltet hat. */
function ModulGesperrt({ modul }) {
	const name = MODULE.find((m) => m.id === modul)?.name ?? modul;
	const { neuLaden } = useAuth();
	const { betriebId, module, rolle } = useBetrieb();
	const [fehler, setFehler] = import_react.useState(null);
	const [laeuft, setLaeuft] = import_react.useState(false);
	const istAdmin = rolle === "administrator";
	async function freischalten() {
		setFehler(null);
		setLaeuft(true);
		const { error } = await supabase.from("betriebe").update({ module: Array.from(/* @__PURE__ */ new Set([...module, modul])) }).eq("id", betriebId);
		setLaeuft(false);
		if (error) {
			setFehler("Das Modul konnte nicht freigeschaltet werden.");
			return;
		}
		await neuLaden();
	}
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "card-surface max-w-md space-y-4 p-6 text-center",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("h1", {
					className: "text-lg font-semibold",
					children: [name, " ist nicht freigeschaltet"]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-sm text-muted-foreground",
					children: [
						BESCHREIBUNG[modul],
						" ist für deinen Betrieb noch nicht aktiv.",
						!istAdmin && " Bitte wende dich an den Administrator deines Betriebs."
					]
				}),
				fehler && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm text-destructive",
					children: fehler
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-col gap-2",
					children: [istAdmin && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						onClick: () => void freischalten(),
						disabled: laeuft,
						className: "rounded-xl gradient-primary py-3 font-semibold text-primary-foreground disabled:opacity-60",
						children: laeuft ? "Wird freigeschaltet …" : "Modul jetzt freischalten"
					}), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
						to: "/",
						className: "text-sm text-primary",
						children: "Zurück zum Digitalen Gesellen"
					})]
				})
			]
		})
	});
}
export { ModulGesperrt as t };
