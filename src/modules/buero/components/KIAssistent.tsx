import { useState } from "react";
import { Bot, Send, FileText, FolderOpen, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Nachricht = {
  rolle: "user" | "ki";
  text: string;
  treffer?: { label: string; wert: string }[];
};

const start: Nachricht[] = [
  {
    rolle: "ki",
    text: "Guten Morgen! Ich habe heute Nacht 6 E-Mails vorsortiert und 3 Antworten vorbereitet. Frag mich nach Dokumenten, Projekten oder Kunden.",
  },
];

export function KIAssistent() {
  const [nachrichten, setNachrichten] = useState<Nachricht[]>(start);
  const [eingabe, setEingabe] = useState("");

  const senden = (text: string) => {
    if (!text.trim()) return;
    setNachrichten((n) => [
      ...n,
      { rolle: "user", text },
      {
        rolle: "ki",
        text: "Gefunden: Rechnung RE-2026-0312 für Kunde Müller GmbH.",
        treffer: [
          { label: "Dokument", wert: "RE-2026-0312.pdf" },
          { label: "Projekt", wert: "Heizung Altbau" },
          { label: "Datum", wert: "12.02.2026" },
          { label: "Ansprechpartner", wert: "Peter Müller" },
        ],
      },
    ]);
    setEingabe("");
  };

  return (
    <aside className="hidden w-[340px] shrink-0 flex-col border-l border-border bg-card xl:flex">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3.5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Bot className="size-4" />
        </span>
        <div className="leading-tight">
          <p className="text-sm font-semibold">KI-Assistent</p>
          <p className="text-[11px] text-muted-foreground">Suche &amp; Zusammenfassungen</p>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {nachrichten.map((n, i) => (
          <div key={i} className={n.rolle === "user" ? "flex justify-end" : ""}>
            <div
              className={
                n.rolle === "user"
                  ? "max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-sm text-primary-foreground"
                  : "max-w-[95%] text-sm text-foreground"
              }
            >
              <p className="whitespace-pre-line">{n.text}</p>
              {n.treffer && (
                <div className="mt-2 space-y-1.5 rounded-xl border border-border bg-secondary/60 p-3">
                  {n.treffer.map((t) => (
                    <div key={t.label} className="flex items-center gap-2 text-xs">
                      {t.label === "Dokument" ? (
                        <FileText className="size-3.5 text-muted-foreground" />
                      ) : t.label === "Projekt" ? (
                        <FolderOpen className="size-3.5 text-muted-foreground" />
                      ) : (
                        <User className="size-3.5 text-muted-foreground" />
                      )}
                      <span className="text-muted-foreground">{t.label}:</span>
                      <span className="font-medium">{t.wert}</span>
                    </div>
                  ))}
                  <Button size="sm" variant="secondary" className="mt-1 h-7 w-full text-xs">
                    Dokument öffnen
                  </Button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-border p-3">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {["Wo liegt die Rechnung von Müller?", "Offene Angebote?"].map((v) => (
            <button
              key={v}
              onClick={() => senden(v)}
              className="rounded-full border border-border px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-secondary"
            >
              {v}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            senden(eingabe);
          }}
          className="flex gap-2"
        >
          <Input
            value={eingabe}
            onChange={(e) => setEingabe(e.target.value)}
            placeholder="Frage stellen …"
            className="h-9"
          />
          <Button type="submit" size="icon" className="size-9 shrink-0">
            <Send className="size-4" />
          </Button>
        </form>
      </div>
    </aside>
  );
}
