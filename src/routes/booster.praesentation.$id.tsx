import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { BeforeAfter } from "@/modules/booster/components/BeforeAfter";
import {
  IMAGES,
  projektById,
  projekte,
  visualisierungenFor,
  type Variante,
} from "@/modules/booster/data/data";
import { mockImageProvider } from "@/modules/booster/services/visualization";

export const Route = createFileRoute("/booster/praesentation/$id")({
  head: () => ({
    meta: [
      { title: "Live-Beratung – Kundenmodus" },
      {
        name: "description",
        content: "Vollbild-Präsentationsmodus für das Kundengespräch mit sofortigen KI-Varianten.",
      },
      { property: "og:title", content: "Live-Beratung im Kundenmodus" },
      {
        property: "og:description",
        content: "Der Kunde sieht nur die Visualisierung – Feedback erzeugt sofort neue Varianten.",
      },
    ],
  }),
  component: Praesentation,
});

const FEEDBACK = [
  "Gefällt mir",
  "Nicht mein Stil",
  "Mehr Holz",
  "Mehr Licht",
  "Moderner",
  "Heller",
  "Dunkler",
];

function Praesentation() {
  const { id } = Route.useParams();
  const projekt = projektById(id) ?? projekte[0]!;
  const [varianten, setVarianten] = useState<Variante[]>(
    visualisierungenFor(projekt.id)[0]?.varianten ?? [],
  );
  const [aktiv, setAktiv] = useState(0);
  const [laedt, setLaedt] = useState(false);
  const [vergleich, setVergleich] = useState(false);

  async function feedback(text: string) {
    setLaedt(true);
    const neue = await mockImageProvider.generate({
      projektArt: projekt.art,
      stil: varianten[aktiv]?.stil ?? projekt.stil,
      prompt: text,
    });
    setVarianten(neue);
    setAktiv(0);
    setLaedt(false);
  }

  return (
    <div className="flex min-h-screen flex-col bg-primary text-primary-foreground">
      <header className="flex items-center justify-between px-6 py-4">
        <p className="font-display text-lg font-semibold">{projekt.titel}</p>
        <div className="flex gap-2">
          <button
            onClick={() => setVergleich((v) => !v)}
            className="rounded-xl bg-primary-foreground/10 px-4 py-2 text-sm backdrop-blur"
          >
            {vergleich ? "Nur Visualisierung" : "Vorher / Nachher"}
          </button>
          <Link
            to="/booster/projekte/$id"
            params={{ id: projekt.id }}
            className="rounded-xl bg-primary-foreground/10 px-4 py-2 text-sm backdrop-blur"
          >
            Kundenmodus beenden
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 pb-4">
        <div className="w-full max-w-6xl">
          {vergleich ? (
            <BeforeAfter vorher={IMAGES.vorher} nachher={varianten[aktiv]?.bild ?? projekt.bild} />
          ) : (
            <img
              src={varianten[aktiv]?.bild ?? projekt.bild}
              alt="Visualisierung"
              width={1280}
              height={860}
              className={`aspect-[16/10] w-full rounded-3xl object-cover shadow-lift transition-opacity ${
                laedt ? "animate-pulse opacity-60" : ""
              }`}
            />
          )}
          <div className="mt-4 grid grid-cols-4 gap-3">
            {varianten.map((v, i) => (
              <button
                key={v.id}
                onClick={() => setAktiv(i)}
                className={`overflow-hidden rounded-2xl transition-all ${
                  i === aktiv ? "ring-2 ring-accent" : "opacity-70 hover:opacity-100"
                }`}
              >
                <img
                  src={v.bild}
                  alt={v.stil}
                  className="aspect-[16/10] w-full object-cover"
                  loading="lazy"
                />
              </button>
            ))}
          </div>
        </div>
      </main>

      <footer className="flex flex-wrap justify-center gap-3 border-t border-primary-foreground/15 px-6 py-6">
        {FEEDBACK.map((f) => (
          <button
            key={f}
            disabled={laedt}
            onClick={() => feedback(f)}
            className="rounded-full bg-primary-foreground/10 px-6 py-3 text-sm font-medium backdrop-blur transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-50"
          >
            {f}
          </button>
        ))}
      </footer>
    </div>
  );
}
