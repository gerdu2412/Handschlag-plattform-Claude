import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell, Badge, Card } from "@/modules/booster/components/AppShell";
import {
  formatEuro,
  ideen as ideenSeed,
  MATERIALIEN,
  PROJEKTARTEN,
  STILE,
} from "@/modules/booster/data/data";
import { kaufobjekteFor } from "@/modules/booster/data/details";
import { useEigeneIdeen, type Gegenstand, type Idee } from "@/modules/booster/store/eigeneIdeen";

export const Route = createFileRoute("/booster/ideen")({
  head: () => ({
    meta: [
      { title: "Ideenbibliothek – Kreativ- & Verkaufs-Booster" },
      {
        name: "description",
        content: "Inspirationen nach Stil, Material, Budget und Trend für Kundengespräche.",
      },
      { property: "og:title", content: "Ideenbibliothek" },
      { property: "og:description", content: "Stile, Materialien und Trends für jedes Gewerk." },
    ],
  }),
  component: IdeenPage,
});

const ATTRIBUT_VORSCHLAEGE = [
  "Holz",
  "Stein",
  "Glas",
  "Metall",
  "Beton",
  "Textil",
  "Matt",
  "Hochglanz",
  "Warmes Licht",
  "Barrierefrei",
  "Nachhaltig",
  "Premium",
];

const quelleLink = (quelle: string) =>
  `https://www.google.com/search?q=${encodeURIComponent(quelle.split("·")[0]!.trim())}`;

function buildIdee(raw: (typeof ideenSeed)[number]): Idee {
  return {
    ...raw,
    attribute: [raw.material, raw.stil],
    gegenstaende: kaufobjekteFor(raw.kategorie).map((o) => ({ ...o, link: quelleLink(o.quelle) })),
  };
}

const INITIAL_IDEEN = ideenSeed.map(buildIdee);

const inputCls =
  "w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring";

function IdeenPage() {
  const { ideen: items, setIdeen: setItems } = useEigeneIdeen(INITIAL_IDEEN);
  const [kategorie, setKategorie] = useState("Alle");
  const [stil, setStil] = useState("Alle");
  const [material, setMaterial] = useState("Alle");
  const [q, setQ] = useState("");
  const [neuOffen, setNeuOffen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);

  const list = items.filter(
    (i) =>
      (kategorie === "Alle" || i.kategorie === kategorie) &&
      (stil === "Alle" || i.stil === stil) &&
      (material === "Alle" || i.material === material) &&
      i.titel.toLowerCase().includes(q.toLowerCase()),
  );

  const detail = useMemo(() => items.find((i) => i.id === detailId) ?? null, [items, detailId]);

  const update = (id: string, patch: Partial<Idee>) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  return (
    <AppShell
      title="Ideenbibliothek"
      subtitle="Inspiration für Bad, Terrasse, Wohnzimmer, Küche, Fassade und Garten"
    >
      <Card className="mb-6 flex flex-wrap gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Suche"
          className="min-w-52 flex-1 rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring"
        />
        {[
          [kategorie, setKategorie, ["Alle", ...PROJEKTARTEN]],
          [stil, setStil, ["Alle", ...STILE]],
          [material, setMaterial, ["Alle", ...MATERIALIEN]],
        ].map(([value, setter, options], i) => (
          <select
            key={i}
            value={value as string}
            onChange={(e) => (setter as (v: string) => void)(e.target.value)}
            className="rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring"
          >
            {(options as string[]).map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ))}
        <button
          onClick={() => setNeuOffen(true)}
          className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          + Neue Idee
        </button>
      </Card>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {list.map((i) => (
          <div
            key={i.id}
            className="animate-rise group overflow-hidden rounded-2xl border border-border bg-card shadow-soft"
          >
            <div className="relative aspect-[4/3] overflow-hidden">
              <button
                type="button"
                onClick={() => setDetailId(i.id)}
                className="block size-full cursor-pointer"
              >
                <img
                  src={i.bild}
                  alt={i.titel}
                  width={1280}
                  height={860}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </button>
              {i.trend && (
                <span className="absolute top-3 left-3 rounded-full bg-accent px-2.5 py-1 text-xs text-accent-foreground">
                  Trend
                </span>
              )}
              <button
                onClick={() => setItems((prev) => prev.filter((x) => x.id !== i.id))}
                aria-label="Idee löschen"
                title="Idee löschen"
                className="absolute top-3 right-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium text-destructive opacity-0 transition group-hover:opacity-100"
              >
                Löschen
              </button>
            </div>
            <button
              type="button"
              onClick={() => setDetailId(i.id)}
              className="w-full space-y-2 p-4 text-left"
            >
              <p className="font-display font-semibold">{i.titel}</p>
              <div className="flex flex-wrap gap-1.5">
                {i.attribute.slice(0, 3).map((a) => (
                  <Badge key={a}>{a}</Badge>
                ))}
                <Badge tone="navy">{i.kategorie}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">ab {formatEuro(i.budget)}</p>
            </button>
          </div>
        ))}
      </div>

      {neuOffen && (
        <NeueIdeeDialog
          onClose={() => setNeuOffen(false)}
          onSave={(idee) => {
            setItems((prev) => [idee, ...prev]);
            setNeuOffen(false);
          }}
        />
      )}

      {detail && (
        <IdeeDetailDialog
          idee={detail}
          onClose={() => setDetailId(null)}
          onChange={(patch) => update(detail.id, patch)}
          onDelete={() => {
            setItems((prev) => prev.filter((x) => x.id !== detail.id));
            setDetailId(null);
          }}
        />
      )}
    </AppShell>
  );
}

function Overlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-foreground/40 p-4 backdrop-blur-sm">
      <div className="my-8 w-full max-w-3xl rounded-2xl border border-border bg-card p-6 shadow-soft">
        {children}
        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-xl border border-border px-4 py-2 text-sm font-medium transition hover:bg-muted"
          >
            Schließen
          </button>
        </div>
      </div>
    </div>
  );
}

