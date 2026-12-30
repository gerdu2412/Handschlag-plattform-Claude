import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, Plus, Building2 } from "lucide-react";
import { useState } from "react";
import { AppShell, Card } from "@/components/app-shell";
import { useBetrieb } from "@/platform/auth/auth-context";
import { kundeAnlegen, useKunden, type NeuerKunde } from "@/platform/data/stammdaten";
import { BeispieldatenHinweis } from "@/platform/ui/beispieldaten-hinweis";

export const Route = createFileRoute("/kunden/")({
  head: () => ({
    meta: [
      { title: "Kundenverwaltung | Handschlag mit KI" },
      {
        name: "description",
        content:
          "Stammdaten, Ansprechpartner, Standorte und komplette Historie aller Kunden im Handwerksbetrieb.",
      },
      { property: "og:title", content: "Kundenverwaltung | Handschlag mit KI" },
      {
        property: "og:description",
        content: "Kunden, Angebote, Aufträge und Rechnungen übersichtlich auf dem Smartphone.",
      },
    ],
  }),
  component: CustomersPage,
});

function CustomersPage() {
  const [q, setQ] = useState("");
  const { daten, laedt, fehler, neuLaden } = useKunden();
  const customers = daten.kunden;
  const list = customers.filter((c) =>
    (c.name + c.contact + c.address).toLowerCase().includes(q.toLowerCase()),
  );
  const { betriebId, rolle } = useBetrieb();
  const darfAnlegen = rolle !== "monteur";
  const [neu, setNeu] = useState<NeuerKunde | null>(null);
  const [speichertFehler, setSpeichertFehler] = useState<string | null>(null);

  async function anlegen() {
    if (!neu?.name.trim()) {
      setSpeichertFehler("Bitte einen Namen angeben.");
      return;
    }
    try {
      await kundeAnlegen(betriebId, { ...neu, name: neu.name.trim() });
      setNeu(null);
      setSpeichertFehler(null);
      neuLaden();
    } catch {
      setSpeichertFehler("Kunde konnte nicht angelegt werden.");
    }
  }

  return (
    <AppShell
      title="Kunden"
      subtitle={`${customers.length} Kunden`}
      action={
        darfAnlegen ? (
          <button
            onClick={() => setNeu(neu ? null : { name: "" })}
            aria-label="Neuer Kunde"
            className="flex h-10 w-10 items-center justify-center rounded-full gradient-primary text-primary-foreground shadow-float"
          >
            <Plus className="h-5 w-5" />
          </button>
        ) : undefined
      }
    >
      {neu && (
        <Card className="mb-4 space-y-2">
          {(
            [
              ["name", "Name / Firma"],
              ["typ", "Art, z. B. Privat · Sanitär"],
              ["ansprechpartner", "Ansprechpartner"],
              ["telefon", "Telefon"],
              ["email", "E-Mail"],
              ["adresse", "Adresse"],
            ] as const
          ).map(([k, label]) => (
            <input
              key={k}
              placeholder={label}
              value={neu[k] ?? ""}
              onChange={(e) => setNeu({ ...neu, [k]: e.target.value })}
              className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring/40"
            />
          ))}
          {speichertFehler && <p className="text-sm text-destructive">{speichertFehler}</p>}
          <button
            onClick={() => void anlegen()}
            className="w-full rounded-xl gradient-primary py-2.5 text-sm font-semibold text-primary-foreground"
          >
            Kunde speichern
          </button>
        </Card>
      )}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Kunde suchen"
          className="w-full rounded-xl border border-border bg-card py-3 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring/40"
        />
      </div>

      <div className="mt-4 space-y-3">
        {list.map((c) => (
          <Link key={c.id} to="/kunden/$customerId" params={{ customerId: c.id }}>
            <Card className="mb-3 flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary">
                <Building2 className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{c.name}</p>
                <p className="truncate text-sm text-muted-foreground">{c.type}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">{c.openOrders}</p>
                <p className="text-[11px] text-muted-foreground">offen</p>
              </div>
            </Card>
          </Link>
        ))}
        {laedt && customers.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">Wird geladen …</p>
        )}
        {fehler && <p className="py-10 text-center text-sm text-destructive">{fehler}</p>}
        {!laedt && !fehler && customers.length === 0 && (
          <BeispieldatenHinweis text="Noch keine Kunden angelegt." onAngelegt={neuLaden} />
        )}
      </div>
    </AppShell>
  );
}
