import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { supabase } from "@/integrations/supabase/client";
import type { AppRolle } from "./rollen";

export type Mitgliedschaft = {
  betriebId: string;
  betriebName: string;
  module: string[];
  rolle: AppRolle;
  anzeigename: string | null;
};

type AuthState = {
  /** true, bis Sitzung und Mitgliedschaft geladen sind. */
  laedt: boolean;
  session: Session | null;
  mitgliedschaft: Mitgliedschaft | null;
  /** Anzeigename für "Erstellt von": Mitgliedsname, sonst E-Mail. */
  anzeigename: string;
  neuLaden: () => Promise<void>;
  abmelden: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

async function ladeMitgliedschaft(userId: string): Promise<Mitgliedschaft | null> {
  const { data, error } = await supabase
    .from("mitgliedschaften")
    .select("betrieb_id, rolle, anzeigename, erstellt_am")
    .eq("user_id", userId)
    .order("erstellt_am", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const { data: betrieb, error: bErr } = await supabase
    .from("betriebe")
    .select("name, module")
    .eq("id", data.betrieb_id)
    .single();
  if (bErr) throw bErr;
  return {
    betriebId: data.betrieb_id,
    betriebName: betrieb.name,
    module: betrieb.module,
    rolle: data.rolle,
    anzeigename: data.anzeigename,
  };
}

/**
 * Ohne Internet kann Supabase eine abgelaufene Sitzung nicht erneuern und
 * meldet "keine Sitzung", lässt sie aber gespeichert. Für den Offline-Betrieb
 * wird dann die gespeicherte Sitzung weiterverwendet; beim nächsten Abgleich
 * erneuert Supabase sie. Nach einer Abmeldung ist der Speicher leer.
 */
function gespeicherteSitzung(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const key = (supabase.auth as unknown as { storageKey?: string }).storageKey;
    const roh = key ? window.localStorage.getItem(key) : null;
    if (!roh) return null;
    const s = JSON.parse(roh) as Partial<Session> & { currentSession?: Session };
    const sitzung = (s.currentSession ?? s) as Session;
    return sitzung.access_token && sitzung.user?.id ? sitzung : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [laedt, setLaedt] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [mitgliedschaft, setMitgliedschaft] = useState<Mitgliedschaft | null>(null);

  const aktualisiere = useCallback(async (neu: Session | null) => {
    const s = neu ?? gespeicherteSitzung();
    setSession(s);
    if (!s) {
      setMitgliedschaft(null);
      setLaedt(false);
      return;
    }
    try {
      setMitgliedschaft(await ladeMitgliedschaft(s.user.id));
    } catch (e) {
      console.error("Mitgliedschaft konnte nicht geladen werden", e);
      setMitgliedschaft(null);
    } finally {
      setLaedt(false);
    }
  }, []);

  useEffect(() => {
    let aktiv = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (aktiv) void aktualisiere(data.session);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      // Supabase empfiehlt, im Callback keine weiteren Supabase-Aufrufe zu awaiten.
      setTimeout(() => {
        if (aktiv) void aktualisiere(s);
      }, 0);
    });
    return () => {
      aktiv = false;
      sub.subscription.unsubscribe();
    };
  }, [aktualisiere]);

  const wert = useMemo<AuthState>(
    () => ({
      laedt,
      session,
      mitgliedschaft,
      anzeigename: mitgliedschaft?.anzeigename || session?.user.email || "Unbekannt",
      neuLaden: async () => {
        const { data } = await supabase.auth.getSession();
        await aktualisiere(data.session);
      },
      abmelden: async () => {
        const { error } = await supabase.auth.signOut();
        if (error) {
          // Offline: lokal abmelden, auch wenn der Server nicht erreichbar ist.
          const key = (supabase.auth as unknown as { storageKey?: string }).storageKey;
          if (key) window.localStorage.removeItem(key);
          await aktualisiere(null);
        }
      },
    }),
    [laedt, session, mitgliedschaft, aktualisiere],
  );

  return <AuthContext.Provider value={wert}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth muss innerhalb von <AuthProvider> verwendet werden.");
  return ctx;
}

/** Nur innerhalb des AuthGate verwenden: dort ist eine Mitgliedschaft garantiert. */
export function useBetrieb(): Mitgliedschaft {
  const { mitgliedschaft } = useAuth();
  if (!mitgliedschaft) throw new Error("Kein Betrieb geladen.");
  return mitgliedschaft;
}
