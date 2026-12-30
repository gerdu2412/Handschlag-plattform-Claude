import { createFileRoute } from "@tanstack/react-router";
import { Plug, ShieldCheck } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/modules/buero/components/ui-kit";
import { integrationen, mitarbeiter } from "@/modules/buero/data/mock";

export const Route = createFileRoute("/buero/einstellungen")({
  head: () => ({
    meta: [
      { title: "Einstellungen – Feierabend-Garant" },
      {
        name: "description",
        content: "Firmendaten, Stundensätze, Textbausteine, KI-Provider, Rollen und Integrationen.",
      },
      { property: "og:title", content: "Einstellungen – Feierabend-Garant" },
      {
        property: "og:description",
        content: "Firmendaten, KI-Provider, Rollen und Integrationen verwalten.",
      },
    ],
  }),
  component: Einstellungen,
});

function Einstellungen() {
  return (
    <>
      <PageHeader title="Einstellungen" subtitle="Betrieb, KI und Schnittstellen konfigurieren." />

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Firmendaten</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2 flex items-center gap-4">
              <span className="flex size-14 items-center justify-center rounded-xl bg-primary text-lg font-semibold text-primary-foreground">
                KH
              </span>
              <Button variant="secondary" size="sm">
                Logo hochladen
              </Button>
            </div>
            <div className="space-y-1.5">
              <Label>Firmenname</Label>
              <Input defaultValue="Krüger Haustechnik GmbH" />
            </div>
            <div className="space-y-1.5">
              <Label>E-Mail</Label>
              <Input defaultValue="buero@krueger-haustechnik.de" />
            </div>
            <div className="space-y-1.5">
              <Label>Stundensatz Monteur</Label>
              <Input defaultValue="68 €" />
            </div>
            <div className="space-y-1.5">
              <Label>Stundensatz Meister</Label>
              <Input defaultValue="89 €" />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Textbaustein Angebot</Label>
              <Textarea
                rows={3}
                defaultValue="Vielen Dank für Ihre Anfrage. Gerne unterbreiten wir Ihnen folgendes Angebot …"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="size-4" /> KI-Provider &amp; Rollen
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>KI-Provider</Label>
              <Select defaultValue="OpenAI">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["OpenAI", "Azure OpenAI", "Claude", "Gemini"].map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                API-Schlüssel wird serverseitig gespeichert (Backend-Anbindung vorbereitet).
              </p>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mitarbeiter</TableHead>
                  <TableHead>Rolle</TableHead>
                  <TableHead>Sichtbare Module</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mitarbeiter.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="font-medium">{m.name}</TableCell>
                    <TableCell className="text-muted-foreground">{m.rolle}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {m.rolle === "Meister"
                        ? "Anfragen, Angebote, Termine"
                        : m.rolle === "Büro"
                          ? "Anfragen, Dokumente, Rechnungen"
                          : "Alle Module"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Plug className="size-4" /> Integrationen
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {integrationen.map((i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-xl border border-border p-3.5"
              >
                <div>
                  <p className="text-sm font-medium">{i}</p>
                  <p className="text-xs text-muted-foreground">nicht verbunden</p>
                </div>
                <Button size="sm" variant="secondary" className="h-7 text-xs">
                  Verbinden
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
