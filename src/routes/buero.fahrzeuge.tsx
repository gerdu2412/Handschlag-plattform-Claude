import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CarFront, Plus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useBetrieb } from "@/platform/auth/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/modules/buero/components/ui-kit";
import { fahrzeugeLaden, type Fahrzeug } from "@/modules/buero/data/erweiterungen";

export const Route = createFileRoute("/buero/fahrzeuge")({ component: Fahrzeugverwaltung });
const leer = {
  kennzeichen: "",
  bezeichnung: "",
  typ: "Transporter",
  kilometerstand: "0",
  pruefung_am: "",
};

function Fahrzeugverwaltung() {
  const { betriebId } = useBetrieb();
  const [liste, setListe] = useState<Fahrzeug[]>([]);
  const [form, setForm] = useState(leer);
  const [busy, setBusy] = useState(false);
  const laden = () =>
    fahrzeugeLaden()
      .then(setListe)
      .catch(() => toast.error("Fahrzeuge konnten nicht geladen werden."));
  useEffect(() => {
    void laden();
  }, []);
  async function anlegen() {
    if (!form.kennzeichen.trim() || !form.bezeichnung.trim()) return;
    setBusy(true);
    try {
      const { error } = await supabase.from("fahrzeuge").insert({
        betrieb_id: betriebId,
        ...form,
        kennzeichen: form.kennzeichen.trim().toUpperCase(),
        kilometerstand: Number(form.kilometerstand) || 0,
        pruefung_am: form.pruefung_am || null,
      });
      if (error) throw error;
      setForm(leer);
      await laden();
      toast.success("Fahrzeug angelegt");
    } catch {
      toast.error(
        "Fahrzeug konnte nicht angelegt werden. Kennzeichen prüfen oder Datenbankmigration ausführen.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function status(item: Fahrzeug, value: string) {
    const { error } = await supabase.from("fahrzeuge").update({ status: value }).eq("id", item.id);
    if (error) toast.error("Fahrzeugstatus konnte nicht gespeichert werden.");
    else await laden();
  }
  return (
    <>
      <PageHeader
        title="Fahrzeugverwaltung"
        subtitle="Fuhrpark, Kilometerstände und Prüfungen verwalten."
      />
      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Plus className="size-4" />
            Fahrzeug hinzufügen
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
          <Input
            placeholder="Kennzeichen"
            value={form.kennzeichen}
            onChange={(e) => setForm({ ...form, kennzeichen: e.target.value })}
          />
          <Input
            placeholder="Fahrzeug / Modell"
            value={form.bezeichnung}
            onChange={(e) => setForm({ ...form, bezeichnung: e.target.value })}
          />
          <Input
            placeholder="Typ"
            value={form.typ}
            onChange={(e) => setForm({ ...form, typ: e.target.value })}
          />
          <Input
            type="number"
            min="0"
            placeholder="Kilometerstand"
            value={form.kilometerstand}
            onChange={(e) => setForm({ ...form, kilometerstand: e.target.value })}
          />
          <Input
            type="date"
            aria-label="Nächste Prüfung"
            value={form.pruefung_am}
            onChange={(e) => setForm({ ...form, pruefung_am: e.target.value })}
          />
          <Button
            className="xl:col-span-5"
            disabled={busy || !form.kennzeichen.trim() || !form.bezeichnung.trim()}
            onClick={() => void anlegen()}
          >
            <Plus className="size-4" />
            Speichern
          </Button>
        </CardContent>
      </Card>
      <div className="grid gap-3">
        {liste.map((f) => (
          <Card key={f.id}>
            <CardContent className="grid items-center gap-3 p-4 sm:grid-cols-[auto_1fr_auto]">
              <CarFront className="size-5 text-primary" />
              <div>
                <p className="font-medium">
                  {f.kennzeichen} · {f.bezeichnung}
                </p>
                <p className="text-xs text-muted-foreground">
                  {f.typ} · {f.kilometerstand.toLocaleString("de-DE")} km · Prüfung{" "}
                  {f.pruefung_am
                    ? new Date(f.pruefung_am).toLocaleDateString("de-DE")
                    : "nicht eingetragen"}
                </p>
              </div>
              <select
                aria-label={`Status ${f.kennzeichen}`}
                value={f.status}
                onChange={(e) => void status(f, e.target.value)}
                className="h-9 rounded-md border border-input bg-background px-2 text-sm"
              >
                {[
                  ["verfuegbar", "Verfügbar"],
                  ["unterwegs", "Unterwegs"],
                  ["wartung", "Wartung"],
                  ["ausser_betrieb", "Außer Betrieb"],
                ].map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </CardContent>
          </Card>
        ))}
        {liste.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center text-sm text-muted-foreground">
              Noch keine Fahrzeuge erfasst.
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
