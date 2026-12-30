import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, Badge, Card, SectionTitle } from "@/modules/booster/components/AppShell";
import { angebote, formatEuro, kundeById, projektById } from "@/modules/booster/data/data";
import { exportService } from "@/modules/booster/services/visualization";

export const Route = createFileRoute("/booster/angebote")({
  head: () => ({
    meta: [
      { title: "Angebote – Kreativ- & Verkaufs-Booster" },
      {
        name: "description",
        content: "Angebote mit Visualisierung, Preisvarianten und Premium-Optionen als PDF.",
      },
      { property: "og:title", content: "Angebote" },
      {
        property: "og:description",
        content: "Emotionale Angebote mit fotorealistischen Projektvorschauen.",
      },
    ],
  }),
  component: AngebotePage,
});

function AngebotePage() {
  const total = angebote.reduce((s, a) => s + a.summe, 0);

  return (
    <AppShell
      title="Angebote"
      subtitle={`${angebote.length} Angebote · Volumen ${formatEuro(total)}`}
      actions={
        <button
          onClick={() => exportService.export("PDF", "Angebotsuebersicht")}
          className="rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
        >
          Export PDF
        </button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {angebote.slice(0, 18).map((a) => {
          const projekt = projektById(a.projektId)!;
          return (
            <Card key={a.id} className="animate-rise flex flex-col gap-3 p-0">
              <img
                src={projekt.bild}
                alt={projekt.titel}
                width={1280}
                height={860}
                loading="lazy"
                className="aspect-[16/9] w-full rounded-t-2xl object-cover"
              />
              <div className="flex flex-1 flex-col gap-2 p-5 pt-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{a.nummer}</span>
                  <Badge tone={a.status === "Angenommen" ? "green" : "neutral"}>{a.status}</Badge>
                </div>
                <p className="font-display text-lg font-semibold">{projekt.titel}</p>
                <p className="text-sm text-muted-foreground">{kundeById(projekt.kundeId)?.name}</p>
                <div className="mt-auto flex items-end justify-between pt-3">
                  <div>
                    <p className="font-display text-xl font-semibold">{formatEuro(a.summe)}</p>
                    <p className="text-xs text-accent">Premium +{formatEuro(a.premium)}</p>
                  </div>
                  <Link
                    to="/booster/projekte/$id"
                    params={{ id: projekt.id }}
                    className="rounded-xl bg-muted px-3 py-2 text-xs font-medium hover:bg-secondary"
                  >
                    Angebot öffnen
                  </Link>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="mt-8">
        <SectionTitle>Angebotsaufbau</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            "Titelbild",
            "Vorher / Nachher",
            "Materialliste",
            "Optionen",
            "Preisvarianten",
            "Haftungshinweis",
          ].map((s) => (
            <div key={s} className="rounded-xl bg-muted px-4 py-3 text-center text-sm">
              {s}
            </div>
          ))}
        </div>
      </Card>
    </AppShell>
  );
}
