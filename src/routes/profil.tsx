import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bell,
  Shield,
  Users,
  Languages,
  PenTool,
  Building2,
  Sparkles,
  ChevronRight,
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
  { icon: Users, label: "Benutzer & Rollen", hint: "Monteur · Bauleiter · Büro · Admin" },
  { icon: Bell, label: "Benachrichtigungen", hint: "Aufträge, Anfragen, KI-Berichte" },
  { icon: Sparkles, label: "KI-Einstellungen", hint: "Sprache, Genauigkeit, Autofreigabe" },
  { icon: PenTool, label: "Signaturen", hint: "Unterschrift & Briefabschluss" },
  { icon: Building2, label: "Firmenlogo & Stammdaten", hint: "Mandant: Berger Haustechnik" },
  { icon: Shield, label: "Datenschutz (DSGVO)", hint: "Verschlüsselung, Löschfristen" },
  { icon: Languages, label: "Sprache", hint: "Deutsch" },
];

const roadmap = [
  {
    phase: "MVP",
    items: [
      "Sprachdokumentation + KI-Strukturierung",
      "Aufträge, Kunden, Material & Fotos",
      "Automatischer Baustellenbericht (PDF)",
      "Anfragen-Klassifizierung & Antwortentwürfe",
    ],
  },
  {
    phase: "Version 2",
    items: [
      "Angebots- & Auftragsgenerator mit Preisdatenbank",
      "Offline-Sync und Foto-Warteschlange",
      "Einsatzplanung & Disposition, Routen",
      "Push-Benachrichtigungen, Freigabe-Workflows",
    ],
  },
  {
    phase: "Enterprise",
    items: [
      "Mehrmandanten-Verwaltung & SSO",
      "ERP-/DATEV-Schnittstellen, REST-API",
      "Predictive Maintenance & Ersatzteilprognosen",
      "Auditierbare KI-Protokolle, ISO-/DSGVO-Reporting",
    ],
  },
];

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
          <button key={s.label} className="flex w-full items-center gap-3 p-4 text-left">
            <s.icon className="h-4 w-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{s.label}</p>
              <p className="truncate text-xs text-muted-foreground">{s.hint}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </button>
        ))}
      </Card>

      <SectionTitle>System</SectionTitle>
      <Card className="space-y-3 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <CloudOff className="h-4 w-4" /> Offline-Modus: geplant (Release 1)
        </p>
        <p className="flex items-center gap-2">
          <Shield className="h-4 w-4" /> Verschlüsselte Übertragung, Daten in Supabase
        </p>
        <p className="flex items-center gap-2">
          <Map className="h-4 w-4" /> Betrieb: {betriebName}
        </p>
      </Card>

      <SectionTitle>Roadmap</SectionTitle>
      <div className="space-y-3">
        {roadmap.map((r) => (
          <Card key={r.phase}>
            <Pill className="bg-primary/12 text-primary">{r.phase}</Pill>
            <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
              {r.items.map((i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {i}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
