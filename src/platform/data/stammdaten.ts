// Gemeinsame Stammdaten aller Module: Kunden und Aufträge aus Supabase.
// Die Seiten arbeiten mit den bisherigen Formen Order und Customer, damit die
// Oberfläche des Digitalen Gesellen unverändert bleibt.

import { useCallback, useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";
import { DATEN_GEAENDERT } from "@/platform/offline/zustand";
import type { Database, Json } from "@/integrations/supabase/types";
import type { Customer, Order, OrderStatus } from "@/lib/auftrag-typen";

export type { Customer, Order, OrderStatus } from "@/lib/auftrag-typen";
export { orderStatuses, statusTone } from "@/lib/auftrag-typen";

type AuftragRow = Database["public"]["Tables"]["auftraege"]["Row"];
type KundeRow = Database["public"]["Tables"]["kunden"]["Row"];

type Material = { name: string; menge: string };
type Aufgabe = { id: string; text: string; erledigt: boolean };

const liste = <T>(v: Json): T[] => (Array.isArray(v) ? (v as unknown as T[]) : []);

function datumAnzeige(iso: string | null): string {
  if (!iso) return "ohne Termin";
  const d = new Date(`${iso}T12:00`);
  const heute = new Date();
  heute.setHours(12, 0, 0, 0);
  const tage = Math.round((d.getTime() - heute.getTime()) / 86_400_000);
  if (tage === 0) return "Heute";
  if (tage === 1) return "Morgen";
  return d.toLocaleDateString("de-DE", {
    ...(tage > 0 && tage < 7 ? { weekday: "short" } : {}),
    day: "2-digit",
    month: "2-digit",
  });
}

type Zaehler = { logs: number; fotos: number; minuten: number };

function auftragAus(r: AuftragRow, kunde: KundeRow | undefined, z: Zaehler | undefined): Order {
  return {
    id: r.id,
    projectId: r.projekt_id,
    nr: r.nummer,
    title: r.titel,
    customerId: r.kunde_id ?? "",
    customer: kunde?.name ?? "Ohne Kunde",
    address: r.adresse ?? kunde?.adresse ?? "",
    contact: kunde?.ansprechpartner ?? "",
    status: r.status as OrderStatus,
    plannedDate: r.geplant_am,
    date: datumAnzeige(r.geplant_am),
    time: r.zeitfenster,
    crew: r.team,
    hours: Math.round(((z?.minuten ?? 0) / 60) * 10) / 10,
    materials: liste<Material>(r.material).map((m) => ({ name: m.name, qty: m.menge })),
    photos: z?.fotos ?? 0,
    voiceLogs: z?.logs ?? 0,
    documents: 0,
    aiReport: (z?.logs ?? 0) > 0,
    tasks: liste<Aufgabe>(r.aufgaben).map((a) => ({ id: a.id, label: a.text, done: a.erledigt })),
  };
}

/** Zusätzliche Felder, die Order nicht kennt. */
export type AuftragDetails = {
  geplantAm: string | null;
  beschreibung: string;
  angebotId: string | null;
};

async function zaehler(): Promise<Map<string, Zaehler>> {
  const [logs, fotos] = await Promise.all([
    supabase.from("sprachprotokolle").select("auftrag_id, daten").not("auftrag_id", "is", null),
    supabase.from("fotos").select("auftrag_id").not("auftrag_id", "is", null),
  ]);
  const m = new Map<string, Zaehler>();
  const z = (id: string) => {
    let e = m.get(id);
    if (!e) m.set(id, (e = { logs: 0, fotos: 0, minuten: 0 }));
    return e;
  };
  for (const l of logs.data ?? []) {
    if (!l.auftrag_id) continue;
    const e = z(l.auftrag_id);
    e.logs++;
    const daten = l.daten as { activities?: { minutes?: number }[] } | null;
    for (const a of daten?.activities ?? [])
      e.minuten += a.minutes && a.minutes > 0 ? a.minutes : 0;
  }
  for (const f of fotos.data ?? []) if (f.auftrag_id) z(f.auftrag_id).fotos++;
  return m;
}

export async function ladeKundenRoh(): Promise<KundeRow[]> {
  const { data, error } = await supabase.from("kunden").select("*").order("name").limit(1000);
  if (error) throw error;
  return data ?? [];
}

export async function ladeAuftraege(): Promise<Order[]> {
  const [{ data, error }, kunden, z] = await Promise.all([
    supabase
      .from("auftraege")
      .select("*")
      .order("geplant_am", { ascending: false, nullsFirst: true })
      .limit(500),
    ladeKundenRoh(),
    zaehler(),
  ]);
  if (error) throw error;
  const k = new Map(kunden.map((x) => [x.id, x]));
  return (data ?? []).map((r) =>
    auftragAus(r, r.kunde_id ? k.get(r.kunde_id) : undefined, z.get(r.id)),
  );
}

export async function ladeAuftrag(id: string): Promise<(Order & AuftragDetails) | null> {
  const { data, error } = await supabase.from("auftraege").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const [kunde, z] = await Promise.all([
    data.kunde_id
      ? supabase.from("kunden").select("*").eq("id", data.kunde_id).maybeSingle()
      : Promise.resolve({ data: null }),
    zaehler(),
  ]);
  return {
    ...auftragAus(data, kunde.data ?? undefined, z.get(id)),
    geplantAm: data.geplant_am,
    beschreibung: data.beschreibung,
    angebotId: data.angebot_id,
  };
}

function kundeAus(r: KundeRow, auftraege: Order[]): Customer {
  const eigene = auftraege.filter((o) => o.customerId === r.id);
  return {
    id: r.id,
    name: r.name,
    type: r.typ ?? "",
    contact: r.ansprechpartner ?? "",
    phone: r.telefon ?? "",
    email: r.email ?? "",
    address: r.adresse ?? "",
    openOrders: eigene.filter((o) => o.status !== "Abgeschlossen" && o.status !== "Abgerechnet")
      .length,
    revenue: "",
    history: eigene
      .slice(0, 5)
      .map((o) => ({ date: o.date, label: `${o.nr} ${o.title} (${o.status})` })),
  };
}

export async function ladeKunden(): Promise<{ kunden: Customer[]; auftraege: Order[] }> {
  const [roh, auftraege] = await Promise.all([ladeKundenRoh(), ladeAuftraege()]);
  return { kunden: roh.map((r) => kundeAus(r, auftraege)), auftraege };
}

// ---------------------------------------------------------------------------
// Schreiben
// ---------------------------------------------------------------------------

export type NeuerKunde = {
  name: string;
  typ?: string;
  ansprechpartner?: string;
  telefon?: string;
  email?: string;
  adresse?: string;
};

export async function kundeAnlegen(betriebId: string, k: NeuerKunde): Promise<KundeRow> {
  const { data, error } = await supabase
    .from("kunden")
    .insert({ betrieb_id: betriebId, ...k })
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export type NeuerAuftrag = {
  titel: string;
  kundeId: string | null;
  projektId?: string | null;
  adresse?: string;
  geplantAm?: string | null;
  zeitfenster?: string;
  team?: string[];
  beschreibung?: string;
  angebotId?: string | null;
  aufgaben?: string[];
  material?: Material[];
  status?: OrderStatus;
};

export async function auftragAnlegen(betriebId: string, a: NeuerAuftrag): Promise<string> {
  const { data, error } = await supabase
    .from("auftraege")
    .insert({
      betrieb_id: betriebId,
      titel: a.titel,
      kunde_id: a.kundeId,
      projekt_id: a.projektId ?? null,
      adresse: a.adresse ?? null,
      geplant_am: a.geplantAm ?? null,
      zeitfenster: a.zeitfenster ?? "",
      team: a.team ?? [],
      beschreibung: a.beschreibung ?? "",
      angebot_id: a.angebotId ?? null,
      status: a.status ?? (a.geplantAm ? "Geplant" : "Neu"),
      material: (a.material ?? []) as Json,
      aufgaben: (a.aufgaben ?? []).map((text, i) => ({
        id: `t${i + 1}`,
        text,
        erledigt: false,
      })) as Json,
    })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

export async function aufgabeSetzen(auftragId: string, aufgabeId: string, erledigt: boolean) {
  const { error } = await supabase.rpc("auftrag_aufgabe_setzen", {
    _auftrag: auftragId,
    _aufgabe: aufgabeId,
    _erledigt: erledigt,
  });
  if (error) throw error;
}

export async function statusSetzen(auftragId: string, status: OrderStatus) {
  const { error } = await supabase.rpc("auftrag_status_setzen", {
    _auftrag: auftragId,
    _status: status,
  });
  if (error) throw error;
}

export async function beispieldatenAnlegen(betriebId: string): Promise<number> {
  const { data, error } = await supabase.rpc("beispieldaten_anlegen", { _betrieb: betriebId });
  if (error) throw error;
  return data ?? 0;
}

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------

type Ladezustand<T> = { daten: T; laedt: boolean; fehler: string | null; neuLaden: () => void };

function useLaden<T>(laden: () => Promise<T>, start: T, deps: unknown[]): Ladezustand<T> {
  const [daten, setDaten] = useState<T>(start);
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState<string | null>(null);
  const [runde, setRunde] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const ladenCb = useCallback(laden, deps);

  useEffect(() => {
    let aktiv = true;
    setLaedt(true);
    ladenCb()
      .then((d) => {
        if (!aktiv) return;
        setDaten(d);
        setFehler(null);
      })
      .catch(() => aktiv && setFehler("Daten konnten nicht geladen werden."))
      .finally(() => aktiv && setLaedt(false));
    return () => {
      aktiv = false;
    };
  }, [ladenCb, runde]);

  // Nach Offline-Änderungen und Abgleich neu lesen.
  useEffect(() => {
    const neu = () => setRunde((r) => r + 1);
    window.addEventListener(DATEN_GEAENDERT, neu);
    return () => window.removeEventListener(DATEN_GEAENDERT, neu);
  }, []);

  return { daten, laedt, fehler, neuLaden: () => setRunde((r) => r + 1) };
}

export function useAuftraege(): Ladezustand<Order[]> {
  return useLaden(ladeAuftraege, [], []);
}

export function useAuftrag(id: string): Ladezustand<(Order & AuftragDetails) | null> {
  return useLaden(() => ladeAuftrag(id), null, [id]);
}

export function useKunden(): Ladezustand<{ kunden: Customer[]; auftraege: Order[] }> {
  return useLaden(ladeKunden, { kunden: [], auftraege: [] }, []);
}
