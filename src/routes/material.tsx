import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Camera,
  Image as ImageIcon,
  QrCode,
  Barcode,
  Mic,
  Search,
  Star,
  MapPin,
  Clock,
  Sparkles,
  Plus,
} from "lucide-react";
import { AppShell, Card, Pill, SectionTitle } from "@/components/app-shell";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/material")({
  head: () => ({
    meta: [
      { title: "Material & Fotos erfassen | Handschlag mit KI" },
      {
        name: "description",
        content:
          "Fotos mit Zeitstempel und GPS, QR- und Barcode-Scan sowie Materialerfassung per Sprache, Suche oder Favoriten.",
      },
      { property: "og:title", content: "Material & Fotos erfassen | Handschlag mit KI" },
      {
        property: "og:description",
        content: "KI erkennt Material, Schäden und Montagefortschritt direkt aus dem Foto.",
      },
    ],
  }),
  component: MaterialPage,
});

const favorites = ["Kupferrohr 22 mm", "Pressfitting T-Stück", "Filterset G4", "Wallbox 11 kW"];
const catalog = [
  "Pufferspeicher 800 l",
  "Umwälzpumpe Grundfos",
  "NYM-J 5x6",
  "Kugelhahn 1 Zoll",
];

function MaterialPage() {
  const [items, setItems] = useState([{ name: "Kupferrohr 28 mm", qty: "14 m" }]);
  const [q, setQ] = useState("");
  const [photos, setPhotos] = useState(2);

  const add = (name: string) => setItems((p) => [...p, { name, qty: "1 Stk" }]);

  return (
    <AppShell title="Material & Fotos" subtitle="Auftrag A-2310" back="/auftraege/o1">
      <div className="grid grid-cols-2 gap-3">
        <Tile icon={<Camera className="h-5 w-5" />} label="Foto aufnehmen" onClick={() => setPhotos((p) => p + 1)} primary />
        <Tile icon={<ImageIcon className="h-5 w-5" />} label="Galerie" onClick={() => setPhotos((p) => p + 1)} />
        <Tile icon={<QrCode className="h-5 w-5" />} label="QR scannen" />
        <Tile icon={<Barcode className="h-5 w-5" />} label="Barcode scannen" />
      </div>

      <SectionTitle action={<Pill className="bg-primary/12 text-primary">KI-Analyse</Pill>}>
        Fotos ({photos})
      </SectionTitle>
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: photos }).map((_, i) => (
          <div
            key={i}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border border-border bg-secondary text-muted-foreground"
          >
            <Camera className="h-5 w-5" />
            <span className="text-[10px]">11:4{i}</span>
          </div>
        ))}
      </div>
      <Card className="mt-3 space-y-2 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <Clock className="h-4 w-4" /> Zeitstempel automatisch
        </p>
        <p className="flex items-center gap-2">
          <MapPin className="h-4 w-4" /> GPS: 47.5461, 9.6845 (optional)
        </p>
        <p className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" /> Erkannt: Pressfitting, Montage
          fortgeschritten, kein Schaden
        </p>
      </Card>

      <SectionTitle>Material erfassen</SectionTitle>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Material suchen"
          className="w-full rounded-xl border border-border bg-card py-3 pl-9 pr-12 text-sm outline-none focus:ring-2 focus:ring-ring/40"
        />
        <button
          className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-primary/12 text-primary"
          aria-label="Material diktieren"
        >
          <Mic className="h-4 w-4" />
        </button>
      </div>

      {q && (
        <Card className="mt-2 divide-y divide-border p-0">
          {catalog
            .filter((c) => c.toLowerCase().includes(q.toLowerCase()))
            .map((c) => (
              <button
                key={c}
                onClick={() => {
                  add(c);
                  setQ("");
                }}
                className="flex w-full items-center gap-2 p-3 text-left text-sm"
              >
                <Plus className="h-4 w-4 text-primary" /> {c}
              </button>
            ))}
        </Card>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {favorites.map((f) => (
          <button
            key={f}
            onClick={() => add(f)}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-2 text-xs font-medium"
          >
            <Star className="h-3.5 w-3.5 text-warning" /> {f}
          </button>
        ))}
      </div>

      <SectionTitle>Erfasstes Material</SectionTitle>
      <Card className="divide-y divide-border p-0">
        {items.map((m, i) => (
          <div key={`${m.name}-${i}`} className="flex items-center gap-3 p-4">
            <p className="flex-1 text-sm">{m.name}</p>
            <input
              defaultValue={m.qty}
              className="w-20 rounded-lg border border-border bg-background px-2 py-1 text-right text-sm outline-none"
            />
          </div>
        ))}
      </Card>
    </AppShell>
  );
}

function Tile({
  icon,
  label,
  onClick,
  primary,
}: {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  primary?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "card-surface flex h-24 flex-col justify-between p-4 text-left",
        primary && "gradient-primary border-0 text-primary-foreground shadow-float",
      )}
    >
      {icon}
      <span className="text-sm font-semibold">{label}</span>
    </button>
  );
}
