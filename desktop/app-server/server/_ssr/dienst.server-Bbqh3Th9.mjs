import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
import { istNetzfehler } from "./dienst.server-BcYSZ9Da.mjs";
// node_modules/.nitro/vite/services/ssr/assets/dienst.server-Bbqh3Th9.js
var MailFehler = class extends Error {
	status;
	constructor(message, status) {
		super(message);
		this.status = status;
	}
};
/** Beim ersten Abruf: Mails der letzten Tage, höchstens so viele je Abruf. */
var ERSTABRUF_TAGE = 7;
var MAX_JE_ABRUF = 25;
var MAX_TEXT = 19e3;
var ZEITLIMIT_MS = 25e3;
async function kontext(request) {
	const header = request.headers.get("authorization") ?? "";
	const token = header.startsWith("Bearer ") ? header.slice(7) : "";
	if (!token) throw new MailFehler("Bitte zuerst anmelden.", 401);
	const url = process.env["SUPABASE_URL"];
	const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
	if (!url || !key) throw new MailFehler("Die Plattform ist nicht vollständig konfiguriert.", 500);
	const db = createClient(url, key, {
		global: { headers: { Authorization: `Bearer ${token}` } },
		auth: {
			persistSession: false,
			autoRefreshToken: false,
			storage: void 0
		}
	});
	const { data: claims, error } = await db.auth.getClaims(token);
	const userId = claims?.claims?.sub;
	if (error && istNetzfehler(error)) throw new MailFehler("Keine Internetverbindung.", 503);
	if (!userId) throw new MailFehler("Sitzung abgelaufen. Bitte neu anmelden.", 401);
	const { data: m } = await db.from("mitgliedschaften").select("betrieb_id, erstellt_am").eq("user_id", userId).order("erstellt_am", { ascending: true }).limit(1).maybeSingle();
	if (!m) throw new MailFehler("Kein Betrieb zugeordnet.", 403);
	return {
		db,
		betriebId: m.betrieb_id,
		userId
	};
}
async function postfachLaden(k) {
	const { data, error } = await k.db.rpc("postfach_zugang", { _betrieb: k.betriebId });
	if (error) {
		if (/Berechtigung/.test(error.message)) throw new MailFehler("Nur Leitung und Büro dürfen das Postfach nutzen.", 403);
		if (/postfach_zugang/.test(error.message)) throw new MailFehler("Die E-Mail-Anbindung ist in der Datenbank noch nicht eingerichtet (Migration 5 fehlt).", 500);
		throw new MailFehler("Das Postfach konnte nicht geladen werden.", 500);
	}
	const p = Array.isArray(data) ? data[0] : data;
	if (!p) throw new MailFehler("Es ist noch kein Postfach eingerichtet (Büro → Einstellungen).", 400);
	return p;
}
function rpc(k, name, args) {
	return k.db.rpc(name, args);
}
function verstaendlich(e) {
	const err = e;
	const text = `${err.message ?? ""} ${err.code ?? ""} ${err.responseText ?? ""}`;
	if (err.authenticationFailed || /AUTHENTICATIONFAILED|Invalid credentials|auth/i.test(text)) return "Anmeldung am Postfach fehlgeschlagen. Benutzer und Passwort prüfen (bei Gmail/Outlook ein App-Passwort verwenden).";
	if (/ENOTFOUND|EAI_AGAIN/.test(text)) return "Der Mailserver wurde nicht gefunden. Serveradresse prüfen.";
	if (/ECONNREFUSED|ETIMEDOUT|timeout/i.test(text)) return "Der Mailserver antwortet nicht. Adresse und Port prüfen.";
	if (/certificate|SSL|TLS/i.test(text)) return "Sichere Verbindung zum Mailserver fehlgeschlagen. Port prüfen.";
	return `Fehler beim Postfach: ${err.message ?? "unbekannt"}`.slice(0, 300);
}
function mitZeitlimit(p, ms) {
	return new Promise((resolve, reject) => {
		const uhr = setTimeout(() => reject(/* @__PURE__ */ new Error("timeout")), ms);
		p.then((v) => {
			clearTimeout(uhr);
			resolve(v);
		}, (e) => {
			clearTimeout(uhr);
			reject(e);
		});
	});
}
/** Holt neue Mails und legt sie als Anfragen an. */
async function mailsAbrufen(request) {
	const k = await kontext(request);
	const p = await postfachLaden(k);
	if (!p.aktiv) return {
		neu: 0,
		ids: [],
		hinweis: "Der Abruf ist in den Einstellungen pausiert."
	};
	const { ImapFlow } = await import("../_libs/imapflow+[...].mjs").then((n) => n.t);
	const { simpleParser } = await import("../_libs/mailparser+[...].mjs").then((n) => n.t);
	const client = new ImapFlow({
		host: p.imap_host,
		port: p.imap_port,
		secure: p.imap_port === 993,
		auth: {
			user: p.benutzer,
			pass: p.passwort
		},
		logger: false,
		socketTimeout: ZEITLIMIT_MS
	});
	let uidValidity = p.uid_validity;
	let letzteUid = p.letzte_uid;
	const ids = [];
	try {
		await mitZeitlimit(client.connect(), ZEITLIMIT_MS);
		const lock = await client.getMailboxLock(p.ordner || "INBOX");
		try {
			const box = client.mailbox;
			const validity = box && typeof box === "object" ? Number(box.uidValidity) : null;
			if (validity !== null && validity !== uidValidity) {
				uidValidity = validity;
				letzteUid = 0;
			}
			const alle = (await client.search(letzteUid > 0 ? { uid: `${letzteUid + 1}:*` } : { all: true }, { uid: true }) || []).filter((u) => u > letzteUid).sort((a, b) => a - b);
			const gefunden = letzteUid > 0 ? alle.slice(0, MAX_JE_ABRUF) : alle.slice(-25);
			const grenze = letzteUid > 0 ? 0 : Date.now() - ERSTABRUF_TAGE * 864e5;
			for (const uid of gefunden) {
				const msg = await client.fetchOne(String(uid), {
					source: true,
					internalDate: true
				}, { uid: true });
				const eingang = msg && msg.internalDate ? new Date(msg.internalDate).getTime() : Date.now();
				if (!msg || !msg.source || eingang < grenze) {
					letzteUid = uid;
					continue;
				}
				const mail = await simpleParser(msg.source);
				const von = mail.from?.value?.[0];
				const adresse = (von?.address ?? "").toLowerCase();
				if (!(/^(no-?reply|mailer-daemon|postmaster)@/i.test(adresse) || String(mail.headers.get("auto-submitted") ?? "no") !== "no" || adresse === p.benutzer.toLowerCase())) {
					const betreff = (mail.subject ?? "").slice(0, 300);
					const text = (mail.text || "").replace(/\r\n/g, "\n").trim();
					const anhaenge = mail.attachments.map((a) => a.filename).filter(Boolean).join(", ");
					const original = [
						`Von: ${von?.name ? `${von.name} <${adresse}>` : adresse}`,
						`Betreff: ${betreff}`,
						mail.date ? `Datum: ${mail.date.toLocaleString("de-DE", { timeZone: "Europe/Berlin" })}` : "",
						anhaenge ? `Anhänge: ${anhaenge}` : "",
						"",
						text || "(kein Text)"
					].filter((z, i) => z !== "" || i === 4).join("\n").slice(0, MAX_TEXT);
					const mailId = mail.messageId || `${uidValidity}:${uid}`;
					const { data, error } = await k.db.from("anfragen").insert({
						betrieb_id: k.betriebId,
						eingang: "email",
						originaltext: original,
						kunde_name: von?.name ?? "",
						kontakt: adresse,
						mail_id: mailId,
						mail_absender: adresse,
						mail_betreff: betreff
					}).select("id").single();
					if (data) ids.push(data.id);
					else if (error && !/duplicate|23505/.test(`${error.message} ${error.code}`)) throw new Error(error.message);
				}
				letzteUid = uid;
			}
		} finally {
			lock.release();
		}
		await client.logout().catch(() => void 0);
		await rpc(k, "postfach_stand_setzen", {
			_betrieb: k.betriebId,
			_uid_validity: uidValidity,
			_letzte_uid: letzteUid,
			_fehler: null
		});
		return {
			neu: ids.length,
			ids
		};
	} catch (e) {
		client.close();
		const meldung = verstaendlich(e);
		console.error("[mail] Abruf fehlgeschlagen", e);
		await rpc(k, "postfach_stand_setzen", {
			_betrieb: k.betriebId,
			_uid_validity: uidValidity,
			_letzte_uid: letzteUid,
			_fehler: meldung
		}).catch(() => void 0);
		throw new MailFehler(meldung, 502);
	}
}
/** Prüft IMAP-Anmeldung (und SMTP, falls eingetragen) ohne etwas abzurufen. */
async function verbindungTesten(request) {
	const p = await postfachLaden(await kontext(request));
	const { ImapFlow } = await import("../_libs/imapflow+[...].mjs").then((n) => n.t);
	const client = new ImapFlow({
		host: p.imap_host,
		port: p.imap_port,
		secure: p.imap_port === 993,
		auth: {
			user: p.benutzer,
			pass: p.passwort
		},
		logger: false,
		socketTimeout: ZEITLIMIT_MS
	});
	let imap = "ok";
	try {
		await mitZeitlimit(client.connect(), ZEITLIMIT_MS);
		const status = await client.status(p.ordner || "INBOX", { messages: true });
		imap = `ok (${status ? status.messages ?? 0 : 0} Mails im Ordner ${p.ordner || "INBOX"})`;
		await client.logout().catch(() => void 0);
	} catch (e) {
		client.close();
		imap = verstaendlich(e);
	}
	let smtp = "nicht eingetragen";
	if (p.smtp_host) try {
		await mitZeitlimit((await import("../_libs/nodemailer.mjs")).createTransport({
			host: p.smtp_host,
			port: p.smtp_port,
			secure: p.smtp_port === 465,
			auth: {
				user: p.benutzer,
				pass: p.passwort
			},
			connectionTimeout: ZEITLIMIT_MS
		}).verify(), ZEITLIMIT_MS);
		smtp = "ok";
	} catch (e) {
		smtp = verstaendlich(e);
	}
	let kalender = "nicht eingetragen";
	if (p.caldav_url) try {
		const { kalenderTesten } = await import("./kalender.server-BcFQIdp6.mjs");
		kalender = await mitZeitlimit(kalenderTesten(zugang(p)), ZEITLIMIT_MS);
	} catch (e) {
		kalender = kalenderFehler(e);
	}
	return {
		imap,
		smtp,
		kalender
	};
}
function zugang(p) {
	return {
		url: p.caldav_url ?? "",
		benutzer: p.benutzer,
		passwort: p.passwort
	};
}
function kalenderFehler(e) {
	const m = e instanceof Error ? e.message : String(e);
	if (/401|403|Unauthorized|Forbidden/i.test(m)) return "Anmeldung am Kalender fehlgeschlagen. Adresse und Passwort prüfen.";
	if (/timeout/i.test(m)) return "Der Kalenderserver antwortet nicht.";
	return `Kalender nicht erreichbar: ${m}`.slice(0, 300);
}
/** Belegte Zeiten aus dem Kalender des Postfachs (leer, wenn keiner eingerichtet ist). */
async function kalenderBelegt(request, von, bis) {
	const p = await postfachLaden(await kontext(request)).catch(() => null);
	if (!p?.caldav_url) return {
		belegt: [],
		kalender: false
	};
	if (bis.getTime() - von.getTime() > 53568e5) throw new MailFehler("Zeitraum zu groß.", 400);
	try {
		const { belegteZeiten } = await import("./kalender.server-BcFQIdp6.mjs");
		return {
			belegt: await mitZeitlimit(belegteZeiten(zugang(p), von, bis), ZEITLIMIT_MS),
			kalender: true
		};
	} catch (e) {
		throw new MailFehler(kalenderFehler(e), 502);
	}
}
/** Trägt einen bestätigten Termin in den Kalender des Postfachs ein. */
async function kalenderEintragen(request, t) {
	const p = await postfachLaden(await kontext(request));
	if (!p.caldav_url) throw new MailFehler("Kein Kalender eingerichtet.", 400);
	try {
		const { terminEintragen } = await import("./kalender.server-BcFQIdp6.mjs");
		return { kalender: await mitZeitlimit(terminEintragen(zugang(p), t), ZEITLIMIT_MS) };
	} catch (e) {
		throw new MailFehler(kalenderFehler(e), 502);
	}
}
/** Versendet die freigegebene Antwort einer Anfrage an den ursprünglichen Absender. */
async function antwortSenden(request, anfrageId) {
	const k = await kontext(request);
	const p = await postfachLaden(k);
	if (!p.smtp_host) throw new MailFehler("Für den Versand fehlt der SMTP-Server (Büro → Einstellungen).", 400);
	const { data, error } = await k.db.from("anfragen").select("*").eq("id", anfrageId).eq("betrieb_id", k.betriebId).single();
	if (error || !data) throw new MailFehler("Anfrage nicht gefunden.", 404);
	const a = data;
	if (a.status !== "freigegeben") throw new MailFehler("Bitte die Antwort zuerst prüfen und freigeben.", 409);
	if (!a.mail_absender) throw new MailFehler("Diese Anfrage kam nicht per Mail. Bitte die Antwort selbst senden.", 400);
	if (!a.antwort_entwurf.trim()) throw new MailFehler("Die Antwort ist leer.", 400);
	const t = (await import("../_libs/nodemailer.mjs")).createTransport({
		host: p.smtp_host,
		port: p.smtp_port,
		secure: p.smtp_port === 465,
		auth: {
			user: p.benutzer,
			pass: p.passwort
		},
		connectionTimeout: ZEITLIMIT_MS
	});
	const betreff = a.mail_betreff ?? "";
	try {
		await mitZeitlimit(t.sendMail({
			from: p.absender_name ? {
				name: p.absender_name,
				address: p.benutzer
			} : p.benutzer,
			to: a.mail_absender,
			subject: /^(re|aw):/i.test(betreff) ? betreff : `AW: ${betreff}`.trim(),
			text: a.antwort_entwurf,
			...a.mail_id && a.mail_id.includes("@") ? {
				inReplyTo: a.mail_id,
				references: a.mail_id
			} : {}
		}), ZEITLIMIT_MS);
	} catch (e) {
		throw new MailFehler(verstaendlich(e), 502);
	}
	await k.db.from("anfragen").update({
		status: "versendet",
		versendet_am: (/* @__PURE__ */ new Date()).toISOString()
	}).eq("id", anfrageId);
	await k.db.from("audit_log").insert({
		betrieb_id: k.betriebId,
		user_id: k.userId,
		aktion: "antwort_versendet",
		objekt_typ: "anfrage",
		objekt_id: anfrageId
	});
	return { an: a.mail_absender };
}
function mailFehlerAntwort(e) {
	if (e instanceof MailFehler) return Response.json({ error: e.message }, { status: e.status });
	if (istNetzfehler(e)) return Response.json({
		error: "Keine Internetverbindung.",
		offline: true
	}, { status: 503 });
	console.error("[mail] unerwarteter Fehler", e);
	return Response.json({ error: "Unerwarteter Fehler beim Postfach." }, { status: 500 });
}
export { antwortSenden, kalenderBelegt, kalenderEintragen, mailFehlerAntwort, mailsAbrufen, verbindungTesten };
