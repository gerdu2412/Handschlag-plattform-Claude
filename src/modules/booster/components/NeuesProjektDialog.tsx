import { useMemo, useState } from "react";
import { Badge, Card } from "@/modules/booster/components/AppShell";
import { BeforeAfter } from "@/modules/booster/components/BeforeAfter";
import { formatEuro, ideen, PROJEKTARTEN } from "@/modules/booster/data/data";
import {
  arbeitenFor,
  kaufobjekteFor,
  type Arbeit,
  type Kaufobjekt,
} from "@/modules/booster/data/details";
import { passeIdeeAnFotoAn } from "@/modules/booster/services/perspektive";

export interface GespeichertesProjekt {
  id: string;
  titel: string;
  vorher: string;
  nachher: string;
  kategorie: string;
  summe: number;
  objekte?: Kaufobjekt[];
  arbeiten?: Arbeit[];
  hinweise?: string[];
}

export function NeuesProjektDialog({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave?: (p: GespeichertesProjekt) => void;
}) {
  const [titel, setTitel] = useState("");
  const [foto, setFoto] = useState<string | null>(null);
  const [ideeId, setIdeeId] = useState<string | null>(null);
  const [kategorie, setKategorie] = useState("Alle");
  const [status, setStatus] = useState<"leer" | "anpassen" | "fertig">("leer");
  const [details, setDetails] = useState(false);
  const [objekte, setObjekte] = useState<Kaufobjekt[]>([]);
  const [arbeiten, setArbeiten] = useState<Arbeit[]>([]);
  const [schritt, setSchritt] = useState("");
  const [angepasst, setAngepasst] = useState<string | null>(null);
  const [hinweise, setHinweise] = useState<string[]>([]);

  const idee = ideen.find((i) => i.id === ideeId) ?? null;
  const liste = useMemo(
    () => ideen.filter((i) => kategorie === "Alle" || i.kategorie === kategorie),
    [kategorie],
  );

  const anpassen = async () => {
    if (!foto || !idee) return;
    setStatus("anpassen");
    setAngepasst(null);
    setHinweise([]);
    try {
      const ergebnis = await passeIdeeAnFotoAn(foto, idee.bild, setSchritt);
      setAngepasst(ergebnis.bild);
      setHinweise(ergebnis.hinweise);
    } catch {
      setAngepasst(idee.bild);
      setHinweise(["Idee konnte nur teilweise an das Foto angepasst werden."]);
    }
    setObjekte(kaufobjekteFor(idee.kategorie));
    setArbeiten(arbeitenFor(idee.kategorie));
    setSchritt("");
    setStatus("fertig");
  };

  const summeObjekte = objekte.reduce((s, o) => s + o.preis, 0);
  const summeArbeiten = arbeiten.reduce((s, a) => s + a.kosten, 0);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-primary/70 p-4 backdrop-blur sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6 rounded-3xl border border-border bg-background p-5 shadow-soft sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold">Neues Projekt</h2>
            <p className="text-sm text-muted-foreground">
              Foto des aktuellen Zustands hochladen, Idee auswählen und an die Gegebenheiten
              anpassen lassen.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl border border-border px-3 py-1.5 text-sm hover:bg-muted"
            aria-label="Schließen"
          >
            Schließen
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="flex flex-col">
            <p className="mb-2 text-sm font-medium">1 · Aktueller Zustand</p>
            <label className="flex flex-1 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-muted/40 p-6 text-center transition-colors hover:border-ring">
              {foto ? (
                <img
                  src={foto}
                  alt="Aktueller Zustand"
                  className="max-h-64 rounded-xl object-cover"
                />
              ) : (
                <span className="text-sm text-muted-foreground">
                  Foto hierher ziehen oder klicken
                  <br />
                  <span className="text-xs">z. B. Bad, Küche, Terrasse · JPG, PNG</span>
                </span>
              )}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = () => setFoto(String(reader.result));
                    reader.readAsDataURL(file);
                    setStatus("leer");
                  }
                }}
              />
            </label>
          </Card>

          <Card>
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-sm font-medium">2 · Idee aus der Ideenbibliothek</p>
              <select
                value={kategorie}
                onChange={(e) => setKategorie(e.target.value)}
                className="rounded-xl border border-input bg-background px-3 py-1.5 text-sm outline-none focus:border-ring"
              >
                {["Alle", ...PROJEKTARTEN].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
            <div className="grid max-h-72 grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3">
              {liste.map((i) => (
                <button
                  key={i.id}
                  onClick={() => {
                    setIdeeId(i.id);
                    setStatus("leer");
                  }}
                  className={`overflow-hidden rounded-xl border text-left transition-colors ${
                    ideeId === i.id
                      ? "border-accent ring-2 ring-accent"
                      : "border-border hover:border-ring"
                  }`}
                >
                  <img
                    src={i.bild}
                    alt={i.titel}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <span className="block p-2 text-xs">{i.titel}</span>
                </button>
              ))}
            </div>
          </Card>
        </div>

        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium">3 · Gegenüberstellung</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={anpassen}
                disabled={!foto || !idee || status === "anpassen"}
                className="rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft disabled:opacity-40"
              >
                {status === "anpassen" ? "Idee wird angepasst …" : "Idee an Foto anpassen"}
              </button>
              <button
                onClick={() => setDetails((d) => !d)}
                disabled={status !== "fertig"}
                className="rounded-xl border border-border px-4 py-2 text-sm font-medium disabled:opacity-40"
              >
                {details ? "Details ausblenden" : "Details anzeigen"}
              </button>
            </div>
          </div>

          {status === "anpassen" && (
            <p className="text-sm text-muted-foreground">
              {schritt || "Anpassung wird vorbereitet …"}
            </p>
          )}

          {foto && idee ? (
            <>
              <BeforeAfter
                vorher={foto}
                nachher={angepasst ?? idee.bild}
                className="max-h-[460px]"
              />
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <Badge tone="navy">{idee.kategorie}</Badge>
                <Badge>{idee.stil}</Badge>
                <Badge>{idee.material}</Badge>
                {status === "fertig" && (
                  <span>
                    Perspektive, Raumgeometrie und Einrichtungsgegenstände wurden an das Foto
                    angepasst.
                  </span>
                )}
              </div>
              {status === "fertig" && hinweise.length > 0 && (
                <ul className="grid gap-1 text-xs text-muted-foreground sm:grid-cols-2">
                  {hinweise.map((h) => (
                    <li key={h}>· {h}</li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Bitte Foto hochladen und eine Idee auswählen.
            </p>
          )}
        </Card>

        {details && status === "fertig" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <PositionsListe
              titel="Möbel & Gegenstände"
              summe={summeObjekte}
              felder={["Bezeichnung", "Quelle", "Preis"]}
              rows={objekte.map((o) => [o.id, o.bezeichnung, o.quelle, o.preis] as const)}
              onAdd={(a, b, c) =>
                setObjekte((prev) => [
                  ...prev,
                  { id: `ko-${Date.now()}`, bezeichnung: a, quelle: b, preis: c },
                ])
              }
              onRemove={(id) => setObjekte((prev) => prev.filter((o) => o.id !== id))}
            />
            <PositionsListe
              titel="Notwendige Arbeiten"
              summe={summeArbeiten}
              felder={["Arbeit", "Aufwand", "Kosten"]}
              rows={arbeiten.map((a) => [a.id, a.bezeichnung, a.aufwand, a.kosten] as const)}
              onAdd={(a, b, c) =>
                setArbeiten((prev) => [
                  ...prev,
                  { id: `ar-${Date.now()}`, bezeichnung: a, aufwand: b, kosten: c },
                ])
              }
              onRemove={(id) => setArbeiten((prev) => prev.filter((a) => a.id !== id))}
            />
            <Card className="lg:col-span-2 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Gesamtsumme Material und Arbeiten
              </span>
              <span className="font-display text-xl font-semibold">
                {formatEuro(summeObjekte + summeArbeiten)}
              </span>
            </Card>
          </div>
        )}
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <label className="text-sm font-medium">Projektname</label>
            <input
              value={titel}
              onChange={(e) => setTitel(e.target.value)}
              placeholder={idee ? `${idee.kategorie} · Neuentwurf` : "z. B. Bad Familie Meier"}
              className="min-w-52 flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
            />
          </div>
          <button
            onClick={() => {
              if (!foto || !idee || status !== "fertig") return;
              onSave?.({
                id: `np-${Date.now()}`,
                titel: titel.trim() || `${idee.kategorie} · Neuentwurf`,
                vorher: foto,
                nachher: angepasst ?? idee.bild,
                kategorie: idee.kategorie,
                summe: summeObjekte + summeArbeiten,
                objekte,
                arbeiten,
                hinweise,
              });
              onClose();
            }}
            disabled={status !== "fertig"}
            className="rounded-xl bg-gradient-brand px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-soft disabled:opacity-40"
          >
            Projekt speichern
          </button>
        </Card>
      </div>
    </div>
  );
}

function PositionsListe({
  titel,
  felder,
  rows,
  summe,
  onAdd,
  onRemove,
}: {
  titel: string;
  felder: [string, string, string] | string[];
  rows: readonly (readonly [string, string, string, number])[];
  summe: number;
  onAdd: (a: string, b: string, c: number) => void;
  onRemove: (id: string) => void;
}) {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [c, setC] = useState("");

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="font-display font-semibold">{titel}</p>
        <span className="text-sm text-muted-foreground">{formatEuro(summe)}</span>
      </div>
      <ul className="divide-y divide-border text-sm">
        {rows.map(([id, x, y, z]) => (
          <li key={id} className="flex items-center justify-between gap-3 py-2">
            <span className="min-w-0">
              <span className="block truncate">{x}</span>
              <span className="block text-xs text-muted-foreground">{y}</span>
            </span>
            <span className="flex items-center gap-3">
              <span className="whitespace-nowrap">{formatEuro(z)}</span>
              <button
                onClick={() => onRemove(id)}
                className="text-xs text-muted-foreground hover:text-foreground"
                aria-label="Position entfernen"
              >
                ✕
              </button>
            </span>
          </li>
        ))}
      </ul>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!a.trim()) return;
          onAdd(a.trim(), b.trim(), Number(c) || 0);
          setA("");
          setB("");
          setC("");
        }}
      >
        <input
          value={a}
          onChange={(e) => setA(e.target.value)}
          placeholder={felder[0]}
          className="min-w-32 flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
        />
        <input
          value={b}
          onChange={(e) => setB(e.target.value)}
          placeholder={felder[1]}
          className="min-w-28 flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
        />
        <input
          value={c}
          onChange={(e) => setC(e.target.value)}
          type="number"
          placeholder={felder[2]}
          className="w-24 rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
        />
        <button
          type="submit"
          className="rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
        >
          Hinzufügen
        </button>
      </form>
    </Card>
  );
}
