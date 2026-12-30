import { createFileRoute } from "@tanstack/react-router";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/modules/buero/components/ui-kit";
import { auswertungen, zeitersparnis } from "@/modules/buero/data/mock";

export const Route = createFileRoute("/buero/auswertungen")({
  head: () => ({
    meta: [
      { title: "Auswertungen – Feierabend-Garant" },
      {
        name: "description",
        content: "Zeitersparnis, Bearbeitungszeit, Antwortzeit und Top-Zeitfresser im Überblick.",
      },
      { property: "og:title", content: "Auswertungen – Feierabend-Garant" },
      {
        property: "og:description",
        content: "Zeitersparnis und Kennzahlen Ihres Büros im Überblick.",
      },
    ],
  }),
  component: Auswertungen,
});

const navy = "oklch(0.32 0.083 257)";
const gruen = "oklch(0.6 0.13 158)";

function Auswertungen() {
  return (
    <>
      <PageHeader
        title="Auswertungen"
        subtitle="Wie viel Bürozeit die KI Ihrem Betrieb zurückgibt."
      />
      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Zeitersparnis (Minuten/Tag)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={zeitersparnis.verlauf}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="tag" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip />
                <Area
                  dataKey="minuten"
                  stroke={gruen}
                  fill={gruen}
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Bearbeitungszeit pro Vorgang (Min.)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={auswertungen.bearbeitungszeit}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="monat" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="vorher" fill={navy} radius={[4, 4, 0, 0]} />
                <Bar dataKey="nachher" fill={gruen} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Antwortzeit an Kunden (Std.)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={auswertungen.antwortzeit}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="monat" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip />
                <Line dataKey="stunden" stroke={navy} strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Automatisierungen pro Monat</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={auswertungen.automatisierungenProMonat}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="monat" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="anzahl" fill={gruen} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Top Zeitfresser (Minuten/Monat)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {auswertungen.zeitfresser.map((z) => (
              <div key={z.thema}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{z.thema}</span>
                  <span className="text-muted-foreground">{z.minuten} min</span>
                </div>
                <div className="h-2 w-full rounded-full bg-secondary">
                  <div
                    className="h-2 rounded-full bg-primary"
                    style={{ width: `${(z.minuten / 320) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
