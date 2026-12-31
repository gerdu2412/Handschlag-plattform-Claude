import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search, Plus, CalendarDays, List } from "lucide-react";
import { AppShell, Card, Pill } from "@/components/app-shell";
import { orderStatuses, statusTone, useAuftraege } from "@/platform/data/stammdaten";
import { BeispieldatenHinweis } from "@/platform/ui/beispieldaten-hinweis";
import { useBetrieb } from "@/platform/auth/auth-context";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auftraege/")({
  head: () => ({
    meta: [
      { title: "Aufträge verwalten | Handschlag mit KI" },
      {
        name: "description",
        content:
          "Alle Aufträge nach Status filtern: Neu, Geplant, Unterwegs, In Arbeit, Abgeschlossen und Abgerechnet.",
      },
      { property: "og:title", content: "Aufträge verwalten | Handschlag mit KI" },
      {
        property: "og:description",
        content: "Auftragsliste mit Status, Terminen, Kunden und KI-Dokumentation.",
      },
    ],
  }),
  component: OrdersPage,
});

function OrdersPage() {
  const [filter, setFilter] = useState<string>("Alle");
  const [q, setQ] = useState("");
  const [ansicht, setAnsicht] = useState<"liste" | "kalender">("liste");
  const { daten: orders, laedt, fehler, neuLaden } = useAuftraege();
  const { rolle } = useBetrieb();
  const darfAnlegen = ["administrator", "geschaeftsfuehrer", "buero", "bauleiter"].includes(rolle);

  const list = orders.filter(
    (o) =>
      (filter === "Alle" || o.status === filter) &&
      (o.title + o.customer + o.nr).toLowerCase().includes(q.toLowerCase()),
  );
  const kalender = new Map<string, typeof list>();
  for (const order of list
    .filter((o) => o.plannedDate)
    .sort((a, b) => (a.plannedDate ?? "").localeCompare(b.plannedDate ?? ""))) {
    const key = order.plannedDate!;
    kalender.set(key, [...(kalender.get(key) ?? []), order]);
  }

  return (
    <AppShell
      title="Aufträge"
      subtitle={`${orders.length} Aufträge gesamt`}
      action={
        darfAnlegen ? (
          <Link
            to="/auftraege/neu"
            aria-label="Neuer Auftrag"
            className="flex h-10 w-10 items-center justify-center rounded-full gradient-primary text-primary-foreground shadow-float"
          >
            <Plus className="h-5 w-5" />
          </Link>
        ) : undefined
      }
    >
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Auftrag, Kunde oder Nummer suchen"
          className="w-full rounded-xl border border-border bg-card py-3 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring/40"
        />
      </div>

      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {["Alle", ...orderStatuses].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors",
              filter === s
                ? "border-transparent bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground",
            )}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="mt-3 flex justify-end gap-2">
        <button
          onClick={() => setAnsicht("liste")}
          className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium ${ansicht === "liste" ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}
        >
          <List className="size-3.5" />
          Liste
        </button>
        <button
          onClick={() => setAnsicht("kalender")}
          className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium ${ansicht === "kalender" ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}
        >
          <CalendarDays className="size-3.5" />
          Zeitplan
        </button>
      </div>

      {ansicht === "liste" ? (
        <div className="mt-4 space-y-3">
          {list.map((o) => (
            <Link key={o.id} to="/auftraege/$orderId" params={{ orderId: o.id }}>
              <Card className="mb-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-foreground">
                      {o.nr} · {o.date} · {o.time}
                    </p>
                    <p className="truncate font-semibold">{o.title}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {o.customer} · {o.address.split(",")[0]}
                    </p>
                  </div>
                  <Pill className={statusTone(o.status)}>{o.status}</Pill>
                </div>
                <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
                  <span>{o.photos} Fotos</span>
                  <span>{o.voiceLogs} Sprachlogs</span>
                  <span>{o.crew.length} Mitarbeiter</span>
                </div>
              </Card>
            </Link>
          ))}
          {laedt && orders.length === 0 && (
            <p className="py-10 text-center text-sm text-muted-foreground">Wird geladen …</p>
          )}
          {fehler && <p className="py-10 text-center text-sm text-destructive">{fehler}</p>}
          {!laedt && !fehler && orders.length === 0 && (
            <BeispieldatenHinweis text="Noch keine Aufträge angelegt." onAngelegt={neuLaden} />
          )}
          {!laedt && orders.length > 0 && list.length === 0 && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Keine Aufträge gefunden.
            </p>
          )}
        </div>
      ) : (
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {[...kalender.entries()].map(([day, dayOrders]) => (
            <Card key={day}>
              <div className="border-b border-border p-3 font-semibold">
                {new Date(`${day}T12:00:00`).toLocaleDateString("de-DE", {
                  weekday: "long",
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </div>
              <div className="space-y-2 p-3">
                {dayOrders.map((o) => (
                  <Link
                    key={o.id}
                    to="/auftraege/$orderId"
                    params={{ orderId: o.id }}
                    className="block rounded-lg border border-border p-3 hover:bg-secondary/60"
                  >
                    <p className="text-xs text-muted-foreground">
                      {o.time || "Zeit offen"} · {o.nr}
                    </p>
                    <p className="font-medium">{o.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {o.customer} · {o.status}
                    </p>
                  </Link>
                ))}
              </div>
            </Card>
          ))}
          {kalender.size === 0 && (
            <Card>
              <p className="p-8 text-center text-sm text-muted-foreground">
                Für diese Aufträge sind noch keine Tage geplant.
              </p>
            </Card>
          )}
        </div>
      )}
    </AppShell>
  );
}
