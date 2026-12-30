export type Rolle = "Administrator" | "Geschäftsführer" | "Meister" | "Büro";
export type Prioritaet = "Hoch" | "Mittel" | "Niedrig";
export type Ampel = "gruen" | "gelb" | "rot";

export type Mitarbeiter = { id: string; name: string; rolle: Rolle; kuerzel: string };
export type Kunde = {
  id: string;
  name: string;
  ort: string;
  ansprechpartner: string;
  telefon: string;
};
export type Anfrage = {
  id: string;
  prioritaet: Prioritaet;
  kunde: string;
  anliegen: string;
  status: "Offen" | "Entwurf" | "Versendet";
  ki: string;
  eingang: string;
  zusammenfassung: string;
  erkannteDaten: { label: string; wert: string }[];
  vorschlag: string;
};
export type Angebot = {
  id: string;
  nummer: string;
  kunde: string;
  leistung: string;
  summe: number;
  status: "Entwurf" | "Geprüft" | "Versendet" | "Angenommen";
  datum: string;
};
export type Rechnung = {
  id: string;
  nummer: string;
  kunde: string;
  projekt: string;
  betrag: number;
  ampel: Ampel;
  hinweis: string;
};
export type Projekt = {
  id: string;
  name: string;
  kunde: string;
  status: string;
  fortschritt: number;
};
export type Dokument = {
  id: string;
  name: string;
  typ: "Rechnungen" | "Angebote" | "Lieferscheine" | "Projekte" | "Verträge";
  kunde: string;
  projekt: string;
  datum: string;
  zusammenfassung: string;
};
export type Termin = {
  id: string;
  titel: string;
  kunde: string;
  zeit: string;
  tag: string;
  art: string;
};

export const mitarbeiter: Mitarbeiter[] = [
  { id: "m1", name: "Stefan Krüger", rolle: "Geschäftsführer", kuerzel: "SK" },
  { id: "m2", name: "Anja Lehmann", rolle: "Büro", kuerzel: "AL" },
  { id: "m3", name: "Tobias Frank", rolle: "Meister", kuerzel: "TF" },
  { id: "m4", name: "Nina Sommer", rolle: "Büro", kuerzel: "NS" },
  { id: "m5", name: "Markus Reiter", rolle: "Administrator", kuerzel: "MR" },
];

const kundenNamen = [
  ["Müller", "Bad Homburg"],
  ["Weber", "Friedberg"],
  ["Bauer", "Gießen"],
  ["Schmidt", "Wetzlar"],
  ["Hoffmann", "Marburg"],
  ["Wagner", "Butzbach"],
  ["Becker", "Usingen"],
  ["Schulz", "Karben"],
  ["Koch", "Nidda"],
  ["Richter", "Hungen"],
  ["Klein", "Lich"],
  ["Wolf", "Pohlheim"],
  ["Neumann", "Linden"],
  ["Schwarz", "Grünberg"],
  ["Zimmermann", "Laubach"],
  ["Braun", "Alsfeld"],
  ["Krüger", "Homberg"],
  ["Hartmann", "Fulda"],
  ["Lange", "Hanau"],
  ["Werner", "Offenbach"],
];

export const kunden: Kunde[] = kundenNamen.map((entry, i) => {
  const [name, ort] = entry as [string, string];
  return {
    id: `k${i + 1}`,
    name: `${name} ${i % 3 === 0 ? "GmbH" : ""}`.trim(),
    ort,
    ansprechpartner: `${["Peter", "Sabine", "Jens", "Claudia", "Ralf"][i % 5]!} ${name}`,
    telefon: `06031 / 9${String(1000 + i * 7).slice(0, 4)}`,
  };
});

