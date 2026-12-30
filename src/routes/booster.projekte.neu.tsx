import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell, Card } from "@/modules/booster/components/AppShell";
import { GEWERKE, kunden, PROJEKTARTEN, STILE } from "@/modules/booster/data/data";

export const Route = createFileRoute("/booster/projekte/neu")({
  head: () => ({
    meta: [
      { title: "Neues Projekt anlegen – Kreativ- & Verkaufs-Booster" },
      {
        name: "description",
        content: "Kundenprojekt mit Gewerk, Projektart, Budget und Stilrichtung anlegen.",
      },
      { property: "og:title", content: "Neues Projekt anlegen" },
      {
        property: "og:description",
        content: "In wenigen Schritten zum visualisierten Kundenprojekt.",
      },
    ],
  }),
  component: NeuesProjekt,
});

function NeuesProjekt() {
  const navigate = useNavigate();
  const [foto, setFoto] = useState<string | null>(null);
  const [gespeichert, setGespeichert] = useState(false);

  return (
    <AppShell title="Neues Projekt" subtitle="Kundenprojekt anlegen und Projektfoto hochladen">
      <form
        className="grid max-w-5xl gap-6 lg:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          setGespeichert(true);
          setTimeout(() => navigate({ to: "/booster/projekte/$id", params: { id: "p1" } }), 900);
        }}
      >
        <Card className="space-y-4">
          <Field label="Kunde">
            <select className="input">
              {kunden.slice(0, 15).map((k) => (
                <option key={k.id}>{k.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Gewerk">
            <select className="input">
              {GEWERKE.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </Field>
          <Field label="Projektart">
            <select className="input">
              {PROJEKTARTEN.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Budget">
              <input className="input" type="number" defaultValue={25000} />
            </Field>
            <Field label="Stilrichtung">
              <select className="input">
                {STILE.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Bemerkungen">
            <textarea
              className="input min-h-24"
              placeholder="Wünsche des Kunden, Besonderheiten …"
            />
          </Field>
        </Card>

        <Card className="flex flex-col">
          <label className="mb-2 text-sm font-medium">Projektfoto</label>
          <label className="flex flex-1 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-muted/40 p-6 text-center transition-colors hover:border-ring">
            {foto ? (
              <img src={foto} alt="Projektfoto" className="max-h-72 rounded-xl object-cover" />
            ) : (
              <span className="text-sm text-muted-foreground">
                Foto hierher ziehen oder klicken
                <br />
                <span className="text-xs">JPG, PNG · max. 20 MB</span>
              </span>
            )}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setFoto(URL.createObjectURL(file));
              }}
            />
          </label>
          <button
            type="submit"
            className="mt-6 rounded-xl bg-gradient-brand px-5 py-3 text-sm font-medium text-primary-foreground shadow-soft"
          >
            {gespeichert ? "Projekt angelegt ✓" : "Projekt anlegen"}
          </button>
        </Card>
      </form>

      <style>{`.input{width:100%;border-radius:0.75rem;border:1px solid var(--input);background:var(--background);padding:0.625rem 0.875rem;font-size:0.875rem;outline:none}`}</style>
    </AppShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}