function NeueIdeeDialog({ onClose, onSave }: { onClose: () => void; onSave: (i: Idee) => void }) {
  const [titel, setTitel] = useState("");
  const [kategorie, setKategorie] = useState<string>(PROJEKTARTEN[0]!);
  const [stil, setStil] = useState<string>(STILE[0]!);
  const [material, setMaterial] = useState<string>(MATERIALIEN[0]!);
  const [budget, setBudget] = useState(15000);
  const [bild, setBild] = useState("");
  const [trend, setTrend] = useState(false);

  const speichern = () => {
    const seed = ideenSeed.find((s) => s.kategorie === kategorie) ?? ideenSeed[0]!;
    onSave({
      id: `idee-${Date.now()}`,
      titel: titel.trim() || `${stil} ${kategorie}`,
      kategorie,
      stil,
      material,
      budget,
      trend,
      bild: bild || seed.bild,
      attribute: [material, stil],
      gegenstaende: kaufobjekteFor(kategorie).map((o) => ({ ...o, link: quelleLink(o.quelle) })),
    });
  };

  return (
    <Overlay onClose={onClose}>
      <h2 className="font-display text-xl font-semibold">Neue Idee anlegen</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm">
          <span className="mb-1 block text-muted-foreground">Titel</span>
          <input
            className={inputCls}
            value={titel}
            onChange={(e) => setTitel(e.target.value)}
            placeholder="z. B. Naturbad Eiche"
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted-foreground">Kategorie</span>
          <select
            className={inputCls}
            value={kategorie}
            onChange={(e) => setKategorie(e.target.value)}
          >
            {PROJEKTARTEN.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted-foreground">Stil</span>
          <select className={inputCls} value={stil} onChange={(e) => setStil(e.target.value)}>
            {STILE.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted-foreground">Material</span>
          <select
            className={inputCls}
            value={material}
            onChange={(e) => setMaterial(e.target.value)}
          >
            {MATERIALIEN.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted-foreground">Budget ab (€)</span>
          <input
            type="number"
            className={inputCls}
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value) || 0)}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted-foreground">Bild hochladen</span>
          <input
            type="file"
            accept="image/*"
            className={inputCls}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === "string") setBild(reader.result);
              };
              reader.readAsDataURL(f);
            }}
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={trend} onChange={(e) => setTrend(e.target.checked)} />
          Als Trend markieren
        </label>
      </div>
      <button
        onClick={speichern}
        className="mt-5 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
      >
        Idee speichern
      </button>
    </Overlay>
  );
}

