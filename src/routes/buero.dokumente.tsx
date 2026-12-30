import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Download,
  ExternalLink,
  FolderOpen,
  Receipt,
  FileText,
  Truck,
  Hammer,
  FileSignature,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/modules/buero/components/ui-kit";
import { dokumente, type Dokument } from "@/modules/buero/data/mock";

export const Route = createFileRoute("/buero/dokumente")({
  head: () => ({
    meta: [
      { title: "Dokumente – Feierabend-Garant" },
      {
        name: "description",
        content: "Automatische Dokumentenablage: KI erkennt Typ, Kunde, Projekt und Datum.",
      },
      { property: "og:title", content: "Dokumente – Feierabend-Garant" },
      { property: "og:description", content: "Automatische Dokumentenablage mit KI-Erkennung." },
    ],
  }),
  component: Dokumente,
});

const kategorien = [
  { typ: "Rechnungen", icon: Receipt },
  { typ: "Angebote", icon: FileText },
  { typ: "Lieferscheine", icon: Truck },
  { typ: "Projekte", icon: Hammer },
  { typ: "Verträge", icon: FileSignature },
] as const;

function Dokumente() {
  const [filter, setFilter] = useState<string>("Rechnungen");
  const [aktiv, setAktiv] = useState<Dokument | null>(null);
  const liste = dokumente.filter((d) => d.typ === filter);

  return (
    <>
      <PageHeader
        title="Dokumente"
        subtitle="30 Belege automatisch abgelegt – keine manuelle Sortierung mehr."
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {kategorien.map((k) => {
          const anzahl = dokumente.filter((d) => d.typ === k.typ).length;
          const aktivKat = filter === k.typ;
          return (
            <button
              key={k.typ}
              onClick={() => setFilter(k.typ)}
              className={`rounded-xl border p-4 text-left transition-colors ${
                aktivKat
                  ? "border-primary/40 bg-card shadow-xs"
                  : "border-border bg-card/60 hover:bg-card"
              }`}
            >
              <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
                <k.icon className="size-4" />
              </span>
              <p className="mt-3 text-sm font-medium">{k.typ}</p>
              <p className="text-xs text-muted-foreground">{anzahl} Dokumente</p>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{filter}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {liste.map((d) => (
              <button
                key={d.id}
                onClick={() => setAktiv(d)}
                className="flex w-full items-center gap-3 rounded-lg border border-border px-3.5 py-2.5 text-left transition-colors hover:bg-secondary/60"
              >
                <FolderOpen className="size-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{d.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {d.kunde} · {d.projekt}
                  </span>
                </span>
                <span className="text-xs text-muted-foreground">{d.datum}</span>
              </button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">KI-Erkennung</CardTitle>
          </CardHeader>
          <CardContent>
            {aktiv ? (
              <div className="space-y-4">
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {[
                    ["Dokumenttyp", aktiv.typ],
                    ["Kunde", aktiv.kunde],
                    ["Projekt", aktiv.projekt],
                    ["Datum", aktiv.datum],
                  ].map(([l, w]) => (
                    <div key={l} className="rounded-lg bg-secondary/70 px-3 py-2">
                      <p className="text-[11px] text-muted-foreground">{l}</p>
                      <p className="text-sm font-medium">{w}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="mb-1 text-xs font-medium text-muted-foreground uppercase">
                    Zusammenfassung
                  </p>
                  <p className="text-sm">{aktiv.zusammenfassung}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button>
                    <ExternalLink className="size-4" /> Öffnen
                  </Button>
                  <Button variant="secondary">
                    <Download className="size-4" /> Download
                  </Button>
                  <Button variant="secondary">
                    <FolderOpen className="size-4" /> Projekt anzeigen
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Dokument auswählen, um die KI-Analyse zu sehen.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
