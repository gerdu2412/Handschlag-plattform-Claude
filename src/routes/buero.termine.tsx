import { useEffect, useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { CalendarDays, Check, Clock, MapPin, Plus, Sparkles, User, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/modules/buero/components/ui-kit";
import {
  fehlertext,
  ladeTermine,
  terminAnlegen,
  terminSpeichern,
  type Termin,
  type TerminStatus,
} from "@/modules/buero/data/store";
import { useBetrieb } from "@/platform/auth/auth-context";
import { kalenderEintragen, postfachLaden } from "@/platform/mail/client";
import { TERMINARTEN, type Terminart } from "@/platform/ki/buero-aufgaben";

export const Route = createFileRoute("/buero/termine")({
  validateSearch: (s: Record<string, unknown>): { id?: string } =>
    typeof s["id"] === "string" ? { id: s["id"] } : {},
  head: () => ({
    meta: [
      { title: "Termine – Feierabend-Garant" },
      {
        name: "description",
        content: "Baustellen-, Kunden- und Wartungstermine, auf Wunsch aus Anfragen vorgeschlagen.",
      },
    ],
  }),
  component: Termine,
});

const statusLabel: Record<TerminStatus, string> = {
  vorschlag: "KI-Vorschlag",
  geplant: "Geplant",
  bestaetigt: "Bestätigt",
  erledigt: "Erledigt",
  abgesagt: "Abgesagt",
};

const PLANER = ["administrator", "geschaeftsfuehrer", "buero", "bauleiter", "verkauf"];

function tagSchluessel(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function tagTitel(schluessel: string): string {
  const heute = tagSchluessel(new Date().toISOString());
  const morgen = tagSchluessel(new Date(Date.now() + 86_400_000).toISOString());
  if (schluessel === heute) return "Heute";
  if (schluessel === morgen) return "Morgen";
  return new Date(`${schluessel}T12:00`).toLocaleDateString("de-DE", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
  });
}

const uhrzeit = (iso: string) =>
  new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });

type Neu = {
  titel: string;
  art: Terminart;
  datum: string;
  von: string;
  bis: string;
  ort: string;
  kundeName: string;
  zustaendig: string;
  notiz: string;
  projektId: string;
};

const leer = (): Neu => ({
  titel: "",
  art: "Kunde",
  datum: tagSchluessel(new Date().toISOString()),
  von: "08:00",
  bis: "09:00",
  ort: "",
  kundeName: "",
  zustaendig: "",
  notiz: "",
  projektId: "",
});

