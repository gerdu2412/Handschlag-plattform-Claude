import { useState } from "react";

import { useBetrieb } from "@/platform/auth/auth-context";
import { beispieldatenAnlegen } from "@/platform/data/stammdaten";

/** Leerer Betrieb: Administratoren können Beispielkunden und -aufträge anlegen. */
export function BeispieldatenHinweis({
  text,
  onAngelegt,
}: {
  text: string;
  onAngelegt: () => void;
}) {
  const { betriebId, rolle } = useBetrieb();
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);

  async function anlegen() {
    setLaeuft(true);
    setFehler(null);
    try {
      await beispieldatenAnlegen(betriebId);
      onAngelegt();
    } catch {
      setFehler("Beispieldaten konnten nicht angelegt werden.");
    } finally {
      setLaeuft(false);
    }
  }

  return (
    <div className="space-y-3 py-10 text-center">
      <p className="text-sm text-muted-foreground">{text}</p>
      {rolle === "administrator" && (
        <button
          onClick={() => void anlegen()}
          disabled={laeuft}
          className="rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold disabled:opacity-60"
        >
          {laeuft ? "Wird angelegt …" : "Beispielkunden und -aufträge anlegen"}
        </button>
      )}
      {fehler && <p className="text-sm text-destructive">{fehler}</p>}
    </div>
  );
}
