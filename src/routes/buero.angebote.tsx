import { useEffect, useMemo, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, ClipboardList, FileDown, RotateCcw, Save, Sparkles } from "lucide-react";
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
import { PageHeader, StatusChip, WorkflowSteps } from "@/modules/buero/components/ui-kit";
import { PositionenEditor } from "@/modules/buero/components/PositionenEditor";
import {
  angebotSpeichern,
  euro,
  fehlertext,
  ladeAngebote,
  summeNetto,
  type Angebot,
} from "@/modules/buero/data/store";
import { useBetrieb } from "@/platform/auth/auth-context";
import type { AppRolle } from "@/platform/auth/rollen";
import type { AngebotsPosition } from "@/platform/ki/buero-aufgaben";

export const Route = createFileRoute("/buero/angebote")({
  validateSearch: (s: Record<string, unknown>): { id?: string } =>
    typeof s["id"] === "string" ? { id: s["id"] } : {},
  head: () => ({
    meta: [
      { title: "Angebotsassistent – Feierabend-Garant" },
      {
        name: "description",
        content: "Angebotsentwürfe aus Kundenanfragen prüfen, bearbeiten und freigeben.",
      },
    ],
  }),
  component: Angebote,
});

const statusLabel: Record<Angebot["status"], string> = {
  entwurf: "Entwurf",
  geprueft: "In Prüfung",
  freigegeben: "Geprüft",
  verworfen: "Verworfen",
};

/** Wer überhaupt freigeben darf; die Betragsgrenze prüft die Datenbank. */
const FREIGABE_ROLLEN: AppRolle[] = ["administrator", "geschaeftsfuehrer", "buero"];

type Bearbeitung = Pick<Angebot, "kundeName" | "titel" | "einleitung" | "hinweise"> & {
  positionen: AngebotsPosition[];
};