function IdeeDetailDialog({
  idee,
  onClose,
  onChange,
  onDelete,
}: {
  idee: Idee;
  onClose: () => void;
  onChange: (patch: Partial<Idee>) => void;
  onDelete: () => void;
}) {
  const [neuesAttribut, setNeuesAttribut] = useState("");
  const [neu, setNeu] = useState({ bezeichnung: "", preis: "", quelle: "", link: "" });

  const summe = idee.gegenstaende.reduce((s, g) => s + g.preis, 0);

  const addAttribut = (wert: string) => {
    const v = wert.trim();
    if (!v || idee.attribute.includes(v)) return;
    onChange({ attribute: [...idee.attribute, v] });
    setNeuesAttribut("");
  };

  const patchGegenstand = (id: string, patch: Partial<Gegenstand>) =>
    onChange({
      gegenstaende: idee.gegenstaende.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    });

  return (
    <Overlay onClose={onClose}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <input
            value={idee.titel}
            onChange={(e) => onChange({ titel: e.target.value })}
            className="font-display w-full rounded-xl border border-transparent bg-transparent text-xl font-semibold outline-none hover:border-input focus:border-ring"
          />
          <p className="mt-1 text-sm text-muted-foreground">
            {idee.kategorie} · ab {formatEuro(idee.budget)}
          </p>
        </div>
        <button
          onClick={onDelete}
          className="rounded-xl border border-border px-3 py-2 text-sm text-destructive hover:bg-muted"
        >
          Idee löschen
        </button>
      </div>

      <img
        src={idee.bild}
        alt={idee.titel}
        className="mt-4 aspect-[16/9] w-full rounded-xl object-cover"
      />

      <h3 className="mt-6 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Attribute
      </h3>
      <div className="mt-2 flex flex-wrap gap-2">
        {idee.attribute.map((a) => (
          <span
            key={a}
            className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-xs"
          >
            {a}
            <button
              onClick={() => onChange({ attribute: idee.attribute.filter((x) => x !== a) })}
              aria-label={`${a} entfernen`}
              className="text-muted-foreground hover:text-destructive"
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {ATTRIBUT_VORSCHLAEGE.filter((a) => !idee.attribute.includes(a)).map((a) => (
          <button
            key={a}
            onClick={() => addAttribut(a)}
            className="rounded-full border border-dashed border-border px-3 py-1 text-xs text-muted-foreground hover:border-ring hover:text-foreground"
          >
            + {a}
          </button>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <input
          className={inputCls}
          placeholder="Eigenes Attribut, z. B. Holz"
          value={neuesAttribut}
          onChange={(e) => setNeuesAttribut(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addAttribut(neuesAttribut)}
        />
        <button
          onClick={() => addAttribut(neuesAttribut)}
          className="rounded-xl border border-border px-4 text-sm font-medium hover:bg-muted"
        >
          Hinzufügen
        </button>
      </div>

      <h3 className="mt-6 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Gezeigte Gegenstände
      </h3>
      <div className="mt-2 space-y-2">
        {idee.gegenstaende.map((g) => (
          <div
            key={g.id}
            className="grid gap-2 rounded-xl border border-border p-3 sm:grid-cols-[2fr_100px_1.5fr_auto]"
          >
            <input
              className={inputCls}
              value={g.bezeichnung}
              onChange={(e) => patchGegenstand(g.id, { bezeichnung: e.target.value })}
            />
            <input
              type="number"
              className={inputCls}
              value={g.preis}
              onChange={(e) => patchGegenstand(g.id, { preis: Number(e.target.value) || 0 })}
            />
            <div className="space-y-1">
              <input
                className={inputCls}
                value={g.quelle}
                onChange={(e) => patchGegenstand(g.id, { quelle: e.target.value })}
              />
              <input
                className={inputCls}
                value={g.link}
                placeholder="https://…"
                onChange={(e) => patchGegenstand(g.id, { link: e.target.value })}
              />
            </div>
            <div className="flex items-start gap-2">
              <a
                href={g.link}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-border px-3 py-2 text-xs hover:bg-muted"
              >
                Quelle
              </a>
              <button
                onClick={() =>
                  onChange({ gegenstaende: idee.gegenstaende.filter((x) => x.id !== g.id) })
                }
                className="rounded-xl border border-border px-3 py-2 text-xs text-destructive hover:bg-muted"
              >
                Entfernen
              </button>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-2 text-right text-sm font-medium">Summe Material: {formatEuro(summe)}</p>

      <div className="mt-3 grid gap-2 rounded-xl border border-dashed border-border p-3 sm:grid-cols-[2fr_100px_1.5fr_auto]">
        <input
          className={inputCls}
          placeholder="Bezeichnung"
          value={neu.bezeichnung}
          onChange={(e) => setNeu({ ...neu, bezeichnung: e.target.value })}
        />
        <input
          className={inputCls}
          type="number"
          placeholder="Preis"
          value={neu.preis}
          onChange={(e) => setNeu({ ...neu, preis: e.target.value })}
        />
        <div className="space-y-1">
          <input
            className={inputCls}
            placeholder="Quelle"
            value={neu.quelle}
            onChange={(e) => setNeu({ ...neu, quelle: e.target.value })}
          />
          <input
            className={inputCls}
            placeholder="Link"
            value={neu.link}
            onChange={(e) => setNeu({ ...neu, link: e.target.value })}
          />
        </div>
        <button
          onClick={() => {
            if (!neu.bezeichnung.trim()) return;
            onChange({
              gegenstaende: [
                ...idee.gegenstaende,
                {
                  id: `g-${Date.now()}`,
                  bezeichnung: neu.bezeichnung.trim(),
                  preis: Number(neu.preis) || 0,
                  quelle: neu.quelle.trim() || "Eigene Quelle",
                  link: neu.link.trim() || quelleLink(neu.quelle || neu.bezeichnung),
                },
              ],
            });
            setNeu({ bezeichnung: "", preis: "", quelle: "", link: "" });
          }}
          className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          + Hinzufügen
        </button>
      </div>
    </Overlay>
  );
}
