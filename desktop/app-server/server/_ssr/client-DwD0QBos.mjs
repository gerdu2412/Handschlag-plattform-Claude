import { b as supabase, m as meldeOnline, n as OfflineFehler, p as meldeOffline } from "./client-DWPO6PvW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/client-DwD0QBos.js
async function kiAufruf(pfad, init) {
	const { data } = await supabase.auth.getSession();
	const token = data.session?.access_token;
	const headers = new Headers(init.headers);
	if (token) headers.set("Authorization", `Bearer ${token}`);
	let res;
	try {
		res = await fetch(pfad, {
			...init,
			headers
		});
	} catch {
		throw new OfflineFehler();
	}
	const json = await res.json().catch(() => ({}));
	if (json.offline) {
		meldeOffline();
		throw new OfflineFehler(json.error);
	}
	if (!res.ok) throw new Error(json.error ?? "Der KI-Dienst hat nicht geantwortet.");
	meldeOnline();
	return json;
}
/** Ruft eine textbasierte KI-Aufgabe des zentralen KI-Dienstes auf. */
async function kiAufgabe(aufgabe, eingabe) {
	return kiAufruf("/api/ki", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			aufgabe,
			eingabe
		})
	});
}
//#endregion
export { kiAufruf as n, kiAufgabe as t };
