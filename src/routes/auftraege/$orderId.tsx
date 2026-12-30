import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  MapPin,
  Phone,
  Mic,
  Camera,
  QrCode,
  Package,
  FileText,
  Sparkles,
  CheckCircle2,
  Circle,
  Users,
  Clock,
} from "lucide-react";
import { AppShell, Card, Pill, SectionTitle } from "@/components/app-shell";
import { photosForOrder, type SitePhoto } from "@/lib/photo-store";
import {
  aufgabeSetzen,
  statusSetzen,
  statusTone,
  useAuftrag,
  type Order,
  type OrderStatus,
} from "@/platform/data/stammdaten";
import {
  formatDuration,
  formatLocation,
  formatRecordedAt,
  voiceLogsForOrder,
  type VoiceLog,
} from "@/lib/voice-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auftraege/$orderId")({
  head: () => ({
    meta: [
      { title: "Auftragsdetail | Handschlag mit KI" },
      {
        name: "description",
        content:
          "Auftrag mit Zeiten, Material, Fotos, Sprachprotokollen und automatischem KI-Baustellenbericht.",
      },
      { property: "og:title", content: "Auftragsdetail | Handschlag mit KI" },
      {
        property: "og:description",
        content: "Alle Baustellendaten eines Auftrags an einem Ort – inklusive KI-Bericht.",
      },
    ],
  }),
  component: OrderDetail,
});

const tabs = ["Übersicht", "Material", "Fotos", "Dokumentation"] as const;

/** Nächster Arbeitsschritt, den auch Monteure melden dürfen. */
const NAECHSTER: Partial<Record<OrderStatus, OrderStatus>> = {
  Neu: "Unterwegs",
  Geplant: "Unterwegs",
  Unterwegs: "In Arbeit",
  "In Arbeit": "Abgeschlossen",
};

function OrderDetail() {
  const { orderId } = Route.useParams();
  const { daten: order, laedt, fehler, neuLaden } = useAuftrag(orderId);

  if (!order) {
    return (
      <AppShell title="Auftrag" back="/auftraege">
        <p className="py-10 text-center text-sm text-muted-foreground">
          {laedt ? "Wird geladen …" : (fehler ?? "Dieser Auftrag wurde nicht gefunden.")}
        </p>
      </AppShell>
    );
  }
  return <OrderView key={order.id} order={order} neuLaden={neuLaden} />;
}