export const anfragen: Anfrage[] = [
  {
    id: "a1",
    prioritaet: "Hoch",
    kunde: "Müller GmbH",
    anliegen: "Heizung defekt",
    status: "Offen",
    ki: "Antwort bereit",
    eingang: "Heute, 07:42",
    zusammenfassung:
      "Heizungsanlage (Vaillant, Bj. 2016) im Mehrfamilienhaus fällt seit gestern Abend aus. Keine Warmwasserversorgung. Kunde bittet um kurzfristigen Notdienst-Termin.",
    erkannteDaten: [
      { label: "Kategorie", wert: "Störung / Notdienst" },
      { label: "Objekt", wert: "Hauptstraße 14, Bad Homburg" },
      { label: "Anlage", wert: "Vaillant ecoTEC, Bj. 2016" },
      { label: "Dringlichkeit", wert: "Hoch – innerhalb 24 h" },
    ],
    vorschlag:
      "Sehr geehrter Herr Müller,\n\nvielen Dank für Ihre Nachricht. Den Ausfall Ihrer Heizungsanlage haben wir als Notfall aufgenommen. Unser Monteur Tobias Frank kann morgen zwischen 08:00 und 10:00 Uhr bei Ihnen sein.\n\nBitte bestätigen Sie den Termin kurz per Antwort auf diese E-Mail.\n\nMit freundlichen Grüßen\nStefan Krüger",
  },
  {
    id: "a2",
    prioritaet: "Mittel",
    kunde: "Weber",
    anliegen: "Angebot Badsanierung",
    status: "Entwurf",
    ki: "Prüfen",
    eingang: "Heute, 08:15",
    zusammenfassung:
      "Anfrage zur Komplettsanierung eines Gäste-Bads (ca. 6 m²) inkl. Fliesen, Sanitärobjekte und Elektro. Wunschtermin im Frühjahr.",
    erkannteDaten: [
      { label: "Kategorie", wert: "Angebotsanfrage" },
      { label: "Fläche", wert: "ca. 6 m²" },
      { label: "Gewerke", wert: "Sanitär, Fliesen, Elektro" },
      { label: "Budgetrahmen", wert: "12.000 – 15.000 €" },
    ],
    vorschlag:
      "Sehr geehrte Frau Weber,\n\ngerne erstellen wir Ihnen ein Angebot für die Sanierung Ihres Gäste-Bads. Für die Aufmaßnahme schlagen wir Donnerstag, 10:00 Uhr vor.\n\nEinen ersten Kostenrahmen von 12.400 € haben wir bereits vorbereitet.\n\nMit freundlichen Grüßen\nAnja Lehmann",
  },
  {
    id: "a3",
    prioritaet: "Niedrig",
    kunde: "Bauer",
    anliegen: "Terminverschiebung",
    status: "Versendet",
    ki: "✓ erledigt",
    eingang: "Gestern, 16:03",
    zusammenfassung:
      "Kunde bittet um Verschiebung des Wartungstermins von Dienstag auf Donnerstag.",
    erkannteDaten: [
      { label: "Kategorie", wert: "Termin" },
      { label: "Alt", wert: "Di, 09:00" },
      { label: "Neu", wert: "Do, 09:00" },
    ],
    vorschlag: "Terminverschiebung wurde bestätigt und im Kalender aktualisiert.",
  },
  {
    id: "a4",
    prioritaet: "Hoch",
    kunde: "Schmidt",
    anliegen: "Wasserschaden Keller",
    status: "Offen",
    ki: "Antwort bereit",
    eingang: "Heute, 06:55",
    zusammenfassung:
      "Wasseraustritt an Steigleitung im Keller. Kunde hat Hauptabsperrhahn geschlossen.",
    erkannteDaten: [
      { label: "Kategorie", wert: "Störung / Notdienst" },
      { label: "Objekt", wert: "Ringstraße 3, Wetzlar" },
      { label: "Dringlichkeit", wert: "Sehr hoch" },
    ],
    vorschlag:
      "Sehr geehrter Herr Schmidt,\n\nwir haben Ihre Meldung erhalten. Ein Monteur ist heute zwischen 13:00 und 15:00 Uhr bei Ihnen.\n\nMit freundlichen Grüßen\nAnja Lehmann",
  },
  {
    id: "a5",
    prioritaet: "Mittel",
    kunde: "Hoffmann",
    anliegen: "Rückruf Wartungsvertrag",
    status: "Offen",
    ki: "Antwort bereit",
    eingang: "Heute, 09:20",
    zusammenfassung: "Kunde möchte Wartungsvertrag um Klimaanlage erweitern und bittet um Rückruf.",
    erkannteDaten: [
      { label: "Kategorie", wert: "Rückruf" },
      { label: "Thema", wert: "Wartungsvertrag Erweiterung" },
      { label: "Erreichbar", wert: "werktags ab 15:00" },
    ],
    vorschlag:
      "Sehr geehrte Frau Hoffmann,\n\ngerne rufen wir Sie heute ab 15:00 Uhr zurück, um die Erweiterung Ihres Wartungsvertrags zu besprechen.\n\nMit freundlichen Grüßen\nNina Sommer",
  },
  {
    id: "a6",
    prioritaet: "Niedrig",
    kunde: "Koch",
    anliegen: "Rechnungskopie angefordert",
    status: "Entwurf",
    ki: "Prüfen",
    eingang: "Gestern, 11:40",
    zusammenfassung: "Kunde benötigt eine Kopie der Rechnung RE-2024-0087 für die Steuererklärung.",
    erkannteDaten: [
      { label: "Kategorie", wert: "Dokumentanfrage" },
      { label: "Beleg", wert: "RE-2024-0087" },
    ],
    vorschlag: "Rechnung RE-2024-0087 wurde im Archiv gefunden und kann direkt versendet werden.",
  },
];

