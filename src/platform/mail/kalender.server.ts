import { createDAVClient, type DAVCalendar, type DAVCalendarObject } from "tsdav";
import ICAL from "ical.js";

type Zugang = { url: string; benutzer: string; passwort: string };
type Termin = { titel: string; beginn: Date; ende: Date; ort: string; notiz: string };
type Belegung = { beginn: string; ende: string; titel: string };

async function dav(z: Zugang) {
  return createDAVClient({
    serverUrl: z.url,
    credentials: { username: z.benutzer, password: z.passwort },
    authMethod: "Basic",
    defaultAccountType: "caldav",
  });
}

function terminkalender(liste: DAVCalendar[]): DAVCalendar[] {
  const mitEvents = liste.filter((calendar) =>
    !calendar.components?.length || calendar.components.includes("VEVENT"),
  );
  return mitEvents.length ? mitEvents : liste;
}

/** Liest freie/belegte Zeiträume aus allen CalDAV-Kalendern. */
export async function belegteZeiten(z: Zugang, von: Date, bis: Date): Promise<Belegung[]> {
  const client = await dav(z);
  const calendars = terminkalender(await client.fetchCalendars());
  const result: Belegung[] = [];
  for (const calendar of calendars) {
    const objects = await client.fetchCalendarObjects({
      calendar,
      timeRange: { start: von.toISOString(), end: bis.toISOString() },
    });
    for (const object of objects as DAVCalendarObject[]) {
      if (typeof object.data !== "string" || !object.data.includes("VEVENT")) continue;
      let component: ICAL.Component;
      try { component = new ICAL.Component(ICAL.parse(object.data)); }
      catch { continue; }
      for (const tz of component.getAllSubcomponents("vtimezone")) {
        try { ICAL.TimezoneService.register(new ICAL.Timezone(tz)); } catch { /* unbekannte TZ */ }
      }
      for (const eventComponent of component.getAllSubcomponents("vevent")) {
        const event = new ICAL.Event(eventComponent);
        const transparency = String(eventComponent.getFirstPropertyValue("transp") ?? "").toUpperCase();
        const status = String(eventComponent.getFirstPropertyValue("status") ?? "").toUpperCase();
        if (transparency === "TRANSPARENT" || status === "CANCELLED") continue;
        const title = event.summary || "Belegt";
        const duration = event.endDate.toJSDate().getTime() - event.startDate.toJSDate().getTime();
        if (event.isRecurring()) {
          const iterator = event.iterator();
          for (let count = 0, occurrence = iterator.next(); occurrence && count < 500; count++, occurrence = iterator.next()) {
            const start = occurrence.toJSDate();
            if (start > bis) break;
            const end = new Date(start.getTime() + duration);
            if (end > von) result.push({ beginn: start.toISOString(), ende: end.toISOString(), titel: title });
          }
        } else {
          const start = event.startDate.toJSDate();
          const end = new Date(start.getTime() + Math.max(duration, 0));
          if (start < bis && end > von) result.push({ beginn: start.toISOString(), ende: end.toISOString(), titel: title });
        }
      }
    }
  }
  return result.sort((a, b) => a.beginn.localeCompare(b.beginn));
}

function icsZeit(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function icsText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Erstellt einen Termin im ersten passenden CalDAV-Kalender. */
export async function terminEintragen(z: Zugang, termin: Termin): Promise<string> {
  const client = await dav(z);
  const calendar = terminkalender(await client.fetchCalendars())[0];
  if (!calendar) throw new Error("Im Postfach wurde kein Kalender gefunden.");
  const uid = `${crypto.randomUUID()}@handschlag-mit-ki`;
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Handschlag mit KI//DE", "BEGIN:VEVENT",
    `UID:${uid}`, `DTSTAMP:${icsZeit(new Date())}`,
    `DTSTART:${icsZeit(termin.beginn)}`, `DTEND:${icsZeit(termin.ende)}`,
    `SUMMARY:${icsText(termin.titel)}`,
    termin.ort ? `LOCATION:${icsText(termin.ort)}` : "",
    termin.notiz ? `DESCRIPTION:${icsText(termin.notiz)}` : "",
    "END:VEVENT", "END:VCALENDAR",
  ].filter(Boolean).join("\r\n");
  const response = await client.createCalendarObject({
    calendar, iCalString: ics, filename: `${uid}.ics`,
  });
  if (!response.ok) throw new Error(`Kalender hat den Termin abgelehnt (HTTP ${response.status}).`);
  return String(calendar.displayName ?? "Kalender");
}

export async function kalenderTesten(z: Zugang): Promise<string> {
  const calendars = terminkalender(await (await dav(z)).fetchCalendars());
  if (!calendars.length) return "verbunden, aber kein Kalender gefunden";
  return `ok (${calendars.map((calendar) => String(calendar.displayName ?? "Kalender")).join(", ")})`;
}