function OrderView({ order, neuLaden }: { order: Order; neuLaden: () => void }) {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Übersicht");
  const [tasks, setTasks] = useState<Order["tasks"]>(order.tasks);
  const [savedLogs, setSavedLogs] = useState<VoiceLog[]>([]);
  const [fotos, setFotos] = useState<SitePhoto[]>([]);
  const [hinweis, setHinweis] = useState<string | null>(null);

  useEffect(() => {
    void voiceLogsForOrder(order.id)
      .then(setSavedLogs)
      .catch((e) => console.error("Sprachprotokolle konnten nicht geladen werden", e));
    void photosForOrder(order.id)
      .then(setFotos)
      .catch((e) => console.error("Fotos konnten nicht geladen werden", e));
  }, [order.id]);

  async function aufgabeUmschalten(i: number) {
    const t = tasks[i];
    if (!t) return;
    setTasks((prev) => prev.map((x, xi) => (xi === i ? { ...x, done: !x.done } : x)));
    try {
      await aufgabeSetzen(order.id, t.id, !t.done);
    } catch {
      setTasks((prev) => prev.map((x, xi) => (xi === i ? { ...x, done: t.done } : x)));
      setHinweis("Aufgabe konnte nicht gespeichert werden.");
    }
  }

  const naechster = NAECHSTER[order.status];

  async function weiter() {
    if (!naechster) return;
    setHinweis(null);
    try {
      await statusSetzen(order.id, naechster);
      neuLaden();
    } catch {
      setHinweis("Status konnte nicht geändert werden.");
    }
  }

  return (
    <AppShell title={order.nr} subtitle={order.customer} back="/auftraege">
      <Card>
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-semibold leading-tight">{order.title}</h2>
          <Pill className={statusTone(order.status)}>{order.status}</Pill>
        </div>
        <div className="mt-4 space-y-2 text-sm text-muted-foreground">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4" /> {order.address}
          </p>
          <p className="flex items-center gap-2">
            <Phone className="h-4 w-4" /> {order.contact}
          </p>
          <p className="flex items-center gap-2">
            <Clock className="h-4 w-4" /> {order.date} · {order.time}
          </p>
          {order.crew.length > 0 && (
            <p className="flex items-center gap-2">
              <Users className="h-4 w-4" /> {order.crew.join(", ")}
            </p>
          )}
        </div>
        {naechster && (
          <button
            onClick={() => void weiter()}
            className="mt-4 w-full rounded-xl border border-border bg-secondary py-2.5 text-sm font-semibold"
          >
            Status: {naechster}
          </button>
        )}
        {hinweis && <p className="mt-2 text-sm text-destructive">{hinweis}</p>}
      </Card>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Link to="/aufnahme" search={{ orderId: order.id }}>
          <ActionTile icon={<Mic className="h-5 w-5" />} label="Sprachaufnahme" primary />
        </Link>
        <Link to="/foto" search={{ orderId: order.id }}>
          <ActionTile icon={<Camera className="h-5 w-5" />} label="Foto aufnehmen" />
        </Link>
        <Link to="/bericht/$orderId" params={{ orderId: order.id }}>
          <ActionTile icon={<Sparkles className="h-5 w-5" />} label="Bericht erstellen" />
        </Link>
        <Link to="/material">
          <ActionTile icon={<QrCode className="h-5 w-5" />} label="QR / Barcode" />
        </Link>
      </div>

      <div className="mt-6 flex gap-1 rounded-xl bg-secondary p-1">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 rounded-lg py-2 text-xs font-semibold transition-colors",
              tab === t ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Übersicht" && (
        <>
          <SectionTitle>Aufgaben</SectionTitle>
          <Card className="space-y-1 p-2">
            {tasks.length === 0 && (
              <p className="px-2 py-3 text-sm text-muted-foreground">Keine Aufgaben hinterlegt.</p>
            )}
            {tasks.map((t, i) => (
              <button
                key={t.id}
                onClick={() => void aufgabeUmschalten(i)}
                className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left"
              >
                {t.done ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-muted-foreground" />
                )}
                <span className={cn("text-sm", t.done && "text-muted-foreground line-through")}>
                  {t.label}
                </span>
              </button>
            ))}
          </Card>
          <SectionTitle>Zeiterfassung</SectionTitle>
          <Card className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-semibold">{order.hours.toFixed(2)} h</p>
              <p className="text-xs text-muted-foreground">
                Summe der Tätigkeiten aus den Sprachprotokollen
              </p>
            </div>
            <Pill className="bg-primary/12 text-primary">automatisch</Pill>
          </Card>
        </>
      )}

      {tab === "Material" && (
        <>
          <SectionTitle>Verbautes Material</SectionTitle>
          <Card className="divide-y divide-border p-0">
            {order.materials.length === 0 && (
              <p className="p-4 text-sm text-muted-foreground">Kein Material hinterlegt.</p>
            )}
            {order.materials.map((m) => (
              <div key={m.name} className="flex items-center gap-3 p-4">
                <Package className="h-4 w-4 text-muted-foreground" />
                <p className="flex-1 text-sm">{m.name}</p>
                <p className="text-sm font-semibold">{m.qty}</p>
              </div>
            ))}
          </Card>
        </>
      )}

      {tab === "Fotos" && (
        <>
          <SectionTitle>Fotodokumentation ({fotos.length})</SectionTitle>
          <div className="grid grid-cols-3 gap-2">
            {fotos.map((f) => (
              <img
                key={f.id}
                src={f.url}
                alt={f.note || `Foto ${f.orderNr}`}
                className="aspect-square rounded-xl border border-border object-cover"
              />
            ))}
            <Link
              to="/foto"
              search={{ orderId: order.id }}
              className="flex aspect-square items-center justify-center rounded-xl border border-dashed border-border bg-secondary text-muted-foreground"
              aria-label="Foto aufnehmen"
            >
              <Camera className="h-5 w-5" />
            </Link>
          </div>
        </>
      )}

      {tab === "Dokumentation" && (
        <>
          <SectionTitle>Sprachprotokolle</SectionTitle>
          {savedLogs.map((log) => (
            <Card key={log.id} className="mb-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">Aufnahme {formatDuration(log.durationSec)}</p>
                <Pill className="bg-primary/12 text-primary">gespeichert</Pill>
              </div>
              <div className="space-y-1 text-xs text-muted-foreground">
                <p className="flex items-center gap-2">
                  <Users className="h-3.5 w-3.5" /> {log.createdBy}
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5" /> {formatRecordedAt(log.recordedAt)}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5" /> {formatLocation(log.location)}
                </p>
              </div>
              <div className="space-y-1 border-t border-border pt-2">
                {log.activities.map((a, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 text-sm">
                    <span>{a.text}</span>
                    <span className="font-semibold">{a.minutes} Min</span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
          <Card className="space-y-3">
            <p className="text-sm">{savedLogs.length} Aufnahmen · automatisch transkribiert</p>
            <Link
              to="/aufnahme"
              search={{ orderId: order.id }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
            >
              <Mic className="h-4 w-4" /> Neue Aufnahme
            </Link>
          </Card>

          <SectionTitle>Berichte & Dokumente</SectionTitle>
          <Card className="space-y-3">
            <div className="flex items-center gap-3">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <p className="flex-1 text-sm">
                {order.aiReport ? "KI-Baustellenbericht (PDF)" : "Noch kein Bericht"}
              </p>
              <Link
                to="/bericht/$orderId"
                params={{ orderId: order.id }}
                className="text-sm font-semibold text-primary"
              >
                Öffnen
              </Link>
            </div>
          </Card>
        </>
      )}
    </AppShell>
  );
}

function ActionTile({
  icon,
  label,
  primary,
}: {
  icon: React.ReactNode;
  label: string;
  primary?: boolean;
}) {
  return (
    <div
      className={cn(
        "card-surface flex h-24 flex-col justify-between p-4",
        primary && "gradient-primary border-0 text-primary-foreground shadow-float",
      )}
    >
      {icon}
      <p className="text-sm font-semibold">{label}</p>
    </div>
  );
}
