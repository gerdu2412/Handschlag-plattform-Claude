import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
import { M as AUFGABEN } from "./router-BnhyeSjW.mjs";
import { t as AnbieterFehler } from "./lovable.server-MusMOlnL.mjs";
// node_modules/.nitro/vite/services/ssr/assets/dienst.server-BcYSZ9Da.js
var ANBIETER = "lovable-gateway";
var STANDARD_TAGESKONTINGENT = 300;
var KiFehler = class extends Error {
	status;
	constructor(message, status) {
		super(message);
		this.status = status;
	}
};
var OFFLINE_MELDUNG = "Keine Internetverbindung. Die KI braucht Internet – bitte später erneut versuchen.";
/** Erkennt Verbindungsfehler (kein Internet, DNS, Zeitüberschreitung). */
function istNetzfehler(e) {
	for (let x = e, i = 0; x && i < 5; i++) {
		const err = x;
		const text = `${err.name ?? ""} ${err.message ?? ""} ${err.code ?? ""}`;
		if (/AuthRetryableFetchError|fetch failed|ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENETUNREACH|UND_ERR_CONNECT|network/i.test(text)) return true;
		x = err.cause;
	}
	return false;
}
function offlineFehler() {
	return new KiFehler(OFFLINE_MELDUNG, 503);
}
function env(name) {
	const v = process.env[name];
	if (!v) throw new KiFehler("Die Plattform ist nicht vollständig konfiguriert.", 500);
	return v;
}
async function admin() {
	const { supabaseAdmin } = await import("./client.server-Crc7fIyN.mjs");
	return supabaseAdmin;
}
/** Prüft Token und Mitgliedschaft. Wirft KiFehler 401/403. */
async function pruefeZugang(request, aufgabe) {
	const header = request.headers.get("authorization") ?? "";
	const token = header.startsWith("Bearer ") ? header.slice(7) : "";
	if (!token || token.split(".").length !== 3) throw new KiFehler("Bitte zuerst anmelden.", 401);
	const url = env("SUPABASE_URL");
	const key = env("SUPABASE_PUBLISHABLE_KEY");
	const nutzerClient = createClient(url, key, {
		global: { headers: { Authorization: `Bearer ${token}` } },
		auth: {
			persistSession: false,
			autoRefreshToken: false,
			storage: void 0
		}
	});
	const { data: claims, error } = await nutzerClient.auth.getClaims(token);
	const userId = claims?.claims?.sub;
	if (error && istNetzfehler(error)) throw offlineFehler();
	if (error || !userId) throw new KiFehler("Sitzung abgelaufen. Bitte neu anmelden.", 401);
	const { data: mitglied, error: mErr } = await nutzerClient.from("mitgliedschaften").select("betrieb_id, erstellt_am").eq("user_id", userId).order("erstellt_am", { ascending: true }).limit(1).maybeSingle();
	if (mErr && istNetzfehler(mErr)) throw offlineFehler();
	if (!mitglied) throw new KiFehler("Kein Betrieb zugeordnet.", 403);
	const { data: betrieb, error: bErr } = await nutzerClient.from("betriebe").select("module, ki_einstellungen").eq("id", mitglied.betrieb_id).single();
	if (bErr && istNetzfehler(bErr)) throw offlineFehler();
	const definition = AUFGABEN[aufgabe];
	if (!betrieb || !betrieb.module.includes(definition.modul)) throw new KiFehler("Dieses Modul ist für den Betrieb nicht freigeschaltet.", 403);
	const einstellungen = betrieb.ki_einstellungen ?? {};
	const kontingent = einstellungen.tageskontingent ?? STANDARD_TAGESKONTINGENT;
	const seit = /* @__PURE__ */ new Date();
	seit.setUTCHours(0, 0, 0, 0);
	const { count } = await (await admin()).from("ai_runs").select("id", {
		count: "exact",
		head: true
	}).eq("betrieb_id", mitglied.betrieb_id).gte("erstellt_am", seit.toISOString());
	if ((count ?? 0) >= kontingent) throw new KiFehler("Das KI-Tageskontingent des Betriebs ist aufgebraucht.", 429);
	return {
		userId,
		betriebId: mitglied.betrieb_id,
		modell: einstellungen.modelle?.[aufgabe] || (aufgabe === "transcribe" ? process.env["KI_MODELL_TRANSKRIPTION"] : process.env["KI_MODELL_TEXT"]) || definition.modell
	};
}
async function protokolliere(ctx, aufgabe, status, dauerMs, eingabeZeichen, nutzung, fehler) {
	try {
		const db = await admin();
		const { data } = await db.from("ai_runs").insert({
			betrieb_id: ctx.betriebId,
			user_id: ctx.userId,
			aufgabe,
			anbieter: ANBIETER,
			modell: ctx.modell,
			status,
			dauer_ms: dauerMs,
			eingabe_zeichen: eingabeZeichen,
			tokens_ein: nutzung?.tokensEin ?? null,
			tokens_aus: nutzung?.tokensAus ?? null,
			fehler
		}).select("id").single();
		await db.from("kpi_events").insert({
			betrieb_id: ctx.betriebId,
			user_id: ctx.userId,
			ereignis: status === "ok" ? "ki_entwurf_erzeugt" : "ki_fehler",
			modul: AUFGABEN[aufgabe].modul,
			objekt_id: data?.id ?? null,
			werte: {
				aufgabe,
				dauer_ms: dauerMs
			}
		});
		return data?.id ?? null;
	} catch (e) {
		console.error("[ki] Protokollierung fehlgeschlagen", e);
		return null;
	}
}
/**
* Führt eine KI-Aufgabe für den angemeldeten Nutzer aus.
* `ausfuehren` ruft den Anbieter auf und liefert Ergebnis plus Nutzung;
* gibt sie `null` als Ergebnis zurück, gilt die Antwort als ungültig.
*/
async function runAiTask(request, aufgabe, eingabeZeichen, ausfuehren) {
	const ctx = await pruefeZugang(request, aufgabe);
	const start = Date.now();
	try {
		const { ergebnis, nutzung } = await ausfuehren(ctx.modell);
		const dauer = Date.now() - start;
		if (ergebnis === null) {
			await protokolliere(ctx, aufgabe, "ungueltig", dauer, eingabeZeichen, nutzung, "Antwort ungültig");
			throw new KiFehler("Die KI-Antwort konnte nicht gelesen werden. Bitte erneut versuchen.", 502);
		}
		return {
			ergebnis,
			aiRunId: await protokolliere(ctx, aufgabe, "ok", dauer, eingabeZeichen, nutzung, null)
		};
	} catch (e) {
		if (e instanceof KiFehler) throw e;
		if (istNetzfehler(e)) throw offlineFehler();
		const dauer = Date.now() - start;
		const intern = e instanceof Error ? e.message : String(e);
		console.error(`[ki] ${aufgabe} fehlgeschlagen`, intern);
		await protokolliere(ctx, aufgabe, "fehler", dauer, eingabeZeichen, null, intern.slice(0, 1e3));
		const status = e instanceof AnbieterFehler && e.status === 429 ? 429 : 502;
		throw new KiFehler(status === 429 ? "Der KI-Dienst ist gerade ausgelastet. Bitte gleich noch einmal versuchen." : "Der KI-Dienst ist gerade nicht erreichbar. Bitte erneut versuchen.", status);
	}
}
/** Wandelt einen Fehler in eine JSON-Antwort ohne interne Details um. */
function fehlerAntwort(e) {
	if (e instanceof KiFehler) return Response.json({
		error: e.message,
		...e.status === 503 ? { offline: true } : {}
	}, { status: e.status });
	if (istNetzfehler(e)) return Response.json({
		error: OFFLINE_MELDUNG,
		offline: true
	}, { status: 503 });
	console.error("[ki] unerwarteter Fehler", e);
	return Response.json({ error: "Unerwarteter Fehler. Bitte erneut versuchen." }, { status: 500 });
}
export { fehlerAntwort, istNetzfehler, runAiTask };
