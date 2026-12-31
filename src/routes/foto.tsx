import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Camera, Check, Clock, ImageUp, MapPin, Trash2, User, RefreshCcw } from "lucide-react";
import { AppShell, Card, SectionTitle } from "@/components/app-shell";
import { useAuftraege } from "@/platform/data/stammdaten";
import { useAuth, useBetrieb } from "@/platform/auth/auth-context";
import {
  captureLocation,
  formatLocation,
  formatRecordedAt,
  type GeoPoint,
} from "@/lib/voice-store";
import {
  dataUrlToBlob,
  deletePhoto,
  fileToDataUrl,
  loadPhotos,
  savePhoto,
  subscribePhotos,
  type SitePhoto,
} from "@/lib/photo-store";

export const Route = createFileRoute("/foto")({
  head: () => ({
    meta: [
      { title: "Foto aufnehmen | Handschlag mit KI" },
      {
        name: "description",
        content:
          "Baustellenfoto mit der Gerätekamera aufnehmen, automatisch mit Ersteller, Zeit und Standort versehen und einem Auftrag für den Bericht zuordnen.",
      },
      { property: "og:title", content: "Foto aufnehmen | Handschlag mit KI" },
      {
        property: "og:description",
        content: "Fotos direkt mit dem Gerät erfassen und dem Auftragsbericht zuordnen.",
      },
    ],
  }),
  validateSearch: (search: Record<string, unknown>) => ({
    orderId: typeof search["orderId"] === "string" ? (search["orderId"] as string) : undefined,
  }),
  component: PhotoPage,
});

