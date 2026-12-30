import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { b as supabase } from "./client-DWPO6PvW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-context-DOW6BsMq.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AuthContext = (0, import_react.createContext)(null);
async function ladeMitgliedschaft(userId) {
	const { data, error } = await supabase.from("mitgliedschaften").select("betrieb_id, rolle, anzeigename, erstellt_am").eq("user_id", userId).order("erstellt_am", { ascending: true }).limit(1).maybeSingle();
	if (error) throw error;
	if (!data) return null;
	const { data: betrieb, error: bErr } = await supabase.from("betriebe").select("name, module").eq("id", data.betrieb_id).single();
	if (bErr) throw bErr;
	return {
		betriebId: data.betrieb_id,
		betriebName: betrieb.name,
		module: betrieb.module,
		rolle: data.rolle,
		anzeigename: data.anzeigename
	};
}
/**
* Ohne Internet kann Supabase eine abgelaufene Sitzung nicht erneuern und
* meldet "keine Sitzung", lässt sie aber gespeichert. Für den Offline-Betrieb
* wird dann die gespeicherte Sitzung weiterverwendet; beim nächsten Abgleich
* erneuert Supabase sie. Nach einer Abmeldung ist der Speicher leer.
*/
function gespeicherteSitzung() {
	if (typeof window === "undefined") return null;
	try {
		const key = supabase.auth.storageKey;
		const roh = key ? window.localStorage.getItem(key) : null;
		if (!roh) return null;
		const s = JSON.parse(roh);
		const sitzung = s.currentSession ?? s;
		return sitzung.access_token && sitzung.user?.id ? sitzung : null;
	} catch {
		return null;
	}
}
function AuthProvider({ children }) {
	const [laedt, setLaedt] = (0, import_react.useState)(true);
	const [session, setSession] = (0, import_react.useState)(null);
	const [mitgliedschaft, setMitgliedschaft] = (0, import_react.useState)(null);
	const aktualisiere = (0, import_react.useCallback)(async (neu) => {
		const s = neu ?? gespeicherteSitzung();
		setSession(s);
		if (!s) {
			setMitgliedschaft(null);
			setLaedt(false);
			return;
		}
		try {
			setMitgliedschaft(await ladeMitgliedschaft(s.user.id));
		} catch (e) {
			console.error("Mitgliedschaft konnte nicht geladen werden", e);
			setMitgliedschaft(null);
		} finally {
			setLaedt(false);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		let aktiv = true;
		supabase.auth.getSession().then(({ data }) => {
			if (aktiv) aktualisiere(data.session);
		});
		const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
			setTimeout(() => {
				if (aktiv) aktualisiere(s);
			}, 0);
		});
		return () => {
			aktiv = false;
			sub.subscription.unsubscribe();
		};
	}, [aktualisiere]);
	const wert = (0, import_react.useMemo)(() => ({
		laedt,
		session,
		mitgliedschaft,
		anzeigename: mitgliedschaft?.anzeigename || session?.user.email || "Unbekannt",
		neuLaden: async () => {
			const { data } = await supabase.auth.getSession();
			await aktualisiere(data.session);
		},
		abmelden: async () => {
			const { error } = await supabase.auth.signOut();
			if (error) {
				const key = supabase.auth.storageKey;
				if (key) window.localStorage.removeItem(key);
				await aktualisiere(null);
			}
		}
	}), [
		laedt,
		session,
		mitgliedschaft,
		aktualisiere
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthContext.Provider, {
		value: wert,
		children
	});
}
function useAuth() {
	const ctx = (0, import_react.useContext)(AuthContext);
	if (!ctx) throw new Error("useAuth muss innerhalb von <AuthProvider> verwendet werden.");
	return ctx;
}
/** Nur innerhalb des AuthGate verwenden: dort ist eine Mitgliedschaft garantiert. */
function useBetrieb() {
	const { mitgliedschaft } = useAuth();
	if (!mitgliedschaft) throw new Error("Kein Betrieb geladen.");
	return mitgliedschaft;
}
//#endregion
export { useAuth as n, useBetrieb as r, AuthProvider as t };
