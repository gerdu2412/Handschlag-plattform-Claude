import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { AppShell, Badge, Card, SectionTitle } from "@/modules/booster/components/AppShell";
import { BeforeAfter } from "@/modules/booster/components/BeforeAfter";
import {
  angebotFor,
  beraterById,
  formatEuro,
  IMAGES,
  kundeById,
  MATERIALIEN,
  moodboards,
  PALETTEN,
  projektById,
  projekte,
  prompts,
  visualisierungenFor,
  type Variante,
} from "@/modules/booster/data/data";
import type { Verkaufstext } from "@/platform/ki/booster-aufgaben";
import { kiAufgabe } from "@/platform/ki/client";
import { exportService, mockImageProvider } from "@/modules/booster/services/visualization";

export const Route = createFileRoute("/booster/projekte/$id")({
  head: () => ({
    meta: [
      { title: "Projektansicht – Kreativ- & Verkaufs-Booster" },
      {
        name: "description",
        content: "Projektfoto, KI-Varianten, Materialkonfigurator, Moodboard und Angebot.",
      },
      { property: "og:title", content: "Projektansicht" },
      {
        property: "og:description",
        content: "Vom Projektfoto zur fotorealistischen Verkaufsvorlage.",
      },
    ],
  }),
  component: ProjektDetail,
});

const SCHRITTE = [
  "Projektfoto",
  "Bereich markieren",
  "Prompt auswählen",
  "KI erzeugt Varianten",
  "Vergleich",
  "Speichern",
];

