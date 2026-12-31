// Datenzugriff des Büro-Moduls: Kundenanfragen und Angebote in Supabase.

import { supabase } from "@/integrations/supabase/client";
import type { Database, Json } from "@/integrations/supabase/types";
import type {
  AngebotsPosition,
  Angebotsentwurf,
  Einordnung,
  Kategorie,
  Prioritaet,
  Rechnungsentwurf,
  Terminart,
} from "@/platform/ki/buero-aufgaben";

export type AnfrageRow = Database["public"]["Tables"]["anfragen"]["Row"];
export type AngebotRow = Database["public"]["Tables"]["angebote"]["Row"];
export type RechnungRow = Database["public"]["Tables"]["rechnungen"]["Row"];
export type TerminRow = Database["public"]["Tables"]["termine"]["Row"];

export type AnfrageStatus = "offen" | "entwurf" | "freigegeben" | "versendet" | "erledigt";
export type Eingang = "email" | "formular" | "telefon" | "manuell";

export type Anfrage = {
  id: string;
  projektId: string | null;
  kundeId: string | null;
  eingang: Eingang;
  originaltext: string;
  kundeName: string;
  kontakt: string;
  anliegen: string;
  kategorie: Kategorie;
  prioritaet: Prioritaet;
  zusammenfassung: string;
  erkannteDaten: { label: string; wert: string }[];
  antwortEntwurf: string;
  status: AnfrageStatus;
  erstelltAm: string;
  mailId: string | null;
  mailAbsender: string | null;
  mailBetreff: string | null;
  versendetAm: string | null;
};

export type Angebot = {
  id: string;
  projektId: string | null;
  kundeId: string | null;
  anfrageId: string | null;
  nummer: string;
  kundeName: string;
  titel: string;
  einleitung: string;
  positionen: AngebotsPosition[];
  hinweise: string;
  summeNetto: number;
  status: Database["public"]["Enums"]["freigabe_status"];
  erstelltAm: string;
};

function anfrageAus(r: AnfrageRow): Anfrage {
  return {
    id: r.id,
    projektId: r.projekt_id,
    kundeId: r.kunde_id,
    eingang: r.eingang as Eingang,
    originaltext: r.originaltext,
    kundeName: r.kunde_name,
    kontakt: r.kontakt,
    anliegen: r.anliegen,
    kategorie: r.kategorie as Kategorie,
    prioritaet: r.prioritaet as Prioritaet,
    zusammenfassung: r.zusammenfassung,
    erkannteDaten: Array.isArray(r.erkannte_daten)
      ? (r.erkannte_daten as { label: string; wert: string }[])
      : [],
    antwortEntwurf: r.antwort_entwurf,
    status: r.status as AnfrageStatus,
    erstelltAm: r.erstellt_am,
    mailId: r.mail_id,
    mailAbsender: r.mail_absender,
    mailBetreff: r.mail_betreff,
    versendetAm: r.versendet_am,
  };
}

function angebotAus(r: AngebotRow): Angebot {
  return {
    id: r.id,
    projektId: r.projekt_id,
    kundeId: r.kunde_id,
    anfrageId: r.anfrage_id,
    nummer: r.nummer,
    kundeName: r.kunde_name,
    titel: r.titel,
    einleitung: r.einleitung,
    positionen: Array.isArray(r.positionen) ? (r.positionen as AngebotsPosition[]) : [],
    hinweise: r.hinweise,
    summeNetto: Number(r.summe_netto),
    status: r.status,
    erstelltAm: r.erstellt_am,
  };
}

// ---------------------------------------------------------------------------
// Anfragen
// ---------------------------------------------------------------------------

export async function ladeAnfragen(): Promise<Anfrage[]> {
  const { data, error } = await supabase
    .from("anfragen")
    .select("*")
    .order("erstellt_am", { ascending: false })
    .limit(200);
  if (error) throw error;
  return (data ?? []).map(anfrageAus);
}