export const angebote: Angebot[] = Array.from({ length: 15 }, (_, i) => ({
  id: `an${i + 1}`,
  nummer: `AN-2026-${String(120 + i).padStart(4, "0")}`,
  kunde: kunden[i % kunden.length]!.name,
  leistung: [
    "Badsanierung",
    "Heizungstausch",
    "Wartungsvertrag",
    "Elektroinstallation",
    "Dachrinne erneuern",
  ][i % 5]!,
  summe: 2400 + i * 830,
  status: (["Entwurf", "Geprüft", "Versendet", "Angenommen"] as const)[i % 4]!,
  datum: `${String((i % 27) + 1).padStart(2, "0")}.02.2026`,
}));

export const rechnungen: Rechnung[] = Array.from({ length: 12 }, (_, i) => ({
  id: `re${i + 1}`,
  nummer: `RE-2026-${String(310 + i).padStart(4, "0")}`,
  kunde: kunden[(i * 3) % kunden.length]!.name,
  projekt:
    `Projekt ${["Bad EG", "Heizung Altbau", "Neubau Nord", "Sanierung Schule", "Werkstatt"][i % 5]}`!,
  betrag: 890 + i * 640,
  ampel: (["gruen", "gelb", "rot"] as const)[i % 3]!,
  hinweis: ["vollständig", "Material fehlt", "Freigabe fehlt"][i % 3]!,
}));

export const projekte: Projekt[] = Array.from({ length: 10 }, (_, i) => ({
  id: `p${i + 1}`,
  name: `${["Bad EG", "Heizung Altbau", "Neubau Nord", "Sanierung Schule", "Werkstatt", "Dach Süd", "Kita Umbau", "Praxis Umbau", "Halle 2", "Wohnanlage"][i]}`!,
  kunde: kunden[i]!.name,
  status: ["In Arbeit", "Geplant", "Abgeschlossen"][i % 3]!,
  fortschritt: 15 + i * 8,
}));

const dokTypen = ["Rechnungen", "Angebote", "Lieferscheine", "Projekte", "Verträge"] as const;
export const dokumente: Dokument[] = Array.from({ length: 30 }, (_, i) => {
  const typ = dokTypen[i % 5]!;
  return {
    id: `d${i + 1}`,
    name: `${typ.slice(0, -1)}_${kunden[i % kunden.length]!.name.replace(/\s/g, "_")}_${2026}-${String((i % 12) + 1).padStart(2, "0")}.pdf`,
    typ,
    kunde: kunden[i % kunden.length]!.name,
    projekt: projekte[i % projekte.length]!.name,
    datum: `${String((i % 27) + 1).padStart(2, "0")}.0${(i % 9) + 1}.2026`,
    zusammenfassung: `KI-Erkennung: ${typ.slice(0, -1)} mit ${3 + (i % 8)} Positionen, automatisch dem Projekt „${projekte[i % projekte.length]!.name}" zugeordnet.`,
  };
});

