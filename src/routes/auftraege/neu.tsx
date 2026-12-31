import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { AppShell, Card } from "@/components/app-shell";
import { supabase } from "@/integrations/supabase/client";
import { useBetrieb } from "@/platform/auth/auth-context";
import { auftragAnlegen, kundeAnlegen, ladeKundenRoh } from "@/platform/data/stammdaten";

export const Route = createFileRoute("/auftraege/neu")({
  validateSearch: (s: Record<string, unknown>): { angebotId?: string; projectId?: string } => ({
    ...(typeof s["angebotId"] === "string" ? { angebotId: s["angebotId"] } : {}),
    ...(typeof s["projectId"] === "string" ? { projectId: s["projectId"] } : {}),
  }),
  head: () => ({ meta: [{ title: "Neuer Auftrag | Handschlag mit KI" }] }),
  component: NeuerAuftrag,
});

type KundeKurz = { id: string; name: string; adresse: string | null };

const feld =
  "w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring/40";

function NeuerAuftrag() {
  const { angebotId, projectId } = Route.useSearch();
  const navigate = useNavigate();
  const { betriebId } = useBetrieb();

  const [kunden, setKunden] = useState<KundeKurz[]>([]);
  const [kundeId, setKundeId] = useState("");
  const [neuerKunde, setNeuerKunde] = useState("");
  const [titel, setTitel] = useState("");
  const [adresse, setAdresse] = useState("");
  const [datum, setDatum] = useState("");
  const [zeitfenster, setZeitfenster] = useState("");
  const [team, setTeam] = useState("");
  const [aufgaben, setAufgaben] = useState("");
  const [beschreibung, setBeschreibung] = useState("");
  const [fehler, setFehler] = useState<string | null>(null);
  const [laeuft, setLaeuft] = useState(false);

  useEffect(() => {
    void ladeKundenRoh()
      .then((k) => setKunden(k.map(({ id, name, adresse }) => ({ id, name, adresse }))))
      .catch(() => setFehler("Kunden konnten nicht geladen werden."));
  }, []);

  // Aus einem freigegebenen Angebot: Titel, Kunde und Leistungen übernehmen.
  useEffect(() => {
    if (!angebotId) return;
    void supabase
      .from("angebote")
      .select("titel, kunde_id, kunde_name, positionen")
      .eq("id", angebotId)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        setTitel(data.titel);
        if (data.kunde_id) setKundeId(data.kunde_id);
        else if (data.kunde_name) setNeuerKunde(data.kunde_name);
        const pos = Array.isArray(data.positionen) ? (data.positionen as { text?: string }[]) : [];
        setAufgaben(
          pos
            .map((p) => p.text ?? "")
            .filter(Boolean)
            .join("\n"),
        );
      });
  }, [angebotId]);

  useEffect(() => {
    if (!projectId) return;
    void supabase
      .from("projekte")
      .select("name,kunde_id")
      .eq("id", projectId)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        setTitel((aktuell) => aktuell || data.name);
        if (data.kunde_id) setKundeId(data.kunde_id);
      });
  }, [projectId]);

  async function speichern() {
    if (!titel.trim()) {
      setFehler("Bitte einen Titel angeben.");
      return;
    }
    setLaeuft(true);
    setFehler(null);
    try {
      let kid: string | null = kundeId || null;
      if (!kid && neuerKunde.trim()) {
        kid = (await kundeAnlegen(betriebId, { name: neuerKunde.trim(), adresse: adresse || "" }))
          .id;
      }
      const id = await auftragAnlegen(betriebId, {
        titel: titel.trim(),
        kundeId: kid,
        projektId: projectId ?? null,
        adresse: adresse || kunden.find((k) => k.id === kid)?.adresse || "",
        geplantAm: datum || null,
        zeitfenster,
        team: team
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        aufgaben: aufgaben
          .split("\n")
          .map((t) => t.trim())
          .filter(Boolean),
        beschreibung,
        angebotId: angebotId ?? null,
      });
      void navigate({ to: "/auftraege/$orderId", params: { orderId: id } });
    } catch {
      setFehler("Auftrag konnte nicht angelegt werden. Fehlen dir die Rechte dafür?");
    } finally {
      setLaeuft(false);
    }
  }

  return (
    <AppShell title="Neuer Auftrag" subtitle={angebotId ? "aus Angebot" : ""} back="/auftraege">
      <Card className="space-y-3">
        <input
          className={feld}
          placeholder="Titel, z. B. Badsanierung EG"
          value={titel}
          onChange={(e) => setTitel(e.target.value)}
        />
        <select
          className={feld}
          value={kundeId}
          onChange={(e) => {
            setKundeId(e.target.value);
            const k = kunden.find((x) => x.id === e.target.value);
            if (k?.adresse && !adresse) setAdresse(k.adresse);
          }}
          aria-label="Kunde"
        >
          <option value="">– neuer Kunde –</option>
          {kunden.map((k) => (
            <option key={k.id} value={k.id}>
              {k.name}
            </option>
          ))}
        </select>
        {!kundeId && (
          <input
            className={feld}
            placeholder="Name des neuen Kunden (optional)"
            value={neuerKunde}
            onChange={(e) => setNeuerKunde(e.target.value)}
          />
        )}
        <input
          className={feld}
          placeholder="Adresse der Baustelle"
          value={adresse}
          onChange={(e) => setAdresse(e.target.value)}
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            type="date"
            className={feld}
            value={datum}
            onChange={(e) => setDatum(e.target.value)}
            aria-label="Geplant am"
          />
          <input
            className={feld}
            placeholder="z. B. 08:00 – 16:00"
            value={zeitfenster}
            onChange={(e) => setZeitfenster(e.target.value)}
            aria-label="Zeitfenster"
          />
        </div>
        <input
          className={feld}
          placeholder="Team, mit Komma getrennt"
          value={team}
          onChange={(e) => setTeam(e.target.value)}
        />
        <textarea
          className={feld}
          rows={4}
          placeholder="Aufgaben, eine pro Zeile"
          value={aufgaben}
          onChange={(e) => setAufgaben(e.target.value)}
        />
        <textarea
          className={feld}
          rows={3}
          placeholder="Beschreibung (optional)"
          value={beschreibung}
          onChange={(e) => setBeschreibung(e.target.value)}
        />
        {fehler && <p className="text-sm text-destructive">{fehler}</p>}
        <button
          onClick={() => void speichern()}
          disabled={laeuft}
          className="w-full rounded-xl gradient-primary py-3 font-semibold text-primary-foreground disabled:opacity-60"
        >
          {laeuft ? "Wird angelegt …" : "Auftrag anlegen"}
        </button>
      </Card>
    </AppShell>
  );
}
