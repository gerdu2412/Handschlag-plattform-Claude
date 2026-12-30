import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell, Badge, Card, SectionTitle } from "@/modules/booster/components/AppShell";
import { berater, PROMPT_KATEGORIEN, prompts, ROLLEN } from "@/modules/booster/data/data";

export const Route = createFileRoute("/booster/einstellungen")({
  head: () => ({
    meta: [
      { title: "Einstellungen – Kreativ- & Verkaufs-Booster" },
      {
        name: "description",
        content: "Corporate Design, Promptbibliothek, Rollen, Integrationen und KI-Anbieter.",
      },
      { property: "og:title", content: "Einstellungen" },
      { property: "og:description", content: "Betrieb, Design und KI-Anbindung konfigurieren." },
    ],
  }),
  component: Einstellungen,
});

const INTEGRATIONEN = [
  "plancraft",
  "Outlook",
  "Microsoft 365",
  "SharePoint",
  "HubSpot",
  "Pipedrive",
  "Canva",
  "Adobe Express",
];

function Einstellungen() {
  const [kategorie, setKategorie] = useState<string>(PROMPT_KATEGORIEN[0]);
  const list = prompts.filter((p) => p.kategorie === kategorie);

  return (
    <AppShell title="Einstellungen" subtitle="Corporate Design, Prompts, Rollen und Integrationen">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle>Corporate Design</SectionTitle>
          <div className="flex items-center gap-4">
            <div className="grid size-16 place-items-center rounded-2xl bg-gradient-brand text-primary-foreground">
              Logo
            </div>
            <button className="rounded-xl border border-border px-4 py-2 text-sm hover:bg-muted">
              Logo ändern
            </button>
          </div>
          <p className="mt-5 mb-2 text-sm font-medium">Farbpalette</p>
          <div className="flex gap-2">
            {["bg-primary", "bg-accent", "bg-background border border-border", "bg-foreground"].map(
              (c) => (
                <div key={c} className={`size-12 rounded-xl ${c}`} />
              ),
            )}
          </div>
          <p className="mt-5 mb-2 text-sm font-medium">Schriftarten</p>
          <p className="text-sm text-muted-foreground">
            Sora (Überschriften) · Manrope (Fließtext)
          </p>
          <p className="mt-5 mb-2 text-sm font-medium">Haftungshinweis</p>
          <textarea
            className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:border-ring"
            defaultValue="Visualisierungen sind unverbindliche Darstellungen und können vom Endergebnis abweichen."
          />
        </Card>

        <Card>
          <SectionTitle>KI-Anbieter</SectionTitle>
          <div className="space-y-3 text-sm">
            {[
              ["Bildgenerierung", "Mock-Provider (vorbereitet für OpenAI Images)"],
              ["Textassistent", "Mock-Provider"],
              ["Speicherung", "Lokal (vorbereitet für Cloud-Backend)"],
            ].map(([k, v]) => (
              <div
                key={k}
                className="flex items-center justify-between rounded-xl bg-muted px-4 py-3"
              >
                <span>{k}</span>
                <span className="text-muted-foreground">{v}</span>
              </div>
            ))}
          </div>

          <SectionTitle>Rollen</SectionTitle>
          <div className="mb-5 flex flex-wrap gap-2">
            {[...ROLLEN, "Kunde (Präsentationsmodus)"].map((r) => (
              <Badge key={r} tone="navy">
                {r}
              </Badge>
            ))}
          </div>

          <SectionTitle>Team</SectionTitle>
          <ul className="space-y-2 text-sm">
            {berater.map((b) => (
              <li key={b.id} className="flex justify-between rounded-xl bg-muted px-4 py-2">
                <span>{b.name}</span>
                <span className="text-muted-foreground">{b.rolle}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="lg:col-span-2">
          <SectionTitle hint="Vorlagen">Promptbibliothek</SectionTitle>
          <div className="mb-4 flex flex-wrap gap-2">
            {PROMPT_KATEGORIEN.map((k) => (
              <button
                key={k}
                onClick={() => setKategorie(k)}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                  kategorie === k
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted hover:bg-secondary"
                }`}
              >
                {k}
              </button>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {list.map((p) => (
              <div key={p.id} className="rounded-2xl border border-border p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-medium">{p.titel}</p>
                  <button className="rounded-lg bg-muted px-3 py-1.5 text-xs hover:bg-secondary">
                    Prompt bearbeiten
                  </button>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{p.beschreibung}</p>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                  <div>Stil: {p.stil}</div>
                  <div>Material: {p.material}</div>
                  <div>Licht: {p.licht}</div>
                  <div>Kamera: {p.kamera}</div>
                </dl>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.tags.map((t) => (
                    <Badge key={t}>{t}</Badge>
                  ))}
                </div>
              </div>
            ))}
            {list.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Noch keine Vorlagen in dieser Kategorie.
              </p>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <SectionTitle hint="Platzhalter">Integrationen</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {INTEGRATIONEN.map((i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-sm"
              >
                {i}
                <span className="text-xs text-muted-foreground">bereit</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
