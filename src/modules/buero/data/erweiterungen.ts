import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Projekt = Database["public"]["Tables"]["projekte"]["Row"];
export type MaterialEintrag = Database["public"]["Tables"]["materialbestand"]["Row"];
export type MitarbeiterEintrag = Database["public"]["Tables"]["buero_mitarbeiter"]["Row"];
export type Fahrzeug = Database["public"]["Tables"]["fahrzeuge"]["Row"];

export type ProjektUebersicht = Projekt & {
  anfragen: number;
  angebote: number;
  auftraege: number;
  lieferscheine: number;
  termine: number;
  rechnungen: number;
};

export async function projekteLaden(): Promise<ProjektUebersicht[]> {
  const [p, anfragen, angebote, auftraege, lieferscheine, termine, rechnungen] = await Promise.all([
    supabase.from("projekte").select("*").order("geaendert_am", { ascending: false }),
    supabase.from("anfragen").select("id,projekt_id"),
    supabase.from("angebote").select("id,projekt_id"),
    supabase.from("auftraege").select("id,projekt_id"),
    supabase.from("lieferscheine").select("id,projekt_id"),
    supabase.from("termine").select("id,projekt_id"),
    supabase.from("rechnungen").select("id,projekt_id"),
  ]);
  for (const result of [p, anfragen, angebote, auftraege, lieferscheine, termine, rechnungen]) {
    if (result.error) throw result.error;
  }
  return (p.data ?? []).map((projekt) => ({
    ...projekt,
    anfragen: anfragen.data?.filter((x) => x.projekt_id === projekt.id).length ?? 0,
    angebote: angebote.data?.filter((x) => x.projekt_id === projekt.id).length ?? 0,
    auftraege: auftraege.data?.filter((x) => x.projekt_id === projekt.id).length ?? 0,
    lieferscheine: lieferscheine.data?.filter((x) => x.projekt_id === projekt.id).length ?? 0,
    termine: termine.data?.filter((x) => x.projekt_id === projekt.id).length ?? 0,
    rechnungen: rechnungen.data?.filter((x) => x.projekt_id === projekt.id).length ?? 0,
  }));
}

export async function projektAnlegen(
  betriebId: string,
  name: string,
  kundeId: string | null,
  beschreibung = "",
) {
  const { data, error } = await supabase
    .from("projekte")
    .insert({ betrieb_id: betriebId, name: name.trim(), kunde_id: kundeId, beschreibung })
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function materialLaden() {
  const { data, error } = await supabase.from("materialbestand").select("*").order("name");
  if (error) throw error;
  return data ?? [];
}

export async function materialAnlegen(
  betriebId: string,
  item: Pick<MaterialEintrag, "name" | "einheit" | "bestand" | "mindestbestand" | "lagerort">,
) {
  const { data, error } = await supabase
    .from("materialbestand")
    .insert({ betrieb_id: betriebId, ...item })
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function materialBestandSetzen(id: string, bestand: number) {
  const { error } = await supabase
    .from("materialbestand")
    .update({ bestand, aktualisiert_am: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export async function personalLaden() {
  const { data, error } = await supabase.from("buero_mitarbeiter").select("*").order("name");
  if (error) throw error;
  return data ?? [];
}

export async function fahrzeugeLaden() {
  const { data, error } = await supabase.from("fahrzeuge").select("*").order("kennzeichen");
  if (error) throw error;
  return data ?? [];
}
