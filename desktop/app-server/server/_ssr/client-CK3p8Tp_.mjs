import { b as supabase } from "./client-BDXNZ-Sa.mjs";
import { _ as kiAufruf } from "./router-BnhyeSjW.mjs";
// node_modules/.nitro/vite/services/ssr/assets/client-CK3p8Tp_.js
var rpc = (name, args) => supabase.rpc(name, args);
/** Gängige Anbieter: Server und Ports zum Vorausfüllen. */
var ANBIETER_VORLAGEN = {
	"Gmail / Google Workspace": {
		imapHost: "imap.gmail.com",
		imapPort: 993,
		smtpHost: "smtp.gmail.com",
		smtpPort: 465,
		hinweis: "App-Passwort nötig (Google-Konto → Sicherheit → 2-Faktor → App-Passwörter)."
	},
	"Outlook.com / Hotmail": {
		imapHost: "outlook.office365.com",
		imapPort: 993,
		smtpHost: "smtp-mail.outlook.com",
		smtpPort: 587,
		hinweis: "Microsoft erlaubt die Anmeldung mit Passwort bei vielen Konten nicht mehr. Wenn es scheitert, ein anderes Postfach für die Demo nehmen."
	},
	GMX: {
		imapHost: "imap.gmx.net",
		imapPort: 993,
		smtpHost: "mail.gmx.net",
		smtpPort: 465,
		caldavUrl: "https://caldav.gmx.net",
		hinweis: "In GMX unter Einstellungen → POP3/IMAP den Zugriff erlauben."
	},
	"WEB.DE": {
		imapHost: "imap.web.de",
		imapPort: 993,
		smtpHost: "smtp.web.de",
		smtpPort: 587,
		caldavUrl: "https://caldav.web.de",
		hinweis: "In WEB.DE unter Einstellungen → POP3/IMAP den Zugriff erlauben."
	},
	"T-Online": {
		imapHost: "secureimap.t-online.de",
		imapPort: 993,
		smtpHost: "securesmtp.t-online.de",
		smtpPort: 465,
		hinweis: "E-Mail-Passwort (nicht das Kundencenter-Passwort) verwenden."
	},
	iCloud: {
		imapHost: "imap.mail.me.com",
		imapPort: 993,
		smtpHost: "smtp.mail.me.com",
		smtpPort: 587,
		caldavUrl: "https://caldav.icloud.com",
		hinweis: "App-spezifisches Passwort nötig (appleid.apple.com → Anmeldung und Sicherheit)."
	},
	IONOS: {
		imapHost: "imap.ionos.de",
		imapPort: 993,
		smtpHost: "smtp.ionos.de",
		smtpPort: 465
	},
	Strato: {
		imapHost: "imap.strato.de",
		imapPort: 993,
		smtpHost: "smtp.strato.de",
		smtpPort: 465
	}
};
async function postfachLaden(betriebId) {
	const { data, error } = await rpc("postfach_info", { _betrieb: betriebId });
	if (error) throw new Error(error.message);
	const z = Array.isArray(data) ? data[0] : data;
	if (!z) return null;
	return {
		imapHost: String(z["imap_host"] ?? ""),
		imapPort: Number(z["imap_port"] ?? 993),
		smtpHost: String(z["smtp_host"] ?? ""),
		smtpPort: Number(z["smtp_port"] ?? 465),
		benutzer: String(z["benutzer"] ?? ""),
		absenderName: String(z["absender_name"] ?? ""),
		ordner: String(z["ordner"] ?? "INBOX"),
		aktiv: Boolean(z["aktiv"]),
		passwortGesetzt: Boolean(z["passwort_gesetzt"]),
		zuletztAbgerufen: z["zuletzt_abgerufen"] ?? null,
		letzterFehler: z["letzter_fehler"] ?? null,
		caldavUrl: String(z["caldav_url"] ?? "")
	};
}
async function postfachSpeichern(betriebId, e) {
	const { error } = await rpc("postfach_speichern", {
		_betrieb: betriebId,
		_imap_host: e.imapHost,
		_imap_port: e.imapPort,
		_smtp_host: e.smtpHost,
		_smtp_port: e.smtpPort,
		_benutzer: e.benutzer,
		_passwort: e.passwort,
		_absender_name: e.absenderName,
		_ordner: e.ordner,
		_aktiv: e.aktiv
	});
	if (!error) {
		const k = await rpc("postfach_kalender_speichern", {
			_betrieb: betriebId,
			_caldav_url: e.caldavUrl
		});
		if (k.error) throw new Error(/postfach_kalender_speichern|caldav/.test(k.error.message) ? "Postfach gespeichert. Für den Kalender bitte noch migration_6_kalender.sql im Supabase SQL Editor ausführen." : k.error.message);
	}
	if (error) throw new Error(/postfach_speichern/.test(error.message) ? "Die E-Mail-Anbindung fehlt in der Datenbank. Bitte migration_5_postfach.sql im Supabase SQL Editor ausführen." : error.message);
}
function mailAufruf(body) {
	return kiAufruf("/api/mail", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body)
	});
}
var mailsAbrufen = () => mailAufruf({ aktion: "abrufen" });
var postfachTesten = () => mailAufruf({ aktion: "testen" });
var kalenderBelegt = (von, bis) => mailAufruf({
	aktion: "kalender_belegt",
	von: von.toISOString(),
	bis: bis.toISOString()
});
var kalenderEintragen = (termin) => mailAufruf({
	aktion: "kalender_eintragen",
	termin
});
var antwortSenden = (anfrageId) => mailAufruf({
	aktion: "senden",
	anfrageId
});
export { mailsAbrufen as a, postfachTesten as c, kalenderEintragen as i, antwortSenden as n, postfachLaden as o, kalenderBelegt as r, postfachSpeichern as s, ANBIETER_VORLAGEN as t };
