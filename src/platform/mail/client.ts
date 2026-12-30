// Browserseitiger Zugriff auf das betriebliche Postfach. Das Passwort wird
// beim Laden nie zurückgegeben; ein leeres Eingabefeld behält den gespeicherten Wert.
import { supabase } from "@/integrations/supabase/client";
import { kiAufruf } from "@/platform/ki/client";

export type Postfach = {
  imapHost: string;
  imapPort: number;
  smtpHost: string;
  smtpPort: number;
  benutzer: string;
  absenderName: string;
  ordner: string;
  aktiv: boolean;
  passwortGesetzt: boolean;
  zuletztAbgerufen: string | null;
  letzterFehler: string | null;
  caldavUrl: string;
};

export type PostfachForm = Postfach & { passwort: string };

export const POSTFACH_VORLAGEN: Record<
  string,
  Partial<PostfachForm> & { hinweis?: string }
> = {
  Gmail: {
    imapHost: "imap.gmail.com",
    imapPort: 993,
    smtpHost: "smtp.gmail.com",
    smtpPort: 465,
    hinweis: "Für Gmail ist meist ein App-Passwort erforderlich.",
  },
  Outlook: {
    imapHost: "outlook.office365.com",
    imapPort: 993,
    smtpHost: "smtp.office365.com",
    smtpPort: 587,
  },
  iCloud: {
    imapHost: "imap.mail.me.com",
    imapPort: 993,
    smtpHost: "smtp.mail.me.com",
    smtpPort: 587,
    caldavUrl: "https://caldav.icloud.com",
    hinweis: "Für iCloud sind App-spezifische Zugangsdaten erforderlich.",
  },
  IONOS: { imapHost: "imap.ionos.de", imapPort: 993, smtpHost: "smtp.ionos.de", smtpPort: 465 },
  Strato: { imapHost: "imap.strato.de", imapPort: 993, smtpHost: "smtp.strato.de", smtpPort: 465 },
};

type RpcResponse = { data: unknown; error: { message: string } | null };

const rpc = (name: string, args: Record<string, unknown>): Promise<RpcResponse> =>
  (supabase.rpc as unknown as (name: string, args: Record<string, unknown>) => Promise<RpcResponse>)(name, args);

export async function postfachLaden(betriebId: string): Promise<Postfach | null> {
  const { data, error } = await rpc("postfach_info", { _betrieb: betriebId });
  if (error) throw new Error(error.message);
  const raw = Array.isArray(data) ? data[0] : data;
  const r = raw && typeof raw === "object" ? raw as Record<string, unknown> : null;
  if (!r) return null;
  const nullableText = (value: unknown) => typeof value === "string" ? value : null;
  return {
    imapHost: String(r["imap_host"] ?? ""),
    imapPort: Number(r["imap_port"] ?? 993),
    smtpHost: String(r["smtp_host"] ?? ""),
    smtpPort: Number(r["smtp_port"] ?? 465),
    benutzer: String(r["benutzer"] ?? ""),
    absenderName: String(r["absender_name"] ?? ""),
    ordner: String(r["ordner"] ?? "INBOX"),
    aktiv: Boolean(r["aktiv"]),
    passwortGesetzt: Boolean(r["passwort_gesetzt"]),
    zuletztAbgerufen: nullableText(r["zuletzt_abgerufen"]),
    letzterFehler: nullableText(r["letzter_fehler"]),
    caldavUrl: String(r["caldav_url"] ?? ""),
  };
}

export async function postfachSpeichern(betriebId: string, f: PostfachForm): Promise<void> {
  const { error } = await rpc("postfach_speichern", {
    _betrieb: betriebId,
    _imap_host: f.imapHost,
    _imap_port: f.imapPort,
    _smtp_host: f.smtpHost,
    _smtp_port: f.smtpPort,
    _benutzer: f.benutzer,
    _passwort: f.passwort,
    _absender_name: f.absenderName,
    _ordner: f.ordner,
    _aktiv: f.aktiv,
  });
  if (error) throw new Error(error.message);
  const kalender = await rpc("postfach_kalender_speichern", {
    _betrieb: betriebId,
    _caldav_url: f.caldavUrl,
  });
  if (kalender.error) throw new Error(kalender.error.message);
}

export type MailAbruf = { neu: number; ids: string[]; hinweis?: string };
export type MailTest = { imap: string; smtp: string; kalender: string };
export type Belegung = { beginn: string; ende: string; titel: string };

export const mailsAbrufen = () => kiAufruf<MailAbruf>("/api/mail", json("abrufen"));
export const postfachTesten = () => kiAufruf<MailTest>("/api/mail", json("testen"));
export const kalenderBelegt = (von: Date, bis: Date) =>
  kiAufruf<{ belegt: Belegung[]; kalender: boolean }>("/api/mail", {
    ...json("kalender_belegt"),
    body: JSON.stringify({ aktion: "kalender_belegt", von: von.toISOString(), bis: bis.toISOString() }),
  });
export const kalenderEintragen = (termin: {
  titel: string;
  beginn: string;
  ende: string;
  ort: string;
  notiz: string;
}) =>
  kiAufruf<{ kalender: string }>("/api/mail", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ aktion: "kalender_eintragen", termin }),
  });
export const antwortSenden = (anfrageId: string) =>
  kiAufruf<{ an: string }>("/api/mail", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ aktion: "senden", anfrageId }),
  });

function json(aktion: string): RequestInit {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ aktion }),
  };
}
