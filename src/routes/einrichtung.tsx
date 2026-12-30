import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import type { FormEvent } from "react";

import { AppShell, Card } from "@/components/app-shell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/platform/auth/auth-context";

export const Route = createFileRoute("/einrichtung")({
  head: () => ({ meta: [{ title: "Betrieb einrichten | Digitaler Geselle" }] }),
  component: EinrichtungPage,
});

const inputCls =
  "w-full rounded-lg border border-border bg-card px-3 py-2.5 text-base outline-none focus:border-primary";

function EinrichtungPage() {
  const { neuLaden, abmelden, session } = useAuth();
  const [betrieb, setBetrieb] = useState("");
  const [name, setName] = useState("");
  const [fehler, setFehler] = useState<string | null>(null);
  const [sendet, setSendet] = useState(false);

  async function absenden(e: FormEvent) {
    e.preventDefault();
    setFehler(null);
    setSendet(true);
    const { error } = await supabase.rpc("betrieb_anlegen", {
      _name: betrieb,
      _anzeigename: name || null,
    });
    if (error) {
      setFehler("Der Betrieb konnte nicht angelegt werden. Bitte erneut versuchen.");
      setSendet(false);
      return;
    }
    await neuLaden();
  }

  return (
    <AppShell title="Betrieb einrichten" subtitle={session?.user.email ?? ""} hideNav>
      <Card className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Lege deinen Betrieb an. Du wirst automatisch Administrator und kannst später Mitarbeitende
          mit ihren Rollen hinzufügen. Wenn dein Betrieb schon existiert, bitte den Administrator,
          dich einzuladen.
        </p>
        <form onSubmit={absenden} className="space-y-3">
          <label className="block space-y-1 text-sm">
            <span className="text-muted-foreground">Name des Betriebs</span>
            <input
              required
              minLength={2}
              value={betrieb}
              onChange={(e) => setBetrieb(e.target.value)}
              className={inputCls}
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="text-muted-foreground">Dein Name (für Berichte)</span>
            <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
          </label>
          {fehler && <p className="text-sm text-destructive">{fehler}</p>}
          <button
            type="submit"
            disabled={sendet}
            className="w-full rounded-xl gradient-primary py-3 font-semibold text-primary-foreground disabled:opacity-60"
          >
            {sendet ? "Wird angelegt …" : "Betrieb anlegen"}
          </button>
        </form>
        <button
          type="button"
          onClick={() => void abmelden()}
          className="w-full text-center text-sm text-muted-foreground"
        >
          Abmelden
        </button>
      </Card>
    </AppShell>
  );
}
