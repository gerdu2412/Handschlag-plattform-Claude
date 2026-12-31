import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { KeyRound, Mail, Plug, PlugZap, Save, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/modules/buero/components/ui-kit";
import { integrationen, mitarbeiter } from "@/modules/buero/data/mock";
import { useBetrieb } from "@/platform/auth/auth-context";
import { kiAufruf } from "@/platform/ki/client";
import {
  POSTFACH_VORLAGEN,
  postfachLaden,
  postfachSpeichern,
  postfachTesten,
  type MailTest,
  type Postfach,
  type PostfachForm,
} from "@/platform/mail/client";

export const Route = createFileRoute("/buero/einstellungen")({
  head: () => ({
    meta: [
      { title: "Einstellungen – Feierabend-Garant" },
      {
        name: "description",
        content: "Firmendaten, Stundensätze, Textbausteine, KI-Provider, Rollen und Integrationen.",
      },
      { property: "og:title", content: "Einstellungen – Feierabend-Garant" },
      {
        property: "og:description",
        content: "Firmendaten, KI-Provider, Rollen und Integrationen verwalten.",
      },
    ],
  }),
  component: Einstellungen,
});

const LEER: PostfachForm = {
  imapHost: "",
  imapPort: 993,
  smtpHost: "",
  smtpPort: 465,
  benutzer: "",
  passwort: "",
  absenderName: "",
  ordner: "INBOX",
  aktiv: true,
  passwortGesetzt: false,
  zuletztAbgerufen: null,
  letzterFehler: null,
  caldavUrl: "",
};

function PostfachEinstellungen() {
  const { betriebId, betriebName, rolle } = useBetrieb();
  const darf = ["administrator", "geschaeftsfuehrer", "buero"].includes(rolle);
  const [form, setForm] = useState<PostfachForm>({ ...LEER, absenderName: betriebName });
  const [info, setInfo] = useState<Postfach | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laeuft, setLaeuft] = useState<"speichern" | "testen" | null>(null);
  const [test, setTest] = useState<MailTest | null>(null);

  useEffect(() => {
    if (!darf) return;
    void postfachLaden(betriebId)
      .then((value) => {
        setInfo(value);
        if (value) setForm({ ...value, passwort: "" });
      })
      .catch((error: unknown) => setFehler(error instanceof Error ? error.message : String(error)));
  }, [betriebId, darf]);

  if (!darf) return null;
  const setze = <K extends keyof PostfachForm>(key: K, value: PostfachForm[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  async function speichern() {
    setLaeuft("speichern");
    try {
      await postfachSpeichern(betriebId, form);
      const saved = await postfachLaden(betriebId);
      setInfo(saved);
      setForm((current) => ({
        ...current,
        passwort: "",
        passwortGesetzt: saved?.passwortGesetzt ?? true,
      }));
      toast.success("Postfach gespeichert");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Speichern fehlgeschlagen.");
    } finally {
      setLaeuft(null);
    }
  }

  async function testen() {
    setLaeuft("testen");
    setTest(null);
    try {
      setTest(await postfachTesten());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Test fehlgeschlagen.");
    } finally {
      setLaeuft(null);
    }
  }

  return (
    <Card className="xl:col-span-2" id="postfach">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Mail className="size-4" /> E-Mail-Postfach und Kalender
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          E-Mails werden beim Öffnen der Kundenanfragen und danach alle fünf Minuten abgerufen.
          Antworten werden erst nach Ihrer Freigabe versendet. CalDAV-Belegungen fließen in
          Terminvorschläge ein; bestätigte Termine können in den Kalender geschrieben werden.
        </p>
        {fehler && <p className="text-sm text-destructive">{fehler}</p>}
        <div className="flex flex-wrap gap-2">
          {Object.entries(POSTFACH_VORLAGEN).map(([name, preset]) => (
            <Button
              key={name}
              size="sm"
              variant="outline"
              onClick={() => {
                const { hinweis, ...values } = preset;
                setForm((current) => ({ ...current, ...values }));
                if (hinweis) toast.info(hinweis);
              }}
            >
              {name}
            </Button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-4">
          <div className="space-y-1.5 sm:col-span-3">
            <Label>IMAP-Server (Abruf)</Label>
            <Input
              value={form.imapHost}
              onChange={(e) => setze("imapHost", e.target.value)}
              placeholder="imap.beispiel.de"
            />
          </div>
          <div className="space-y-1.5">
            <Label>IMAP-Port</Label>
            <Input
              type="number"
              value={form.imapPort}
              onChange={(e) => setze("imapPort", Number(e.target.value) || 993)}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-3">
            <Label>SMTP-Server (Versand, optional)</Label>
            <Input
              value={form.smtpHost}
              onChange={(e) => setze("smtpHost", e.target.value)}
              placeholder="smtp.beispiel.de"
            />
          </div>
          <div className="space-y-1.5">
            <Label>SMTP-Port</Label>
            <Input
              type="number"
              value={form.smtpPort}
              onChange={(e) => setze("smtpPort", Number(e.target.value) || 465)}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>E-Mail-Adresse / Benutzer</Label>
            <Input
              value={form.benutzer}
              onChange={(e) => setze("benutzer", e.target.value)}
              autoComplete="off"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>
              Passwort {info?.passwortGesetzt ? "(gespeichert, leer lassen = behalten)" : ""}
            </Label>
            <Input
              type="password"
              value={form.passwort}
              onChange={(e) => setze("passwort", e.target.value)}
              autoComplete="new-password"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Absendername</Label>
            <Input
              value={form.absenderName}
              onChange={(e) => setze("absenderName", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Postfachordner</Label>
            <Input value={form.ordner} onChange={(e) => setze("ordner", e.target.value)} />
          </div>
          <div className="space-y-1.5 sm:col-span-4">
            <Label>CalDAV-Adresse (optional)</Label>
            <Input
              value={form.caldavUrl}
              onChange={(e) => setze("caldavUrl", e.target.value)}
              placeholder="https://caldav.example.net"
            />
            <p className="text-xs text-muted-foreground">
              Kalenderbelegung wird bei Terminplanung berücksichtigt. Google- und Microsoft-Kalender
              benötigen eigene OAuth-Anbindungen und werden hier nicht unterstützt.
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.aktiv}
              onChange={(e) => setze("aktiv", e.target.checked)}
            />
            Automatischen Abruf aktiv
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => void speichern()}
            disabled={
              !!laeuft ||
              !form.imapHost ||
              !form.benutzer ||
              (!form.passwort && !info?.passwortGesetzt)
            }
          >
            <Save className="size-4" />
            {laeuft === "speichern" ? "Speichert …" : "Speichern"}
          </Button>
          <Button variant="secondary" onClick={() => void testen()} disabled={!!laeuft || !info}>
            <PlugZap className="size-4" />
            {laeuft === "testen" ? "Prüft …" : "Verbindung testen"}
          </Button>
        </div>
        {test && (
          <div className="rounded-lg bg-secondary/70 px-3 py-2 text-sm">
            <p>IMAP: {test.imap}</p>
            <p>SMTP: {test.smtp}</p>
            <p>CalDAV: {test.kalender}</p>
          </div>
        )}
        {info && (
          <p className="text-xs text-muted-foreground">
            {info.zuletztAbgerufen
              ? `Zuletzt abgerufen: ${new Date(info.zuletztAbgerufen).toLocaleString("de-DE")}`
              : "Noch nicht abgerufen."}
            {info.letzterFehler ? ` Letzter Fehler: ${info.letzterFehler}` : ""}
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          Das Postfachpasswort wird nur in der datenbankseitig geschützten Postfachzeile gespeichert
          und über rollenbeschränkte Funktionen an Leitung und Büro ausgegeben.
        </p>
      </CardContent>
    </Card>
  );
}

type KIProviderId = "openai" | "azure" | "anthropic" | "gemini" | "compatible";
type KIProviderForm = {
  id: KIProviderId;
  label: string;
  konfiguriert: boolean;
  basisUrl: string;
  apiKey: string;
  modellText: string;
  modellTranskription: string;
  textAktiv: boolean;
  transkriptionAktiv: boolean;
  schluesselLoeschen: boolean;
};
const KI_PROVIDER_CACHE = "handschlag.ki-provider-status";
const KI_PROVIDER_LABEL: Record<KIProviderId, string> = {
  openai: "OpenAI",
  azure: "Azure OpenAI",
  anthropic: "Anthropic Claude",
  gemini: "Google Gemini",
  compatible: "OpenAI-kompatibel (Lovable, OpenRouter usw.)",
};
const KI_PROVIDER_BASIS: Record<KIProviderId, string> = {
  openai: "https://api.openai.com/v1",
  azure: "",
  anthropic: "https://api.anthropic.com/v1",
  gemini: "https://generativelanguage.googleapis.com/v1beta/openai",
  compatible: "https://ai.gateway.lovable.dev/v1",
};
const KI_PROVIDER_LEER: KIProviderForm[] = (Object.keys(KI_PROVIDER_LABEL) as KIProviderId[]).map(
  (id) => ({
    id,
    label: KI_PROVIDER_LABEL[id],
    konfiguriert: false,
    basisUrl: KI_PROVIDER_BASIS[id],
    apiKey: "",
    modellText: "",
    modellTranskription: "",
    textAktiv: false,
    transkriptionAktiv: false,
    schluesselLoeschen: false,
  }),
);
type KIProviderAntwort = {
  anbieter: (Omit<KIProviderForm, "apiKey" | "schluesselLoeschen" | "label"> & {
    id: KIProviderId;
  })[];
};

function KIAnbieterEinstellungen() {
  const [anbieter, setAnbieter] = useState<KIProviderForm[]>(KI_PROVIDER_LEER);
  const [textId, setTextId] = useState<KIProviderId>("compatible");
  const [spracheId, setSpracheId] = useState<KIProviderId>("compatible");
  const [status, setStatus] = useState<string | null>(null);
  const [laeuft, setLaeuft] = useState(false);

  useEffect(() => {
    let aktiv = true;
    void kiAufruf<KIProviderAntwort>("/api/ki-einstellungen", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ aktion: "laden" }),
    })
      .then((result) => {
        if (!aktiv) return;
        const merged = KI_PROVIDER_LEER.map((empty) => ({
          ...empty,
          ...result.anbieter.find((item) => item.id === empty.id),
        }));
        setAnbieter(merged);
        setTextId(result.anbieter.find((x) => x.textAktiv)?.id ?? "compatible");
        setSpracheId(result.anbieter.find((x) => x.transkriptionAktiv)?.id ?? "compatible");
        window.localStorage.setItem(
          KI_PROVIDER_CACHE,
          JSON.stringify({
            anbieter: merged.map(({ apiKey: _key, schluesselLoeschen: _clear, ...safe }) => safe),
          }),
        );
        setStatus(null);
      })
      .catch((error: unknown) => {
        if (!aktiv) return;
        try {
          const cached = JSON.parse(window.localStorage.getItem(KI_PROVIDER_CACHE) ?? "null") as {
            anbieter?: KIProviderForm[];
          } | null;
          if (cached?.anbieter) {
            setAnbieter(
              KI_PROVIDER_LEER.map((empty) => ({
                ...empty,
                ...cached.anbieter?.find((item) => item.id === empty.id),
                apiKey: "",
                schluesselLoeschen: false,
              })),
            );
            setStatus(
              "Offline: gespeicherte Anbieterwahl angezeigt. API-Schlüssel können erst mit Internetzugriff geändert werden.",
            );
          } else {
            setStatus(
              error instanceof Error
                ? error.message
                : "KI-Einstellungen sind offline nicht geladen.",
            );
          }
        } catch {
          setStatus("KI-Einstellungen sind offline nicht geladen.");
        }
      });
    return () => {
      aktiv = false;
    };
  }, []);

  const update = (id: KIProviderId, patch: Partial<KIProviderForm>) =>
    setAnbieter((current) => current.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  async function speichern() {
    setLaeuft(true);
    setStatus(null);
    try {
      await kiAufruf<{ ok: true }>("/api/ki-einstellungen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          aktion: "speichern",
          anbieter: anbieter.map((p) => ({
            id: p.id,
            apiKey: p.apiKey,
            schluesselLoeschen: p.schluesselLoeschen,
            basisUrl: p.basisUrl,
            modellText: p.modellText,
            modellTranskription: p.modellTranskription,
            textAktiv: p.id === textId,
            transkriptionAktiv: p.id === spracheId,
          })),
        }),
      });
      const updated = anbieter.map((p) => ({
        ...p,
        konfiguriert: p.schluesselLoeschen ? false : p.konfiguriert || Boolean(p.apiKey.trim()),
        apiKey: "",
        schluesselLoeschen: false,
      }));
      setAnbieter(updated);
      window.localStorage.setItem(
        KI_PROVIDER_CACHE,
        JSON.stringify({
          anbieter: updated.map(({ apiKey: _key, schluesselLoeschen: _clear, ...safe }) => safe),
        }),
      );
      setStatus("KI-Anbieter gespeichert. Der Schlüssel wird serverseitig verwahrt.");
      toast.success("KI-Anbieter gespeichert");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "KI-Anbieter konnten nicht gespeichert werden.";
      setStatus(message);
      toast.error(message);
    } finally {
      setLaeuft(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Schlüssel pro Anbieter getrennt speichern. Der Schlüssel wird nach dem Speichern nie wieder
        an den Browser zurückgegeben. Textaufgaben und Sprachtranskription können unterschiedliche
        Anbieter verwenden.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Text-KI</Label>
          <select
            className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
            value={textId}
            onChange={(e) => setTextId(e.target.value as KIProviderId)}
          >
            {anbieter.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
                {p.konfiguriert ? " · Schlüssel gesetzt" : ""}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label>Transkription</Label>
          <select
            className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
            value={spracheId}
            onChange={(e) => setSpracheId(e.target.value as KIProviderId)}
          >
            {anbieter
              .filter((p) => ["openai", "azure", "compatible"].includes(p.id))
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                  {p.konfiguriert ? " · Schlüssel gesetzt" : ""}
                </option>
              ))}
          </select>
        </div>
      </div>
      <div className="grid gap-3 xl:grid-cols-2">
        {anbieter.map((p) => (
          <div key={p.id} className="space-y-2 rounded-xl border border-border p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold">{p.label}</p>
              <span
                className={`text-xs ${p.konfiguriert ? "text-emerald-700" : "text-muted-foreground"}`}
              >
                {p.konfiguriert ? "Schlüssel gespeichert" : "Kein Schlüssel gespeichert"}
              </span>
            </div>
            <Input
              type="password"
              autoComplete="new-password"
              value={p.apiKey}
              onChange={(e) => update(p.id, { apiKey: e.target.value, schluesselLoeschen: false })}
              placeholder={
                p.konfiguriert
                  ? "Leer lassen, um gespeicherten Schlüssel zu behalten"
                  : "API-Schlüssel"
              }
            />
            {p.konfiguriert && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() =>
                  update(p.id, { apiKey: "", schluesselLoeschen: !p.schluesselLoeschen })
                }
              >
                <Trash2 className="size-3.5" />
                {p.schluesselLoeschen
                  ? "Schlüssellöschung abbrechen"
                  : "Gespeicherten Schlüssel löschen"}
              </Button>
            )}
            <Input
              value={p.basisUrl}
              onChange={(e) => update(p.id, { basisUrl: e.target.value })}
              placeholder={p.id === "azure" ? "Azure URL inkl. Deployment" : "Basis-URL"}
            />
            <Input
              value={p.modellText}
              onChange={(e) => update(p.id, { modellText: e.target.value })}
              placeholder="Textmodell, z. B. gpt-4.1-mini"
            />
            {["openai", "azure", "compatible"].includes(p.id) && (
              <Input
                value={p.modellTranskription}
                onChange={(e) => update(p.id, { modellTranskription: e.target.value })}
                placeholder="Transkriptionsmodell, z. B. gpt-4o-mini-transcribe"
              />
            )}
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        KI-Aufrufe benötigen Internet. Aufträge, Notizen und unterstützte Änderungen können offline
        lokal erfasst und bei der nächsten Verbindung abgeglichen werden. API-Schlüssel lassen sich
        nur online ändern.
      </p>
      {status && <p className="text-sm text-muted-foreground">{status}</p>}
      <Button disabled={laeuft} onClick={() => void speichern()}>
        <KeyRound className="size-4" />
        {laeuft ? "Speichert …" : "Anbieter und Schlüssel speichern"}
      </Button>
    </div>
  );
}

function Einstellungen() {
  return (
    <>
      <PageHeader title="Einstellungen" subtitle="Betrieb, KI und Schnittstellen konfigurieren." />

      <div className="grid gap-4 xl:grid-cols-2">
        <PostfachEinstellungen />
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Firmendaten</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2 flex items-center gap-4">
              <span className="flex size-14 items-center justify-center rounded-xl bg-primary text-lg font-semibold text-primary-foreground">
                KH
              </span>
              <Button variant="secondary" size="sm">
                Logo hochladen
              </Button>
            </div>
            <div className="space-y-1.5">
              <Label>Firmenname</Label>
              <Input defaultValue="Krüger Haustechnik GmbH" />
            </div>
            <div className="space-y-1.5">
              <Label>E-Mail</Label>
              <Input defaultValue="buero@krueger-haustechnik.de" />
            </div>
            <div className="space-y-1.5">
              <Label>Stundensatz Monteur</Label>
              <Input defaultValue="68 €" />
            </div>
            <div className="space-y-1.5">
              <Label>Stundensatz Meister</Label>
              <Input defaultValue="89 €" />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Textbaustein Angebot</Label>
              <Textarea
                rows={3}
                defaultValue="Vielen Dank für Ihre Anfrage. Gerne unterbreiten wir Ihnen folgendes Angebot …"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="size-4" /> KI-Provider &amp; Rollen
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <KIAnbieterEinstellungen />
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mitarbeiter</TableHead>
                  <TableHead>Rolle</TableHead>
                  <TableHead>Sichtbare Module</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mitarbeiter.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="font-medium">{m.name}</TableCell>
                    <TableCell className="text-muted-foreground">{m.rolle}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {m.rolle === "Meister"
                        ? "Anfragen, Angebote, Termine"
                        : m.rolle === "Büro"
                          ? "Anfragen, Dokumente, Rechnungen"
                          : "Alle Module"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Plug className="size-4" /> Integrationen
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {integrationen.map((i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-xl border border-border p-3.5"
              >
                <div>
                  <p className="text-sm font-medium">{i}</p>
                  <p className="text-xs text-muted-foreground">nicht verbunden</p>
                </div>
                <Button size="sm" variant="secondary" className="h-7 text-xs">
                  Verbinden
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
