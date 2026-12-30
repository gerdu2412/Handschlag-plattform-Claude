import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell, Badge, Card } from "@/modules/booster/components/AppShell";
import {
  angebotFor,
  beraterById,
  kunden,
  projekte,
  visualisierungenFor,
} from "@/modules/booster/data/data";

export const Route = createFileRoute("/booster/kunden")({
  head: () => ({
    meta: [
      { title: "Kundenverwaltung – Kreativ- & Verkaufs-Booster" },
      {
        name: "description",
        content: "Alle Kunden mit Projektstatus, Visualisierungen, Angeboten und Berater.",
      },
      { property: "og:title", content: "Kundenverwaltung" },
      { property: "og:description", content: "Kunden, Projekte und Angebote zentral im Blick." },
    ],
  }),
  component: KundenPage,
});

function KundenPage() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("Alle");

  const rows = useMemo(
    () =>
      kunden
        .map((k) => {
          const projekt = projekte.find((p) => p.kundeId === k.id);
          return { kunde: k, projekt };
        })
        .filter(({ kunde, projekt }) => {
          const matchQ = (kunde.name + kunde.ort + (projekt?.titel ?? ""))
            .toLowerCase()
            .includes(q.toLowerCase());
          const matchS = status === "Alle" || projekt?.status === status;
          return matchQ && matchS;
        }),
    [q, status],
  );

  return (
    <AppShell
      title="Kunden"
      subtitle={`${kunden.length} Kunden · ${projekte.length} Projekte`}
      actions={
        <Link
          to="/booster/projekte/neu"
          className="rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft"
        >
          Neues Projekt
        </Link>
      }
    >
      <Card className="mb-6 flex flex-wrap gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Suche nach Kunde, Ort oder Projekt"
          className="min-w-60 flex-1 rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring"
        >
          {["Alle", "Neu", "Visualisierung", "Angebot", "Abgeschlossen", "Verloren"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </Card>

      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-4xl text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              {["Name", "Projekt", "Status", "Visualisierung", "Angebot", "Berater"].map((h) => (
                <th key={h} className="px-5 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map(({ kunde, projekt }) => (
              <tr key={kunde.id} className="transition-colors hover:bg-muted/40">
                <td className="px-5 py-3">
                  <p className="font-medium">{kunde.name}</p>
                  <p className="text-xs text-muted-foreground">{kunde.ort}</p>
                </td>
                <td className="px-5 py-3">
                  {projekt ? (
                    <Link
                      to="/booster/projekte/$id"
                      params={{ id: projekt.id }}
                      className="text-accent hover:underline"
                    >
                      {projekt.titel}
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
                <td className="px-5 py-3">
                  <Badge tone={projekt?.status === "Abgeschlossen" ? "green" : "neutral"}>
                    {projekt?.status ?? "Kein Projekt"}
                  </Badge>
                </td>
                <td className="px-5 py-3 text-muted-foreground">
                  {projekt ? `${visualisierungenFor(projekt.id).length} Entwürfe` : "—"}
                </td>
                <td className="px-5 py-3 text-muted-foreground">
                  {projekt ? (angebotFor(projekt.id)?.nummer ?? "—") : "—"}
                </td>
                <td className="px-5 py-3 text-muted-foreground">
                  {beraterById(kunde.beraterId)?.name}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </AppShell>
  );
}
