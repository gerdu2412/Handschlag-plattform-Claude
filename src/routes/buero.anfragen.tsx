import { useEffect, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Bot,
  CalendarPlus,
  Check,
  Copy,
  FileText,
  Inbox,
  Plus,
  Save,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader, Prio, StatusChip, WorkflowSteps } from "@/modules/buero/components/ui-kit";
import {
  anfrageAktualisieren,
  anfrageAnlegen,
  angebotAnlegen,
  ladeAnfragen,
  terminAnlegen,
  type Anfrage,
  type AnfrageStatus,
  type Eingang,
} from "@/modules/buero/data/store";
import { useAuth, useBetrieb } from "@/platform/auth/auth-context";
import { kundeAnlegen, ladeKundenRoh } from "@/platform/data/stammdaten";
import { MAX_ANFRAGE_ZEICHEN } from "@/platform/ki/buero-aufgaben";
import { kiAufgabe } from "@/platform/ki/client";

export const Route = createFileRoute("/buero/anfragen")({
  head: () => ({
    meta: [
      { title: "Kundenanfragen – Feierabend-Garant" },
      {
        name: "description",
        content: "Eingehende Kundenanfragen mit KI-Zusammenfassung und vorbereiteter Antwort.",
      },
    ],
  }),
  component: Anfragen,
});

const statusLabel: Record<AnfrageStatus, string> = {
  offen: "Offen",
  entwurf: "Entwurf",
  freigegeben: "Geprüft",
  versendet: "Versendet",
  erledigt: "Abgeschlossen",
};

const eingangLabel: Record<Eingang, string> = {
  email: "E-Mail",
  formular: "Kontaktformular",
  telefon: "Telefonnotiz",
  manuell: "Manuell",
};

const BEISPIEL = `Betreff: Heizung ausgefallen

Guten Tag,

seit gestern Abend läuft unsere Gasheizung nicht mehr (Vaillant ecoTEC, ca. 2016), auch kein Warmwasser.
Mehrfamilienhaus Hauptstraße 14, 61348 Bad Homburg. Können Sie kurzfristig jemanden schicken?
Erreichbar unter 06172 123456.

Viele Grüße
Peter Müller`;

