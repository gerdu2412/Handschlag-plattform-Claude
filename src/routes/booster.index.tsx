import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, Badge, Card, SectionTitle } from "@/modules/booster/components/AppShell";
import { markeIcon as boosterIcon, markeWortmarke as handschlagLogo } from "@/assets/marke";
import {
  angebote,
  formatEuro,
  kundeById,
  kpis,
  projekte,
  topProjekte,
} from "@/modules/booster/data/data";

export const Route = createFileRoute("/booster/")({
  head: () => ({
    meta: [
      { title: "Dashboard – Kreativ- & Verkaufs-Booster" },
      {
        name: "description",
        content:
          "KI-Design- und Verkaufsassistent für Handwerksbetriebe: Projekte, Visualisierungen, Angebote und Verkaufs-KPIs auf einen Blick.",
      },
      { property: "og:title", content: "Kreativ- & Verkaufs-Booster – Dashboard" },
      {
        property: "og:description",
        content:
          "Zeigen statt erklären. Begeistern statt überzeugen. Der KI-Verkaufsassistent für das Handwerk.",
      },
    ],
  }),
  component: Dashboard,
});

const STATUS_TONE: Record<string, "neutral" | "green" | "navy"> = {
  Abgeschlossen: "green",
  Angebot: "navy",
};

function Dashboard() {
  const aktuelle = projekte.slice(0, 6);

  return (
    <AppShell
      title="Dashboard"
      subtitle="Zeigen statt erklären. Begeistern statt überzeugen."
      actions={
        <>
          <Link
            to="/booster/projekte"
            className="rounded-xl border border-border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
          >
            Alle Projekte
          </Link>
          <Link
            to="/booster/projekte/neu"
            className="rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft"
          >
            Neues Projekt
          </Link>
        </>
      }
      banner={
        <section className="overflow-hidden rounded-3xl bg-gradient-brand px-8 py-12 text-primary-foreground">
          <div className="flex items-start justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="https://preview--radiant-times-app.lovable.app/"
                  className="group relative shrink-0"
                  title="Zurück zur Homepage"
                  aria-label="Zurück zur Homepage"
                >
                  <img
                    src={handschlagLogo.url}
                    alt="Handschlag – MIT KI FÜR DEN MITTELSTAND"
                    className="h-12 w-auto rounded-lg bg-white px-2 py-1 transition-opacity hover:opacity-90 sm:h-14"
                    width={462}
                    height={154}
                  />
                  <span className="pointer-events-none absolute left-1/2 top-full z-30 mt-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-card px-3 py-1.5 text-xs font-medium text-card-foreground opacity-0 shadow-soft transition-opacity duration-150 group-hover:opacity-100">
                    Zurück zur Homepage
                  </span>
                </a>
                <h2 className="font-display text-3xl font-semibold sm:text-4xl">
                  Kreativ- & Verkaufs-Booster
                </h2>
              </div>
              <p className="mt-2 text-lg opacity-90">Der KI-Verkaufsassistent für das Handwerk</p>
              <p className="mt-1 text-sm opacity-75">
                Zeigen statt erklären. Begeistern statt überzeugen.
              </p>
            </div>
            <img
              src={boosterIcon.url}
              alt="Kreativ- & Verkaufs-Booster Logo"
              className="h-12 w-auto shrink-0 rounded-lg bg-white px-2 py-1 sm:h-14"
              width={1242}
              height={1242}
            />
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              ["🎨", "Visualisieren statt skizzieren", "Entwürfe in Minuten statt Tagen"],
              ["📈", "Hochwertigere Angebote", "durch fotorealistische Projektvorschauen"],
              ["🤝", "Schnellere Entscheidungen", "und mehr Premium-Verkäufe"],
            ].map(([icon, titel, text]) => (
              <div key={titel} className="rounded-2xl bg-primary-foreground/10 p-5 backdrop-blur">
                <span className="text-2xl">{icon}</span>
                <p className="mt-3 font-medium">{titel}</p>
                <p className="mt-1 text-sm opacity-80">{text}</p>
              </div>
            ))}
          </div>
        </section>
      }
    >
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <SectionTitle hint="letzte 30 Tage">Aktuelle Projekte</SectionTitle>
          <div className="divide-y divide-border">
            {aktuelle.map((p) => (
              <Link
                key={p.id}
                to="/booster/projekte/$id"
                params={{ id: p.id }}
                className="flex items-center gap-4 py-3 transition-colors hover:bg-muted/50"
              >
                <img
                  src={p.bild}
                  alt={p.titel}
                  className="size-14 rounded-xl object-cover"
                  loading="lazy"
                  width={1280}
                  height={860}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{kundeById(p.kundeId)?.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {p.art} · letzte Visualisierung {p.erstellt}
                  </p>
                </div>
                <Badge tone={STATUS_TONE[p.status] ?? "neutral"}>{p.status}</Badge>
                <span className="hidden w-28 text-right text-sm font-medium sm:block">
                  {formatEuro(p.budget)}
                </span>
              </Link>
            ))}
          </div>
        </Card>

        <div className="grid gap-6">
          <Card>
            <SectionTitle>Verkaufsübersicht</SectionTitle>
            <div className="space-y-3">
              {[
                ["Visualisierungen", kpis.visualisierungen],
                ["Angebote", kpis.angebote],
                ["Abschlüsse", kpis.abschluesse],
              ].map(([label, value], i) => (
                <div key={label as string}>
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm text-muted-foreground">{label}</span>
                    <span className="font-display text-2xl font-semibold">{value}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-gradient-brand"
                      style={{ width: `${((value as number) / kpis.visualisierungen) * 100}%` }}
                    />
                  </div>
                  {i < 2 && <div className="mt-2 text-center text-xs text-muted-foreground">↓</div>}
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <SectionTitle>Premium-Umsatz</SectionTitle>
            <p className="font-display text-4xl font-semibold text-accent">
              +{kpis.premiumUplift} %
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Upselling durch Visualisierungen</p>
          </Card>
        </div>

        <Card>
          <SectionTitle hint="Vorher / Nachher">Abschlussquote mit KI</SectionTitle>
          <div className="flex h-44 items-end gap-8 pt-2">
            {[
              ["Vorher", kpis.quoteVorher, "bg-muted-foreground/30"],
              ["Mit KI", kpis.quoteNachher, "bg-gradient-brand"],
            ].map(([label, value, cls]) => (
              <div key={label as string} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-sm font-medium">{value as number} %</span>
                <div
                  className={`w-full rounded-t-xl ${cls}`}
                  style={{ height: `${(value as number) * 1.6}px` }}
                />
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle>Top-Projekte</SectionTitle>
          <ul className="space-y-3">
            {topProjekte.map((t) => (
              <li key={t.name}>
                <div className="flex justify-between text-sm">
                  <span>{t.name}</span>
                  <span className="text-muted-foreground">{t.wert}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${t.wert}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <SectionTitle>Offene Angebote</SectionTitle>
          <ul className="space-y-3 text-sm">
            {angebote.slice(0, 5).map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">{a.nummer}</span>
                <span className="font-medium">{formatEuro(a.summe)}</span>
              </li>
            ))}
          </ul>
          <Link
            to="/booster/angebote"
            className="mt-4 inline-block text-sm font-medium text-accent hover:underline"
          >
            Alle Angebote →
          </Link>
        </Card>
      </div>
    </AppShell>
  );
}
