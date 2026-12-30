import { o as __toESM } from "../_runtime.mjs";
import { S as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as Card, t as AppShell } from "./app-shell-o0Qm8NAb.mjs";
import { b as supabase } from "./client-BDXNZ-Sa.mjs";
import { A as useAuth } from "./router-BnhyeSjW.mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/login-B7ASz4Tk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Übersetzt Supabase-Fehler; unbekannte werden im Wortlaut gezeigt (Fehlersuche). */
function anmeldeFehler(err) {
	const msg = err instanceof Error ? err.message : String(err ?? "");
	const m = msg.toLowerCase();
	if (m.includes("invalid login")) return "E-Mail oder Passwort ist falsch.";
	if (m.includes("email not confirmed")) return "Die E-Mail-Adresse ist noch nicht bestätigt. Bitte den Link in der Bestätigungs-Mail öffnen.";
	if (m.includes("already registered")) return "Für diese E-Mail gibt es schon ein Konto. Bitte anmelden.";
	if (m.includes("password should be") || m.includes("weak password")) return "Das Passwort ist zu schwach (mindestens 6 Zeichen, besser länger).";
	if (m.includes("signups not allowed") || m.includes("signup is disabled")) return "Neue Konten sind im Supabase-Projekt abgeschaltet (Authentication → Sign In / Providers).";
	if (m.includes("invalid api key") || m.includes("no api key")) return "Die App ist mit einem falschen Supabase-Schlüssel gebaut (Supabase-Adresse/Schlüssel prüfen).";
	if (m.includes("rate limit")) return "Zu viele Versuche. Bitte einige Minuten warten.";
	if (m.includes("failed to fetch") || m.includes("network") || m.includes("internetverbindung")) return "Keine Verbindung zum Anmeldedienst (Supabase). Internet prüfen.";
	return `Das hat nicht geklappt: ${msg || "unbekannter Fehler"}`;
}
var inputCls = "w-full rounded-lg border border-border bg-card px-3 py-2.5 text-base outline-none focus:border-primary";
function LoginPage() {
	const { session, laedt } = useAuth();
	const navigate = useNavigate();
	const [modus, setModus] = import_react.useState("anmelden");
	const [email, setEmail] = import_react.useState("");
	const [passwort, setPasswort] = import_react.useState("");
	const [fehler, setFehler] = import_react.useState(null);
	const [hinweis, setHinweis] = import_react.useState(null);
	const [sendet, setSendet] = import_react.useState(false);
	import_react.useEffect(() => {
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
			setFehler(anmeldeFehler(err));
		} finally {
			setSendet(false);
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsx(AppShell, {
		title: modus === "anmelden" ? "Anmelden" : "Konto anlegen",
		hideNav: true,
		children: /* @__PURE__ */ import_jsx_runtime.jsxs(Card, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
			onSubmit: absenden,
			className: "space-y-3",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "block space-y-1 text-sm",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "text-muted-foreground",
						children: "E-Mail"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "email",
						required: true,
						autoComplete: "email",
						value: email,
						onChange: (e) => setEmail(e.target.value),
						className: inputCls
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "block space-y-1 text-sm",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "text-muted-foreground",
						children: "Passwort"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "password",
						required: true,
						minLength: 8,
						autoComplete: modus === "anmelden" ? "current-password" : "new-password",
						value: passwort,
						onChange: (e) => setPasswort(e.target.value),
						className: inputCls
					})]
				}),
				fehler && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm text-destructive",
					children: fehler
				}),
				hinweis && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm text-muted-foreground",
					children: hinweis
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "submit",
					disabled: sendet,
					className: "w-full rounded-xl gradient-primary py-3 font-semibold text-primary-foreground disabled:opacity-60",
					children: sendet ? "Bitte warten …" : modus === "anmelden" ? "Anmelden" : "Konto anlegen"
				})
			]
		}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
			type: "button",
			onClick: () => setModus(modus === "anmelden" ? "registrieren" : "anmelden"),
			className: "mt-4 w-full text-center text-sm text-primary",
			children: modus === "anmelden" ? "Noch kein Konto? Jetzt registrieren" : "Schon ein Konto? Anmelden"
		})] })
	});
}
export { LoginPage as component };