function Termine() {
  const { id } = Route.useSearch();
  const { betriebId, rolle } = useBetrieb();
  const darfPlanen = PLANER.includes(rolle);

  const [liste, setListe] = useState<Termin[]>([]);
  const [laedt, setLaedt] = useState(true);
  const [neu, setNeu] = useState<Neu | null>(null);
  const [beschaeftigt, setBeschaeftigt] = useState(false);
  const [projekte, setProjekte] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    let aktiv = true;
    ladeTermine()
      .then((t) => aktiv && setListe(t))
      .catch(() => toast.error("Termine konnten nicht geladen werden."))
      .finally(() => aktiv && setLaedt(false));
    void supabase
      .from("projekte")
      .select("id,name")
      .order("name")
      .then(({ data }) => {
        if (aktiv) setProjekte(data ?? []);
      });
    return () => {
      aktiv = false;
    };
  }, []);

  const tage = useMemo(() => {
    const gruppen = new Map<string, Termin[]>();
    for (const t of liste) {
      const k = tagSchluessel(t.beginn);
      gruppen.set(k, [...(gruppen.get(k) ?? []), t]);
    }
    return [...gruppen.entries()];
  }, [liste]);

  const vorschlaege = liste.filter((t) => t.status === "vorschlag").length;

  async function anlegen() {
    if (!neu) return;
    const beginn = new Date(`${neu.datum}T${neu.von}`);
    const ende = new Date(`${neu.datum}T${neu.bis}`);
    if (!neu.titel.trim() || Number.isNaN(beginn.getTime()) || !(ende > beginn)) {
      toast.error("Bitte Titel, Datum und eine Endzeit nach der Startzeit angeben.");
      return;
    }
    setBeschaeftigt(true);
    try {
      const t = await terminAnlegen(betriebId, {
        anfrageId: null,
        projektId: neu.projektId || null,
        fahrzeugId: null,
        titel: neu.titel.trim(),
        art: neu.art,
        beginn: beginn.toISOString(),
        ende: ende.toISOString(),
        ort: neu.ort,
        kundeName: neu.kundeName,
        zustaendig: neu.zustaendig,
        notiz: neu.notiz,
        status: "geplant",
      });
      setListe((l) => [...l, t].sort((a, b) => a.beginn.localeCompare(b.beginn)));
      setNeu(null);
      toast.success("Termin angelegt");
    } catch (e) {
      toast.error(fehlertext(e, "Termin konnte nicht angelegt werden."));
    } finally {
      setBeschaeftigt(false);
    }
  }

  async function status(t: Termin, s: TerminStatus) {
    try {
      const n = await terminSpeichern(t.id, { status: s });
      setListe((l) => l.map((x) => (x.id === n.id ? n : x)));
      if (s === "bestaetigt") {
        const postfach = await postfachLaden(betriebId).catch(() => null);
        if (postfach?.caldavUrl) {
          try {
            const result = await kalenderEintragen({
              titel: `${t.titel}${t.kundeName ? ` – ${t.kundeName}` : ""}`,
              beginn: t.beginn,
              ende: t.ende,
              ort: t.ort,
              notiz: t.notiz,
            });
            toast.success(`Termin im Kalender „${result.kalender}“ eingetragen.`);
          } catch (error) {
            toast.error(
              `Termin ist in der App bestätigt, aber CalDAV-Eintrag fehlgeschlagen: ${error instanceof Error ? error.message : "Kalenderfehler"}`,
            );
          }
        }
      }
    } catch (e) {
      toast.error(fehlertext(e, "Termin konnte nicht geändert werden."));
    }
  }

  return (
    <>
      <PageHeader
        title="Termine"
        subtitle="Termine planen und abstimmen. Aus einer Kundenanfrage schlägt die KI einen Termin vor."
        action={
          darfPlanen ? (
            <div className="flex gap-2">
              <Button variant="secondary" asChild>
                <Link to="/buero/anfragen">
                  <Sparkles className="size-4" /> Aus Anfrage
                </Link>
              </Button>
              <Button onClick={() => setNeu(neu ? null : leer())}>
                <Plus className="size-4" /> Neuer Termin
              </Button>
            </div>
          ) : undefined
        }
      />

      {vorschlaege > 0 && (
        <p className="mb-4 rounded-xl border border-warning/50 bg-warning/10 p-3 text-sm">
          {vorschlaege === 1 ? "1 Terminvorschlag" : `${vorschlaege} Terminvorschläge`} der KI
          warten auf Ihre Prüfung. Uhrzeit und Ort bitte mit Kunde und Monteur abstimmen.
        </p>
      )}

      {neu && (
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="text-base">Neuer Termin</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              className="sm:col-span-2"
              placeholder="Titel"
              value={neu.titel}
              onChange={(e) => setNeu({ ...neu, titel: e.target.value })}
            />
            <select
              className="h-9 rounded-md border border-input bg-background px-2 text-sm"
              value={neu.projektId}
              onChange={(e) => setNeu({ ...neu, projektId: e.target.value })}
            >
              <option value="">Projekt optional zuordnen</option>
              {projekte.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <select
              className="h-9 rounded-md border border-input bg-background px-2 text-sm"
              value={neu.art}
              onChange={(e) => setNeu({ ...neu, art: e.target.value as Terminart })}
              aria-label="Art"
            >
              {TERMINARTEN.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
            <Input
              type="date"
              value={neu.datum}
              onChange={(e) => setNeu({ ...neu, datum: e.target.value })}
              aria-label="Datum"
            />
            <Input
              type="time"
              value={neu.von}
              onChange={(e) => setNeu({ ...neu, von: e.target.value })}
              aria-label="Von"
            />
            <Input
              type="time"
              value={neu.bis}
              onChange={(e) => setNeu({ ...neu, bis: e.target.value })}
              aria-label="Bis"
            />
            <Input
              placeholder="Kunde"
              value={neu.kundeName}
              onChange={(e) => setNeu({ ...neu, kundeName: e.target.value })}
            />
            <Input
              placeholder="Zuständig"
              value={neu.zustaendig}
              onChange={(e) => setNeu({ ...neu, zustaendig: e.target.value })}
            />
            <Input
              className="sm:col-span-2"
              placeholder="Ort"
              value={neu.ort}
              onChange={(e) => setNeu({ ...neu, ort: e.target.value })}
            />
            <Input
              className="sm:col-span-2"
              placeholder="Notiz"
              value={neu.notiz}
              onChange={(e) => setNeu({ ...neu, notiz: e.target.value })}
            />
            <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
              <Button disabled={beschaeftigt} onClick={() => void anlegen()}>
                <Check className="size-4" /> Speichern
              </Button>
              <Button variant="ghost" onClick={() => setNeu(null)}>
                Abbrechen
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {laedt ? (
        <p className="text-sm text-muted-foreground">Wird geladen …</p>
      ) : tage.length === 0 ? (
        <p className="text-sm text-muted-foreground">Keine anstehenden Termine.</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {tage.map(([tag, termine]) => (
            <Card key={tag}>
              <CardHeader>
                <CardTitle className="text-base">{tagTitel(tag)}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {termine.map((t) => (
                  <div
                    key={t.id}
                    className={`rounded-xl border p-3.5 ${
                      t.id === id
                        ? "border-primary"
                        : t.status === "vorschlag"
                          ? "border-dashed border-warning"
                          : "border-border"
                    } ${t.status === "abgesagt" ? "opacity-50" : ""}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium">{t.titel}</p>
                      <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] text-muted-foreground">
                        {t.art} · {statusLabel[t.status]}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <Clock className="size-3.5" /> {uhrzeit(t.beginn)} – {uhrzeit(t.ende)}
                      </span>
                      {(t.kundeName || t.ort) && (
                        <span className="flex items-center gap-1.5">
                          <MapPin className="size-3.5" />{" "}
                          {[t.kundeName, t.ort].filter(Boolean).join(", ")}
                        </span>
                      )}
                      {t.zustaendig && (
                        <span className="flex items-center gap-1.5">
                          <User className="size-3.5" /> {t.zustaendig}
                        </span>
                      )}
                    </div>
                    {t.projektId && projekte.find((p) => p.id === t.projektId) && (
                      <p className="mt-2 text-xs font-medium text-primary">
                        Projekt: {projekte.find((p) => p.id === t.projektId)?.name}
                      </p>
                    )}
                    {t.notiz && <p className="mt-2 text-xs">{t.notiz}</p>}
                    {darfPlanen && t.status !== "erledigt" && t.status !== "abgesagt" && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {t.status === "vorschlag" && (
                          <Button size="sm" onClick={() => void status(t, "geplant")}>
                            <Check className="size-3.5" /> Übernehmen
                          </Button>
                        )}
                        {t.status === "geplant" && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => void status(t, "bestaetigt")}
                          >
                            <CalendarDays className="size-3.5" /> Kunde hat bestätigt
                          </Button>
                        )}
                        {t.status !== "vorschlag" && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => void status(t, "erledigt")}
                          >
                            Erledigt
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => void status(t, "abgesagt")}
                        >
                          <X className="size-3.5" />
                          {t.status === "vorschlag" ? "Verwerfen" : "Absagen"}
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