export const termine: Termin[] = Array.from({ length: 8 }, (_, i) => ({
  id: `t${i + 1}`,
  titel: [
    "Notdienst Heizung",
    "Aufmaß Bad",
    "Wartung",
    "Baubesprechung",
    "Übergabe",
    "Angebotstermin",
    "Materialanlieferung",
    "Abnahme",
  ][i]!,
  kunde: kunden[i]!.name,
  zeit: `${String(8 + i).padStart(2, "0")}:00 – ${String(9 + i).padStart(2, "0")}:30`,
  tag: i < 4 ? "Heute" : "Morgen",
  art: ["Baustelle", "Kunde", "Intern"][i % 3]!,
}));

export const emails = Array.from({ length: 40 }, (_, i) => ({
  id: `e${i + 1}`,
  von: kunden[i % kunden.length]!.ansprechpartner,
  betreff: ["Anfrage Angebot", "Störung", "Terminwunsch", "Rückfrage Rechnung", "Materialliste"][
    i % 5
  ]!,
  kategorie: ["Anfrage", "Störung", "Termin", "Rechnung", "Sonstiges"][i % 5]!,
  prioritaet: (["Hoch", "Mittel", "Niedrig"] as const)[i % 3]!,
  eingang: `${String((i % 23) + 1).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}`,
}));

export const zeitersparnis = {
  heute: "1 h 48 min",
  woche: "7 h 20 min",
  monat: "28 h 05 min",
  verlauf: [
    { tag: "Mo", minuten: 62 },
    { tag: "Di", minuten: 84 },
    { tag: "Mi", minuten: 71 },
    { tag: "Do", minuten: 95 },
    { tag: "Fr", minuten: 108 },
    { tag: "Sa", minuten: 24 },
  ],
};

export const automatisierungen = [
  { text: "6 Kundenanfragen bearbeitet", zeit: "42 min" },
  { text: "3 Angebote vorbereitet", zeit: "35 min" },
  { text: "4 Dokumente abgelegt", zeit: "18 min" },
  { text: "2 Rechnungen vorbereitet", zeit: "13 min" },
];

export const integrationen = [
  "Outlook",
  "Microsoft 365",
  "SharePoint",
  "HERO",
  "plancraft",
  "DATEV",
  "Lexoffice",
  "SevDesk",
  "Google Workspace",
  "Dropbox",
  "OneDrive",
];

export const auswertungen = {
  bearbeitungszeit: [
    { monat: "Okt", vorher: 22, nachher: 14 },
    { monat: "Nov", vorher: 21, nachher: 12 },
    { monat: "Dez", vorher: 23, nachher: 10 },
    { monat: "Jan", vorher: 20, nachher: 8 },
    { monat: "Feb", vorher: 19, nachher: 7 },
  ],
  antwortzeit: [
    { monat: "Okt", stunden: 9.2 },
    { monat: "Nov", stunden: 7.4 },
    { monat: "Dez", stunden: 5.1 },
    { monat: "Jan", stunden: 3.2 },
    { monat: "Feb", stunden: 1.9 },
  ],
  automatisierungenProMonat: [
    { monat: "Okt", anzahl: 96 },
    { monat: "Nov", anzahl: 132 },
    { monat: "Dez", anzahl: 168 },
    { monat: "Jan", anzahl: 210 },
    { monat: "Feb", anzahl: 254 },
  ],
  zeitfresser: [
    { thema: "E-Mails sortieren", minuten: 320 },
    { thema: "Angebote schreiben", minuten: 280 },
    { thema: "Dokumente ablegen", minuten: 195 },
    { thema: "Rechnungen prüfen", minuten: 160 },
    { thema: "Rückrufe", minuten: 120 },
  ],
};
