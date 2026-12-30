import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bell,
  Shield,
  Users,
  Languages,
  PenTool,
  Building2,
  Sparkles,
  Inbox,
  FileText,
  CloudOff,
  Map,
} from "lucide-react";
import { AppShell, Card, Pill, SectionTitle } from "@/components/app-shell";
import { ThemeToggle } from "@/components/theme";
import { useAuth, useBetrieb } from "@/platform/auth/auth-context";
import { rollenLabel } from "@/platform/auth/rollen";

export const Route = createFileRoute("/profil")({
  head: () => ({
    meta: [
      { title: "Profil, Rollen & Einstellungen | Handschlag mit KI" },
      {
        name: "description",
        content:
          "Benutzer, Rollen und Rechte, Datenschutz, Firmenlogo, Signaturen, KI-Einstellungen und Roadmap der App.",
      },
      { property: "og:title", content: "Profil, Rollen & Einstellungen | Handschlag mit KI" },
      {
        property: "og:description",
        content: "DSGVO-konform, mehrmandantenfähig, Offline-Modus mit Synchronisation.",
      },
    ],
  }),
  component: ProfilePage,
});

const settings = [
  {
    icon: Users,
    label: "Benutzer & Rollen",
    hint: "Rollen und Datenrechte sind aktiv; Benutzerverwaltung folgt.",
    status: "Teilweise",
  },
  {
    icon: Bell,
    label: "Benachrichtigungen",
    hint: "Push- und E-Mail-Benachrichtigungseinstellungen sind noch nicht verfügbar.",
    status: "Geplant",
  },
  {
    icon: Sparkles,
    label: "KI-Einstellungen",
    hint: "KI-Aufgaben und Provider sind angebunden; ein Einstellungsdialog fehlt.",
    status: "Teilweise",
  },
  {
    icon: PenTool,
    label: "Signaturen",
    hint: "Unterschrift und Briefabschluss lassen sich noch nicht verwalten.",
    status: "Geplant",
  },
  {
    icon: Building2,
    label: "Firmenlogo & Stammdaten",
    hint: "Der Betriebsname wird angezeigt; Logo und Stammdatenformular sind noch nicht angebunden.",
    status: "Teilweise",
  },
  {
    icon: Shield,
    label: "Datenschutz (DSGVO)",
    hint: "TLS und rollenbasierte Datenrechte sind aktiv; Export- und Löschverwaltung fehlt.",
    status: "Teilweise",
  },
  {
    icon: Languages,
    label: "Sprache",
    hint: "Die Oberfläche ist derzeit auf Deutsch verfügbar.",
    status: "Geplant",
  },
];

type Umsetzungsstatus = "Umgesetzt" | "Teilweise" | "Geplant";

const roadmap = [
  {
    phase: "MVP",
    items: [
      { text: "Sprachdokumentation + KI-Strukturierung", status: "Umgesetzt" },
      { text: "Aufträge, Kunden, Material & Fotos", status: "Umgesetzt" },
      { text: "Automatischer Baustellenbericht (PDF)", status: "Umgesetzt" },
      { text: "Anfragen-Klassifizierung & Antwortentwürfe", status: "Umgesetzt" },
    ],
  },
  {
    phase: "Version 2",
    items: [
      { text: "Angebots- & Auftragsgenerator mit Preisdatenbank", status: "Teilweise", detail: "Angebote und Aufträge funktionieren; eine Preisdatenbank fehlt." },
      { text: "Offline-Sync und Foto-Warteschlange", status: "Umgesetzt", detail: "Lokaler Cache und Warteschlange synchronisieren bei Verbindung." },
      { text: "Einsatzplanung & Disposition, Routen", status: "Teilweise", detail: "Termine und CalDAV sind verfügbar; Disposition und Routenplanung fehlen." },
      { text: "Push-Benachrichtigungen, Freigabe-Workflows", status: "Teilweise", detail: "Freigaben sind aktiv; Push-Benachrichtigungen fehlen." },
    ],
  },
  {
    phase: "Enterprise",
    items: [
      { text: "Mehrmandanten-Verwaltung & SSO", status: "Teilweise", detail: "Mandantentrennung und Rollenrechte sind aktiv; Mandantenwechsel und SSO fehlen." },
      { text: "ERP-/DATEV-Schnittstellen, REST-API", status: "Geplant", detail: "Es gibt interne App-APIs, aber noch keine ERP- oder DATEV-Anbindung." },
      { text: "Predictive Maintenance & Ersatzteilprognosen", status: "Geplant" },
      { text: "Auditierbare KI-Protokolle, ISO-/DSGVO-Reporting", status: "Teilweise", detail: "KI-Läufe werden protokolliert; Compliance-Berichte fehlen." },
    ],
  },
];

