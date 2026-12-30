import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { euro } from "@/modules/buero/data/store";
import type { AngebotsPosition } from "@/platform/ki/buero-aufgaben";

function zahl(wert: string): number {
  const n = Number(wert.replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

/** Positionsliste für Angebote und Rechnungen: Leistung, Menge, Einheit, Einzelpreis. */
export function PositionenEditor({
  positionen,
  onChange,
  gesperrt,
}: {
  positionen: AngebotsPosition[];
  onChange: (positionen: AngebotsPosition[]) => void;
  gesperrt: boolean;
}) {
  const position = (i: number, teil: Partial<AngebotsPosition>) =>
    onChange(positionen.map((p, j) => (j === i ? { ...p, ...teil } : p)));

  return (
    <>
      {positionen.map((p, i) => (
        <div
          key={i}
          className="flex flex-wrap items-center gap-2 rounded-xl border border-border p-3"
        >
          <Input
            value={p.text}
            disabled={gesperrt}
            onChange={(e) => position(i, { text: e.target.value })}
            className="h-8 min-w-[180px] flex-1"
            aria-label="Leistung"
          />
          <Input
            type="number"
            step="any"
            value={p.menge}
            disabled={gesperrt}
            onChange={(e) => position(i, { menge: zahl(e.target.value) })}
            className="h-8 w-20"
            aria-label="Menge"
          />
          <Input
            value={p.einheit}
            disabled={gesperrt}
            onChange={(e) => position(i, { einheit: e.target.value })}
            className="h-8 w-16"
            aria-label="Einheit"
          />
          <Input
            type="number"
            step="any"
            value={p.einzelpreis}
            disabled={gesperrt}
            onChange={(e) => position(i, { einzelpreis: zahl(e.target.value) })}
            className={`h-8 w-24 ${p.einzelpreis <= 0 ? "border-warning" : ""}`}
            aria-label="Einzelpreis netto"
          />
          <span className="w-24 text-right text-sm font-semibold">
            {euro(p.menge * p.einzelpreis)}
          </span>
          {!gesperrt && (
            <Button
              size="icon"
              variant="ghost"
              className="size-8 print:hidden"
              aria-label="Position entfernen"
              onClick={() => onChange(positionen.filter((_, j) => j !== i))}
            >
              <Trash2 className="size-4" />
            </Button>
          )}
        </div>
      ))}
      {!gesperrt && (
        <Button
          variant="secondary"
          className="print:hidden"
          onClick={() =>
            onChange([...positionen, { text: "", menge: 1, einheit: "psch", einzelpreis: 0 }])
          }
        >
          <Plus className="size-4" /> Position ergänzen
        </Button>
      )}
    </>
  );
}
