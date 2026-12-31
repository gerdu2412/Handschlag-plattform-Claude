import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PackagePlus, Save, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/modules/buero/components/ui-kit";
import {
  materialAnlegen,
  materialBestandSetzen,
  materialLaden,
  type MaterialEintrag,
} from "@/modules/buero/data/erweiterungen";
import { useBetrieb } from "@/platform/auth/auth-context";

export const Route = createFileRoute("/buero/material")({ component: Materialverwaltung });
const leer = { name: "", einheit: "Stk.", bestand: "0", mindestbestand: "0", lagerort: "" };

function Materialverwaltung() {
  const { betriebId } = useBetrieb();
  const [liste, setListe] = useState<MaterialEintrag[]>([]);
  const [form, setForm] = useState(leer);
  const [busy, setBusy] = useState(false);
  const laden = () =>
    materialLaden()
      .then(setListe)
      .catch(() => toast.error("Lagerbestand konnte nicht geladen werden."));
  useEffect(() => {
    void laden();
  }, []);
  async function anlegen() {
    if (!form.name.trim()) return;
    setBusy(true);
    try {
      await materialAnlegen(betriebId, {
        ...form,
        name: form.name.trim(),
        bestand: Number(form.bestand) || 0,
        mindestbestand: Number(form.mindestbestand) || 0,
      });
      setForm(leer);
      await laden();
      toast.success("Material hinzugefügt");
    } catch {
      toast.error("Material konnte nicht gespeichert werden. Datenbankmigration prüfen.");
    } finally {
      setBusy(false);
    }
  }
  async function bestand(item: MaterialEintrag, value: string) {
    try {
      await materialBestandSetzen(item.id, Number(value) || 0);
      await laden();
    } catch {
      toast.error("Bestand konnte nicht aktualisiert werden.");
    }
  }
  return (
    <>
      <PageHeader
        title="Materialverwaltung"
        subtitle="Lagerbestand, Mindestmengen und Lagerorte im Blick."
      />
      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <PackagePlus className="size-4" />
            Material erfassen
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
          <Input
            placeholder="Materialname"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            placeholder="Einheit"
            value={form.einheit}
            onChange={(e) => setForm({ ...form, einheit: e.target.value })}
          />
          <Input
            type="number"
            min="0"
            placeholder="Bestand"
            value={form.bestand}
            onChange={(e) => setForm({ ...form, bestand: e.target.value })}
          />
          <Input
            type="number"
            min="0"
            placeholder="Mindestbestand"
            value={form.mindestbestand}
            onChange={(e) => setForm({ ...form, mindestbestand: e.target.value })}
          />
          <Input
            placeholder="Lagerort"
            value={form.lagerort}
            onChange={(e) => setForm({ ...form, lagerort: e.target.value })}
          />
          <Button
            disabled={busy || !form.name.trim()}
            onClick={() => void anlegen()}
            className="xl:col-span-5"
          >
            <PackagePlus className="size-4" />
            Eintrag hinzufügen
          </Button>
        </CardContent>
      </Card>
      <div className="grid gap-3">
        {liste.map((item) => {
          const niedrig = item.bestand <= item.mindestbestand;
          return (
            <Card key={item.id}>
              <CardContent className="grid items-center gap-3 p-4 sm:grid-cols-[1fr_auto_auto_auto]">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.lagerort || "Kein Lagerort"} · Mindestbestand {item.mindestbestand}{" "}
                    {item.einheit}
                  </p>
                </div>
                {niedrig && (
                  <span className="flex items-center gap-1 text-xs text-amber-700">
                    <TriangleAlert className="size-3.5" />
                    Nachbestellen
                  </span>
                )}
                <Input
                  className="w-28"
                  aria-label={`Bestand ${item.name}`}
                  type="number"
                  min="0"
                  defaultValue={item.bestand}
                  onBlur={(e) => {
                    if (Number(e.target.value) !== item.bestand) void bestand(item, e.target.value);
                  }}
                />
                <span className="text-sm text-muted-foreground">{item.einheit}</span>
              </CardContent>
            </Card>
          );
        })}
        {liste.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center text-sm text-muted-foreground">
              Noch keine Lagerartikel angelegt.
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
