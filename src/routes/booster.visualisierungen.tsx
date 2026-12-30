import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell, Card } from "@/modules/booster/components/AppShell";
import { BeforeAfter } from "@/modules/booster/components/BeforeAfter";
import { NeuesProjektDialog } from "@/modules/booster/components/NeuesProjektDialog";
import { useEigeneProjekte } from "@/modules/booster/store/eigeneProjekte";
import { formatEuro, projektById, visualisierungen } from "@/modules/booster/data/data";

export const Route = createFileRoute("/booster/visualisierungen")({
  head: () => ({
    meta: [
      { title: "Visualisierungen – Kreativ- & Verkaufs-Booster" },
      {
        name: "description",
        content: "Alle KI-Visualisierungen mit Varianten, Vorher-Nachher-Vergleich und Lightbox.",
      },
      { property: "og:title", content: "Visualisierungen" },
      { property: "og:description", content: "Fotorealistische Entwürfe für jedes Kundenprojekt." },
    ],
  }),
  component: VisPage,
});

function VisPage() {
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [neu, setNeu] = useState(false);
  const [detail, setDetail] = useState<string | null>(null);
  const { projekte: eigene, add, remove } = useEigeneProjekte();
  const detailProjekt = eigene.find((p) => p.id === detail) ?? null;

  const list = visualisierungen.slice(0, 24);

  return (
    <AppShell
      title="Visualisierungen"
      subtitle={`${visualisierungen.length} Entwürfe · 4 Varianten je Entwurf`}
    >
      <div className="mb-4 flex justify-end">
        <button
          onClick={() => setNeu(true)}
          className="rounded-xl bg-gradient-brand px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-soft"
        >
          + Neues Projekt
        </button>
      </div>

      {neu && <NeuesProjektDialog onClose={() => setNeu(false)} onSave={add} />}

      <Card className="mb-6">
        <BeforeAfter
          vorher={list[0]!.vorher}
          nachher={list[0]!.varianten[0]!.bild}
          className="max-h-[420px]"
        />
      </Card>

      {eigene.length > 0 && (
        <div className="mb-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {eigene.map((p) => (
            <div
              key={p.id}
              className="animate-rise overflow-hidden rounded-2xl border border-accent bg-card shadow-soft"
            >
              <BeforeAfter vorher={p.vorher} nachher={p.nachher} className="max-h-64" />
              <div className="flex items-center justify-between gap-3 p-4">
                <button onClick={() => setDetail(p.id)} className="min-w-0 text-left">
                  <p className="font-medium hover:underline">{p.titel}</p>
                  <p className="text-xs text-muted-foreground">
                    {p.kategorie} · {formatEuro(p.summe)} · Details anzeigen
                  </p>
                </button>
                <button
                  onClick={() => remove(p.id)}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Entfernen
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {detailProjekt && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-primary/70 p-4 backdrop-blur sm:p-8"
          onClick={() => setDetail(null)}
        >
          <div
            className="mx-auto max-w-3xl space-y-5 rounded-3xl border border-border bg-background p-6 shadow-soft"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold">{detailProjekt.titel}</h2>
                <p className="text-sm text-muted-foreground">
                  {detailProjekt.kategorie} · Gesamt {formatEuro(detailProjekt.summe)}
                </p>
              </div>
              <button
                onClick={() => setDetail(null)}
                className="rounded-xl border border-border px-3 py-1.5 text-sm hover:bg-muted"
              >
                Schließen
              </button>
            </div>

            <BeforeAfter
              vorher={detailProjekt.vorher}
              nachher={detailProjekt.nachher}
              className="max-h-80"
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Card className="space-y-2">
                <p className="font-display font-semibold">Möbel & Gegenstände</p>
                <ul className="divide-y divide-border text-sm">
                  {(detailProjekt.objekte ?? []).map((o) => (
                    <li key={o.id} className="flex items-start justify-between gap-3 py-2">
                      <span className="min-w-0">
                        <span className="block truncate">{o.bezeichnung}</span>
                        <span className="block text-xs text-muted-foreground">{o.quelle}</span>
                      </span>
                      <span className="whitespace-nowrap">{formatEuro(o.preis)}</span>
                    </li>
                  ))}
                  {(detailProjekt.objekte ?? []).length === 0 && (
                    <li className="py-2 text-sm text-muted-foreground">
                      Keine Positionen gespeichert.
                    </li>
                  )}
                </ul>
              </Card>
              <Card className="space-y-2">
                <p className="font-display font-semibold">Notwendige Arbeiten</p>
                <ul className="divide-y divide-border text-sm">
                  {(detailProjekt.arbeiten ?? []).map((a) => (
                    <li key={a.id} className="flex items-start justify-between gap-3 py-2">
                      <span className="min-w-0">
                        <span className="block truncate">{a.bezeichnung}</span>
                        <span className="block text-xs text-muted-foreground">{a.aufwand}</span>
                      </span>
                      <span className="whitespace-nowrap">{formatEuro(a.kosten)}</span>
                    </li>
                  ))}
                  {(detailProjekt.arbeiten ?? []).length === 0 && (
                    <li className="py-2 text-sm text-muted-foreground">
                      Keine Arbeiten gespeichert.
                    </li>
                  )}
                </ul>
              </Card>
            </div>

            {(detailProjekt.hinweise ?? []).length > 0 && (
              <ul className="grid gap-1 text-xs text-muted-foreground sm:grid-cols-2">
                {detailProjekt.hinweise!.map((h) => (
                  <li key={h}>· {h}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((v) => {
          const projekt = projektById(v.projektId);
          return (
            <div
              key={v.id}
              className="animate-rise overflow-hidden rounded-2xl border border-border bg-card shadow-soft"
            >
              <div className="grid grid-cols-2 gap-0.5">
                {v.varianten.map((va) => (
                  <button
                    key={va.id}
                    onClick={() => setLightbox(va.bild)}
                    className="aspect-[4/3] overflow-hidden"
                  >
                    <img
                      src={va.bild}
                      alt={va.stil}
                      width={1280}
                      height={860}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-medium">{v.titel}</p>
                  <p className="text-xs text-muted-foreground">{projekt?.titel}</p>
                </div>
                {projekt && (
                  <Link
                    to="/booster/projekte/$id"
                    params={{ id: projekt.id }}
                    className="text-sm font-medium text-accent hover:underline"
                  >
                    Öffnen →
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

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
