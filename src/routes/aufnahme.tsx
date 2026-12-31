import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  Mic,
  Pause,
  Square,
  Sparkles,
  Check,
  Play,
  AlertTriangle,
  MapPin,
  Clock,
  User,
} from "lucide-react";
import { AppShell, Card, Pill, SectionTitle } from "@/components/app-shell";
import { MicRecorder } from "@/lib/audio-recorder";
import { useAuftraege } from "@/platform/data/stammdaten";
import { useAuth, useBetrieb } from "@/platform/auth/auth-context";
import { kiAufruf } from "@/platform/ki/client";
import { aufnahmeVormerken } from "@/platform/offline/aufnahmen";
import { OfflineFehler } from "@/platform/offline/zustand";
import {
  captureLocation,
  formatDuration,
  formatLocation,
  formatRecordedAt,
  auswertungAusKi,
  parseMinutes,
  leereAuswertung,
  saveVoiceLog,
  type Auswertung,
  type ActivityEntry,
  type GeoPoint,
} from "@/lib/voice-store";

export const Route = createFileRoute("/aufnahme")({
  validateSearch: (search: Record<string, unknown>) => ({
    orderId: typeof search["orderId"] === "string" ? search["orderId"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Sprachbasierte Baustellendokumentation | Handschlag mit KI" },
      {
        name: "description",
        content:
          "Arbeitszeiten, Tätigkeiten und Besonderheiten einfach diktieren – die KI transkribiert und strukturiert automatisch.",
      },
      {
        property: "og:title",
        content: "Sprachbasierte Baustellendokumentation | Handschlag mit KI",
      },
      {
        property: "og:description",
        content: "Nie wieder Berichte nach Feierabend: Aufnahme starten, KI erledigt den Rest.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VoicePage,
});

type Phase = "idle" | "recording" | "paused" | "analyzing" | "review" | "result";

type Extraction = Auswertung;

const emptyExtraction: Extraction = leereAuswertung;

function VoicePage() {
  const { anzeigename: creatorName } = useAuth();
  const { betriebId } = useBetrieb();
  const { orderId: initialOrderId } = Route.useSearch();
  const navigate = useNavigate();
  const { daten: orders, laedt: auftraegeLaden } = useAuftraege();
  const [orderId, setOrderId] = useState(initialOrderId ?? "");
  useEffect(() => {
    if (!orderId && orders[0]) setOrderId(orders[0].id);
  }, [orderId, orders]);
  const order = orders.find((o) => o.id === orderId);

  const [phase, setPhase] = useState<Phase>("idle");
  const [ticks, setTicks] = useState(0);
  const [level, setLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [transcript, setTranscript] = useState("");
  const [extraction, setExtraction] = useState<Extraction>(emptyExtraction);
  const [recordedAt, setRecordedAt] = useState<string>("");
  const [durationSec, setDurationSec] = useState(0);
  const [location, setLocation] = useState<GeoPoint | null>(null);
  const [locationState, setLocationState] = useState<"idle" | "pending" | "ok" | "denied">("idle");
  const [durationPrompt, setDurationPrompt] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  /** Aufnahme, deren Analyse fehlgeschlagen ist – für "Erneut versuchen". */
  const [pendingBlob, setPendingBlob] = useState<Blob | null>(null);
  /** Auswertung scheiterte an fehlender Internetverbindung. */
  const [ohneNetz, setOhneNetz] = useState(false);
  const [aiRunId, setAiRunId] = useState<string | null>(null);
  const recorder = useRef<MicRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (phase === "recording") {
      timer.current = setInterval(() => {
        setTicks((s) => s + 1);
        setLevel(recorder.current?.level ?? 0);
      }, 250);
    }
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [phase]);

  useEffect(() => {
    return () => {
      void recorder.current?.stop().catch(() => undefined);
    };
  }, []);

  const elapsed = Math.floor(ticks / 4);
  const mmss = formatDuration(elapsed);
  const missingDurations = extraction.activities.filter((a) => a.minutes <= 0).length;

  async function startRecording() {
    setError(null);
    const rec = new MicRecorder();
    try {
      await rec.start();
    } catch {
      setError(
        "Kein Zugriff auf das Mikrofon. Bitte die Berechtigung im Browser bzw. in den Geräteeinstellungen erlauben.",
      );
      return;
    }
    recorder.current = rec;
    setTicks(0);
    setTranscript("");
    setExtraction(emptyExtraction);
    setSaved(false);
    setPendingBlob(null);
    setAiRunId(null);
    setDurationPrompt(false);
    setRecordedAt(new Date().toISOString());
    setLocation(null);
    setLocationState("pending");
    void captureLocation().then((loc) => {
      setLocation(loc);
      setLocationState(loc ? "ok" : "denied");
    });
    setPhase("recording");
  }

  async function stopRecording() {
    const rec = recorder.current;
    if (!rec) return;
    setPhase("analyzing");
    setStatus("Audio wird verarbeitet …");
    setDurationSec(elapsed);
    let blob: Blob;
    try {
      blob = await rec.stop();
    } catch {
      setError("Die Aufnahme konnte nicht beendet werden. Bitte erneut aufnehmen.");
      setPhase("idle");
      setStatus("");
      return;
    } finally {
      recorder.current = null;
    }
    if (blob.size < 4096) {
      setError(
        "Die Aufnahme war zu kurz oder es wurde nichts aufgezeichnet. Bitte erneut sprechen.",
      );
      setPhase("idle");
      setTicks(0);
      return;
    }
    setPendingBlob(blob);
    await analyze(blob, "");
  }

  /**
   * Transkribiert und strukturiert die Aufnahme. Bei einem Fehler bleiben
   * Aufnahme und ggf. Transkript erhalten, damit "Erneut versuchen" ohne
   * neues Einsprechen möglich ist.
   */
  async function analyze(blob: Blob, knownTranscript: string) {
    setError(null);
    setPhase("analyzing");
    try {
      let text = knownTranscript;
      if (!text) {
        setStatus("Sprache wird transkribiert …");
        const form = new FormData();
        form.append("file", blob, "recording.wav");
        const tData = await kiAufruf<{ text?: string }>("/api/transcribe", {
          method: "POST",
          body: form,
        });
        text = (tData.text ?? "").trim();
        if (!text) throw new Error("Es wurde keine Sprache erkannt. Bitte erneut aufnehmen.");
        setTranscript(text);
      }

      setStatus("KI strukturiert die Angaben …");
      if (!knownTranscript) {
        setPendingBlob(blob);
        setPhase("review");
        return;
      }

      const eData = await kiAufruf<Record<string, unknown> & { aiRunId?: string | null }>(
        "/api/extract",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        },
      );
      setAiRunId(eData.aiRunId ?? null);
      setPendingBlob(null);
      setExtraction(auswertungAusKi(eData));
      setPhase("result");
    } catch (e) {
      setOhneNetz(e instanceof OfflineFehler);
      setError(
        e instanceof OfflineFehler
          ? "Keine Internetverbindung. Sie können die Aufnahme speichern – die KI wertet sie automatisch aus, sobald wieder Internet da ist."
          : e instanceof Error
            ? e.message
            : "Unbekannter Fehler.",
      );
      setPendingBlob(blob);
      setPhase("idle");
    } finally {
      setStatus("");
    }
  }

  function togglePause() {
    if (phase === "paused") {
      recorder.current?.resume();
      setPhase("recording");
    } else {
      recorder.current?.pause();
      setPhase("paused");
    }
  }

  async function spaeterAuswerten() {
    if (!pendingBlob || !order) {
      setError("Bitte zuerst einen Auftrag wählen.");
      return;
    }
    try {
      await aufnahmeVormerken({
        audio: pendingBlob,
        betriebId,
        orderId: order.id,
        orderNr: order.nr,
        projectName: `${order.nr} · ${order.title}`,
        createdBy: creatorName,
        recordedAt: recordedAt || new Date().toISOString(),
        durationSec,
        location,
        transcript,
      });
    } catch {
      setError("Die Aufnahme konnte lokal nicht gespeichert werden.");
      return;
    }
    setPendingBlob(null);
    setSaved(true);
    void navigate({ to: "/" });
  }

  async function handleSave() {
    if (saving) return;
    setError(null);
    if (extraction.activities.length === 0) {
      setError("Es wurde keine Tätigkeit erkannt – bitte mindestens eine Tätigkeit ergänzen.");
      return;
    }
    if (missingDurations > 0) {
      setDurationPrompt(true);
      return;
    }
    if (!order) {
      setError("Bitte zuerst einen Auftrag wählen.");
      return;
    }
    setSaving(true);
    try {
      await saveVoiceLog(betriebId, {
        aiRunId,
        orderId: order.id,
        orderNr: order.nr,
        projectName: `${order.nr} · ${order.title}`,
        createdBy: creatorName,
        recordedAt: recordedAt || new Date().toISOString(),
        durationSec,
        location,
        transcript,
        start: extraction.start,
        end: extraction.end,
        pause: extraction.pause,
        weather: extraction.weather,
        crew: extraction.crew,
        activities: extraction.activities,
        materials: extraction.materials,
        issues: extraction.issues,
        rework: extraction.rework,
      });
    } catch {
      setError(
        "Speichern fehlgeschlagen. Die Angaben bleiben erhalten – bitte Verbindung prüfen und erneut speichern.",
      );
      return;
    } finally {
      setSaving(false);
    }
    setSaved(true);
    void navigate({ to: "/" });
  }

  return (
    <AppShell
      title="Sprachaufnahme"
      subtitle={order ? `${order.nr} · ${order.title}` : auftraegeLaden ? "" : "Kein Auftrag"}
      back="/"
    >
      {error && (
        <Card className="mb-3 flex items-start gap-2 border-destructive/40 text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <div className="flex-1 space-y-2">
            <p className="text-muted-foreground">{error}</p>
            {pendingBlob && phase === "idle" && (
              <button
                type="button"
                onClick={() => void analyze(pendingBlob, transcript)}
                className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold"
              >
                Erneut versuchen, ohne neu aufzunehmen
              </button>
            )}
            {pendingBlob && phase === "idle" && ohneNetz && (
              <button
                type="button"
                onClick={() => void spaeterAuswerten()}
                className="ml-2 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
              >
                Aufnahme speichern, später auswerten
              </button>
            )}
          </div>
        </Card>
      )}

      <Card className="space-y-3">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Auftrag</p>
          <select
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-card px-2 py-2 text-base font-semibold outline-none"
          >
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.nr} · {o.title}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-1.5 text-xs text-muted-foreground">
          <p className="flex items-center gap-2">
            <User className="h-3.5 w-3.5" /> Ersteller: {creatorName}
          </p>
          <p className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5" />
            Aufnahmezeit:{" "}
            {recordedAt ? formatRecordedAt(recordedAt) : "wird beim Start automatisch erfasst"}
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5" />
            Standort:{" "}
            {locationState === "pending"
              ? "wird ermittelt …"
              : locationState === "denied"
                ? "nicht freigegeben"
                : locationState === "ok"
                  ? formatLocation(location)
                  : "wird beim Start automatisch erfasst"}
          </p>
        </div>
      </Card>

      {phase !== "result" && (
        <Card className="mt-3 flex flex-col items-center gap-6 py-10">
          <p className="font-mono text-5xl font-semibold tracking-tight">{mmss}</p>
          <p className="text-sm text-muted-foreground">
            {phase === "idle" && "Bereit – einfach frei sprechen"}
            {phase === "recording" && "Aufnahme läuft …"}
            {phase === "paused" && "Pausiert"}
            {phase === "analyzing" && (status || "KI transkribiert und analysiert …")}
          </p>

          {phase === "analyzing" ? (
            <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div className="h-full w-1/2 animate-pulse gradient-primary" />
            </div>
          ) : (
            <div className="flex items-center gap-5">
              {(phase === "recording" || phase === "paused") && (
                <button
                  onClick={togglePause}
                  className="flex h-14 w-14 items-center justify-center rounded-full border border-border bg-card"
                  aria-label="Pause"
                >
                  {phase === "paused" ? (
                    <Play className="h-6 w-6" />
                  ) : (
                    <Pause className="h-6 w-6" />
                  )}
                </button>
              )}
              {(phase === "idle" || phase === "recording" || phase === "paused") && (
                <button
                  onClick={() => void (phase === "idle" ? startRecording() : stopRecording())}
                  className="relative flex h-24 w-24 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-float"
                  aria-label={phase === "idle" ? "Aufnahme starten" : "Aufnahme stoppen"}
                >
                  {phase === "recording" && (
                    <span
                      className="absolute inset-0 rounded-full bg-destructive/60"
                      style={{ transform: `scale(${1 + Math.min(level, 1) * 0.5})` }}
                    />
                  )}
                  {phase === "idle" ? (
                    <Mic className="relative h-10 w-10" />
                  ) : (
                    <Square className="relative h-9 w-9" />
                  )}
                </button>
              )}
            </div>
          )}
          <p className="text-center text-xs text-muted-foreground">
            Aufnahme läuft direkt auf dem Gerät · Transkription per KI
          </p>
        </Card>
      )}

      {phase === "review" && (
        <Card className="mt-3 space-y-3">
          <label
            htmlFor="voice-transcript"
            className="text-xs font-semibold uppercase tracking-wider text-primary"
          >
            Transkript prüfen und bearbeiten
          </label>
          <textarea
            id="voice-transcript"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={7}
            className="w-full resize-y rounded-lg border border-border bg-card p-3 text-sm leading-relaxed outline-none focus:border-primary"
            placeholder="Die deutsche Übersetzung erscheint hier"
          />
          <button
            type="button"
            disabled={!transcript.trim()}
            onClick={() => pendingBlob && void analyze(pendingBlob, transcript.trim())}
            className="w-full rounded-xl gradient-primary py-3 font-semibold text-primary-foreground disabled:opacity-50"
          >
            Angaben aus Transkript erkennen
          </button>
        </Card>
      )}

      {phase === "result" && (
        <>
          <Card className="mt-3">
            <div className="flex items-center gap-2 text-primary">
              <Sparkles className="h-4 w-4" />
              <p className="text-xs font-semibold uppercase tracking-wider">Transkript</p>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{transcript}</p>
            <p className="mt-3 text-xs text-muted-foreground">
              Länge der Aufnahme: {formatDuration(durationSec)}
            </p>
          </Card>

          <SectionTitle>Automatisch erkannt</SectionTitle>
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Arbeitsbeginn"
              value={extraction.start}
              onChange={(v) => setExtraction((e) => ({ ...e, start: v }))}
            />
            <Field
              label="Arbeitsende"
              value={extraction.end}
              onChange={(v) => setExtraction((e) => ({ ...e, end: v }))}
            />
            <Field
              label="Pause"
              value={extraction.pause}
              onChange={(v) => setExtraction((e) => ({ ...e, pause: v }))}
            />
            <Field
              label="Wetter"
              value={extraction.weather}
              onChange={(v) => setExtraction((e) => ({ ...e, weather: v }))}
            />
          </div>

          <SectionTitle action={<Pill className="bg-primary/12 text-primary">KI</Pill>}>
            Tätigkeiten & Dauer
          </SectionTitle>
          {durationPrompt && missingDurations > 0 && (
            <Card className="mb-3 flex items-start gap-2 border-destructive/40 text-sm">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              <p className="text-muted-foreground">
                Für {missingDurations}{" "}
                {missingDurations === 1 ? "Tätigkeit fehlt" : "Tätigkeiten fehlt"} die Dauer. Bitte
                die Minuten eintragen, dann speichern.
              </p>
            </Card>
          )}
          <Card className="space-y-3">
            {extraction.activities.length === 0 && (
              <p className="text-sm text-muted-foreground">Nichts erkannt</p>
            )}
            {extraction.activities.map((a, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <input
                  value={a.text}
                  onChange={(e) =>
                    setExtraction((prev) => ({
                      ...prev,
                      activities: prev.activities.map((x, xi) =>
                        xi === i ? { ...x, text: e.target.value } : x,
                      ),
                    }))
                  }
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                />
                <input
                  type="number"
                  min={0}
                  inputMode="decimal"
                  value={a.minutes || ""}
                  placeholder="Min"
                  aria-label={`Dauer in Minuten für ${a.text}`}
                  onChange={(e) =>
                    setExtraction((prev) => ({
                      ...prev,
                      activities: prev.activities.map((x, xi) =>
                        xi === i ? { ...x, minutes: parseMinutes(e.target.value) } : x,
                      ),
                    }))
                  }
                  className={`w-20 rounded-lg border bg-card px-2 py-1.5 text-right text-sm outline-none ${
                    a.minutes > 0 ? "border-border" : "border-destructive/60"
                  }`}
                />
                <span className="text-xs text-muted-foreground">Min</span>
              </div>
            ))}
            <button
              onClick={() =>
                setExtraction((prev) => ({
                  ...prev,
                  activities: [...prev.activities, { text: "Neue Tätigkeit", minutes: 0 }],
                }))
              }
              className="text-sm font-semibold text-primary"
            >
              + Tätigkeit ergänzen
            </button>
          </Card>

          <ListCard
            title="Eingesetzte Mitarbeiter"
            items={extraction.crew}
            onChange={(v) => setExtraction((e) => ({ ...e, crew: v }))}
          />
          <ListCard
            title="Material"
            items={extraction.materials}
            onChange={(v) => setExtraction((e) => ({ ...e, materials: v }))}
          />
          <ListCard
            title="Besonderheiten / Probleme"
            items={extraction.issues}
            onChange={(v) => setExtraction((e) => ({ ...e, issues: v }))}
          />
          <ListCard
            title="Nacharbeiten"
            items={extraction.rework}
            onChange={(v) => setExtraction((e) => ({ ...e, rework: v }))}
          />

          <div className="mt-6 space-y-3">
            <Card>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Projekt / Auftrag zuordnen
              </p>
              <select
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-card px-2 py-2 text-base font-semibold outline-none"
              >
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.nr} · {o.title}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-muted-foreground">{order?.customer}</p>
            </Card>
            <button
              onClick={() => void handleSave()}
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-xl gradient-primary py-4 font-semibold text-primary-foreground shadow-float"
            >
              <Check className="h-5 w-5" />
              {saved
                ? "Gespeichert"
                : saving
                  ? "Wird gespeichert …"
                  : order
                    ? `Zu ${order.nr} speichern`
                    : "Speichern"}
            </button>
            <button
              onClick={() => {
                setPhase("idle");
                setTicks(0);
                setTranscript("");
                setExtraction(emptyExtraction);
                setDurationPrompt(false);
                setSaved(false);
              }}
              className="w-full rounded-xl border border-border bg-card py-4 text-sm font-semibold"
            >
              Neue Aufnahme
            </button>
          </div>
        </>
      )}
    </AppShell>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Card>
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="—"
        className="mt-1 w-full bg-transparent text-base font-semibold outline-none"
      />
    </Card>
  );
}

function ListCard({
  title,
  items,
  onChange,
}: {
  title: string;
  items: string[];
  onChange: (v: string[]) => void;
}) {
  return (
    <>
      <SectionTitle action={<Pill className="bg-primary/12 text-primary">KI</Pill>}>
        {title}
      </SectionTitle>
      <Card className="space-y-2">
        {items.length === 0 && <p className="text-sm text-muted-foreground">Nichts erkannt</p>}
        {items.map((i, idx) => (
          <div key={idx} className="flex items-start gap-2 text-sm">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            <input
              value={i}
              onChange={(e) => onChange(items.map((x, xi) => (xi === idx ? e.target.value : x)))}
              className="w-full bg-transparent outline-none"
            />
          </div>
        ))}
      </Card>
    </>
  );
}
