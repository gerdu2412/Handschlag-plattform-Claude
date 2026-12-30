import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Mic,
  Camera,
  Clock,
  Package,
  PackageSearch,
  ChevronRight,
  ClipboardList,
  Inbox,
  FileText,
  CheckCircle2,
} from "lucide-react";
import { AppShell, Card, Pill, SectionTitle } from "@/components/app-shell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, useBetrieb } from "@/platform/auth/auth-context";
import { statusTone, useAuftraege } from "@/platform/data/stammdaten";
import {
  formatDuration,
  formatRecordedAt,
  loadVoiceLogs,
  subscribeVoiceLogs,
  type VoiceLog,
} from "@/lib/voice-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Handschlag mit KI – KI-App für Handwerksbetriebe" },
      {
        name: "description",
        content:
          "Mobile App für Monteure und Büro: Sprachdokumentation, KI-Berichte, Aufträge, Kunden und Angebote in einem Tool.",
      },
      { property: "og:title", content: "Handschlag mit KI – KI-App für Handwerksbetriebe" },
      {
        property: "og:description",
        content:
          "Sprachbasierte Baustellendokumentation, automatische Berichte und KI-Angebote für Heizung, Sanitär, Elektro und Anlagenbau.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const [savedVoiceLogs, setSavedVoiceLogs] = useState<VoiceLog[]>([]);

  useEffect(() => {
    const laden = () =>
      void loadVoiceLogs(3)
        .then(setSavedVoiceLogs)
        .catch((e) => console.error("Sprachprotokolle konnten nicht geladen werden", e));
    laden();
    return subscribeVoiceLogs(laden);
  }, []);

  const { anzeigename } = useAuth();
  const { module, rolle } = useBetrieb();
  const { daten: orders, laedt } = useAuftraege();
  const mitBuero = module.includes("buero") && rolle !== "monteur";
  const [buero, setBuero] = useState<{ anfragen: number; angebote: number } | null>(null);

  useEffect(() => {
    if (!mitBuero) return;
    void Promise.all([
      supabase
        .from("anfragen")
        .select("id", { count: "exact", head: true })
        .in("status", ["offen", "entwurf"]),
      supabase
        .from("angebote")
        .select("id", { count: "exact", head: true })
        .in("status", ["entwurf", "geprueft"]),
    ]).then(([a, b]) => setBuero({ anfragen: a.count ?? 0, angebote: b.count ?? 0 }));
  }, [mitBuero]);

  const heuteIso = new Date().toDateString();
  const heutigeLogs = savedVoiceLogs.filter(
    (v) => new Date(v.recordedAt).toDateString() === heuteIso,
  );
  const minutenHeute = heutigeLogs.reduce(
    (s, v) => s + v.activities.reduce((t, a) => t + (a.minutes > 0 ? a.minutes : 0), 0),
    0,
  );
  const vorname = anzeigename.split(/[\s@]/)[0] || "";
  const datum = new Date().toLocaleDateString("de-DE", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const today = orders.filter((o) => o.date === "Heute");
  const openTasks = orders.flatMap((o) =>
    o.tasks.filter((t) => !t.done).map((t) => ({ ...t, order: o })),
  );

  return (
    <AppShell title={vorname ? `Moin, ${vorname}` : "Moin"} subtitle={datum}>
      <div className="grid grid-cols-2 gap-3">
        <Card className="col-span-2 gradient-primary border-0 text-primary-foreground shadow-float">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs/5 opacity-80">Erfasste Tätigkeiten heute</p>
              <p className="text-3xl font-semibold tracking-tight">
                {String(Math.floor(minutenHeute / 60)).padStart(2, "0")}:
                {String(minutenHeute % 60).padStart(2, "0")} h
              </p>
              <p className="mt-1 text-xs opacity-80">
                aus {heutigeLogs.length} Sprachprotokoll{heutigeLogs.length === 1 ? "" : "en"}
              </p>
            </div>
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/15">
              <Clock className="h-7 w-7" />
            </span>
          </div>
        </Card>

        <Link to="/aufnahme" search={{ orderId: undefined }}>
          <Card className="flex h-full flex-col gap-2 border-primary/30">
            <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-destructive text-destructive-foreground">
              <span className="pulse-ring absolute inset-0 rounded-full bg-destructive" />
              <Mic className="relative h-5 w-5" />
            </span>
            <p className="font-semibold">Sprachaufnahme</p>
            <p className="text-xs text-muted-foreground">Zeiten & Tätigkeiten diktieren</p>
          </Card>
        </Link>

        <Link to="/foto" search={{ orderId: undefined }}>
          <Card className="flex h-full flex-col gap-2 border-primary/30">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Camera className="h-5 w-5" />
            </span>
            <p className="font-semibold">Foto aufnehmen</p>
            <p className="text-xs text-muted-foreground">Bild dem Bericht zuordnen</p>
          </Card>
        </Link>

        <StatTile
          to="/auftraege"
          icon={<ClipboardList className="h-5 w-5 text-primary" />}
          value={today.length.toString()}
          label="Aufträge heute"
        />
        <StatTile
          to="/auftraege"
          icon={<CheckCircle2 className="h-5 w-5 text-warning" />}
          value={openTasks.length.toString()}
          label="offene Aufgaben"
        />
        {mitBuero && (
          <>
            <StatTile
              to="/buero/anfragen"
              icon={<Inbox className="h-5 w-5 text-info" />}
              value={buero ? buero.anfragen.toString() : "–"}
              label="offene Anfragen"
            />
            <StatTile
              to="/buero/angebote"
              icon={<FileText className="h-5 w-5 text-accent" />}
              value={buero ? buero.angebote.toString() : "–"}
              label="Angebote in Arbeit"
            />
          </>
        )}
      </div>

      <Link
        to="/materialbedarf"
        className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-4 shadow-sm active:scale-[0.99]"
      >
        <span className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Package className="h-5 w-5 text-primary" />
          </span>
          <span>
            <span className="block text-sm font-semibold">Material</span>
            <span className="block text-xs text-muted-foreground">
              Benötigtes Material für anstehende Aufträge
            </span>
          </span>
        </span>
        <ChevronRight className="h-5 w-5 text-muted-foreground" />
      </Link>

      <Link
        to="/materialabfrage"
        className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-4 shadow-sm active:scale-[0.99]"
      >
        <span className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10">
            <PackageSearch className="h-5 w-5 text-accent" />
          </span>
          <span>
            <span className="block text-sm font-semibold">Materialabfrage</span>
            <span className="block text-xs text-muted-foreground">
              Bestand prüfen · Baumärkte im Umkreis mit Preis
            </span>
          </span>
        </span>
        <ChevronRight className="h-5 w-5 text-muted-foreground" />
      </Link>

      <SectionTitle
        action={
          <Link to="/auftraege" className="text-xs font-semibold text-primary">
            Alle
          </Link>
        }
      >
        Heutige Aufträge
      </SectionTitle>
      <div className="space-y-3">
        {!laedt && today.length === 0 && (
          <Card className="text-sm text-muted-foreground">Heute sind keine Aufträge geplant.</Card>
        )}
        {today.map((o) => (
          <Link key={o.id} to="/auftraege/$orderId" params={{ orderId: o.id }}>
            <Card className="mb-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">
                    {o.nr} · {o.time}
                  </p>
                  <p className="truncate font-semibold">{o.title}</p>
                  <p className="truncate text-sm text-muted-foreground">{o.customer}</p>
                </div>
                <Pill className={statusTone(o.status)}>{o.status}</Pill>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      <SectionTitle>Letzte Sprachaufnahmen</SectionTitle>
      <Card className="divide-y divide-border p-0">
        {savedVoiceLogs.slice(0, 3).map((v) => (
          <Link
            key={v.id}
            to="/auftraege/$orderId"
            params={{ orderId: v.orderId }}
            className="flex items-center gap-3 p-4"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-success/15 text-success">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{v.projectName || v.orderNr}</p>
              <p className="truncate text-xs text-muted-foreground">
                {v.createdBy} · {formatRecordedAt(v.recordedAt)} · {formatDuration(v.durationSec)}
              </p>
            </div>
            <Pill className="bg-success/15 text-success">
              {v.status === "freigegeben" ? "Freigegeben" : "Entwurf"}
            </Pill>
          </Link>
        ))}
        {savedVoiceLogs.length === 0 && (
          <p className="p-4 text-sm text-muted-foreground">Noch keine Sprachaufnahmen.</p>
        )}
      </Card>
    </AppShell>
  );
}

function StatTile({
  to,
  icon,
  value,
  label,
}: {
  to: string;
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <Link to={to}>
      <Card className="h-full">
        {icon}
        <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </Card>
    </Link>
  );
}
