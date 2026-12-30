// Browserseitiger Zugang zum KI-Dienst: hängt das Supabase-Token an, damit
// der Server Nutzer und Betrieb prüfen kann.

import { supabase } from "@/integrations/supabase/client";
import { OfflineFehler, meldeOffline, meldeOnline } from "@/platform/offline/zustand";
import type { BoosterEingaben, BoosterErgebnisse } from "./booster-aufgaben";
import type { BueroEingaben, BueroErgebnisse } from "./buero-aufgaben";

type Eingaben = BueroEingaben & BoosterEingaben;
type Ergebnisse = BueroErgebnisse & BoosterErgebnisse;

export async function kiAufruf<T>(pfad: string, init: RequestInit): Promise<T> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  let res: Response;
  try {
    res = await fetch(pfad, { ...init, headers });
  } catch {
    throw new OfflineFehler();
  }
  const json = (await res.json().catch(() => ({}))) as T & { error?: string; offline?: boolean };
  if (json.offline) {
    meldeOffline();
    throw new OfflineFehler(json.error);
  }
  if (!res.ok) throw new Error(json.error ?? "Der KI-Dienst hat nicht geantwortet.");
  meldeOnline();
  return json;
}

/** Ruft eine textbasierte KI-Aufgabe des zentralen KI-Dienstes auf. */
export async function kiAufgabe<K extends keyof Eingaben>(
  aufgabe: K,
  eingabe: Eingaben[K],
): Promise<{ ergebnis: Ergebnisse[K]; aiRunId: string | null }> {
  return kiAufruf("/api/ki", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ aufgabe, eingabe }),
  });
}
