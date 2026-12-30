import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { j as useBetrieb } from "./router-BnhyeSjW.mjs";
import { r as beispieldatenAnlegen } from "./stammdaten-DvFQGigL.mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/beispieldaten-hinweis-DNdqfwEL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Leerer Betrieb: Administratoren können Beispielkunden und -aufträge anlegen. */
function BeispieldatenHinweis({ text, onAngelegt }) {
	const { betriebId, rolle } = useBetrieb();
	const [laeuft, setLaeuft] = import_react.useState(false);
	const [fehler, setFehler] = import_react.useState(null);
	async function anlegen() {
		setLaeuft(true);
		setFehler(null);
		try {
			await beispieldatenAnlegen(betriebId);
			onAngelegt();
		} catch {
			setFehler("Beispieldaten konnten nicht angelegt werden.");
		} finally {
			setLaeuft(false);
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-3 py-10 text-center",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-sm text-muted-foreground",
				children: text
			}),
			rolle === "administrator" && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
				onClick: () => void anlegen(),
				disabled: laeuft,
				className: "rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold disabled:opacity-60",
				children: laeuft ? "Wird angelegt …" : "Beispielkunden und -aufträge anlegen"
			}),
			fehler && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-sm text-destructive",
				children: fehler
			})
		]
	});
}
export { BeispieldatenHinweis as t };
