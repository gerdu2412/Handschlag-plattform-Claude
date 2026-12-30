import { createClient } from "@supabase/supabase-js";
import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import nodemailer from "nodemailer";

import type { Database } from "@/integrations/supabase/types";
import { istNetzfehler } from "@/platform/ki/dienst.server";
import { belegteZeiten, kalenderTesten, terminEintragen } from "./kalender.server";

const ZEITLIMIT_MS = 25_000;
const MAX_JE_ABRUF = 25;
const MAX_TEXT = 19_000;
const ERSTABRUF_TAGE = 7;

export class MailFehler extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

type PostfachZugang = {
  imap_host: string;
  imap_port: number;
  smtp_host: string;
  smtp_port: number;
  benutzer: string;
  passwort: string;
  absender_name: string;
  ordner: string;
  aktiv: boolean;
  uid_validity: number;
  letzte_uid: number;
  caldav_url: string;
};

type Kontext = {
  db: ReturnType<typeof createClient<Database>>;
  betriebId: string;
};

type TerminDaten = { titel: string; beginn: Date; ende: Date; ort: string; notiz: string };

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new MailFehler("Die Plattform ist nicht vollständig konfiguriert.", 500);
  return value;
}

async function kontext(request: Request): Promise<Kontext> {
  const authorization = request.headers.get("authorization") ?? "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) throw new MailFehler("Bitte zuerst anmelden.", 401);
  const db = createClient<Database>(env("SUPABASE_URL"), env("SUPABASE_PUBLISHABLE_KEY"), {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
  });
  const { data: claims, error } = await db.auth.getClaims(token);
  const userId = claims?.claims?.sub;
  if (error && istNetzfehler(error)) throw new MailFehler("Keine Internetverbindung.", 503);
  if (!userId) throw new MailFehler("Sitzung abgelaufen. Bitte neu anmelden.", 401);
  const { data: member, error: memberError } = await db
    .from("mitgliedschaften")
    .select("betrieb_id, erstellt_am")
    .eq("user_id", userId)
    .order("erstellt_am", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (memberError && istNetzfehler(memberError)) throw new MailFehler("Keine Internetverbindung.", 503);
  if (!member) throw new MailFehler("Kein Betrieb zugeordnet.", 403);
  return { db, betriebId: member.betrieb_id };
}

async function postfachLaden(k: Kontext): Promise<PostfachZugang> {
  const { data, error } = await (k.db.rpc as unknown as (
    name: string,
    args: { _betrieb: string },
  ) => Promise<{ data: PostfachZugang[] | null; error: { message: string } | null }>) (
    "postfach_zugang",
    { _betrieb: k.betriebId },
  );
  if (error) {
    if (/Berechtigung/.test(error.message)) throw new MailFehler("Nur Leitung und Büro dürfen das Postfach nutzen.", 403);
    throw new MailFehler("Das Postfach konnte nicht geladen werden. Bitte Datenbankmigrationen prüfen.", 500);
  }
  const postfach = Array.isArray(data) ? data[0] : null;
  if (!postfach) throw new MailFehler("Es ist noch kein Postfach eingerichtet (Büro → Einstellungen).", 400);
  return postfach;
}

function rpc(k: Kontext, name: string, args: Record<string, unknown>) {
  return (k.db.rpc as unknown as (
    name: string,
    args: Record<string, unknown>,
  ) => Promise<{ data: unknown; error: { message: string } | null }>)(name, args);
}

function verstaendlich(error: unknown): string {
  const e = error as { message?: string; code?: string; responseText?: string; authenticationFailed?: boolean };
  const text = `${e.message ?? ""} ${e.code ?? ""} ${e.responseText ?? ""}`;
  if (e.authenticationFailed || /AUTHENTICATIONFAILED|Invalid credentials|auth/i.test(text)) {
    return "Anmeldung am Postfach fehlgeschlagen. Benutzer und Passwort prüfen (bei Gmail/Outlook ein App-Passwort verwenden).";
  }
  if (/ENOTFOUND|EAI_AGAIN/.test(text)) return "Der Mailserver wurde nicht gefunden. Serveradresse prüfen.";
  if (/ECONNREFUSED|ETIMEDOUT|timeout/i.test(text)) return "Der Mailserver antwortet nicht. Adresse und Port prüfen.";
  if (/certificate|SSL|TLS/i.test(text)) return "Sichere Verbindung zum Mailserver fehlgeschlagen. Port prüfen.";
  return `Fehler beim Postfach: ${e.message ?? "unbekannt"}`.slice(0, 300);
}

function mitZeitlimit<T>(promise: Promise<T>, ms = ZEITLIMIT_MS): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (value) => { clearTimeout(timer); resolve(value); },
      (error) => { clearTimeout(timer); reject(error); },
    );
  });
}