function Anfragen() {
  const navigate = useNavigate();
  const { anzeigename } = useAuth();
  const { betriebId, betriebName } = useBetrieb();
  const [liste, setListe] = useState<Anfrage[]>([]);
  const [laedt, setLaedt] = useState(true);
  const [aktivId, setAktivId] = useState<string | null>(null);
  const [antwort, setAntwort] = useState("");
  const [beschaeftigt, setBeschaeftigt] = useState<string | null>(null);

  const [neu, setNeu] = useState(false);
  const [eingang, setEingang] = useState<Eingang>("email");
  const [text, setText] = useState("");

  const aktiv = liste.find((a) => a.id === aktivId) ?? null;

  useEffect(() => {
    void ladeAnfragen()
      .then((l) => {
        setListe(l);
        if (l[0]) {
          setAktivId(l[0].id);
          setAntwort(l[0].antwortEntwurf);
        } else {
          setNeu(true);
        }
      })
      .catch(() => toast.error("Anfragen konnten nicht geladen werden."))
      .finally(() => setLaedt(false));
  }, []);

  const ersetze = (a: Anfrage) => setListe((l) => l.map((x) => (x.id === a.id ? a : x)));

  const waehlen = (a: Anfrage) => {
    setAktivId(a.id);
    setAntwort(a.antwortEntwurf);
  };

  async function erfassen(mitKi: boolean) {
    const t = text.trim();
    if (!t) return;
    setBeschaeftigt("erfassen");
    try {
      let einordnung = null;
      let aiRunId: string | null = null;
      if (mitKi) {
        try {
          const r = await kiAufgabe("classify-inquiry", { text: t });
          einordnung = r.ergebnis;
          aiRunId = r.aiRunId;
        } catch (e) {
          toast.error(
            `${e instanceof Error ? e.message : "KI nicht erreichbar."} Sie können die Anfrage auch ohne KI speichern.`,
          );
          return;
        }
      }
      const a = await anfrageAnlegen(betriebId, eingang, t, einordnung, aiRunId);
      setListe((l) => [a, ...l]);
      waehlen(a);
      setText("");
      setNeu(false);
      toast.success(mitKi ? "Anfrage eingeordnet und gespeichert" : "Anfrage gespeichert");
    } catch {
      toast.error("Die Anfrage konnte nicht gespeichert werden.");
    } finally {
      setBeschaeftigt(null);
    }
  }

  async function antwortEntwerfen() {
    if (!aktiv) return;
    setBeschaeftigt("antwort");
    try {
      const { ergebnis } = await kiAufgabe("draft-reply", {
        text: aktiv.originaltext,
        zusammenfassung: aktiv.zusammenfassung,
        betrieb: betriebName,
        absender: anzeigename,
      });
      setAntwort(ergebnis.antwort);
      ersetze(
        await anfrageAktualisieren(aktiv.id, {
          antwortEntwurf: ergebnis.antwort,
          status: "entwurf",
        }),
      );
      toast.success("Antwortentwurf erstellt – bitte prüfen");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Antwort konnte nicht erstellt werden.");
    } finally {
      setBeschaeftigt(null);
    }
  }

  async function speichern(status?: AnfrageStatus) {
    if (!aktiv) return;
    setBeschaeftigt(status ?? "speichern");
    try {
      ersetze(
        await anfrageAktualisieren(aktiv.id, {
          antwortEntwurf: antwort,
          ...(status
            ? { status }
            : aktiv.status === "offen" && antwort
              ? { status: "entwurf" }
              : {}),
        }),
      );
      toast.success(
        status === "freigegeben"
          ? "Antwort freigegeben"
          : status === "versendet"
            ? "Als versendet markiert"
            : "Entwurf gespeichert",
      );
    } catch {
      toast.error("Speichern fehlgeschlagen.");
    } finally {
      setBeschaeftigt(null);
    }
  }

  async function angebotEntwerfen() {
    if (!aktiv) return;
    setBeschaeftigt("angebot");
    try {
      const { ergebnis, aiRunId } = await kiAufgabe("draft-offer", {
        text: aktiv.originaltext,
        zusammenfassung: aktiv.zusammenfassung,
        kunde: aktiv.kundeName,
      });
      const angebot = await angebotAnlegen(betriebId, aktiv, ergebnis, aiRunId);
      toast.success(`Angebotsentwurf ${angebot.nummer} erstellt`);
      void navigate({ to: "/buero/angebote", search: { id: angebot.id } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Angebot konnte nicht erstellt werden.");
    } finally {
      setBeschaeftigt(null);
    }
  }

  async function terminVorschlagen() {
    if (!aktiv) return;
    setBeschaeftigt("termin");
    try {
      const jetzt = new Date();
      const { ergebnis, aiRunId } = await kiAufgabe("draft-appointment", {
        text: aktiv.originaltext,
        zusammenfassung: aktiv.zusammenfassung,
        heute: jetzt.toLocaleDateString("de-DE", {
          weekday: "long",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }),
      });
      // Ohne Wunschtermin: nächster Werktag 8 Uhr als Platzhalter zum Abstimmen.
      let beginn = ergebnis.wunschtermin ? new Date(ergebnis.wunschtermin) : null;
      if (!beginn || Number.isNaN(beginn.getTime()) || beginn < jetzt) {
        beginn = new Date(jetzt);
        beginn.setDate(beginn.getDate() + 1);
        while (beginn.getDay() === 0 || beginn.getDay() === 6) beginn.setDate(beginn.getDate() + 1);
        beginn.setHours(8, 0, 0, 0);
      }
      const ende = new Date(beginn.getTime() + ergebnis.dauer_minuten * 60_000);
      const termin = await terminAnlegen(
        betriebId,
        {
          anfrageId: aktiv.id,
          titel: ergebnis.titel,
          art: ergebnis.art,
          beginn: beginn.toISOString(),
          ende: ende.toISOString(),
          ort: ergebnis.ort,
          kundeName: aktiv.kundeName,
          zustaendig: "",
          notiz: ergebnis.wunschtermin
            ? ergebnis.notiz
            : [ergebnis.notiz, "Kein Wunschtermin genannt, Uhrzeit ist ein Platzhalter."]
                .filter(Boolean)
                .join(" "),
          status: "vorschlag",
        },
        aiRunId,
      );
      toast.success("Terminvorschlag angelegt");
      void navigate({ to: "/buero/termine", search: { id: termin.id } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Termin konnte nicht vorgeschlagen werden.");
    } finally {
      setBeschaeftigt(null);
    }
  }

  async function kopieren() {
    try {
      await navigator.clipboard.writeText(antwort);
      toast.success("Antwort kopiert");
    } catch {
      toast.error("Kopieren nicht möglich.");
    }
  }

  return (
    <>
      <PageHeader
        title="Kundenanfragen"
        subtitle="Die KI kategorisiert, priorisiert und entwirft Antworten – Sie prüfen und geben frei."
        action={
          <Button onClick={() => setNeu((v) => !v)}>
            <Plus className="size-4" /> Anfrage erfassen
          </Button>
        }
      />

      <Card className="mb-4">
        <CardContent className="py-4">
          <WorkflowSteps
            steps={[
              "Anfrage erfassen",
              "KI ordnet ein",
              "Antwort entworfen",
              "Büro prüft",
              "Freigabe",
              "Versand",
            ]}
          />
        </CardContent>
      </Card>

      {neu && (
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Inbox className="size-4" /> Neue Anfrage
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Eingang:</span>
              {(Object.keys(eingangLabel) as Eingang[]).map((e) => (
                <button
                  key={e}
                  onClick={() => setEingang(e)}
                  className={
                    e === eingang
                      ? "rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground"
                      : "rounded-full border border-border px-3 py-1 text-xs"
                  }
                >
                  {eingangLabel[e]}
                </button>
              ))}
            </div>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={8}
              maxLength={MAX_ANFRAGE_ZEICHEN}
              placeholder="E-Mail, Formulartext oder Telefonnotiz hier einfügen …"
              className="text-sm"
            />
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void erfassen(true)} disabled={!text.trim() || !!beschaeftigt}>
                <Sparkles className="size-4" />
                {beschaeftigt === "erfassen" ? "KI ordnet ein …" : "Mit KI einordnen und speichern"}
              </Button>
              <Button
                variant="secondary"
                onClick={() => void erfassen(false)}
                disabled={!text.trim() || !!beschaeftigt}
              >
                Ohne KI speichern
              </Button>
              {!text && (
                <Button variant="ghost" onClick={() => setText(BEISPIEL)}>
                  Beispieltext einfügen
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 2xl:grid-cols-[1.4fr_1fr]">
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Priorität</TableHead>
                <TableHead>Kunde</TableHead>
                <TableHead>Anliegen</TableHead>
                <TableHead>Kategorie</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {liste.map((a) => (
                <TableRow
                  key={a.id}
                  onClick={() => waehlen(a)}
                  data-state={a.id === aktivId ? "selected" : undefined}
                  className="cursor-pointer"
                >
                  <TableCell>
                    <Prio level={a.prioritaet} />
                  </TableCell>
                  <TableCell className="font-medium">{a.kundeName || "Unbekannt"}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {a.anliegen || a.originaltext.slice(0, 50)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{a.kategorie}</TableCell>
                  <TableCell>
                    <StatusChip status={statusLabel[a.status]} />
                  </TableCell>
                </TableRow>
              ))}
              {!laedt && liste.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-sm text-muted-foreground">
                    Noch keine Anfragen. Erfassen Sie oben die erste Anfrage.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>

        {aktiv && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Bot className="size-4 text-success" /> {aktiv.kundeName || "Anfrage"} ·{" "}
                {eingangLabel[aktiv.eingang]}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {aktiv.zusammenfassung && (
                <div>
                  <p className="mb-1 text-xs font-medium text-muted-foreground uppercase">
                    Zusammenfassung
                  </p>
                  <p className="text-sm">{aktiv.zusammenfassung}</p>
                </div>
              )}
              {(aktiv.erkannteDaten.length > 0 || aktiv.kontakt) && (
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground uppercase">
                    Erkannte Daten
                  </p>
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    {aktiv.kontakt && (
                      <div className="rounded-lg bg-secondary/70 px-3 py-2">
                        <p className="text-[11px] text-muted-foreground">Kontakt</p>
                        <p className="text-sm font-medium">{aktiv.kontakt}</p>
                      </div>
                    )}
                    {aktiv.erkannteDaten.map((d) => (
                      <div key={d.label + d.wert} className="rounded-lg bg-secondary/70 px-3 py-2">
                        <p className="text-[11px] text-muted-foreground">{d.label}</p>
                        <p className="text-sm font-medium">{d.wert}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <KundeZuordnen anfrage={aktiv} onGeaendert={ersetze} />
              <details className="text-sm">
                <summary className="cursor-pointer text-xs font-medium text-muted-foreground uppercase">
                  Originaltext
                </summary>
                <p className="mt-2 whitespace-pre-wrap text-muted-foreground">
                  {aktiv.originaltext}
                </p>
              </details>
              <div>
                <p className="mb-1.5 text-xs font-medium text-muted-foreground uppercase">
                  Antwort
                </p>
                <Textarea
                  value={antwort}
                  onChange={(e) => setAntwort(e.target.value)}
                  rows={9}
                  className="text-sm"
                  disabled={aktiv.status === "freigegeben" || aktiv.status === "versendet"}
                  placeholder="Noch keine Antwort – mit KI entwerfen oder selbst schreiben."
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {(aktiv.status === "offen" || aktiv.status === "entwurf") && (
                  <>
                    <Button onClick={() => void antwortEntwerfen()} disabled={!!beschaeftigt}>
                      <Sparkles className="size-4" />
                      {beschaeftigt === "antwort" ? "KI schreibt …" : "Antwort mit KI entwerfen"}
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => void speichern()}
                      disabled={!!beschaeftigt}
                    >
                      <Save className="size-4" /> Entwurf speichern
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => void speichern("freigegeben")}
                      disabled={!!beschaeftigt || !antwort.trim()}
                    >
                      <Check className="size-4" /> Prüfen und freigeben
                    </Button>
                  </>
                )}
                {aktiv.status === "freigegeben" && (
                  <>
                    <Button onClick={() => void kopieren()}>
                      <Copy className="size-4" /> Antwort kopieren
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => void speichern("versendet")}
                      disabled={!!beschaeftigt}
                    >
                      <Check className="size-4" /> Als versendet markieren
                    </Button>
                  </>
                )}
                <Button
                  variant="secondary"
                  onClick={() => void angebotEntwerfen()}
                  disabled={!!beschaeftigt}
                >
                  <FileText className="size-4" />
                  {beschaeftigt === "angebot" ? "KI erstellt Angebot …" : "Angebot entwerfen"}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => void terminVorschlagen()}
                  disabled={!!beschaeftigt}
                >
                  <CalendarPlus className="size-4" />
                  {beschaeftigt === "termin" ? "KI plant …" : "Termin vorschlagen"}
                </Button>
              </div>
              {aktiv.status === "freigegeben" && (
                <p className="text-xs text-muted-foreground">
                  Der direkte E-Mail-Versand folgt mit der E-Mail-Anbindung. Bis dahin die
                  freigegebene Antwort kopieren und im eigenen Postfach senden.
                </p>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}

/** Anfrage einem Kunden der Plattform zuordnen oder daraus einen neuen Kunden anlegen. */
function KundeZuordnen({
  anfrage,
  onGeaendert,
}: {
  anfrage: Anfrage;
  onGeaendert: (a: Anfrage) => void;
}) {
  const { betriebId } = useBetrieb();
  const [kunden, setKunden] = useState<{ id: string; name: string }[]>([]);
  const [laeuft, setLaeuft] = useState(false);

  useEffect(() => {
    void ladeKundenRoh()
      .then((k) => setKunden(k.map(({ id, name }) => ({ id, name }))))
      .catch(() => setKunden([]));
  }, [anfrage.kundeId]);

  async function zuordnen(kundeId: string | null) {
    setLaeuft(true);
    try {
      onGeaendert(await anfrageAktualisieren(anfrage.id, { kundeId }));
    } catch {
      toast.error("Zuordnung fehlgeschlagen.");
    } finally {
      setLaeuft(false);
    }
  }

  async function neuAnlegen() {
    const daten = (label: string) =>
      anfrage.erkannteDaten.find((d) => d.label.toLowerCase().includes(label))?.wert ?? "";
    const email = /\S+@\S+\.\S+/.exec(anfrage.kontakt)?.[0] ?? "";
    setLaeuft(true);
    try {
      const k = await kundeAnlegen(betriebId, {
        name: anfrage.kundeName.trim(),
        email,
        telefon: email ? "" : anfrage.kontakt,
        adresse: daten("adresse"),
      });
      onGeaendert(await anfrageAktualisieren(anfrage.id, { kundeId: k.id }));
      toast.success(`Kunde ${k.name} angelegt`);
    } catch {
      toast.error("Kunde konnte nicht angelegt werden.");
    } finally {
      setLaeuft(false);
    }
  }

  const name = kunden.find((k) => k.id === anfrage.kundeId)?.name;
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm">
      <span className="text-xs font-medium text-muted-foreground uppercase">Kunde</span>
      <select
        className="h-8 min-w-[180px] flex-1 rounded-md border border-input bg-background px-2 text-sm"
        value={anfrage.kundeId ?? ""}
        disabled={laeuft}
        onChange={(e) => void zuordnen(e.target.value || null)}
        aria-label="Kunde zuordnen"
      >
        <option value="">– nicht zugeordnet –</option>
        {kunden.map((k) => (
          <option key={k.id} value={k.id}>
            {k.name}
          </option>
        ))}
      </select>
      {!anfrage.kundeId && anfrage.kundeName.trim() && (
        <Button size="sm" variant="secondary" disabled={laeuft} onClick={() => void neuAnlegen()}>
          <Plus className="size-3.5" /> „{anfrage.kundeName}“ anlegen
        </Button>
      )}
      {anfrage.kundeId && name && (
        <Link
          to="/kunden/$customerId"
          params={{ customerId: anfrage.kundeId }}
          className="text-xs font-semibold text-primary"
        >
          Kundenakte
        </Link>
      )}
    </div>
  );
}
