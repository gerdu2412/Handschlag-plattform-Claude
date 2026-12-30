import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as Card, t as AppShell } from "./app-shell-o0Qm8NAb.mjs";
import { b as supabase } from "./client-BDXNZ-Sa.mjs";
import { A as useAuth } from "./router-BnhyeSjW.mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/einrichtung-CwwTAe8e.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Bricht nach `ms` mit einer verständlichen Meldung ab. */
function mitZeitlimit(arbeit, ms) {
	return new Promise((resolve, reject) => {
		const uhr = setTimeout(() => reject(/* @__PURE__ */ new Error("Die Datenbank antwortet nicht. Bitte Internetverbindung und die Supabase-Adresse in den Einstellungen prüfen.")), ms);
		Promise.resolve(arbeit).then((v) => {
			clearTimeout(uhr);
			resolve(v);
		}, (e) => {
			clearTimeout(uhr);
			reject(e instanceof Error ? e : new Error(String(e)));
		});
	});
}
/** Übersetzt typische Supabase-Fehler in einen Hinweis, was zu tun ist. */
function fehlerText(error) {
	const m = error.message ?? "";
	if (error.code === "PGRST202" || /could not find the function/i.test(m)) return "In der Datenbank fehlt die Funktion betrieb_anlegen. Bitte die Datei migrationen_1-4.sql im Supabase SQL Editor ausführen.";
	if (/Nicht angemeldet|JWT/i.test(m)) return "Die Anmeldung ist abgelaufen. Bitte abmelden und erneut anmelden.";
	if (/Internet|fetch|network/i.test(m)) return "Keine Verbindung zur Datenbank. Bitte Internetverbindung prüfen.";
	return `Der Betrieb konnte nicht angelegt werden: ${m || "unbekannter Fehler"}`;
}
var inputCls = "w-full rounded-lg border border-border bg-card px-3 py-2.5 text-base outline-none focus:border-primary";
function EinrichtungPage() {
	const { neuLaden, abmelden, session } = useAuth();
	const [betrieb, setBetrieb] = import_react.useState("");
	const [name, setName] = import_react.useState("");
	const [fehler, setFehler] = import_react.useState(null);
	const [sendet, setSendet] = import_react.useState(false);
	async function absenden(e) {
		e.preventDefault();
		setFehler(null);
		setSendet(true);
		try {
			const { error } = await mitZeitlimit(supabase.rpc("betrieb_anlegen", {
				_name: betrieb.trim(),
				_anzeigename: name || null
			}), 3e4);
			if (error) throw new Error(fehlerText(error));
			if (!await mitZeitlimit(neuLaden(), 3e4)) throw new Error("Der Betrieb wurde angelegt, konnte aber nicht geladen werden. Bitte die App neu starten.");
		} catch (err) {
			setFehler(err instanceof Error ? err.message : String(err));
			setSendet(false);
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsx(AppShell, {
		title: "Betrieb einrichten",
		subtitle: session?.user.email ?? "",
		hideNav: true,
		children: /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm text-muted-foreground",
					children: "Lege deinen Betrieb an. Du wirst automatisch Administrator und kannst später Mitarbeitende mit ihren Rollen hinzufügen. Wenn dein Betrieb schon existiert, bitte den Administrator, dich einzuladen."
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					onSubmit: absenden,
					className: "space-y-3",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block space-y-1 text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-muted-foreground",
								children: "Name des Betriebs"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								required: true,
								minLength: 2,
								value: betrieb,
								onChange: (e) => setBetrieb(e.target.value),
								className: inputCls
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block space-y-1 text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-muted-foreground",
								children: "Dein Name (für Berichte)"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								value: name,
								onChange: (e) => setName(e.target.value),
								className: inputCls
							})]
						}),
						fehler && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm text-destructive",
							children: fehler
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "submit",
							disabled: sendet,
							className: "w-full rounded-xl gradient-primary py-3 font-semibold text-primary-foreground disabled:opacity-60",
							children: sendet ? "Wird angelegt …" : "Betrieb anlegen"
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					onClick: () => void abmelden(),
					className: "w-full text-center text-sm text-muted-foreground",
					children: "Abmelden"
				})
			]
		})
	});
}
export { EinrichtungPage as component };