function imapClient(p: PostfachZugang) {
  return new ImapFlow({
    host: p.imap_host,
    port: p.imap_port,
    secure: p.imap_port === 993,
    auth: { user: p.benutzer, pass: p.passwort },
    logger: false,
    socketTimeout: ZEITLIMIT_MS,
  });
}

/** Holt neue E-Mails und legt sie mit einer eindeutigen Message-ID als Anfragen an. */
export async function mailsAbrufen(request: Request) {
  const k = await kontext(request);
  const p = await postfachLaden(k);
  if (!p.aktiv) return { neu: 0, ids: [], hinweis: "Der Abruf ist in den Einstellungen pausiert." };
  const client = imapClient(p);
  let uidValidity = p.uid_validity;
  let letzteUid = p.letzte_uid;
  const ids: string[] = [];
  try {
    await mitZeitlimit(client.connect());
    const lock = await client.getMailboxLock(p.ordner || "INBOX");
    try {
      const box = client.mailbox;
      const validity = box && typeof box === "object" ? Number(box.uidValidity) : null;
      if (validity !== null && validity !== uidValidity) { uidValidity = validity; letzteUid = 0; }
      const searchResult = await client.search(
        letzteUid > 0 ? { uid: `${letzteUid + 1}:*` } : { all: true },
        { uid: true },
      );
      const found = (Array.isArray(searchResult) ? searchResult : [])
        .filter((uid: number) => uid > letzteUid).sort((a: number, b: number) => a - b);
      const batch = letzteUid > 0 ? found.slice(0, MAX_JE_ABRUF) : found.slice(-25);
      const cutoff = letzteUid > 0 ? 0 : Date.now() - ERSTABRUF_TAGE * 86_400_000;
      for (const uid of batch) {
        const fetched = await client.fetchOne(String(uid), { source: true, internalDate: true }, { uid: true });
        const message = fetched || null;
        const received = message?.internalDate ? new Date(message.internalDate).getTime() : Date.now();
        if (!message?.source || received < cutoff) { letzteUid = uid; continue; }
        const mail = await simpleParser(message.source);
        const from = mail.from?.value?.[0];
        const address = (from?.address ?? "").toLowerCase();
        const automated = /^(no-?reply|mailer-daemon|postmaster)@/i.test(address)
          || String(mail.headers.get("auto-submitted") ?? "no") !== "no"
          || address === p.benutzer.toLowerCase();
        if (!automated) {
          const subject = (mail.subject ?? "").slice(0, 300);
          const body = (mail.text || "").replace(/\r\n/g, "\n").trim();
          const attachments = mail.attachments.map((a) => a.filename).filter(Boolean).join(", ");
          const original = [
            `Von: ${from?.name ? `${from.name} <${address}>` : address}`,
            `Betreff: ${subject}`,
            mail.date ? `Datum: ${mail.date.toLocaleString("de-DE", { timeZone: "Europe/Berlin" })}` : "",
            attachments ? `Anhänge: ${attachments}` : "",
            "",
            body || "(kein Text)",
          ].filter((line, index) => line !== "" || index === 4).join("\n").slice(0, MAX_TEXT);
          const mailId = mail.messageId || `${uidValidity}:${uid}`;
          const { data, error } = await k.db.from("anfragen").insert({
            betrieb_id: k.betriebId,
            eingang: "email",
            originaltext: original,
            kunde_name: from?.name ?? "",
            kontakt: address,
            mail_id: mailId,
            mail_absender: address,
            mail_betreff: subject,
          }).select("id").single();
          if (data) ids.push(data.id);
          else if (error && !/duplicate|23505/.test(`${error.message} ${error.code}`)) throw new Error(error.message);
        }
        letzteUid = uid;
      }
    } finally { lock.release(); }
    await client.logout().catch(() => undefined);
    await rpc(k, "postfach_stand_setzen", {
      _betrieb: k.betriebId, _uid_validity: uidValidity, _letzte_uid: letzteUid, _fehler: null,
    });
    return { neu: ids.length, ids };
  } catch (error) {
    client.close();
    const message = verstaendlich(error);
    await rpc(k, "postfach_stand_setzen", {
      _betrieb: k.betriebId, _uid_validity: uidValidity, _letzte_uid: letzteUid, _fehler: message,
    }).catch(() => undefined);
    throw new MailFehler(message, 502);
  }
}

