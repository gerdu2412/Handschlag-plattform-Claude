import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { supabase } from "@/integrations/supabase/client";
import { useAuth, useBetrieb } from "@/platform/auth/auth-context";
import { MODULE, type ModulId } from "@/platform/module/module";

const BESCHREIBUNG: Record<ModulId, string> = {
  geselle: "Baustellendokumentation mit Sprachprotokollen, Fotos und Berichten",
  buero: "Das Büro-Modul mit Kundenanfragen, Angeboten, Rechnungen und Terminen",
  booster: "Der Verkaufsassistent mit Visualisierungen, Ideen und Präsentationen",
};

/** Hinweis, wenn der Betrieb ein Modul nicht freigeschaltet hat. */
export function ModulGesperrt({ modul }: { modul: ModulId }) {
  const name = MODULE.find((m) => m.id === modul)?.name ?? modul;
  const { neuLaden } = useAuth();
  const { betriebId, module, rolle } = useBetrieb();
  const [fehler, setFehler] = useState<string | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const istAdmin = rolle === "administrator";

  async function freischalten() {
    setFehler(null);
    setLaeuft(true);
    const { error } = await supabase
      .from("betriebe")
      .update({ module: Array.from(new Set([...module, modul])) })
      .eq("id", betriebId);
    setLaeuft(false);
    if (error) {
      setFehler("Das Modul konnte nicht freigeschaltet werden.");
      return;
    }
    await neuLaden();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="card-surface max-w-md space-y-4 p-6 text-center">
        <h1 className="text-lg font-semibold">{name} ist nicht freigeschaltet</h1>
        <p className="text-sm text-muted-foreground">
          {BESCHREIBUNG[modul]} ist für deinen Betrieb noch nicht aktiv.
          {!istAdmin && " Bitte wende dich an den Administrator deines Betriebs."}
        </p>
        {fehler && <p className="text-sm text-destructive">{fehler}</p>}
        <div className="flex flex-col gap-2">
          {istAdmin && (
            <button
              onClick={() => void freischalten()}
              disabled={laeuft}
              className="rounded-xl gradient-primary py-3 font-semibold text-primary-foreground disabled:opacity-60"
            >
              {laeuft ? "Wird freigeschaltet …" : "Modul jetzt freischalten"}
            </button>
          )}
          <Link to="/" className="text-sm text-primary">
            Zurück zum Digitalen Gesellen
          </Link>
        </div>
      </div>
    </div>
  );
}
