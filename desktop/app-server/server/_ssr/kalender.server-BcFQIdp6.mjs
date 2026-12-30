// node_modules/.nitro/vite/services/ssr/assets/kalender.server-BcFQIdp6.js
async function client(z) {
	const { createDAVClient } = await import("../_libs/tsdav+xml-js.mjs");
	return createDAVClient({
		serverUrl: z.url,
		credentials: {
			username: z.benutzer,
			password: z.passwort
		},
		authMethod: "Basic",
		defaultAccountType: "caldav"
	});
}
function terminKalender(liste) {
	const mitEvents = liste.filter((k) => !k.components || k.components.length === 0 || k.components.includes("VEVENT"));
	return mitEvents.length ? mitEvents : liste;
}
/** Liest alle belegten Zeiten zwischen von und bis aus allen Terminkalendern. */
async function belegteZeiten(z, von, bis) {
	const c = await client(z);
	const kalender = terminKalender(await c.fetchCalendars());
	const ICAL = (await import("../_libs/ical.js.mjs")).default;
	const ergebnis = [];
	for (const k of kalender) {
		const objekte = await c.fetchCalendarObjects({
			calendar: k,
			timeRange: {
				start: von.toISOString(),
				end: bis.toISOString()
			}
		});
		for (const o of objekte) {
			if (typeof o.data !== "string" || !o.data.includes("VEVENT")) continue;
			let comp;
			try {
				comp = new ICAL.Component(ICAL.parse(o.data));
			} catch {
				continue;
			}
			for (const tz of comp.getAllSubcomponents("vtimezone")) try {
				ICAL.TimezoneService.register(new ICAL.Timezone(tz));
			} catch {}
			for (const ve of comp.getAllSubcomponents("vevent")) {
				const ev = new ICAL.Event(ve);
				if (String(ve.getFirstPropertyValue("transp") ?? "").toUpperCase() === "TRANSPARENT") continue;
				if (String(ve.getFirstPropertyValue("status") ?? "").toUpperCase() === "CANCELLED") continue;
				const titel = ev.summary || "Belegt";
				const dauerMs = ev.endDate.toJSDate().getTime() - ev.startDate.toJSDate().getTime();
				if (ev.isRecurring()) {
					const it = ev.iterator();
					for (let i = 0, n = it.next(); n && i < 500; i++, n = it.next()) {
						const b = n.toJSDate();
						if (b > bis) break;
						const e = new Date(b.getTime() + dauerMs);
						if (e > von) ergebnis.push({
							beginn: b.toISOString(),
							ende: e.toISOString(),
							titel
						});
					}
				} else {
					const b = ev.startDate.toJSDate();
					const e = new Date(b.getTime() + Math.max(dauerMs, 0));
					if (b < bis && e > von) ergebnis.push({
						beginn: b.toISOString(),
						ende: e.toISOString(),
						titel
					});
				}
			}
		}
	}
	return ergebnis.sort((a, b) => a.beginn.localeCompare(b.beginn));
}
function icsZeit(d) {
	return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}
function icsText(s) {
	return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}
/** Trägt einen Termin in den ersten Terminkalender des Postfachs ein. */
async function terminEintragen(z, t) {
	const c = await client(z);
	const ziel = terminKalender(await c.fetchCalendars())[0];
	if (!ziel) throw new Error("Im Postfach wurde kein Kalender gefunden.");
	const uid = `${crypto.randomUUID()}@handschlag-mit-ki`;
	const ics = [
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//Handschlag mit KI//DE",
		"BEGIN:VEVENT",
		`UID:${uid}`,
		`DTSTAMP:${icsZeit(/* @__PURE__ */ new Date())}`,
		`DTSTART:${icsZeit(t.beginn)}`,
		`DTEND:${icsZeit(t.ende)}`,
		`SUMMARY:${icsText(t.titel)}`,
		t.ort ? `LOCATION:${icsText(t.ort)}` : "",
		t.notiz ? `DESCRIPTION:${icsText(t.notiz)}` : "",
		"END:VEVENT",
		"END:VCALENDAR"
	].filter(Boolean).join("\r\n");
	const r = await c.createCalendarObject({
		calendar: ziel,
		iCalString: ics,
		filename: `${uid}.ics`
	});
	if (!r.ok) throw new Error(`Kalender hat den Termin abgelehnt (HTTP ${r.status}).`);
	return String(ziel.displayName ?? "Kalender");
}
/** Prüft die Verbindung und nennt die gefundenen Kalender. */
async function kalenderTesten(z) {
	const k = terminKalender(await (await client(z)).fetchCalendars());
	if (!k.length) return "verbunden, aber kein Kalender gefunden";
	return `ok (${k.map((x) => String(x.displayName ?? "Kalender")).join(", ")})`;
}
export { belegteZeiten, kalenderTesten, terminEintragen };
