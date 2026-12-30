import { createFileRoute } from "@tanstack/react-router";
import { AppShell, Card, SectionTitle } from "@/modules/booster/components/AppShell";
import { angebote, formatEuro, kpis, projekte, topProjekte } from "@/modules/booster/data/data";
import { exportService } from "@/modules/booster/services/visualization";

export const Route = createFileRoute("/booster/auswertung")({
  head: () => ({
    meta: [
      { title: "Verkaufsauswertung – Kreativ- & Verkaufs-Booster" },
      {
        name: "description",
        content: "KPIs zu Abschlussquote, Premiumverkauf, Auftragswert und Bearbeitungszeit.",
      },
      { property: "og:title", content: "Verkaufsauswertung" },
      { property: "og:description", content: "Messbar mehr Abschlüsse durch KI-Visualisierungen." },
    ],
  }),
  component: Auswertung,
});

function Auswertung() {
  const premium = angebote.reduce((s, a) => s + a.premium, 0);

  const kacheln = [
    ["Angebote", String(angebote.length)],
    ["Visualisierungen", "120"],
    ["Abschlussquote", `${kpis.quoteNachher} %`],
    ["Ø Projektgröße", formatEuro(projekte.reduce((s, p) => s + p.budget, 0) / projekte.length)],
    ["Premiumverkauf", formatEuro(premium)],
    ["Ø Auftragswert", formatEuro(kpis.durchschnittswert)],
    ["Bearbeitungszeit", `${kpis.bearbeitungszeitNachher} Tage`],
    ["Upselling", `+${kpis.premiumUplift} %`],
  ];

  return (
    <AppShell
      title="Verkaufsauswertung"
      subtitle="Wirkung der KI-Visualisierungen auf den Verkaufsprozess"
      actions={
        <div className="flex gap-2">
          {(["PDF", "PowerPoint", "PNG", "JPEG"] as const).map((f) => (
            <button
              key={f}
              onClick={() => exportService.export(f, "Verkaufsauswertung")}
              className="rounded-xl border border-border px-3 py-2 text-xs font-medium hover:bg-muted"
            >
              {f}
            </button>
          ))}
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kacheln.map(([label, value]) => (
          <Card key={label} className="animate-rise">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-2 font-display text-2xl font-semibold">{value}</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle hint="Vorher / Nachher">Abschlussquote</SectionTitle>
          <div className="flex h-52 items-end gap-10 pt-2">
            {[
              ["Vorher", kpis.quoteVorher],
              ["Nachher", kpis.quoteNachher],
            ].map(([l, v], i) => (
              <div key={l as string} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-sm font-medium">{v} %</span>
                <div
                  className={`w-full rounded-t-2xl ${i === 0 ? "bg-muted-foreground/25" : "bg-gradient-brand"}`}
                  style={{ height: `${(v as number) * 2}px` }}
                />
                <span className="text-xs text-muted-foreground">{l}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle hint="Tage bis Angebot">Bearbeitungszeit</SectionTitle>
          <div className="space-y-5 pt-4">
            {[
              ["Vorher", kpis.bearbeitungszeitVorher, "bg-muted-foreground/25"],
              ["Nachher", kpis.bearbeitungszeitNachher, "bg-accent"],
            ].map(([l, v, cls]) => (
              <div key={l as string}>
                <div className="flex justify-between text-sm">
                  <span>{l}</span>
                  <span className="font-medium">{v} Tage</span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full ${cls}`}
                    style={{ width: `${((v as number) / 7) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <SectionTitle>Top-Gewerke nach Abschlusswert</SectionTitle>
          <div className="flex h-48 items-end gap-6">
            {topProjekte.map((t) => (
              <div key={t.name} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-xs text-muted-foreground">{t.wert}</span>
                <div
                  className="w-full rounded-t-2xl bg-gradient-brand"
                  style={{ height: `${t.wert * 1.4}px` }}
                />
                <span className="text-xs">{t.name}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
