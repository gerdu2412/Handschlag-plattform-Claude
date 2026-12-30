import type { Database } from "@/integrations/supabase/types";

export type AppRolle = Database["public"]["Enums"]["app_rolle"];

export const rollenLabel: Record<AppRolle, string> = {
  administrator: "Administrator",
  geschaeftsfuehrer: "Geschäftsführer",
  buero: "Büro",
  bauleiter: "Bauleiter / Meister",
  monteur: "Monteur",
  verkauf: "Verkauf",
};

/** Rollen, die Einträge anderer sehen und Berichte freigeben dürfen. */
export const LEITUNG: AppRolle[] = ["administrator", "geschaeftsfuehrer", "bauleiter"];

export function darfFreigeben(rolle: AppRolle | null | undefined): boolean {
  return !!rolle && LEITUNG.includes(rolle);
}
