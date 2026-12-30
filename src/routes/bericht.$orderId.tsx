import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Sparkles, FileDown, Mail, FileText, PenLine, Check, Camera } from "lucide-react";
import { AppShell, Card, SectionTitle } from "@/components/app-shell";
import { useAuftrag, type Order } from "@/platform/data/stammdaten";
import { photosForOrder, subscribePhotos, type SitePhoto } from "@/lib/photo-store";
import { berichtAusProtokollen, type ReportFields } from "@/lib/bericht";
import { voiceLogsForOrder, type VoiceLog } from "@/lib/voice-store";
import { supabase } from "@/integrations/supabase/client";
import { useBetrieb } from "@/platform/auth/auth-context";
import { darfFreigeben } from "@/platform/auth/rollen";

export const Route = createFileRoute("/bericht/$orderId")({
  head: () => ({
    meta: [
      { title: "Automatischer Baustellenbericht | Handschlag mit KI" },
      {
        name: "description",
        content:
          "Die KI kombiniert Sprache, Material, Fotos und Zeiten zu einem fertigen Baustellenbericht mit PDF-, Word- und E-Mail-Export.",
      },
      { property: "og:title", content: "Automatischer Baustellenbericht | Handschlag mit KI" },
      {
        property: "og:description",
        content: "Ein Klick, fertiger Bericht inklusive Fotodokumentation und Unterschrift.",
      },
    ],
  }),
  component: ReportPage,
});

function ReportPage() {
  const { orderId } = Route.useParams();
  const { daten: order, laedt, fehler } = useAuftrag(orderId);
  if (!order) {
    return (
      <AppShell title="Baustellenbericht" back="/auftraege">
        <p className="py-10 text-center text-sm text-muted-foreground">
          {laedt ? "Wird geladen …" : (fehler ?? "Dieser Auftrag wurde nicht gefunden.")}
        </p>
      </AppShell>
    );
  }
  return <ReportView key={order.id} order={order} />;
}