const statusKlasse: Record<Umsetzungsstatus, string> = {
  Umgesetzt: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  Teilweise: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
  Geplant: "bg-muted text-muted-foreground",
};

function ProfilePage() {
  const { anzeigename, abmelden } = useAuth();
  const { betriebName, rolle } = useBetrieb();
  const initialen =
    anzeigename
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((t) => t[0]?.toUpperCase())
      .join("") || "?";
  return (
    <AppShell title="Profil" subtitle={betriebName} action={<ThemeToggle />}>
      <Card className="flex items-center gap-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-full gradient-primary text-lg font-semibold text-primary-foreground">
          {initialen}
        </span>
        <div>
          <p className="font-semibold">{anzeigename}</p>
          <p className="text-sm text-muted-foreground">{rollenLabel[rolle]}</p>
        </div>
        <button
          onClick={() => void abmelden()}
          className="ml-auto rounded-lg border border-border px-3 py-1.5 text-xs font-semibold"
        >
          Abmelden
        </button>
      </Card>

      <SectionTitle>Schnellzugriff</SectionTitle>
      <div className="grid grid-cols-2 gap-3">
        <Link to="/anfragen">
          <Card className="h-full">
            <Inbox className="h-5 w-5 text-info" />
            <p className="mt-3 text-sm font-semibold">Kundenanfragen</p>
          </Card>
        </Link>
        <Link to="/angebote">
          <Card className="h-full">
            <FileText className="h-5 w-5 text-primary" />
            <p className="mt-3 text-sm font-semibold">Angebote</p>
          </Card>
        </Link>
      </div>

      <SectionTitle>Einstellungen</SectionTitle>
      <Card className="divide-y divide-border p-0">
        {settings.map((s) => (
          <div key={s.label} className="flex items-center gap-3 p-4">
            <s.icon className="h-4 w-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{s.label}</p>
              <p className="text-xs text-muted-foreground">{s.hint}</p>
            </div>
            <Pill className={statusKlasse[s.status as Umsetzungsstatus]}>{s.status}</Pill>
          </div>
        ))}
      </Card>

      <SectionTitle>System</SectionTitle>
      <Card className="space-y-3 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <CloudOff className="h-4 w-4 shrink-0" /> Offline-Cache und Sync-Warteschlange: umgesetzt. KI-Funktionen und die erste Anmeldung brauchen Internet.
        </p>
        <p className="flex items-center gap-2">
          <Shield className="h-4 w-4 shrink-0" /> Verschlüsselte Übertragung und rollenbasierte Datenrechte in Supabase.
        </p>
        <p className="flex items-center gap-2">
          <Map className="h-4 w-4 shrink-0" /> Aktiver Betrieb: {betriebName}
        </p>
      </Card>

      <SectionTitle>Roadmap</SectionTitle>
      <div className="space-y-3">
        {roadmap.map((r) => (
          <Card key={r.phase}>
            <Pill className="bg-primary/12 text-primary">{r.phase}</Pill>
            <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
              {r.items.map((i) => (
                <li key={i.text} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  <span className="min-w-0 flex-1">
                    <span className="block">{i.text}</span>
                    {"detail" in i && i.detail && (
                      <span className="mt-0.5 block text-xs text-muted-foreground/80">{i.detail}</span>
                    )}
                  </span>
                  <Pill className={statusKlasse[i.status as Umsetzungsstatus]}>{i.status}</Pill>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
