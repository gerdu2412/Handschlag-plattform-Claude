import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  Receipt,
  FileText,
  Sparkles,
  ArrowRight,
  TrendingUp,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { automatisierungen, zeitersparnis } from "@/modules/buero/data/mock";

export const Route = createFileRoute("/buero/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard – Feierabend-Garant" },
      {
        name: "description",
        content: "Heutige Aufgaben, Zeitersparnis und Automatisierungen auf einen Blick.",
      },
      { property: "og:title", content: "Dashboard – Feierabend-Garant" },
      {
        property: "og:description",
        content: "Heutige Aufgaben, Zeitersparnis und Automatisierungen auf einen Blick.",
      },
    ],
  }),
  component: Dashboard,
});

const aufgaben = [
  { icon: Mail, label: "Offene Kundenanfragen", anzahl: 6, to: "/buero/anfragen" as const },
  { icon: Phone, label: "Rückrufe", anzahl: 3, to: "/buero/anfragen" as const },
  { icon: Receipt, label: "Rechnungen", anzahl: 4, to: "/buero/rechnungen" as const },
  { icon: FileText, label: "Angebote", anzahl: 5, to: "/buero/angebote" as const },
];

const quickWins = [
  {
    titel: "Angebotserstellung",
    nutzen: "spart ca. 35 min pro Angebot",
    to: "/buero/angebote" as const,
  },
  {
    titel: "Antwortgenerator",
    nutzen: "spart ca. 7 min pro E-Mail",
    to: "/buero/anfragen" as const,
  },
  {
    titel: "Dokumentenablage",
    nutzen: "spart ca. 4 min pro Beleg",
    to: "/buero/dokumente" as const,
  },
];

function Dashboard() {
  return (
    <>
      <div className="mx-auto grid w-full max-w-7xl gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Heutige Aufgaben</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {aufgaben.map((a) => (
              <Link
                key={a.label}
                to={a.to}
                className="group flex items-center gap-3 rounded-xl border border-border p-4 transition-colors hover:border-primary/30 hover:bg-secondary/60"
              >
                <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary">
                  <a.icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-2xl leading-none font-semibold">{a.anzahl}</p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">{a.label}</p>
                </div>
                <ArrowRight className="ml-auto size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-primary text-primary-foreground">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-primary-foreground/90">
              <Clock className="size-4" /> Zeitersparnis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-primary-foreground/60">Heute</p>
            <p className="text-4xl font-semibold tracking-tight">{zeitersparnis.heute}</p>
            <p className="mt-1 text-xs text-primary-foreground/60">gespart</p>
            <div className="mt-5 space-y-3 border-t border-primary-foreground/15 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-primary-foreground/70">Diese Woche</span>
                <span className="font-medium">{zeitersparnis.woche}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-primary-foreground/70">Dieser Monat</span>
                <span className="font-medium">{zeitersparnis.monat}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="size-4 text-success" /> Automatisierungen heute
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {automatisierungen.map((a) => (
              <div
                key={a.text}
                className="flex items-center gap-3 rounded-lg bg-secondary/60 px-3.5 py-2.5 text-sm"
              >
                <CheckCircle2 className="size-4 shrink-0 text-success" />
                <span>{a.text}</span>
                <span className="ml-auto text-xs text-muted-foreground">{a.zeit}</span>
              </div>
            ))}
            <div className="pt-2">
              <p className="mb-1.5 text-xs text-muted-foreground">Automatisierungsgrad Büro</p>
              <Progress value={68} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="size-4 text-success" /> Quick Wins
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {quickWins.map((q) => (
              <div key={q.titel} className="rounded-xl border border-border p-3.5">
                <p className="text-sm font-medium">{q.titel}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{q.nutzen}</p>
                <Button asChild size="sm" variant="secondary" className="mt-2.5 h-7 text-xs">
                  <Link to={q.to}>Aktivieren</Link>
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
