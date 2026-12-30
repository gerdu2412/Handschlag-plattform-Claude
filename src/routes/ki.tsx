import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, Send, FileText, Mail, CalendarDays, Wand2 } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/ki")({
  head: () => ({
    meta: [
      { title: "KI-Assistent für Handwerksbetriebe | Handschlag mit KI" },
      {
        name: "description",
        content:
          "Chat-Assistent, der Berichte schreibt, Kundenanfragen analysiert, Angebote vorbereitet und Termine zusammenfasst.",
      },
      { property: "og:title", content: "KI-Assistent für Handwerksbetriebe | Handschlag mit KI" },
      {
        property: "og:description",
        content: "Fragen stellen, Texte verbessern, Angebote und Berichte automatisch erzeugen.",
      },
    ],
  }),
  component: AiPage,
});

const prompts = [
  { icon: FileText, label: "Baustellenbericht für A-2310 schreiben" },
  { icon: Mail, label: "Antwort auf Anfrage Vogt KG entwerfen" },
  { icon: Wand2, label: "Angebotstext professioneller formulieren" },
  { icon: CalendarDays, label: "Termine dieser Woche zusammenfassen" },
];

type Msg = { role: "user" | "ai"; text: string };

function AiPage() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "ai",
      text: "Hallo Marco! Ich kann Berichte schreiben, Anfragen analysieren, Angebote vorbereiten oder Texte verbessern. Womit soll ich starten?",
    },
  ]);
  const [input, setInput] = useState("");

  const send = (text: string) => {
    if (!text.trim()) return;
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setTimeout(() => {
      setMessages((m) => [
        ...m,
        {
          role: "ai",
          text: "Ich habe die Sprachprotokolle, Zeiten, Materialien und Fotos zu diesem Auftrag ausgewertet. Entwurf erstellt: Arbeitszeit 6,5 h, 2 Monteure, Pufferspeicher 800 l gesetzt, Nacharbeit: Wanddurchfuehrung erweitern. Soll ich daraus ein PDF erzeugen?",
        },
      ]);
    }, 700);
  };

  return (
    <AppShell title="KI-Assistent" subtitle="Immer auf Ihre Betriebsdaten trainiert">
      <div className="space-y-3">
        {messages.map((m, i) => (
          <div
            key={i}
            className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}
          >
            <div
              className={cn(
                "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                m.role === "user"
                  ? "gradient-primary text-primary-foreground"
                  : "card-surface",
              )}
            >
              {m.role === "ai" && (
                <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <Sparkles className="h-3.5 w-3.5" /> Assistent
                </span>
              )}
              {m.text}
            </div>
          </div>
        ))}
      </div>

      {messages.length === 1 && (
        <div className="mt-5 space-y-2">
          {prompts.map((p) => (
            <button
              key={p.label}
              onClick={() => send(p.label)}
              className="card-surface flex w-full items-center gap-3 p-4 text-left text-sm"
            >
              <p.icon className="h-4 w-4 shrink-0 text-primary" />
              {p.label}
            </button>
          ))}
        </div>
      )}

      <div className="fixed bottom-24 left-1/2 w-full max-w-md -translate-x-1/2 px-4">
        <div className="flex items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-float">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send(input)}
            placeholder="Frage stellen …"
            className="flex-1 bg-transparent px-2 text-sm outline-none"
          />
          <button
            onClick={() => send(input)}
            className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary text-primary-foreground"
            aria-label="Senden"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </AppShell>
  );
}
