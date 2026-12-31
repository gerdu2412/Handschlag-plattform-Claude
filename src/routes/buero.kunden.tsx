import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, UserRoundPlus } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/modules/buero/components/ui-kit";
import { kundeAnlegen, ladeKundenRoh } from "@/platform/data/stammdaten";
import type { Database } from "@/integrations/supabase/types";
import { useBetrieb } from "@/platform/auth/auth-context";

export const Route = createFileRoute("/buero/kunden")({ component: Kunden });
type Kunde = Database["public"]["Tables"]["kunden"]["Row"];
const leer = { name: "", ansprechpartner: "", email: "", telefon: "", adresse: "" };

function Kunden() {
  const { betriebId } = useBetrieb();
  const [liste, setListe] = useState<Kunde[]>([]);
  const [form, setForm] = useState(leer);
  const [suche, setSuche] = useState("");
  const [busy, setBusy] = useState(false);
  const laden = () =>
    ladeKundenRoh()
      .then(setListe)
      .catch(() => toast.error("Kunden konnten nicht geladen werden."));
  useEffect(() => {
    void laden();
  }, []);
  const sichtbar = liste.filter((k) =>
    `${k.name} ${k.ansprechpartner} ${k.email} ${k.telefon}`
      .toLowerCase()
      .includes(suche.toLowerCase()),
  );
  async function speichern() {
    if (!form.name.trim()) return;
    setBusy(true);
    try {
      await kundeAnlegen(betriebId, form);
      setForm(leer);
      await laden();
      toast.success("Kunde angelegt");
    } catch {
      toast.error("Kunde konnte nicht gespeichert werden.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeader title="Kunden" subtitle={`${liste.length} Kunden und Ansprechpartner`} />
      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <UserRoundPlus className="size-4" />
            Kundenstammdaten ergänzen
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-2">
          <Input
            placeholder="Firma / Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            placeholder="Ansprechpartner"
            value={form.ansprechpartner}
            onChange={(e) => setForm({ ...form, ansprechpartner: e.target.value })}
          />
          <Input
            type="email"
            placeholder="E-Mail"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            placeholder="Telefon"
            value={form.telefon}
            onChange={(e) => setForm({ ...form, telefon: e.target.value })}
          />
          <Input
            className="sm:col-span-2"
            placeholder="Adresse"
            value={form.adresse}
            onChange={(e) => setForm({ ...form, adresse: e.target.value })}
          />
          <Button
            className="sm:col-span-2"
            disabled={busy || !form.name.trim()}
            onClick={() => void speichern()}
          >
            Kunden speichern
          </Button>
        </CardContent>
      </Card>
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Kunden durchsuchen"
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
        />
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {sichtbar.map((k) => (
          <Card key={k.id}>
            <CardContent className="p-4">
              <p className="font-semibold">{k.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {k.ansprechpartner || "Kein Ansprechpartner"}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                {[k.email, k.telefon, k.adresse].filter(Boolean).join(" · ") ||
                  "Keine Kontaktangaben"}
              </p>
            </CardContent>
          </Card>
        ))}
        {sichtbar.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center text-sm text-muted-foreground">
              Keine Kunden gefunden.
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
