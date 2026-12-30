import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  loadMaterialRequests,
  subscribeMaterialRequests,
  type MaterialRequest,
} from "@/lib/material-catalog";
import { Package, MapPin, CalendarDays } from "lucide-react";
import { AppShell, Card, Pill, SectionTitle } from "@/components/app-shell";
import { statusTone, useAuftraege } from "@/platform/data/stammdaten";

export const Route = createFileRoute("/materialbedarf")({
  head: () => ({
    meta: [
      { title: "Materialbedarf anstehende Aufträge | Handschlag mit KI" },
      {
        name: "description",
        content:
          "Übersicht des benötigten Materials für alle anstehenden und laufenden Aufträge – gebündelt als Packliste je Auftrag.",
      },
      { property: "og:title", content: "Materialbedarf | Handschlag mit KI" },
      {
        property: "og:description",
        content: "Alle Materialien der anstehenden Aufträge auf einen Blick.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MaterialBedarfPage,
});

function MaterialBedarfPage() {
  const [reqs, setReqs] = useState<MaterialRequest[]>([]);
  useEffect(() => {
    const sync = () => setReqs(loadMaterialRequests());
    sync();
    return subscribeMaterialRequests(sync);
  }, []);

  const { daten: orders } = useAuftraege();
  const upcoming = orders.filter((o) => o.status !== "Abgeschlossen" && o.status !== "Abgerechnet");

  const summary = new Map<string, string[]>();
  for (const o of upcoming) {
    for (const m of o.materials) {
      summary.set(m.name, [...(summary.get(m.name) ?? []), m.qty]);
    }
  }

  return (
    <AppShell title="Materialbedarf" subtitle="Anstehende Aufträge">
      <SectionTitle>Gesamtbedarf</SectionTitle>
      <Card className="mb-5">
        {summary.size === 0 ? (
          <p className="text-sm text-muted-foreground">
            Kein Material für anstehende Aufträge hinterlegt.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {[...summary.entries()].map(([name, qtys]) => (
              <li key={name} className="flex items-center justify-between gap-3 py-2.5">
                <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
                  <Package className="h-4 w-4 shrink-0 text-primary" />
                  <span className="truncate">{name}</span>
                </span>
                <span className="shrink-0 text-sm font-semibold text-muted-foreground">
                  {qtys.join(" + ")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <SectionTitle>Je Auftrag</SectionTitle>
      <div className="space-y-3">
        {upcoming.map((o) => (
          <Card key={o.id}>
            <div className="mb-2 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">{o.nr}</p>
                <Link
                  to="/auftraege/$orderId"
                  params={{ orderId: o.id }}
                  className="block truncate text-sm font-semibold"
                >
                  {o.title}
                </Link>
              </div>
              <Pill className={statusTone(o.status)}>{o.status}</Pill>
            </div>
            <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <CalendarDays className="h-3.5 w-3.5" /> {o.date} · {o.time}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {o.address}
              </span>
            </div>
            {o.materials.length === 0 ? (
              <p className="text-xs text-muted-foreground">Kein Material hinterlegt.</p>
            ) : (
              <ul className="space-y-1.5">
                {o.materials.map((m) => (
                  <li
                    key={m.name}
                    className="flex items-center justify-between gap-3 rounded-lg bg-muted/60 px-3 py-2 text-sm"
                  >
                    <span className="truncate">{m.name}</span>
                    <span className="shrink-0 font-semibold">{m.qty}</span>
                  </li>
                ))}
              </ul>
            )}
            {reqs.filter((r) => r.orderId === o.id).length > 0 && (
              <ul className="mt-2 space-y-1.5">
                {reqs
                  .filter((r) => r.orderId === o.id)
                  .map((r) => (
                    <li
                      key={r.id}
                      className="rounded-lg border border-dashed border-border px-3 py-2 text-sm"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="truncate">{r.product}</span>
                        <span className="shrink-0 font-semibold">{r.qty}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Vorgemerkt · {r.source}
                        {r.price !== undefined
                          ? ` · ${r.price.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}`
                          : ""}
                      </p>
                    </li>
                  ))}
              </ul>
            )}
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
