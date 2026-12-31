import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, CheckCircle2, FileDown, Printer, RotateCcw, Save, Sparkles, X } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Ampel, PageHeader, WorkflowSteps } from "@/modules/buero/components/ui-kit";
import { PositionenEditor } from "@/modules/buero/components/PositionenEditor";
import {
  euro,
  fehlertext,
  ladeAngebote,
  ladeRechnungen,
  rechnungAnlegen,
  rechnungSpeichern,
  rechnungsAmpel,
  summeNetto,
  type Angebot,
  type Rechnung,
} from "@/modules/buero/data/store";
import { berichtAusProtokollen } from "@/lib/bericht";
import { voiceLogsForOrder } from "@/lib/voice-store";
import { useBetrieb } from "@/platform/auth/auth-context";
import { useAuftraege, type Order } from "@/platform/data/stammdaten";
import type { AppRolle } from "@/platform/auth/rollen";
import type { AngebotsPosition } from "@/platform/ki/buero-aufgaben";
import { kiAufgabe } from "@/platform/ki/client";

export const Route = createFileRoute("/buero/rechnungen")({
  validateSearch: (s: Record<string, unknown>): { id?: string } =>
    typeof s["id"] === "string" ? { id: s["id"] } : {},
  head: () => ({
    meta: [
      { title: "Rechnungen – Feierabend-Garant" },
      {
        name: "description",
        content:
          "Vom Baustellenbericht zum Rechnungsentwurf – mit Ampelsystem für Vollständigkeit.",
      },
    ],
  }),
  component: Rechnungen,
});

const FREIGABE_ROLLEN: AppRolle[] = ["administrator", "geschaeftsfuehrer", "buero"];

type Bearbeitung = Pick<Rechnung, "kundeName" | "titel" | "hinweise" | "offenePunkte"> & {
  positionen: AngebotsPosition[];
};

function csv(r: Rechnung): string {
  const feld = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const zeilen = [
    ["Rechnung", "Kunde", "Position", "Menge", "Einheit", "Einzelpreis netto", "Gesamt netto"],
    ...r.positionen.map((p) => [
      r.nummer,
      r.kundeName,
      p.text,
      String(p.menge).replace(".", ","),
      p.einheit,
      p.einzelpreis.toFixed(2).replace(".", ","),
      (p.menge * p.einzelpreis).toFixed(2).replace(".", ","),
    ]),
  ];
  return "﻿" + zeilen.map((z) => z.map(feld).join(";")).join("\r\n");
}