export async function anfrageAnlegen(
  betriebId: string,
  eingang: Eingang,
  originaltext: string,
  einordnung: Einordnung | null,
  aiRunId: string | null,
): Promise<Anfrage> {
  const { data, error } = await supabase
    .from("anfragen")
    .insert({
      betrieb_id: betriebId,
      eingang,
      originaltext,
      ai_run_id: aiRunId,
      ...(einordnung
        ? {
            kunde_name: einordnung.kunde_name,
            kontakt: einordnung.kontakt,
            anliegen: einordnung.anliegen,
            kategorie: einordnung.kategorie,
            prioritaet: einordnung.prioritaet,
            zusammenfassung: einordnung.zusammenfassung,
            erkannte_daten: einordnung.erkannte_daten as Json,
          }
        : {}),
    })
    .select("*")
    .single();
  if (error) throw error;
  return anfrageAus(data);
}

export async function anfrageAktualisieren(
  id: string,
  aenderung: Partial<Pick<Anfrage, "antwortEntwurf" | "status" | "kundeId">>,
): Promise<Anfrage> {
  const { data, error } = await supabase
    .from("anfragen")
    .update({
      ...(aenderung.antwortEntwurf !== undefined
        ? { antwort_entwurf: aenderung.antwortEntwurf }
        : {}),
      ...(aenderung.status !== undefined ? { status: aenderung.status } : {}),
      ...(aenderung.kundeId !== undefined ? { kunde_id: aenderung.kundeId } : {}),
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return anfrageAus(data);
}

/** Speichert die strukturierte KI-Einordnung einer neu importierten E-Mail. */
export async function anfrageEinordnen(
  id: string,
  einordnung: Einordnung,
  aiRunId: string | null,
): Promise<Anfrage> {
  const { data, error } = await supabase
    .from("anfragen")
    .update({
      kunde_name: einordnung.kunde_name,
      kontakt: einordnung.kontakt,
      anliegen: einordnung.anliegen,
      kategorie: einordnung.kategorie,
      prioritaet: einordnung.prioritaet,
      zusammenfassung: einordnung.zusammenfassung,
      erkannte_daten: einordnung.erkannte_daten as Json,
      ai_run_id: aiRunId,
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return anfrageAus(data);
}

// ---------------------------------------------------------------------------
// Angebote
// ---------------------------------------------------------------------------

export async function ladeAngebote(): Promise<Angebot[]> {
  const { data, error } = await supabase
    .from("angebote")
    .select("*")
    .order("erstellt_am", { ascending: false })
    .limit(200);
  if (error) throw error;
  return (data ?? []).map(angebotAus);
}

export async function angebotAnlegen(
  betriebId: string,
  anfrage: Pick<Anfrage, "id" | "kundeName" | "kundeId" | "projektId"> | null,
  entwurf: Angebotsentwurf,
  aiRunId: string | null,
): Promise<Angebot> {
  const { data, error } = await supabase
    .from("angebote")
    .insert({
      betrieb_id: betriebId,
      anfrage_id: anfrage?.id ?? null,
      projekt_id: anfrage?.projektId ?? null,
      kunde_id: anfrage?.kundeId ?? null,
      kunde_name: anfrage?.kundeName ?? "",
      titel: entwurf.titel,
      einleitung: entwurf.einleitung,
      positionen: entwurf.positionen as Json,
      hinweise: entwurf.hinweise,
      ai_run_id: aiRunId,
    })
    .select("*")
    .single();
  if (error) throw error;
  return angebotAus(data);
}

export async function angebotSpeichern(
  id: string,
  aenderung: Partial<
    Pick<Angebot, "titel" | "einleitung" | "positionen" | "hinweise" | "status" | "kundeName">
  >,
): Promise<Angebot> {
  const { data, error } = await supabase
    .from("angebote")
    .update({
      ...(aenderung.titel !== undefined ? { titel: aenderung.titel } : {}),
      ...(aenderung.kundeName !== undefined ? { kunde_name: aenderung.kundeName } : {}),
      ...(aenderung.einleitung !== undefined ? { einleitung: aenderung.einleitung } : {}),
      ...(aenderung.positionen !== undefined ? { positionen: aenderung.positionen as Json } : {}),
      ...(aenderung.hinweise !== undefined ? { hinweise: aenderung.hinweise } : {}),
      ...(aenderung.status !== undefined ? { status: aenderung.status } : {}),
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return angebotAus(data);
}

// ---------------------------------------------------------------------------
// Rechnungen
// ---------------------------------------------------------------------------

export type Rechnung = {
  id: string;
  projektId: string | null;
  angebotId: string | null;
  auftragRef: string;
  nummer: string;
  kundeName: string;
  titel: string;
  positionen: AngebotsPosition[];
  hinweise: string;
  offenePunkte: string[];
  summeNetto: number;
  status: Database["public"]["Enums"]["freigabe_status"];
  exportiertAm: string | null;
  erstelltAm: string;
};

function rechnungAus(r: RechnungRow): Rechnung {
  return {
    id: r.id,
    projektId: r.projekt_id,
    angebotId: r.angebot_id,
    auftragRef: r.auftrag_ref,
    nummer: r.nummer,
    kundeName: r.kunde_name,
    titel: r.titel,
    positionen: Array.isArray(r.positionen) ? (r.positionen as AngebotsPosition[]) : [],
    hinweise: r.hinweise,
    offenePunkte: Array.isArray(r.offene_punkte)
      ? r.offene_punkte.filter((p): p is string => typeof p === "string")
      : [],
    summeNetto: Number(r.summe_netto),
    status: r.status,
    exportiertAm: r.exportiert_am,
    erstelltAm: r.erstellt_am,
  };
}

export type Ampel = "gruen" | "gelb" | "rot";

/** Ampel der Rechnung: grün = freigegeben, gelb = Angaben fehlen, rot = Freigabe fehlt. */
export function rechnungsAmpel(r: Pick<Rechnung, "status" | "positionen" | "offenePunkte">): {
  ampel: Ampel;
  hinweis: string;
} {
  if (r.status === "freigegeben") return { ampel: "gruen", hinweis: "Freigegeben" };
  const ohnePreis = r.positionen.filter((p) => p.einzelpreis <= 0).length;
  if (r.offenePunkte.length > 0 || ohnePreis > 0 || r.positionen.length === 0) {
    const teile = [
      r.offenePunkte.length > 0 ? `${r.offenePunkte.length} offene Punkte` : "",
      ohnePreis > 0 ? `${ohnePreis} ohne Preis` : "",
      r.positionen.length === 0 ? "keine Positionen" : "",
    ].filter(Boolean);
    return { ampel: "gelb", hinweis: teile.join(", ") };
  }
  return { ampel: "rot", hinweis: "Freigabe fehlt" };
}

export async function ladeRechnungen(): Promise<Rechnung[]> {
  const { data, error } = await supabase
    .from("rechnungen")
    .select("*")
    .order("erstellt_am", { ascending: false })
    .limit(200);
  if (error) throw error;
  return (data ?? []).map(rechnungAus);
}

export async function rechnungAnlegen(
  betriebId: string,
  quelle: {
    angebotId: string | null;
    auftragId: string | null;
    auftragRef: string;
    kundeName: string;
    projektId?: string | null;
  },
  entwurf: Rechnungsentwurf,
  aiRunId: string | null,
): Promise<Rechnung> {
  const { data, error } = await supabase
    .from("rechnungen")
    .insert({
      betrieb_id: betriebId,
      angebot_id: quelle.angebotId,
      auftrag_id: quelle.auftragId,
      projekt_id: quelle.projektId ?? null,
      auftrag_ref: quelle.auftragRef,
      kunde_name: quelle.kundeName,
      titel: entwurf.titel,
      positionen: entwurf.positionen as Json,
      hinweise: entwurf.hinweise,
      offene_punkte: entwurf.offene_punkte as Json,
      ai_run_id: aiRunId,
    })
    .select("*")
    .single();
  if (error) throw error;
  return rechnungAus(data);
}

export async function rechnungSpeichern(
  id: string,
  aenderung: Partial<
    Pick<Rechnung, "titel" | "kundeName" | "positionen" | "hinweise" | "offenePunkte" | "status">
  > & { exportiert?: true },
): Promise<Rechnung> {
  const { data, error } = await supabase
    .from("rechnungen")
    .update({
      ...(aenderung.titel !== undefined ? { titel: aenderung.titel } : {}),
      ...(aenderung.kundeName !== undefined ? { kunde_name: aenderung.kundeName } : {}),
      ...(aenderung.positionen !== undefined ? { positionen: aenderung.positionen as Json } : {}),
      ...(aenderung.hinweise !== undefined ? { hinweise: aenderung.hinweise } : {}),
      ...(aenderung.offenePunkte !== undefined
        ? { offene_punkte: aenderung.offenePunkte as Json }
        : {}),
      ...(aenderung.status !== undefined ? { status: aenderung.status } : {}),
      ...(aenderung.exportiert ? { exportiert_am: new Date().toISOString() } : {}),
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return rechnungAus(data);
}

// ---------------------------------------------------------------------------
// Termine
// ---------------------------------------------------------------------------

export type TerminStatus = "vorschlag" | "geplant" | "bestaetigt" | "erledigt" | "abgesagt";

export type Termin = {
  id: string;
  projektId: string | null;
  fahrzeugId: string | null;
  anfrageId: string | null;
  titel: string;
  art: Terminart;
  beginn: string;
  ende: string;
  ort: string;
  kundeName: string;
  zustaendig: string;
  notiz: string;
  status: TerminStatus;
};

function terminAus(r: TerminRow): Termin {
  return {
    id: r.id,
    projektId: r.projekt_id,
    fahrzeugId: r.fahrzeug_id,
    anfrageId: r.anfrage_id,
    titel: r.titel,
    art: r.art as Terminart,
    beginn: r.beginn,
    ende: r.ende,
    ort: r.ort,
    kundeName: r.kunde_name,
    zustaendig: r.zustaendig,
    notiz: r.notiz,
    status: r.status as TerminStatus,
  };
}

export type TerminDaten = Omit<Termin, "id" | "projektId" | "fahrzeugId"> & {
  projektId?: string | null;
  fahrzeugId?: string | null;
};

function terminZeile(t: Partial<TerminDaten>) {
  return {
    ...(t.projektId !== undefined ? { projekt_id: t.projektId } : {}),
    ...(t.fahrzeugId !== undefined ? { fahrzeug_id: t.fahrzeugId } : {}),
    ...(t.anfrageId !== undefined ? { anfrage_id: t.anfrageId } : {}),
    ...(t.titel !== undefined ? { titel: t.titel } : {}),
    ...(t.art !== undefined ? { art: t.art } : {}),
    ...(t.beginn !== undefined ? { beginn: t.beginn } : {}),
    ...(t.ende !== undefined ? { ende: t.ende } : {}),
    ...(t.ort !== undefined ? { ort: t.ort } : {}),
    ...(t.kundeName !== undefined ? { kunde_name: t.kundeName } : {}),
    ...(t.zustaendig !== undefined ? { zustaendig: t.zustaendig } : {}),
    ...(t.notiz !== undefined ? { notiz: t.notiz } : {}),
    ...(t.status !== undefined ? { status: t.status } : {}),
  };
}

/** Termine ab dem angegebenen Zeitpunkt (Standard: heute 0 Uhr). */
export async function ladeTermine(ab?: Date): Promise<Termin[]> {
  const start = ab ?? new Date(new Date().setHours(0, 0, 0, 0));
  const { data, error } = await supabase
    .from("termine")
    .select("*")
    .gte("ende", start.toISOString())
    .order("beginn", { ascending: true })
    .limit(300);
  if (error) throw error;
  return (data ?? []).map(terminAus);
}

export async function terminAnlegen(
  betriebId: string,
  t: TerminDaten,
  aiRunId: string | null = null,
): Promise<Termin> {
  const { data, error } = await supabase
    .from("termine")
    .insert({
      betrieb_id: betriebId,
      ai_run_id: aiRunId,
      titel: t.titel,
      beginn: t.beginn,
      ende: t.ende,
      ...terminZeile(t),
    })
    .select("*")
    .single();
  if (error) throw error;
  return terminAus(data);
}

export async function terminSpeichern(id: string, t: Partial<TerminDaten>): Promise<Termin> {
  const { data, error } = await supabase
    .from("termine")
    .update(terminZeile(t))
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return terminAus(data);
}

/** Lesbare Meldung für Datenbankfehler (z. B. Freigaberegeln aus dem Trigger). */
export function fehlertext(e: unknown, standard: string): string {
  const msg = e && typeof e === "object" && "message" in e ? String(e.message) : "";
  if (
    msg.startsWith("Freigabe nicht erlaubt") ||
    msg.startsWith("Freigegebene ") ||
    msg.startsWith("Exportierte ")
  ) {
    return msg;
  }
  return standard;
}

export function summeNetto(positionen: AngebotsPosition[]): number {
  return positionen.reduce((s, p) => s + p.menge * p.einzelpreis, 0);
}

export function euro(betrag: number): string {
  return betrag.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
}
