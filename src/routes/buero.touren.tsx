import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarRange, CarFront } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/modules/buero/components/ui-kit";
import {
  fahrzeugeLaden,
  personalLaden,
  type Fahrzeug,
  type MitarbeiterEintrag,
} from "@/modules/buero/data/erweiterungen";

export const Route = createFileRoute("/buero/touren")({ component: Tourenplanung });
type Stopp = {
  id: string;
  titel: string;
  beginn: string;
  ende: string;
  ort: string;
  kunde_name: string;
  zustaendig: string;
  projekt_id: string | null;
  fahrzeug_id: string | null;
  status: string;
};
const tag = (iso: string) =>
  new Date(iso).toLocaleDateString("de-DE", { weekday: "long", day: "2-digit", month: "long" });
const uhr = (iso: string) =>
  new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });

function Tourenplanung() {
  const [stopps, setStopps] = useState<Stopp[]>([]);
  const [autos, setAutos] = useState<Fahrzeug[]>([]);
  const [personal, setPersonal] = useState<MitarbeiterEintrag[]>([]);
  const [projekte, setProjekte] = useState(new Map<string, string>());
  const [busy, setBusy] = useState<string | null>(null);
  async function laden() {
    const [events, vehicles, staff, projects] = await Promise.all([
      supabase
        .from("termine")
        .select("id,titel,beginn,ende,ort,kunde_name,zustaendig,projekt_id,fahrzeug_id,status")
        .gte("ende", new Date().toISOString())
        .order("beginn"),
      fahrzeugeLaden(),
      personalLaden(),
      supabase.from("projekte").select("id,name"),
    ]);
    if (events.error || projects.error) throw events.error ?? projects.error;
    setStopps(events.data ?? []);
    setAutos(vehicles);
    setPersonal(staff.filter((m) => m.aktiv));
    setProjekte(new Map((projects.data ?? []).map((p) => [p.id, p.name])));
  }
  useEffect(() => {
    void laden().catch(() =>
      toast.error("Touren konnten nicht geladen werden. Datenbankmigration prüfen."),
    );
  }, []);
  const tage = useMemo(() => {
    const map = new Map<string, Stopp[]>();
    for (const s of stopps) {
      const key = new Date(s.beginn).toLocaleDateString("sv-SE");
      map.set(key, [...(map.get(key) ?? []), s]);
    }
    return [...map.entries()];
  }, [stopps]);
  async function zuweisen(s: Stopp, values: { fahrzeug_id?: string | null; zustaendig?: string }) {
    setBusy(s.id);
    const { error } = await supabase.from("termine").update(values).eq("id", s.id);
    if (error) toast.error("Tourzuordnung konnte nicht gespeichert werden.");
    else await laden();
    setBusy(null);
  }
  return (
    <>
      <PageHeader
        title="Tourenplanung"
        subtitle="Projekttermine nach Einsatztag ordnen und Personal sowie Fahrzeuge zuweisen."
        action={
          <Link
            to="/buero/termine"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-input bg-background px-3 text-sm font-medium"
          >
            <CalendarRange className="size-4" />
            Alle Termine
          </Link>
        }
      />
      {tage.map(([key, liste]) => (
        <Card className="mb-4" key={key}>
          <CardHeader>
            <CardTitle className="text-base capitalize">
              {tag(liste[0]!.beginn)} · {liste.length} Stopps
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {liste.map((s, i) => (
              <div
                key={s.id}
                className="grid items-center gap-3 rounded-xl border border-border p-3 sm:grid-cols-[auto_1fr_180px_180px]"
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {i + 1}
                </span>
                <div>
                  <p className="font-medium">
                    {uhr(s.beginn)}–{uhr(s.ende)} · {s.titel}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {s.kunde_name || "Kein Kunde"}
                    {s.ort ? ` · ${s.ort}` : ""}
                    {s.projekt_id && projekte.has(s.projekt_id)
                      ? ` · Projekt ${projekte.get(s.projekt_id)}`
                      : ""}
                  </p>
                </div>
                <select
                  disabled={busy === s.id}
                  aria-label={`Mitarbeiter für ${s.titel}`}
                  value={s.zustaendig}
                  onChange={(e) => void zuweisen(s, { zustaendig: e.target.value })}
                  className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                >
                  <option value="">Mitarbeiter zuweisen</option>
                  {personal.map((m) => (
                    <option key={m.id} value={m.name}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <select
                  disabled={busy === s.id}
                  aria-label={`Fahrzeug für ${s.titel}`}
                  value={s.fahrzeug_id ?? ""}
                  onChange={(e) => void zuweisen(s, { fahrzeug_id: e.target.value || null })}
                  className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                >
                  <option value="">Fahrzeug zuweisen</option>
                  {autos
                    .filter((a) => a.status !== "wartung" && a.status !== "ausser_betrieb")
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.kennzeichen} · {a.bezeichnung}
                      </option>
                    ))}
                </select>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
      {tage.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            Keine anstehenden Projekttermine. Termine in der Projektplanung erscheinen hier
            automatisch als Tourstopps.
          </CardContent>
        </Card>
      )}
      {autos.length === 0 && (
        <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <CarFront className="size-4" />
          Lege Fahrzeuge in der Fahrzeugverwaltung an, um sie Touren zuzuweisen.
        </p>
      )}
    </>
  );
}
