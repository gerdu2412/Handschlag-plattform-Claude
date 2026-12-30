import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Search,
  Package,
  MapPin,
  Navigation,
  ExternalLink,
  Check,
  PackageSearch,
} from "lucide-react";
import { AppShell, Card, Pill, SectionTitle } from "@/components/app-shell";
import { useAuftraege } from "@/platform/data/stammdaten";
import {
  companyStock,
  findStock,
  findStoreOffers,
  navigationUrl,
  saveMaterialRequest,
} from "@/lib/material-catalog";

export const Route = createFileRoute("/materialabfrage")({
  head: () => ({
    meta: [
      { title: "Materialabfrage – Bestand & Baumärkte | Handschlag mit KI" },
      {
        name: "description",
        content:
          "Produkt eingeben, Firmenbestand prüfen und bei fehlendem Lagerbestand Baumärkte im Umkreis mit Preis, Navigation und Angebot finden.",
      },
      { property: "og:title", content: "Materialabfrage | Handschlag mit KI" },
      {
        property: "og:description",
        content: "Bestandsabfrage und Beschaffungsvorschläge inklusive Übernahme in den Auftrag.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MaterialabfragePage,
});

function MaterialabfragePage() {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const { daten: orders } = useAuftraege();
  const [orderId, setOrderId] = useState("");
  useEffect(() => {
    if (!orderId && orders[0]) setOrderId(orders[0].id);
  }, [orderId, orders]);
  const [qty, setQty] = useState("1");
  const [taken, setTaken] = useState<string | null>(null);

  const stock = submitted ? findStock(submitted) : [];
  const available = stock.filter((s) => s.qty > 0);
  const offers = submitted && available.length === 0 ? findStoreOffers(submitted) : [];

  const take = (product: string, source: string, price?: number, offerUrl?: string) => {
    saveMaterialRequest({
      orderId,
      product,
      qty,
      source,
      ...(price !== undefined ? { price } : {}),
      ...(offerUrl !== undefined ? { offerUrl } : {}),
    });
    setTaken(`${product} · ${source}`);
  };

  return (
    <AppShell title="Materialabfrage" subtitle="Bestand & Beschaffung" back="/">
      <Card className="mb-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(query);
            setTaken(null);
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Produkt eingeben, z. B. Kupferrohr 22 mm"
              className="w-full rounded-xl border border-border bg-background py-3 pl-9 pr-3 text-sm outline-none focus:border-primary"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
          >
            Suchen
          </button>
        </form>
        {!submitted && (
          <div className="mt-3 flex flex-wrap gap-2">
            {companyStock.slice(0, 4).map((s) => (
              <button
                key={s.product}
                type="button"
                onClick={() => {
                  setQuery(s.product);
                  setSubmitted(s.product);
                }}
                className="rounded-full bg-muted px-3 py-1.5 text-xs font-medium"
              >
                {s.product}
              </button>
            ))}
          </div>
        )}
      </Card>

      {submitted && (
        <>
          <SectionTitle>Bestand im Betrieb</SectionTitle>
          <Card className="mb-5">
            {available.length === 0 ? (
              <div className="flex items-start gap-3">
                <PackageSearch className="mt-0.5 h-5 w-5 text-warning" />
                <div>
                  <p className="text-sm font-semibold">Kein Bestand vorhanden</p>
                  <p className="text-xs text-muted-foreground">
                    „{submitted}" ist aktuell nicht im Lager. Unten Baumärkte im Umkreis.
                  </p>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {available.map((s) => (
                  <li key={s.product} className="py-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex min-w-0 items-center gap-2 text-sm font-semibold">
                        <Package className="h-4 w-4 shrink-0 text-primary" />
                        <span className="truncate">{s.product}</span>
                      </span>
                      <Pill className="bg-success/15 text-success">
                        {s.qty} {s.unit}
                      </Pill>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {s.location} · Stand {s.updatedAt}
                    </p>
                    <button
                      type="button"
                      onClick={() => take(s.product, `Lager: ${s.location}`)}
                      className="mt-2 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold"
                    >
                      In Auftrag übernehmen
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {offers.length > 0 && (
            <>
              <SectionTitle>Baumärkte im Umkreis</SectionTitle>
              <div className="mb-5 space-y-3">
                {offers.map((o) => (
                  <Card key={o.store}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{o.store}</p>
                        <p className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5" /> {o.address} · {o.distanceKm} km
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">{o.availability}</p>
                      </div>
                      <span className="shrink-0 text-sm font-bold">
                        {o.price.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <a
                        href={navigationUrl(o.address)}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold"
                      >
                        <Navigation className="h-3.5 w-3.5" /> Navigation
                      </a>
                      <a
                        href={o.offerUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> Angebot
                      </a>
                      <button
                        type="button"
                        onClick={() => take(submitted, o.store, o.price, o.offerUrl)}
                        className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
                      >
                        In Auftrag übernehmen
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            </>
          )}

          <SectionTitle>Übernahme in Auftrag</SectionTitle>
          <Card>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Auftrag</label>
            <select
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              className="mb-3 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
            >
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.nr} · {o.title}
                </option>
              ))}
            </select>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Menge</label>
            <input
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              placeholder="z. B. 14 m"
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
            />
            {taken && (
              <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-success">
                <Check className="h-4 w-4" /> {taken} für den Auftrag vorgemerkt
              </p>
            )}
          </Card>
        </>
      )}
    </AppShell>
  );
}