function Angebote() {
  const { id } = Route.useSearch();
  const navigate = useNavigate();
  const { rolle } = useBetrieb();

  const [liste, setListe] = useState<Angebot[]>([]);
  const [laedt, setLaedt] = useState(true);
  const [form, setForm] = useState<Bearbeitung | null>(null);
  const [beschaeftigt, setBeschaeftigt] = useState(false);

  useEffect(() => {
    let aktiv = true;
    ladeAngebote()
      .then((a) => aktiv && setListe(a))
      .catch(() => toast.error("Angebote konnten nicht geladen werden."))
      .finally(() => aktiv && setLaedt(false));
    return () => {
      aktiv = false;
    };
  }, []);

  const auswahl = useMemo(
    () => liste.find((a) => a.id === id) ?? (id ? undefined : liste[0]),
    [liste, id],
  );

  useEffect(() => {
    setForm(
      auswahl
        ? {
            kundeName: auswahl.kundeName,
            titel: auswahl.titel,
            einleitung: auswahl.einleitung,
            hinweise: auswahl.hinweise,
            positionen: auswahl.positionen.map((p) => ({ ...p })),
          }
        : null,
    );
  }, [auswahl]);

  const gesperrt = !auswahl || auswahl.status === "freigegeben";
  const netto = summeNetto(form?.positionen ?? []);
  const ohnePreis = (form?.positionen ?? []).filter((p) => p.einzelpreis <= 0).length;

  const ersetzen = (neu: Angebot) => setListe((l) => l.map((a) => (a.id === neu.id ? neu : a)));

  async function speichern(status?: Angebot["status"]) {
    if (!auswahl || !form) return;
    setBeschaeftigt(true);
    try {
      const positionen = form.positionen.filter((p) => p.text.trim());
      const neu = await angebotSpeichern(auswahl.id, {
        ...(auswahl.status === "freigegeben" ? {} : { ...form, positionen }),
        ...(status ? { status } : {}),
      });
      ersetzen(neu);
      toast.success(
        status === "freigegeben"
          ? `Angebot ${neu.nummer} freigegeben`
          : status === "entwurf"
            ? "Angebot zurück in Bearbeitung"
            : "Angebot gespeichert",
      );
    } catch (e) {
      toast.error(fehlertext(e, "Angebot konnte nicht gespeichert werden."));
    } finally {
      setBeschaeftigt(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Angebotsassistent"
        subtitle="Die KI entwirft das Angebot aus der Anfrage. Preise und Mengen prüfen Sie, bevor es rausgeht."
        action={
          <Button asChild>
            <Link to="/buero/anfragen">
              <Sparkles className="size-4" /> Angebot aus Anfrage
            </Link>
          </Button>
        }
      />

      <Card className="mb-4 print:hidden">
        <CardContent className="py-4">
          <WorkflowSteps
            steps={["Kundenanfrage", "KI-Entwurf", "Preise prüfen", "Freigabe", "Versand"]}
          />
        </CardContent>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {auswahl
                ? `Angebot ${auswahl.nummer} · ${statusLabel[auswahl.status]}`
                : "Kein Angebot ausgewählt"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {laedt ? (
              <p className="text-sm text-muted-foreground">Wird geladen …</p>
            ) : !auswahl || !form ? (
              <p className="text-sm text-muted-foreground">
                {id
                  ? "Dieses Angebot wurde nicht gefunden."
                  : "Noch keine Angebote. Öffnen Sie eine Kundenanfrage und wählen Sie „Angebot entwerfen“."}
              </p>
            ) : (
              <>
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
                <Textarea
                  value={form.einleitung}
                  placeholder="Einleitung"
                  rows={3}
                  disabled={gesperrt}
                  onChange={(e) => setForm({ ...form, einleitung: e.target.value })}
                />

                <PositionenEditor
                  positionen={form.positionen}
                  gesperrt={gesperrt}
                  onChange={(positionen) => setForm({ ...form, positionen })}
                />

                <Textarea
                  value={form.hinweise}
                  placeholder="Hinweise (Gültigkeit, Zahlungsbedingungen …)"
                  rows={2}
                  disabled={gesperrt}
                  onChange={(e) => setForm({ ...form, hinweise: e.target.value })}
                />

                {ohnePreis > 0 && !gesperrt && (
                  <p className="text-xs text-warning print:hidden">
                    {ohnePreis === 1
                      ? "1 Position hat noch keinen Preis."
                      : `${ohnePreis} Positionen haben noch keinen Preis.`}{" "}
                    Die KI setzt keine Preise, die nicht in der Anfrage stehen.
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Netto</p>
                    <p className="text-2xl font-semibold">{euro(netto)}</p>
                    <p className="text-xs text-muted-foreground">
                      inkl. 19 % MwSt.: {euro(netto * 1.19)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 print:hidden">
                    <Button variant="secondary" onClick={() => window.print()}>
                      <FileDown className="size-4" /> PDF / Drucken
                    </Button>
                    {auswahl.status === "freigegeben" && (
                      <Button variant="secondary" asChild>
                        <Link to="/auftraege/neu" search={{ angebotId: auswahl.id }}>
                          <ClipboardList className="size-4" /> Auftrag anlegen
                        </Link>
                      </Button>
                    )}
                    {gesperrt ? (
                      rolle !== "buero" &&
                      FREIGABE_ROLLEN.includes(rolle) && (
                        <Button
                          variant="secondary"
                          disabled={beschaeftigt}
                          onClick={() => void speichern("entwurf")}
                        >
                          <RotateCcw className="size-4" /> Zurück in Bearbeitung
                        </Button>
                      )
                    ) : (
                      <>
                        <Button
                          variant="secondary"
                          disabled={beschaeftigt}
                          onClick={() => void speichern()}
                        >
                          <Save className="size-4" /> Speichern
                        </Button>
                        {FREIGABE_ROLLEN.includes(rolle) && (
                          <Button
                            disabled={beschaeftigt || ohnePreis > 0}
                            onClick={() => void speichern("freigegeben")}
                          >
                            <Check className="size-4" /> Prüfen und freigeben
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden print:hidden">
          <CardHeader>
            <CardTitle className="text-base">Alle Angebote</CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nummer</TableHead>
                <TableHead>Kunde</TableHead>
                <TableHead>Summe</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {liste.map((a) => (
                <TableRow
                  key={a.id}
                  className={`cursor-pointer ${a.id === auswahl?.id ? "bg-muted/60" : ""}`}
                  onClick={() => void navigate({ to: "/buero/angebote", search: { id: a.id } })}
                >
                  <TableCell className="font-medium">{a.nummer}</TableCell>
                  <TableCell className="text-muted-foreground">{a.kundeName || "–"}</TableCell>
                  <TableCell>{euro(a.summeNetto)}</TableCell>
                  <TableCell>
                    <StatusChip status={statusLabel[a.status]} />
                  </TableCell>
                </TableRow>
              ))}
              {!laedt && liste.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-sm text-muted-foreground">
                    Noch keine Angebote.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </>
  );
}