function ReportView({ order }: { order: Order }) {
  const [state, setState] = useState<"idle" | "generating" | "done">("idle");
  const { betriebName, rolle } = useBetrieb();
  const [logs, setLogs] = useState<VoiceLog[]>([]);
  const [quelle, setQuelle] = useState<"protokolle" | "auftrag">("auftrag");
  const [fehler, setFehler] = useState<string | null>(null);
  const [freigabe, setFreigabe] = useState<"offen" | "laeuft" | "erledigt">("offen");
  const darfFreigabe = darfFreigeben(rolle);
  const [editing, setEditing] = useState(false);
  const [photos, setPhotos] = useState<SitePhoto[]>([]);

  useEffect(() => {
    const laden = () =>
      void photosForOrder(order.id)
        .then(setPhotos)
        .catch((e) => console.error("Fotos konnten nicht geladen werden", e));
    laden();
    return subscribePhotos(laden);
  }, [order.id]);

  const [fields, setFields] = useState<ReportFields>({
    project: order.title,
    customer: `${order.customer}, ${order.address}`,
    date: order.date,
    worktime: order.time,
    crew: order.crew.join(", "),
    activities: "",
    materials: order.materials.map((m) => `${m.name} (${m.qty})`).join(" · "),
    issues: "",
    rework: "",
    notes: "",
  });

  const set = (key: keyof ReportFields) => (v: string) => setFields((f) => ({ ...f, [key]: v }));

  async function erstellen() {
    setFehler(null);
    setState("generating");
    try {
      const geladen = await voiceLogsForOrder(order.id);
      const nutzbar = geladen.filter((l) => l.status !== "verworfen");
      setLogs(nutzbar);
      if (nutzbar.length > 0) {
        setFields(berichtAusProtokollen(order, nutzbar));
        setQuelle("protokolle");
        setFreigabe(nutzbar.every((l) => l.status === "freigegeben") ? "erledigt" : "offen");
      } else {
        setQuelle("auftrag");
      }
      setState("done");
    } catch {
      setFehler("Die Sprachprotokolle konnten nicht geladen werden. Bitte erneut versuchen.");
      setState("idle");
    }
  }

  async function freigeben() {
    if (!darfFreigabe || logs.length === 0) return;
    setFehler(null);
    setFreigabe("laeuft");
    const { error } = await supabase
      .from("sprachprotokolle")
      .update({ status: "freigegeben" })
      .in(
        "id",
        logs.map((l) => l.id),
      );
    if (error) {
      setFehler("Die Freigabe ist fehlgeschlagen. Bitte erneut versuchen.");
      setFreigabe("offen");
      return;
    }
    setFreigabe("erledigt");
  }

  return (
    <AppShell
      title="Baustellenbericht"
      subtitle={`${order.nr} · ${order.customer}`}
      back="/auftraege"
    >
      {fehler && (
        <Card className="mb-3 border-destructive/40 text-sm text-muted-foreground">{fehler}</Card>
      )}
      {state !== "done" ? (
        <Card className="space-y-4 py-8 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/12 text-primary">
            <Sparkles className="h-7 w-7" />
          </span>
          <div>
            <p className="font-semibold">Bericht automatisch erstellen</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Die KI kombiniert Sprachprotokolle, Material, Fotos und Zeiten zu einem vollständigen
              Bericht.
            </p>
          </div>
          {state === "generating" ? (
            <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div className="h-full w-2/3 animate-pulse gradient-primary" />
            </div>
          ) : (
            <button
              onClick={() => void erstellen()}
              className="w-full rounded-xl gradient-primary py-4 font-semibold text-primary-foreground shadow-float"
            >
              Bericht erstellen
            </button>
          )}
        </Card>
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {editing
                ? "Bearbeitungsmodus – alle Felder editierbar"
                : quelle === "protokolle"
                  ? `Entwurf aus ${logs.length} Sprachprotokoll${logs.length === 1 ? "" : "en"}`
                  : "Noch keine Sprachprotokolle – nur Auftragsdaten"}
            </p>
            <button
              onClick={() => setEditing((e) => !e)}
              className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold"
            >
              {editing ? <Check className="h-3.5 w-3.5" /> : <PenLine className="h-3.5 w-3.5" />}
              {editing ? "Fertig" : "Bearbeiten"}
            </button>
          </div>

          <Card className="space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <p className="text-sm font-semibold">{betriebName}</p>
                <p className="text-xs text-muted-foreground">Baustellenbericht {order.nr}</p>
              </div>
              <FileText className="h-5 w-5 text-muted-foreground" />
            </div>
            <Row
              label="Projekt"
              value={fields.project}
              editing={editing}
              onChange={set("project")}
            />
            <Row
              label="Kunde"
              value={fields.customer}
              editing={editing}
              onChange={set("customer")}
              multiline
            />
            <Row label="Datum" value={fields.date} editing={editing} onChange={set("date")} />
            <Row
              label="Arbeitszeit"
              value={fields.worktime}
              editing={editing}
              onChange={set("worktime")}
            />
            <Row label="Mitarbeiter" value={fields.crew} editing={editing} onChange={set("crew")} />
            <Row
              label="Tätigkeiten"
              value={fields.activities}
              editing={editing}
              onChange={set("activities")}
              multiline
            />
            <Row
              label="Material"
              value={fields.materials}
              editing={editing}
              onChange={set("materials")}
              multiline
            />
            <Row
              label="Besonderheiten"
              value={fields.issues}
              editing={editing}
              onChange={set("issues")}
              multiline
            />
            <Row
              label="Nacharbeiten"
              value={fields.rework}
              editing={editing}
              onChange={set("rework")}
              multiline
            />
            <Row
              label="Ergänzende Bemerkungen"
              value={fields.notes}
              editing={editing}
              onChange={set("notes")}
              multiline
              placeholder="Freitext ergänzen …"
            />
          </Card>

          <SectionTitle
            action={
              <Link
                to="/foto"
                search={{ orderId: order.id }}
                className="flex items-center gap-1 text-xs font-semibold text-primary"
              >
                <Camera className="h-3.5 w-3.5" /> Foto aufnehmen
              </Link>
            }
          >
            Fotodokumentation
          </SectionTitle>
          <div className="grid grid-cols-3 gap-2">
            {photos.map((p) => (
              <figure key={p.id}>
                <img
                  src={p.url}
                  alt={p.note || `Foto ${p.orderNr}`}
                  className="aspect-square w-full rounded-xl border border-border object-cover"
                />
                {p.note && (
                  <figcaption className="mt-1 truncate text-[10px] text-muted-foreground">
                    {p.note}
                  </figcaption>
                )}
              </figure>
            ))}
            {photos.length === 0 && (
              <p className="col-span-3 text-sm text-muted-foreground">
                Noch keine Fotos zugeordnet.
              </p>
            )}
          </div>

          <SectionTitle>Unterschrift Kunde</SectionTitle>
          <Card className="flex h-28 items-center justify-center border-dashed text-sm text-muted-foreground">
            <PenLine className="mr-2 h-4 w-4" /> Hier unterschreiben
          </Card>

          <SectionTitle>Export</SectionTitle>
          <div className="grid grid-cols-3 gap-3">
            <Export
              icon={<FileDown className="h-5 w-5" />}
              label="PDF / Drucken"
              onClick={() => window.print()}
            />
            <Export icon={<FileText className="h-5 w-5" />} label="Word (folgt)" />
            <Export icon={<Mail className="h-5 w-5" />} label="E-Mail (folgt)" />
          </div>

          <button
            onClick={() => void freigeben()}
            disabled={!darfFreigabe || quelle !== "protokolle" || freigabe !== "offen"}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl gradient-primary py-4 font-semibold text-primary-foreground shadow-float disabled:opacity-50"
          >
            <Check className="h-5 w-5" />
            {freigabe === "erledigt"
              ? "Bericht freigegeben"
              : freigabe === "laeuft"
                ? "Wird freigegeben …"
                : "Bericht freigeben"}
          </button>
          {!darfFreigabe && (
            <p className="mt-2 text-center text-xs text-muted-foreground">
              Freigeben dürfen Bauleitung, Geschäftsführung und Administratoren.
            </p>
          )}
        </>
      )}
    </AppShell>
  );
}

function Row({
  label,
  value,
  editing,
  onChange,
  multiline,
  placeholder,
}: {
  label: string;
  value: string;
  editing: boolean;
  onChange: (v: string) => void;
  multiline?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
      {editing ? (
        multiline ? (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder ?? "—"}
            rows={2}
            className="mt-1 w-full resize-y rounded-lg border border-border bg-card p-2 text-sm outline-none focus:border-primary"
          />
        ) : (
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder ?? "—"}
            className="mt-1 w-full rounded-lg border border-border bg-card p-2 text-sm outline-none focus:border-primary"
          />
        )
      ) : (
        <p className="text-sm">{value || "—"}</p>
      )}
    </div>
  );
}

function Export({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className="card-surface flex flex-col items-center gap-2 py-4 text-xs font-semibold disabled:opacity-50"
    >
      <span className="text-primary">{icon}</span>
      {label}
    </button>
  );
}