function herunterladen(name: string, inhalt: string) {
  const url = URL.createObjectURL(new Blob([inhalt], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

/** Baustellenbericht eines Auftrags als Text für die KI, nur aus freigegebenen Protokollen. */
async function berichtText(order: Order): Promise<{ text: string; offen: string[] }> {
  const logs = (await voiceLogsForOrder(order.id)).filter((l) => l.status !== "verworfen");
  const frei = logs.filter((l) => l.status === "freigegeben");
  const offen: string[] = [];
  if (logs.length === 0) offen.push("Kein Baustellenbericht zum Auftrag vorhanden.");
  else if (frei.length < logs.length)
    offen.push(`${logs.length - frei.length} Sprachprotokolle sind noch nicht freigegeben.`);
  if (frei.length === 0) return { text: "", offen };
  const b = berichtAusProtokollen(order, frei);
  const text = [
    `Projekt: ${b.project}`,
    `Kunde: ${b.customer}`,
    `Datum: ${b.date}`,
    `Arbeitszeit: ${b.worktime}`,
    `Team: ${b.crew}`,
    `Tätigkeiten: ${b.activities}`,
    `Material: ${b.materials}`,
    b.issues ? `Probleme: ${b.issues}` : "",
    b.rework ? `Nacharbeiten: ${b.rework}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  return { text, offen };
}

function Rechnungen() {
  const { id } = Route.useSearch();
  const navigate = useNavigate();
  const { betriebId, rolle } = useBetrieb();

  const [liste, setListe] = useState<Rechnung[]>([]);
  const [angebote, setAngebote] = useState<Angebot[]>([]);
  const [laedt, setLaedt] = useState(true);
  const [angebotId, setAngebotId] = useState("");
  const [auftragId, setAuftragId] = useState("");
  const [form, setForm] = useState<Bearbeitung | null>(null);
  const [beschaeftigt, setBeschaeftigt] = useState<string | null>(null);
  const { daten: orders } = useAuftraege();

  useEffect(() => {
    let aktiv = true;
    Promise.all([ladeRechnungen(), ladeAngebote()])
      .then(([r, a]) => {
        if (!aktiv) return;
        setListe(r);
        setAngebote(a.filter((x) => x.status === "freigegeben"));
      })
      .catch(() => toast.error("Rechnungen konnten nicht geladen werden."))
      .finally(() => aktiv && setLaedt(false));
    return () => {
      aktiv = false;
    };
  }, []);

  const auswahl = useMemo(() => liste.find((r) => r.id === id), [liste, id]);

  useEffect(() => {
    setForm(
      auswahl
        ? {
            kundeName: auswahl.kundeName,
            titel: auswahl.titel,
            hinweise: auswahl.hinweise,
            offenePunkte: [...auswahl.offenePunkte],
            positionen: auswahl.positionen.map((p) => ({ ...p })),
          }
        : null,
    );
  }, [auswahl]);

  const zaehlen = (a: "gruen" | "gelb" | "rot") =>
    liste.filter((r) => rechnungsAmpel(r).ampel === a).length;

  const ersetzen = (neu: Rechnung) => setListe((l) => l.map((r) => (r.id === neu.id ? neu : r)));

  async function entwerfen() {
    const angebot = angebote.find((a) => a.id === angebotId) ?? null;
    if (!angebot && !auftragId) {
      toast.error("Bitte ein Angebot oder einen Auftrag wählen.");
      return;
    }
    setBeschaeftigt("entwurf");
    try {
      const order = orders.find((o) => o.id === auftragId);
      const { text, offen } = order
        ? await berichtText(order)
        : { text: "", offen: ["Kein Baustellenbericht gewählt."] };
      const kunde = angebot?.kundeName || order?.customer || "";
      const { ergebnis, aiRunId } = await kiAufgabe("draft-invoice", {
        kunde,
        angebot: angebot ? { titel: angebot.titel, positionen: angebot.positionen } : null,
        bericht: text,
      });
      const neu = await rechnungAnlegen(
        betriebId,
        {
          angebotId: angebot?.id ?? null,
          auftragId: order?.id ?? null,
          projektId: angebot?.projektId ?? order?.projectId ?? null,
          auftragRef: order?.nr ?? "",
          kundeName: kunde,
        },
        { ...ergebnis, offene_punkte: [...offen, ...ergebnis.offene_punkte] },
        aiRunId,
      );
      setListe((l) => [neu, ...l]);
      toast.success(`Rechnungsentwurf ${neu.nummer} erstellt`);
      void navigate({ to: "/buero/rechnungen", search: { id: neu.id } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Entwurf konnte nicht erstellt werden.");
    } finally {
      setBeschaeftigt(null);
    }
  }

  async function speichern(extra: Parameters<typeof rechnungSpeichern>[1] = {}, meldung: string) {
    if (!auswahl || !form) return;
    setBeschaeftigt("speichern");
    try {
      const inhalt =
        auswahl.status === "freigegeben"
          ? {}
          : { ...form, positionen: form.positionen.filter((p) => p.text.trim()) };
      const neu = await rechnungSpeichern(auswahl.id, { ...inhalt, ...extra });
      ersetzen(neu);
      toast.success(meldung);
    } catch (e) {
      toast.error(fehlertext(e, "Rechnung konnte nicht gespeichert werden."));
    } finally {
      setBeschaeftigt(null);
    }
  }

  async function exportieren() {
    if (!auswahl) return;
    herunterladen(`${auswahl.nummer}.csv`, csv(auswahl));
    if (!auswahl.exportiertAm) await speichern({ exportiert: true }, "Als exportiert markiert");
  }

  const gesperrt = !auswahl || auswahl.status === "freigegeben";
  const darfFreigeben = FREIGABE_ROLLEN.includes(rolle);
  const formAmpel = form && auswahl ? rechnungsAmpel({ ...form, status: auswahl.status }) : null;

  return (
    <>
      <PageHeader
        title="Rechnungen"
        subtitle="Die KI baut den Entwurf aus Angebot und Baustellenbericht und markiert, was noch fehlt."
      />

      <Card className="mb-4 print:hidden">
        <CardContent className="py-4">
          <WorkflowSteps
            steps={[
              "Angebot",
              "Baustellenbericht",
              "KI-Entwurf",
              "Offene Punkte",
              "Freigabe",
              "Export",
            ]}
          />
        </CardContent>
      </Card>

      <div className="mb-4 grid gap-3 sm:grid-cols-3 print:hidden">
        {[
          { l: "Freigegeben", a: "gruen" as const, t: "bereit zum Export" },
          { l: "Unvollständig", a: "gelb" as const, t: "Angaben nachtragen" },
          { l: "Freigabe fehlt", a: "rot" as const, t: "zur Prüfung bereit" },
        ].map((s) => (
          <Card key={s.l}>
            <CardContent className="flex items-center gap-3 py-5">
              <Ampel status={s.a} />
              <div>
                <p className="text-2xl leading-none font-semibold">{zaehlen(s.a)}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {s.l} · {s.t}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mb-4 print:hidden">
        <CardHeader>
          <CardTitle className="text-base">Neuer Rechnungsentwurf</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-xs text-muted-foreground">
            Freigegebenes Angebot
            <select
              className="h-9 min-w-[220px] rounded-md border border-input bg-background px-2 text-sm text-foreground"
              value={angebotId}
              onChange={(e) => setAngebotId(e.target.value)}
            >
              <option value="">– ohne Angebot –</option>
              {angebote.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nummer} · {a.kundeName || a.titel}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-xs text-muted-foreground">
            Auftrag mit Baustellenbericht
            <select
              className="h-9 min-w-[220px] rounded-md border border-input bg-background px-2 text-sm text-foreground"
              value={auftragId}
              onChange={(e) => setAuftragId(e.target.value)}
            >
              <option value="">– ohne Bericht –</option>
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.nr} · {o.title}
                </option>
              ))}
            </select>
          </label>
          <Button disabled={beschaeftigt !== null} onClick={() => void entwerfen()}>
            <Sparkles className="size-4" />
            {beschaeftigt === "entwurf" ? "KI arbeitet …" : "Entwurf mit KI erstellen"}
          </Button>
        </CardContent>
      </Card>

      {auswahl && form && (
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center gap-2 text-base">
              {formAmpel && <Ampel status={formAmpel.ampel} />}
              Rechnung {auswahl.nummer}
              <span className="text-xs font-normal text-muted-foreground">
                {formAmpel?.hinweis}
                {auswahl.exportiertAm
                  ? ` · exportiert am ${new Date(auswahl.exportiertAm).toLocaleDateString("de-DE")}`
                  : ""}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <Input
                value={form.kundeName}
                placeholder="Kunde"
                disabled={gesperrt}
                onChange={(e) => setForm({ ...form, kundeName: e.target.value })}
              />
              <Input
                value={form.titel}
                placeholder="Titel"
                disabled={gesperrt}
                onChange={(e) => setForm({ ...form, titel: e.target.value })}
              />
            </div>

            {form.offenePunkte.length > 0 && (
              <div className="rounded-xl border border-warning/50 bg-warning/10 p-3 print:hidden">
                <p className="mb-2 text-sm font-medium">Vor der Freigabe klären</p>
                <ul className="space-y-1.5">
                  {form.offenePunkte.map((p, i) => (
                    <li key={i} className="flex items-start justify-between gap-2 text-sm">
                      <span>{p}</span>
                      {!gesperrt && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 shrink-0"
                          onClick={() =>
                            setForm({
                              ...form,
                              offenePunkte: form.offenePunkte.filter((_, j) => j !== i),
                            })
                          }
                        >
                          <X className="size-3.5" /> Erledigt
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <PositionenEditor
              positionen={form.positionen}
              gesperrt={gesperrt}
              onChange={(positionen) => setForm({ ...form, positionen })}
            />

            <Textarea
              value={form.hinweise}
              placeholder="Hinweise (Leistungszeitraum, Zahlungsziel …)"
              rows={2}
              disabled={gesperrt}
              onChange={(e) => setForm({ ...form, hinweise: e.target.value })}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <div>
                <p className="text-xs text-muted-foreground">Netto</p>
                <p className="text-2xl font-semibold">{euro(summeNetto(form.positionen))}</p>
                <p className="text-xs text-muted-foreground">
                  inkl. 19 % MwSt.: {euro(summeNetto(form.positionen) * 1.19)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 print:hidden">
                <Button variant="secondary" onClick={() => window.print()}>
                  <Printer className="size-4" /> PDF / Drucken
                </Button>
                {gesperrt ? (
                  <>
                    <Button
                      variant="secondary"
                      disabled={beschaeftigt !== null}
                      onClick={() => void exportieren()}
                    >
                      <FileDown className="size-4" /> CSV-Export
                    </Button>
                    {!auswahl.exportiertAm &&
                      (rolle === "administrator" || rolle === "geschaeftsfuehrer") && (
                        <Button
                          variant="secondary"
                          disabled={beschaeftigt !== null}
                          onClick={() =>
                            void speichern({ status: "entwurf" }, "Rechnung zurück in Bearbeitung")
                          }
                        >
                          <RotateCcw className="size-4" /> Zurück in Bearbeitung
                        </Button>
                      )}
                  </>
                ) : (
                  <>
                    <Button
                      variant="secondary"
                      disabled={beschaeftigt !== null}
                      onClick={() => void speichern({}, "Rechnung gespeichert")}
                    >
                      <Save className="size-4" /> Speichern
                    </Button>
                    {darfFreigeben && (
                      <Button
                        disabled={beschaeftigt !== null || formAmpel?.ampel === "gelb"}
                        onClick={() =>
                          void speichern(
                            { status: "freigegeben" },
                            `Rechnung ${auswahl.nummer} freigegeben`,
                          )
                        }
                      >
                        <Check className="size-4" /> Prüfen und freigeben
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="overflow-hidden print:hidden">
        <CardHeader>
          <CardTitle className="text-base">Rechnungsentwürfe</CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Status</TableHead>
              <TableHead>Nummer</TableHead>
              <TableHead>Kunde</TableHead>
              <TableHead>Titel</TableHead>
              <TableHead>Betrag netto</TableHead>
              <TableHead className="text-right">Export</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {liste.map((r) => {
              const a = rechnungsAmpel(r);
              return (
                <TableRow
                  key={r.id}
                  className={`cursor-pointer ${r.id === auswahl?.id ? "bg-muted/60" : ""}`}
                  onClick={() => void navigate({ to: "/buero/rechnungen", search: { id: r.id } })}
                >
                  <TableCell>
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Ampel status={a.ampel} /> {a.hinweis}
                    </span>
                  </TableCell>
                  <TableCell className="font-medium">{r.nummer}</TableCell>
                  <TableCell className="text-muted-foreground">{r.kundeName || "–"}</TableCell>
                  <TableCell className="text-muted-foreground">{r.titel || "–"}</TableCell>
                  <TableCell>{euro(r.summeNetto)}</TableCell>
                  <TableCell className="text-right text-xs text-muted-foreground">
                    {r.exportiertAm ? (
                      <span className="inline-flex items-center gap-1 text-success">
                        <CheckCircle2 className="size-3.5" /> exportiert
                      </span>
                    ) : (
                      "–"
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {!laedt && liste.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-sm text-muted-foreground">
                  Noch keine Rechnungen. Wählen Sie oben ein freigegebenes Angebot oder einen
                  Auftrag.
                </TableCell>
              </TableRow>
            )}
            {laedt && (
              <TableRow>
                <TableCell colSpan={6} className="text-sm text-muted-foreground">
                  Wird geladen …
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
