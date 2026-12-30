import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { b as supabase } from "./client-DWPO6PvW.mjs";
import { n as useAuth } from "./auth-context-DOW6BsMq.mjs";
import { n as Card, t as AppShell } from "./app-shell-CUkJL-aY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-DZiDLYjf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var inputCls = "w-full rounded-lg border border-border bg-card px-3 py-2.5 text-base outline-none focus:border-primary";
function LoginPage() {
	const { session, laedt } = useAuth();
	const navigate = useNavigate();
	const [modus, setModus] = (0, import_react.useState)("anmelden");
	const [email, setEmail] = (0, import_react.useState)("");
	const [passwort, setPasswort] = (0, import_react.useState)("");
	const [fehler, setFehler] = (0, import_react.useState)(null);
	const [hinweis, setHinweis] = (0, import_react.useState)(null);
	const [sendet, setSendet] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!laedt && session) navigate({
			to: "/",
			replace: true
		});
	}, [
		laedt,
		session,
		navigate
	]);
	async function absenden(e) {
		e.preventDefault();
		setFehler(null);
		setHinweis(null);
		setSendet(true);
		try {
			if (modus === "anmelden") {
				const { error } = await supabase.auth.signInWithPassword({
					email,
					password: passwort
				});
				if (error) throw error;
			} else {
				const { data, error } = await supabase.auth.signUp({
					email,
					password: passwort,
					options: { emailRedirectTo: `${window.location.origin}/` }
				});
				if (error) throw error;
				if (!data.session) setHinweis("Bitte bestätige deine E-Mail-Adresse über den Link, den wir dir geschickt haben.");
			}
		} catch (err) {
			const msg = err instanceof Error ? err.message : "";
			setFehler(msg.includes("Invalid login") ? "E-Mail oder Passwort ist falsch." : "Das hat nicht geklappt. Bitte Eingaben prüfen und erneut versuchen.");
		} finally {
			setSendet(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, {
		title: modus === "anmelden" ? "Anmelden" : "Konto anlegen",
		hideNav: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: absenden,
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block space-y-1 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted-foreground",
						children: "E-Mail"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "email",
						required: true,
						autoComplete: "email",
						value: email,
						onChange: (e) => setEmail(e.target.value),
						className: inputCls
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block space-y-1 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted-foreground",
						children: "Passwort"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "password",
						required: true,
						minLength: 8,
						autoComplete: modus === "anmelden" ? "current-password" : "new-password",
						value: passwort,
						onChange: (e) => setPasswort(e.target.value),
						className: inputCls
					})]
				}),
				fehler && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-destructive",
					children: fehler
				}),
				hinweis && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: hinweis
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					disabled: sendet,
					className: "w-full rounded-xl gradient-primary py-3 font-semibold text-primary-foreground disabled:opacity-60",
					children: sendet ? "Bitte warten …" : modus === "anmelden" ? "Anmelden" : "Konto anlegen"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: () => setModus(modus === "anmelden" ? "registrieren" : "anmelden"),
			className: "mt-4 w-full text-center text-sm text-primary",
			children: modus === "anmelden" ? "Noch kein Konto? Jetzt registrieren" : "Schon ein Konto? Anmelden"
		})] })
	});
}
//#endregion
export { LoginPage as component };
