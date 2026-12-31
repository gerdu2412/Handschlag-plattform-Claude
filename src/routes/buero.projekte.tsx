import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BriefcaseBusiness,
  CalendarDays,
  FileText,
  Link2,
  Plus,
  Receipt,
  Truck,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { useBetrieb } from "@/platform/auth/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/modules/buero/components/ui-kit";
import {
  projektAnlegen,
  projekteLaden,
  type ProjektUebersicht,
} from "@/modules/buero/data/erweiterungen";
import { ladeKundenRoh } from "@/platform/data/stammdaten";

export const Route = createFileRoute("/buero/projekte")({ component: Projekte });

type Unlinked = {
  table: "anfragen" | "angebote" | "auftraege" | "lieferscheine" | "termine" | "rechnungen";
  id: string;
  label: string;
};

const counts = [
  ["Anfragen", "anfragen", FileText],
  ["Angebote", "angebote", Receipt],
  ["Lieferscheine", "lieferscheine", Truck],
  ["Aufträge", "auftraege", Wrench],
  ["Termine", "termine", CalendarDays],
  ["Rechnungen", "rechnungen", Receipt],
] as const;

function Projekte() {
  const { betriebId } = useBetrieb();
  const [liste, setListe] = useState<ProjektUebersicht[]>([]);
  const [lieferscheine, setLieferscheine] = useState<
    {
      id: string;
      projekt_id: string | null;
      nummer: string;
      titel: string;
      geliefert_am: string;
      status: string;
    }[]
  >([]);
  const [unverknuepft, setUnverknuepft] = useState<Unlinked[]>([]);
  const [name, setName] = useState("");
  const [beschreibung, setBeschreibung] = useState("");
  const [kundeId, setKundeId] = useState("");
  const [kunden, setKunden] = useState<{ id: string; name: string }[]>([]);
  const [lieferscheinTitel, setLieferscheinTitel] = useState("");
  const [lieferscheinProjekt, setLieferscheinProjekt] = useState("");
  const [neu, setNeu] = useState(false);
  const [ziel, setZiel] = useState("");
  const [eintrag, setEintrag] = useState("");
  const [busy, setBusy] = useState(false);

  async function laden() {
    const [projects, requests, offers, orders, slips, events, invoices, allSlips] =
      await Promise.all([
        projekteLaden(),
        supabase.from("anfragen").select("id,kunde_name,anliegen").is("projekt_id", null),
        supabase.from("angebote").select("id,nummer,titel").is("projekt_id", null),
        supabase.from("auftraege").select("id,nummer,titel").is("projekt_id", null),
        supabase.from("lieferscheine").select("id,nummer,titel").is("projekt_id", null),
        supabase.from("termine").select("id,titel,beginn").is("projekt_id", null),
        supabase.from("rechnungen").select("id,nummer,titel").is("projekt_id", null),
        supabase
          .from("lieferscheine")
          .select("id,projekt_id,nummer,titel,geliefert_am,status")
          .order("geliefert_am", { ascending: false }),
      ]);
    setListe(projects);
    setLieferscheine(allSlips.data ?? []);
    setUnverknuepft([
      ...(requests.data ?? []).map((r) => ({
        table: "anfragen" as const,
        id: r.id,
        label: `Anfrage · ${r.kunde_name || r.anliegen || "ohne Betreff"}`,
      })),
      ...(offers.data ?? []).map((r) => ({
        table: "angebote" as const,
        id: r.id,
        label: `Angebot · ${r.nummer} ${r.titel}`,
      })),
      ...(slips.data ?? []).map((r) => ({
        table: "lieferscheine" as const,
        id: r.id,
        label: `Lieferschein · ${r.nummer} ${r.titel}`,
      })),
      ...(orders.data ?? []).map((r) => ({
        table: "auftraege" as const,
        id: r.id,
        label: `Auftrag · ${r.nummer} ${r.titel}`,
      })),
      ...(events.data ?? []).map((r) => ({
        table: "termine" as const,
        id: r.id,
        label: `Termin · ${r.titel} (${new Date(r.beginn).toLocaleDateString("de-DE")})`,
      })),
      ...(invoices.data ?? []).map((r) => ({
        table: "rechnungen" as const,
        id: r.id,
        label: `Rechnung · ${r.nummer} ${r.titel}`,
      })),
    ]);
  }

  useEffect(() => {
    void laden().catch(() => toast.error("Projekte konnten nicht geladen werden."));
    void ladeKundenRoh()
      .then((rows) => setKunden(rows.map((k) => ({ id: k.id, name: k.name }))))
      .catch(() => undefined);
  }, []);

  async function speichern() {
    if (!name.trim()) return;
    setBusy(true);
    try {
      await projektAnlegen(betriebId, name, kundeId || null, beschreibung);
      setName("");
      setBeschreibung("");
      setKundeId("");
      setNeu(false);
      await laden();
      toast.success("Projekt angelegt");
    } catch {
      toast.error("Projekt konnte nicht angelegt werden. Bitte Datenbankmigration ausführen.");
    } finally {
      setBusy(false);
    }
  }

  async function lieferscheinAnlegen() {
    const project = liste.find((p) => p.id === lieferscheinProjekt);
    if (!project || !lieferscheinTitel.trim()) return;
    setBusy(true);
    try {
      const { error } = await supabase.from("lieferscheine").insert({
        betrieb_id: betriebId,
        projekt_id: project.id,
        kunde_id: project.kunde_id,
        kunde_name: kunden.find((k) => k.id === project.kunde_id)?.name ?? "",
        titel: lieferscheinTitel.trim(),
        nummer: `LS-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`,
      });
      if (error) throw error;
      setLieferscheinTitel("");
      await laden();
      toast.success("Lieferschein angelegt");
    } catch {
      toast.error("Lieferschein konnte nicht angelegt werden.");
    } finally {
      setBusy(false);
    }
  }

  async function zuordnen() {
    const projectId = ziel;
    const selected = unverknuepft[Number(eintrag)];
    if (!projectId || !selected) return;
    setBusy(true);
    try {
      const { error } = await supabase
        .from(selected.table)
        .update({ projekt_id: projectId })
        .eq("id", selected.id);
      if (error) throw error;
      await laden();
      setEintrag("");
      toast.success("Vorgang dem Projekt zugeordnet");
    } catch {
      toast.error("Vorgang konnte nicht zugeordnet werden.");
    } finally {
      setBusy(false);
    }
  }

  async function lieferscheinStatus(id: string, status: string) {
    const { error } = await supabase.from("lieferscheine").update({ status }).eq("id", id);
    if (error) toast.error("Lieferscheinstatus konnte nicht gespeichert werden.");
    else await laden();
  }

  return (
    <>
      <PageHeader
        title="Projekte"
        subtitle="Die Projektakte bündelt Anfragen, Angebote, Lieferscheine, Aufträge, Termine und Rechnungen."
        action={
          <Button onClick={() => setNeu((v) => !v)}>
            <Plus className="size-4" />
            Neues Projekt
          </Button>
        }
      />
      {neu && (
        <Card className="mb-4">
          <CardContent className="grid gap-2 p-4 sm:grid-cols-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Projektname"
            />
            <select
              className="h-9 rounded-md border border-input bg-background px-2 text-sm"
              value={kundeId}
              onChange={(e) => setKundeId(e.target.value)}
            >
              <option value="">Kunde zuordnen (optional)</option>
              {kunden.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                </option>
              ))}
            </select>
            <Input
              className="sm:col-span-2"
              value={beschreibung}
              onChange={(e) => setBeschreibung(e.target.value)}
              placeholder="Beschreibung (optional)"
            />
            <Button disabled={busy || !name.trim()} onClick={() => void speichern()}>
              Anlegen
            </Button>
          </CardContent>
        </Card>
      )}
      {unverknuepft.length > 0 && liste.length > 0 && (
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Link2 className="size-4" />
              Vorgang einem Projekt zuordnen
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 sm:flex-row">
            <select
              className="h-9 flex-1 rounded-md border border-input bg-background px-2 text-sm"
              value={ziel}
              onChange={(e) => setZiel(e.target.value)}
            >
              <option value="">Projekt auswählen</option>
              {liste.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <select
              className="h-9 flex-[2] rounded-md border border-input bg-background px-2 text-sm"
              value={eintrag}
              onChange={(e) => setEintrag(e.target.value)}
            >
              <option value="">Vorgang auswählen</option>
              {unverknuepft.map((u, i) => (
                <option key={`${u.table}-${u.id}`} value={String(i)}>
                  {u.label}
                </option>
              ))}
            </select>
            <Button disabled={busy || !ziel || eintrag === ""} onClick={() => void zuordnen()}>
              Zuordnen
            </Button>
          </CardContent>
        </Card>
      )}
      <div className="grid gap-4 xl:grid-cols-2">
        {liste.map((p) => (
          <Card key={p.id}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BriefcaseBusiness className="size-4 text-primary" />
                {p.name}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {kunden.find((k) => k.id === p.kunde_id)?.name ?? "Kein Kunde zugeordnet"} ·{" "}
                {p.beschreibung || "Keine Beschreibung"} · {p.status}
              </p>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {counts.map(([label, key, Icon]) => (
                <div key={key} className="rounded-lg bg-secondary/60 p-3">
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Icon className="size-3.5" />
                    {label}
                  </p>
                  <p className="mt-1 text-lg font-semibold">{p[key]}</p>
                </div>
              ))}
              <Button variant="secondary" asChild>
                <Link to="/auftraege/neu" search={{ projectId: p.id }}>
                  <Plus className="size-4" />
                  Auftrag anlegen
                </Link>
              </Button>
              <Button variant="secondary" asChild>
                <Link to="/buero/termine">
                  <CalendarDays className="size-4" />
                  Projekttermine ansehen
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      {liste.length > 0 && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Truck className="size-4" />
              Lieferschein für ein Projekt anlegen
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
            <select
              className="h-9 rounded-md border border-input bg-background px-2 text-sm"
              value={lieferscheinProjekt}
              onChange={(e) => setLieferscheinProjekt(e.target.value)}
            >
              <option value="">Projekt auswählen</option>
              {liste.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <Input
              value={lieferscheinTitel}
              onChange={(e) => setLieferscheinTitel(e.target.value)}
              placeholder="Lieferumfang / Titel"
            />
            <Button
              disabled={busy || !lieferscheinProjekt || !lieferscheinTitel.trim()}
              onClick={() => void lieferscheinAnlegen()}
            >
              Lieferschein anlegen
            </Button>
          </CardContent>
        </Card>
      )}
      {lieferscheine.length > 0 && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-base">Lieferscheine</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {lieferscheine.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center gap-2 rounded-lg border border-border p-3"
              >
                <Truck className="size-4 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    {item.nummer} · {item.titel}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {liste.find((p) => p.id === item.projekt_id)?.name ??
                      "Keinem Projekt zugeordnet"}{" "}
                    · {new Date(item.geliefert_am).toLocaleDateString("de-DE")}
                  </p>
                </div>
                <select
                  aria-label={`Status ${item.nummer}`}
                  value={item.status}
                  onChange={(e) => void lieferscheinStatus(item.id, e.target.value)}
                  className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                >
                  {[
                    ["entwurf", "Entwurf"],
                    ["bereit", "Bereit"],
                    ["geliefert", "Geliefert"],
                    ["abgenommen", "Abgenommen"],
                  ].map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
      {liste.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            Noch keine Projekte angelegt. Lege ein Projekt an, um Vorgänge gemeinsam zu verwalten.
          </CardContent>
        </Card>
      )}
    </>
  );
}