function ProjektDetail() {
  const { id } = Route.useParams();
  const projekt = projektById(id) ?? projekte[0]!;
  const vis = visualisierungenFor(projekt.id)[0];
  const angebot = angebotFor(projekt.id);
  const moodboard = moodboards.find((m) => m.projektId === projekt.id) ?? moodboards[0]!;

  const [varianten, setVarianten] = useState<Variante[]>(vis?.varianten ?? []);
  const [aktiv, setAktiv] = useState(0);
  const [material, setMaterial] = useState<string>("Holz");
  const [palette, setPalette] = useState<string>("Modern");
  const [schritt, setSchritt] = useState(3);
  const [laedt, setLaedt] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [chat, setChat] = useState<{ rolle: "user" | "ki"; text: string }[]>([
    {
      rolle: "ki",
      text: "Wie darf ich den Entwurf anpassen? Z. B. „Mehr Tageslicht“ oder „Eiche statt Nussbaum“.",
    },
  ]);

  const aktuelle = varianten[aktiv];
  const [verkaufstext, setVerkaufstext] = useState<Verkaufstext | null>(null);
  const [textLaedt, setTextLaedt] = useState(false);

  async function verkaufstextErzeugen() {
    setTextLaedt(true);
    try {
      const { ergebnis } = await kiAufgabe("write-sales-text", {
        projekt: projekt.titel,
        gewerk: projekt.gewerk,
        stil: aktuelle?.stil ?? projekt.stil,
        material,
        palette,
        budget: projekt.budget,
        bemerkung: projekt.bemerkung,
        kunde: kundeById(projekt.kundeId)?.name ?? "",
      });
      setVerkaufstext(ergebnis);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Verkaufstext konnte nicht erstellt werden.");
    } finally {
      setTextLaedt(false);
    }
  }

  async function textKopieren() {
    if (!verkaufstext) return;
    const t = [
      verkaufstext.ueberschrift,
      verkaufstext.text,
      ...verkaufstext.argumente.map((a) => `• ${a}`),
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(t);
      toast.success("Text kopiert");
    } catch {
      toast.error("Kopieren nicht möglich.");
    }
  }

  async function regenerate(hinweis: string) {
    setLaedt(true);
    setSchritt(3);
    const neue = await mockImageProvider.generate({
      projektArt: projekt.art,
      stil: aktuelle?.stil ?? projekt.stil,
      material,
      palette,
      prompt: hinweis,
    });
    setVarianten(neue);
    setLaedt(false);
    setSchritt(4);
  }

  return (
    <AppShell
      title={projekt.titel}
      subtitle={`${kundeById(projekt.kundeId)?.name} · ${projekt.gewerk}`}
      actions={
        <>
          <button
            onClick={() => exportService.export("PDF", projekt.titel)}
            className="rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            Export
          </button>
          <Link
            to="/booster/praesentation/$id"
            params={{ id: projekt.id }}
            className="rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft"
          >
            Live-Beratung starten
          </Link>
        </>
      }
    >
      {/* Projektkopf: links Originalfoto, rechts Infos */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <SectionTitle hint="Vorher / Nachher-Slider">Originalfoto & Visualisierung</SectionTitle>
          <BeforeAfter vorher={IMAGES.vorher} nachher={aktuelle?.bild ?? projekt.bild} />
        </Card>

        <Card className="lg:col-span-2">
          <SectionTitle>Projektinformationen</SectionTitle>
          <dl className="space-y-3 text-sm">
            {[
              ["Kunde", kundeById(projekt.kundeId)?.name],
              ["Berater", beraterById(projekt.beraterId)?.name],
              ["Gewerk", projekt.gewerk],
              ["Projektart", projekt.art],
              ["Stilrichtung", projekt.stil],
              ["Budget", formatEuro(projekt.budget)],
              ["Angebot", angebot?.nummer ?? "—"],
            ].map(([k, v]) => (
              <div
                key={k as string}
                className="flex justify-between gap-4 border-b border-border pb-2"
              >
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-muted-foreground">{projekt.bemerkung}</p>
          <div className="mt-4">
            <Badge tone={projekt.status === "Abgeschlossen" ? "green" : "navy"}>
              {projekt.status}
            </Badge>
          </div>
        </Card>
      </div>

      {/* Zeitachse / Workflow */}
      <Card className="mt-6">
        <SectionTitle>Zeitachse Visualisierung</SectionTitle>
        <ol className="flex flex-wrap items-center gap-2">
          {SCHRITTE.map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              <button
                onClick={() => setSchritt(i)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                  i <= schritt
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {i + 1}. {s}
              </button>
              {i < SCHRITTE.length - 1 && <span className="text-muted-foreground">→</span>}
            </li>
          ))}
        </ol>
      </Card>

      {/* Varianten */}
      <div className="mt-6">
        <SectionTitle
          hint={laedt ? "Varianten werden erzeugt …" : "4 Beispielvarianten · Bild-KI folgt"}
        >
          Varianten
        </SectionTitle>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {varianten.map((v, i) => (
            <div
              key={v.id}
              className={`animate-rise overflow-hidden rounded-2xl border bg-card shadow-soft transition-all ${
                i === aktiv ? "border-accent ring-2 ring-accent/30" : "border-border"
              } ${laedt ? "animate-pulse opacity-60" : ""}`}
            >
              <button onClick={() => setAktiv(i)} className="block w-full">
                <img
                  src={v.bild}
                  alt={v.name}
                  width={1280}
                  height={860}
                  loading="lazy"
                  className="aspect-[16/11] w-full object-cover"
                />
              </button>
              <div className="p-4">
                <p className="font-display font-semibold">{v.name}</p>
                <p className="text-sm text-muted-foreground">{v.stil}</p>
                <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
                  <button
                    onClick={() =>
                      setVarianten((p) =>
                        p.map((x, j) => (j === i ? { ...x, favorit: !x.favorit } : x)),
                      )
                    }
                    className={`rounded-lg px-2.5 py-1.5 ${v.favorit ? "bg-accent/15 text-accent" : "bg-muted"}`}
                  >
                    {v.favorit ? "❤" : "♡"} Favorit
                  </button>
                  <button
                    onClick={() => setLightbox(v.bild)}
                    className="rounded-lg bg-muted px-2.5 py-1.5"
                  >
                    ⬇ Export
                  </button>
                  <Link to="/booster/angebote" className="rounded-lg bg-muted px-2.5 py-1.5">
                    📄 Angebot
                  </Link>
                  <button
                    onClick={() => regenerate(`Variante ähnlich ${v.stil}`)}
                    className="rounded-lg bg-muted px-2.5 py-1.5"
                  >
                    ➕ Variante
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Konfiguratoren */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle>Materialkonfigurator</SectionTitle>
          <div className="grid grid-cols-[1fr_1.4fr] gap-5">
            <div className="space-y-2">
              {MATERIALIEN.map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    setMaterial(m);
                    regenerate(`Material ${m}`);
                  }}
                  className={`w-full rounded-xl px-4 py-2.5 text-left text-sm transition-colors ${
                    material === m
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted hover:bg-secondary"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <img
              src={aktuelle?.bild ?? projekt.bild}
              alt="Live-Visualisierung"
              width={1280}
              height={860}
              loading="lazy"
              className={`aspect-[4/3] w-full rounded-xl object-cover ${laedt ? "animate-pulse" : ""}`}
            />
          </div>
        </Card>

        <Card>
          <SectionTitle>Farbkonfigurator</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {PALETTEN.map((p) => (
              <button
                key={p}
                onClick={() => {
                  setPalette(p);
                  regenerate(`Farbpalette ${p}`);
                }}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                  palette === p ? "bg-accent text-accent-foreground" : "bg-muted hover:bg-secondary"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-5 gap-2">
            {moodboard.farben.map((f) => (
              <div key={f} className="h-16 rounded-xl" style={{ backgroundColor: f }} />
            ))}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Palette „{palette}“ · Material {material} – Bild aktualisiert sich live.
          </p>
        </Card>
      </div>

      {/* Moodboard + Prompts */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle hint="automatisch erzeugt">Moodboard</SectionTitle>
          <div className="grid grid-cols-3 gap-2">
            <img
              src={projekt.bild}
              alt=""
              className="col-span-2 row-span-2 h-full rounded-xl object-cover"
              loading="lazy"
            />
            {moodboard.farben.slice(0, 2).map((f) => (
              <div key={f} className="aspect-square rounded-xl" style={{ backgroundColor: f }} />
            ))}
            {["Stoffe", "Licht", "Möbel", "Pflanzen", "Oberflächen", "Materialien"].map((t) => (
              <div
                key={t}
                className="grid aspect-square place-items-center rounded-xl bg-muted text-xs text-muted-foreground"
              >
                {t}
              </div>
            ))}
          </div>
          <button
            onClick={() => exportService.export("PDF", moodboard.titel)}
            className="mt-4 rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            Moodboard als PDF
          </button>
        </Card>

        <Card>
          <SectionTitle hint="Promptbibliothek">Prompt auswählen</SectionTitle>
          <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {prompts.slice(0, 8).map((p) => (
              <button
                key={p.id}
                onClick={() => regenerate(p.beschreibung)}
                className="w-full rounded-xl border border-border p-3 text-left transition-colors hover:bg-muted"
              >
                <p className="text-sm font-medium">{p.titel}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                  {p.beschreibung}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {p.material} · {p.licht} · {p.kamera}
                </p>
              </button>
            ))}
          </div>
        </Card>
      </div>

      {/* Angebot & Upselling */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle>Angebotsgenerator</SectionTitle>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {[
              "Visualisierung",
              "Projektdaten",
              "Leistung",
              "Optionen",
              "Angebotsentwurf",
              "PDF",
            ].map((s, i, a) => (
              <span key={s} className="flex items-center gap-2">
                <span className="rounded-full bg-muted px-3 py-1.5">{s}</span>
                {i < a.length - 1 && <span className="text-muted-foreground">→</span>}
              </span>
            ))}
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <img
              src={aktuelle?.bild ?? projekt.bild}
              alt="Titelbild Angebot"
              className="rounded-xl object-cover"
              loading="lazy"
            />
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Titelbild & Vorher-Nachher-Vergleich</li>
              <li>
                • Materialliste ({material}, Palette {palette})
              </li>
              <li>• Optionen & Preisvarianten</li>
              <li>• Haftungshinweis: Visualisierungen sind unverbindliche Darstellungen.</li>
            </ul>
          </div>
          <button
            onClick={() => exportService.export("PDF", `Angebot ${projekt.titel}`)}
            className="mt-5 rounded-xl bg-gradient-brand px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-soft"
          >
            Angebots-PDF erstellen
          </button>
        </Card>

        <Card>
          <SectionTitle>Upselling-Empfehlungen</SectionTitle>
          <ul className="space-y-2 text-sm">
            {["LED-Beleuchtung", "Pergola", "Outdoor-Küche", "Pflanzkonzept", "Premium-Holz"].map(
              (u) => (
                <li
                  key={u}
                  className="flex items-center justify-between rounded-xl bg-muted px-3 py-2"
                >
                  <span>{u}</span>
                  <span className="text-xs text-accent">empfohlen</span>
                </li>
              ),
            )}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">Geschätzter Mehrumsatz</p>
          <p className="font-display text-3xl font-semibold text-accent">+{formatEuro(4800)}</p>
        </Card>
      </div>

      {/* KI-Assistent */}
      <Card className="mt-6">
        <SectionTitle>KI-Assistent</SectionTitle>
        <div className="max-h-56 space-y-2 overflow-y-auto">
          {chat.map((m, i) => (
            <p
              key={i}
              className={`w-fit max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                m.rolle === "ki" ? "bg-muted" : "ml-auto bg-primary text-primary-foreground"
              }`}
            >
              {m.text}
            </p>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            "Zeige moderne Terrassen.",
            "Erstelle eine Premium-Version.",
            "Verwende Eiche statt Nussbaum.",
            "Mehr Tageslicht.",
            "Weniger Pflanzen.",
            "Erstelle ein Moodboard.",
          ].map((v) => (
            <button
              key={v}
              onClick={() => {
                setChat((c) => [
                  ...c,
                  { rolle: "user", text: v },
                  { rolle: "ki", text: `Neue Variante wird erzeugt: „${v}“` },
                ]);
                regenerate(v);
              }}
              className="rounded-full bg-muted px-3 py-1.5 text-xs hover:bg-secondary"
            >
              {v}
            </button>
          ))}
        </div>
      </Card>

      {/* Verkaufstext (zentraler KI-Dienst) */}
      <Card className="mt-6">
        <SectionTitle hint="Entwurf – vor dem Gespräch prüfen">
          Verkaufstext zur Variante
        </SectionTitle>
        {verkaufstext ? (
          <div className="space-y-3 text-sm">
            {verkaufstext.ueberschrift && (
              <p className="text-base font-semibold">{verkaufstext.ueberschrift}</p>
            )}
            <p>{verkaufstext.text}</p>
            {verkaufstext.argumente.length > 0 && (
              <ul className="list-disc space-y-1 pl-5">
                {verkaufstext.argumente.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            )}
            {verkaufstext.rueckfragen.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Fragen an den Kunden
                </p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-muted-foreground">
                  {verkaufstext.rueckfragen.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Die KI formuliert aus Projekt, Stil und Material einen kurzen Text mit Argumenten und
            Rückfragen für das Kundengespräch.
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => void verkaufstextErzeugen()}
            disabled={textLaedt}
            className="rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft disabled:opacity-60"
          >
            {textLaedt
              ? "KI schreibt …"
              : verkaufstext
                ? "Neu formulieren"
                : "Verkaufstext erstellen"}
          </button>
          {verkaufstext && (
            <button
              onClick={() => void textKopieren()}
              className="rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              Kopieren
            </button>
          )}
        </div>
      </Card>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-primary/90 p-6 backdrop-blur"
          onClick={() => setLightbox(null)}
        >
          <img src={lightbox} alt="Vollbild" className="max-h-[85vh] rounded-2xl object-contain" />
        </div>
      )}
    </AppShell>
  );
}
