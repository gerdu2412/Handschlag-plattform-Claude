import { createFileRoute, Link } from "@tanstack/react-router";
import { Phone, Mail, MapPin, User, FileText, ClipboardList } from "lucide-react";
import { AppShell, Card, Pill, SectionTitle } from "@/components/app-shell";
import { statusTone, useKunden } from "@/platform/data/stammdaten";

export const Route = createFileRoute("/kunden/$customerId")({
  head: () => ({
    meta: [
      { title: "Kundenakte | Handschlag mit KI" },
      {
        name: "description",
        content: "Kundenakte mit Stammdaten, Ansprechpartnern, Aufträgen, Angeboten und Historie.",
      },
      { property: "og:title", content: "Kundenakte | Handschlag mit KI" },
      {
        property: "og:description",
        content: "Alle Vorgänge eines Kunden auf einen Blick – mobil verfügbar.",
      },
    ],
  }),
  component: CustomerDetail,
});

function CustomerDetail() {
  const { customerId } = Route.useParams();
  const { daten, laedt, fehler } = useKunden();
  const c = daten.kunden.find((k) => k.id === customerId);
  if (!c) {
    return (
      <AppShell title="Kunde" back="/kunden">
        <p className="py-10 text-center text-sm text-muted-foreground">
          {laedt ? "Wird geladen …" : (fehler ?? "Dieser Kunde wurde nicht gefunden.")}
        </p>
      </AppShell>
    );
  }
  const customerOrders = daten.auftraege.filter((o) => o.customerId === c.id);
  const abgeschlossen = customerOrders.length - c.openOrders;

  return (
    <AppShell title={c.name} subtitle={c.type} back="/kunden">
      <Card className="space-y-2 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <User className="h-4 w-4" /> {c.contact}
        </p>
        <p className="flex items-center gap-2">
          <Phone className="h-4 w-4" /> {c.phone}
        </p>
        <p className="flex items-center gap-2">
          <Mail className="h-4 w-4" /> {c.email}
        </p>
        <p className="flex items-center gap-2">
          <MapPin className="h-4 w-4" /> {c.address}
        </p>
      </Card>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <Card>
          <p className="text-2xl font-semibold">{c.openOrders}</p>
          <p className="text-xs text-muted-foreground">offene Aufträge</p>
        </Card>
        <Card>
          <p className="text-2xl font-semibold">{abgeschlossen}</p>
          <p className="text-xs text-muted-foreground">abgeschlossene Aufträge</p>
        </Card>
      </div>

      <SectionTitle>Aufträge</SectionTitle>
      <div className="space-y-3">
        {customerOrders.map((o) => (
          <Link key={o.id} to="/auftraege/$orderId" params={{ orderId: o.id }}>
            <Card className="mb-3 flex items-center gap-3">
              <ClipboardList className="h-4 w-4 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{o.title}</p>
                <p className="text-xs text-muted-foreground">
                  {o.nr} · {o.date}
                </p>
              </div>
              <Pill className={statusTone(o.status)}>{o.status}</Pill>
            </Card>
          </Link>
        ))}
      </div>

      <SectionTitle>Angebote & Rechnungen</SectionTitle>
      <Card>
        <Link to="/buero/angebote" className="flex items-center gap-3">
          <FileText className="h-4 w-4 text-muted-foreground" />
          <p className="flex-1 text-sm">Angebote des Kunden ansehen</p>
          <span className="text-sm font-semibold text-primary">Öffnen</span>
        </Link>
      </Card>
    </AppShell>
  );
}