/** Prüft IMAP, SMTP und optional CalDAV ohne E-Mails abzurufen oder zu senden. */
export async function verbindungTesten(request: Request) {
  const p = await postfachLaden(await kontext(request));
  const client = imapClient(p);
  let imap: string;
  try {
    await mitZeitlimit(client.connect());
    const status = await client.status(p.ordner || "INBOX", { messages: true });
    imap = `ok (${status && typeof status === "object" ? status.messages ?? 0 : 0} Mails im Ordner ${p.ordner || "INBOX"})`;
    await client.logout().catch(() => undefined);
  } catch (error) { client.close(); imap = verstaendlich(error); }
  let smtp = "nicht eingetragen";
  if (p.smtp_host) try {
    await mitZeitlimit(nodemailer.createTransport({
      host: p.smtp_host, port: p.smtp_port, secure: p.smtp_port === 465,
      auth: { user: p.benutzer, pass: p.passwort }, connectionTimeout: ZEITLIMIT_MS,
    }).verify());
    smtp = "ok";
  } catch (error) { smtp = verstaendlich(error); }
  let kalender = "nicht eingetragen";
  if (p.caldav_url) try {
    kalender = await mitZeitlimit(kalenderTesten({ url: p.caldav_url, benutzer: p.benutzer, passwort: p.passwort }));
  } catch (error) { kalender = kalenderFehler(error); }
  return { imap, smtp, kalender };
}

function zugang(p: PostfachZugang) {
  return { url: p.caldav_url, benutzer: p.benutzer, passwort: p.passwort };
}

function kalenderFehler(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  if (/401|403|Unauthorized|Forbidden/i.test(message)) return "Anmeldung am Kalender fehlgeschlagen. Adresse und Passwort prüfen.";
  if (/timeout/i.test(message)) return "Der Kalenderserver antwortet nicht.";
  return `Kalender nicht erreichbar: ${message}`.slice(0, 300);
}

export async function kalenderBelegt(request: Request, von: Date, bis: Date) {
  const p = await postfachLaden(await kontext(request)).catch(() => null);
  if (!p?.caldav_url) return { belegt: [], kalender: false };
  if (bis.getTime() - von.getTime() > 366 * 86_400_000) throw new MailFehler("Zeitraum zu groß.", 400);
  try {
    return { belegt: await mitZeitlimit(belegteZeiten(zugang(p), von, bis)), kalender: true };
  } catch (error) { throw new MailFehler(kalenderFehler(error), 502); }
}

export async function kalenderTerminEintragen(request: Request, termin: TerminDaten) {
  const p = await postfachLaden(await kontext(request));
  if (!p.caldav_url) throw new MailFehler("Kein Kalender eingerichtet.", 400);
  try { return { kalender: await mitZeitlimit(terminEintragen(zugang(p), termin)) }; }
  catch (error) { throw new MailFehler(kalenderFehler(error), 502); }
}

/** Versendet nur freigegebene E-Mail-Anfragen. */
export async function antwortSenden(request: Request, anfrageId: string) {
  const k = await kontext(request);
  const p = await postfachLaden(k);
  if (!p.smtp_host) throw new MailFehler("Für den Versand fehlt der SMTP-Server (Büro → Einstellungen).", 400);
  const { data, error } = await k.db.from("anfragen").select("*").eq("id", anfrageId).eq("betrieb_id", k.betriebId).single();
  if (error || !data) throw new MailFehler("Anfrage nicht gefunden.", 404);
  if (data.status !== "freigegeben") throw new MailFehler("Bitte die Antwort zuerst prüfen und freigeben.", 409);
  if (!data.mail_absender) throw new MailFehler("Diese Anfrage kam nicht per Mail. Bitte die Antwort selbst senden.", 400);
  if (!data.antwort_entwurf.trim()) throw new MailFehler("Die Antwort ist leer.", 400);
  const transport = nodemailer.createTransport({
    host: p.smtp_host, port: p.smtp_port, secure: p.smtp_port === 465,
    auth: { user: p.benutzer, pass: p.passwort }, connectionTimeout: ZEITLIMIT_MS,
  });
  const subject = data.mail_betreff ?? "";
  try {
    await mitZeitlimit(transport.sendMail({
      from: p.absender_name ? { name: p.absender_name, address: p.benutzer } : p.benutzer,
      to: data.mail_absender,
      subject: /^(re|aw):/i.test(subject) ? subject : `AW: ${subject}`.trim(),
      text: data.antwort_entwurf,
      ...(data.mail_id?.includes("@") ? { inReplyTo: data.mail_id, references: data.mail_id } : {}),
    }));
  } catch (error) { throw new MailFehler(verstaendlich(error), 502); }
  const { error: updateError } = await k.db.from("anfragen").update({
    status: "versendet", versendet_am: new Date().toISOString(),
  }).eq("id", anfrageId).eq("betrieb_id", k.betriebId);
  if (updateError) throw new MailFehler("E-Mail wurde versendet, der Status konnte aber nicht aktualisiert werden.", 500);
  return { an: data.mail_absender };
}

export function mailFehlerAntwort(error: unknown): Response {
  if (error instanceof MailFehler) return Response.json({ error: error.message }, { status: error.status });
  if (istNetzfehler(error)) return Response.json({ error: "Keine Internetverbindung.", offline: true }, { status: 503 });
  console.error("[mail] unerwarteter Fehler", error);
  return Response.json({ error: "Unerwarteter Fehler beim Postfach." }, { status: 500 });
}
