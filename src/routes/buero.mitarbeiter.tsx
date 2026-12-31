import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { UserPlus, UserRoundCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useBetrieb } from "@/platform/auth/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/modules/buero/components/ui-kit";
import { personalLaden, type MitarbeiterEintrag } from "@/modules/buero/data/erweiterungen";

export const Route = createFileRoute("/buero/mitarbeiter")({ component: Mitarbeiterverwaltung });
const leer = { name: "", email: "", telefon: "", rolle: "Monteur" };

function Mitarbeiterverwaltung() {
  const { betriebId } = useBetrieb();
  const [liste, setListe] = useState<MitarbeiterEintrag[]>([]);
  const [form, setForm] = useState(leer);
  const [busy, setBusy] = useState(false);
  const laden = () =>
    personalLaden()
      .then(setListe)
      .catch(() => toast.error("Mitarbeiter konnten nicht geladen werden."));
  useEffect(() => {
    void laden();
  }, []);
  async function anlegen() {
    if (!form.name.trim()) return;
    setBusy(true);
    try {
      const { error } = await supabase
        .from("buero_mitarbeiter")
        .insert({ betrieb_id: betriebId, ...form, name: form.name.trim() });
      if (error) throw error;
      setForm(leer);
      await laden();
      toast.success("Mitarbeiter angelegt");
    } catch {
      toast.error("Mitarbeiter konnte nicht angelegt werden. Datenbankmigration prüfen.");
    } finally {
      setBusy(false);
    }
  }
  async function aktivSetzen(item: MitarbeiterEintrag) {
    const { error } = await supabase
      .from("buero_mitarbeiter")
      .update({ aktiv: !item.aktiv })
      .eq("id", item.id);
    if (error) toast.error("Status konnte nicht geändert werden.");
    else await laden();
  }
  return (
    <>
      <PageHeader
        title="Mitarbeiterverwaltung"
        subtitle="Kontaktdaten und Einsatzrollen des Teams verwalten."
      />
      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <UserPlus className="size-4" />
            Mitarbeiter hinzufügen
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          <Input
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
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
          <select
            className="h-9 rounded-md border border-input bg-background px-2 text-sm"
            value={form.rolle}
            onChange={(e) => setForm({ ...form, rolle: e.target.value })}
          >
            {["Monteur", "Bauleiter", "Büro", "Meister", "Fahrer", "Verkauf"].map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          <Button
            className="xl:col-span-4"
            disabled={busy || !form.name.trim()}
            onClick={() => void anlegen()}
          >
            <UserPlus className="size-4" />
            Speichern
          </Button>
        </CardContent>
      </Card>
      <div className="grid gap-3">
        {liste.map((m) => (
          <Card key={m.id}>
            <CardContent className="flex items-center gap-3 p-4">
              <UserRoundCheck className="size-5 text-primary" />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{m.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {m.rolle} ·{" "}
                  {[m.email, m.telefon].filter(Boolean).join(" · ") || "Keine Kontaktdaten"}
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => void aktivSetzen(m)}>
                {m.aktiv ? "Aktiv" : "Inaktiv"}
              </Button>
            </CardContent>
          </Card>
        ))}
        {liste.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center text-sm text-muted-foreground">
              Noch keine Mitarbeiter erfasst.
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