function PhotoPage() {
  const { orderId: presetOrderId } = Route.useSearch();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const cameraStream = useRef<MediaStream | null>(null);

  const { daten: orders } = useAuftraege();
  const [orderId, setOrderId] = useState(presetOrderId ?? "");
  useEffect(() => {
    if (!orderId && orders[0]) setOrderId(orders[0].id);
  }, [orderId, orders]);
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [takenAt, setTakenAt] = useState<string | null>(null);
  const [location, setLocation] = useState<GeoPoint | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [photos, setPhotos] = useState<SitePhoto[]>([]);

  const [saving, setSaving] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const { anzeigename: creatorName } = useAuth();
  const { betriebId } = useBetrieb();

  useEffect(() => {
    const laden = () =>
      void loadPhotos()
        .then(setPhotos)
        .catch(() => setError("Gespeicherte Fotos konnten nicht geladen werden."));
    laden();
    return subscribePhotos(laden);
  }, []);

  useEffect(() => () => cameraStream.current?.getTracks().forEach((track) => track.stop()), []);

  const closeCamera = () => {
    cameraStream.current?.getTracks().forEach((track) => track.stop());
    cameraStream.current = null;
    setCameraOpen(false);
  };

  const openCamera = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      inputRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: "environment" } },
      });
      cameraStream.current = stream;
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      });
    } catch {
      setError(
        "Kamerazugriff nicht möglich. Bitte die Kameraberechtigung prüfen oder ein Foto vom Gerät auswählen.",
      );
      inputRef.current?.click();
    }
  };

  const takePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setError("Die Kamera ist noch nicht bereit. Bitte einen Moment warten.");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      async (blob) => {
        if (blob)
          await onPick(
            new File([blob], `baustellenfoto-${Date.now()}.jpg`, { type: "image/jpeg" }),
          );
        closeCamera();
      },
      "image/jpeg",
      0.92,
    );
  };

  const onPick = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      const url = await fileToDataUrl(file);
      setDataUrl(url);
      setTakenAt(new Date().toISOString());
      setLocation(await captureLocation());
    } catch {
      setError("Das Bild konnte nicht verarbeitet werden. Bitte erneut versuchen.");
    }
  };

  const save = async () => {
    const order = orders.find((o) => o.id === orderId);
    if (!dataUrl || !order || saving) return;
    setError(null);
    setSaving(true);
    try {
      await savePhoto(betriebId, {
        orderId: order.id,
        orderNr: order.nr,
        projectName: order.title,
        createdBy: creatorName,
        takenAt: takenAt ?? new Date().toISOString(),
        location,
        note,
        bild: await dataUrlToBlob(dataUrl),
      });
    } catch {
      // Foto bleibt in der Vorschau, damit nichts verloren geht.
      setError(
        "Das Foto konnte nicht gespeichert werden. Bitte Verbindung prüfen und erneut versuchen.",
      );
      return;
    } finally {
      setSaving(false);
    }
    setDataUrl(null);
    setNote("");
    setTakenAt(null);
    setLocation(null);
    navigate({ to: "/bericht/$orderId", params: { orderId: order.id } });
  };

  return (
    <AppShell title="Foto aufnehmen" subtitle="Bild erfassen und Auftrag zuordnen" back="/">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => void onPick(e.target.files?.[0])}
      />
      <input
        ref={uploadRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => void onPick(e.target.files?.[0])}
      />

      {error && (
        <Card className="mb-3 border-destructive/40 text-sm text-muted-foreground">{error}</Card>
      )}

      {cameraOpen && (
        <Card className="mb-3 space-y-3 p-3">
          <video ref={videoRef} autoPlay playsInline className="w-full rounded-xl bg-black" />
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={closeCamera}
              className="rounded-xl border border-border py-3 text-sm font-semibold"
            >
              Abbrechen
            </button>
            <button
              type="button"
              onClick={takePhoto}
              className="rounded-xl gradient-primary py-3 text-sm font-semibold text-primary-foreground"
            >
              Foto aufnehmen
            </button>
          </div>
        </Card>
      )}

      {cameraOpen ? null : dataUrl ? (
        <Card className="space-y-3 p-3">
          <img
            src={dataUrl}
            alt="Aufgenommenes Baustellenfoto"
            className="w-full rounded-xl object-cover"
          />
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => void openCamera()}
              className="flex items-center justify-center gap-2 rounded-xl border border-border py-3 text-sm font-semibold"
            >
              <RefreshCcw className="h-4 w-4" /> Neu aufnehmen
            </button>
            <button
              onClick={() => uploadRef.current?.click()}
              className="flex items-center justify-center gap-2 rounded-xl border border-border py-3 text-sm font-semibold"
            >
              <ImageUp className="h-4 w-4" /> Anderes Bild
            </button>
          </div>
        </Card>
      ) : (
        <div className="space-y-2">
          <button
            onClick={() => void openCamera()}
            className="flex w-full flex-col items-center gap-3 rounded-2xl gradient-primary py-10 font-semibold text-primary-foreground shadow-float"
          >
            <Camera className="h-8 w-8" />
            Kamera öffnen
          </button>
          <button
            onClick={() => uploadRef.current?.click()}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-border py-3.5 text-sm font-semibold"
          >
            <ImageUp className="h-4 w-4" /> Foto vom Gerät hochladen
          </button>
        </div>
      )}

      <SectionTitle>Zuordnung</SectionTitle>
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
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder="Bildunterschrift für den Bericht (optional)"
          className="w-full resize-y rounded-lg border border-border bg-card p-2 text-sm outline-none focus:border-primary"
        />
        <div className="grid gap-1.5 text-xs text-muted-foreground">
          <p className="flex items-center gap-2">
            <User className="h-3.5 w-3.5" /> Ersteller: {creatorName}
          </p>
          <p className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5" />
            Aufnahmezeit: {takenAt ? formatRecordedAt(takenAt) : "wird beim Foto erfasst"}
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5" /> {formatLocation(location)}
          </p>
        </div>
      </Card>

      <button
        onClick={() => void save()}
        disabled={!dataUrl || saving}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl gradient-primary py-4 font-semibold text-primary-foreground shadow-float disabled:opacity-50"
      >
        <Check className="h-5 w-5" /> {saving ? "Wird gespeichert …" : "Foto dem Bericht zuordnen"}
      </button>

      {photos.length > 0 && (
        <>
          <SectionTitle>Gespeicherte Fotos</SectionTitle>
          <div className="grid grid-cols-3 gap-2">
            {photos.map((p) => (
              <div key={p.id} className="relative">
                <img
                  src={p.url}
                  alt={p.note || `Foto ${p.orderNr}`}
                  className="aspect-square w-full rounded-xl border border-border object-cover"
                />
                <button
                  onClick={() =>
                    void deletePhoto(p).catch(() =>
                      setError("Das Foto konnte nicht gelöscht werden."),
                    )
                  }
                  aria-label="Foto löschen"
                  className="absolute right-1 top-1 rounded-full bg-background/80 p-1"
                >
                  <Trash2 className="h-3.5 w-3.5 text-destructive" />
                </button>
                <p className="mt-1 truncate text-[10px] text-muted-foreground">{p.orderNr}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </AppShell>
  );
}
