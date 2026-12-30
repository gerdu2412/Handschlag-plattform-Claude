import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell, Badge, Card } from "@/modules/booster/components/AppShell";
import { formatEuro, kundeById, projekte, PROJEKTARTEN } from "@/modules/booster/data/data";

export const Route = createFileRoute("/booster/projekte/")({
  head: () => ({
    meta: [
      { title: "Projekte – Kreativ- & Verkaufs-Booster" },
      {
        name: "description",
        content: "Alle Kundenprojekte mit Fotos, Status, Budget und Visualisierungen.",
      },
      { property: "og:title", content: "Projekte" },
      {
        property: "og:description",
        content: "Kundenprojekte anlegen, visualisieren und verkaufen.",
      },
    ],
  }),
  component: ProjektePage,
});

function ProjektePage() {
  const [art, setArt] = useState("Alle");
  const list = projekte.filter((p) => art === "Alle" || p.art === art);

  return (
    <AppShell
      title="Projekte"
      subtitle="Fotos hochladen, visualisieren, Angebote erzeugen"
      actions={
        <Link
          to="/booster/projekte/neu"
          className="rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft"
        >
          Neues Projekt
        </Link>
      }
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {["Alle", ...PROJEKTARTEN].map((a) => (
          <button
            key={a}
            onClick={() => setArt(a)}
            className={`rounded-full px-4 py-2 text-sm transition-colors ${
              art === a
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-secondary"
            }`}
          >
            {a}
          </button>
        ))}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((p) => (
          <Link
            key={p.id}
            to="/booster/projekte/$id"
            params={{ id: p.id }}
            className="group animate-rise overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all hover:shadow-lift"
          >
            <div className="aspect-[16/10] overflow-hidden">
              <img
                src={p.bild}
                alt={p.titel}
                width={1280}
                height={860}
                loading="lazy"
                className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-lg font-semibold">{p.titel}</h3>
                <Badge tone={p.status === "Abgeschlossen" ? "green" : "neutral"}>{p.status}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {kundeById(p.kundeId)?.name} · {p.gewerk}
              </p>
              <p className="mt-3 text-sm font-medium">{formatEuro(p.budget)}</p>
            </div>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
