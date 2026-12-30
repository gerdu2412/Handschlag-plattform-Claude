// Kleine Statusanzeige: offline, ausstehende Änderungen, Abgleich, Fehler.

import { AlertTriangle, CloudOff, Loader2, Mic, RefreshCw, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

import { abgleichen, abgleichStarten } from "./abgleich";
import {
  aufnahmeErneut,
  aufnahmeVerwerfen,
  aufnahmenZaehlen,
  offeneAufnahmen,
  type OffeneAufnahme,
} from "./aufnahmen";
import { abgelehnteEintraege, abgelehnteVerwerfen, type FehlerEintrag } from "./warteschlange";
import { abonniereZustand, offlineZustand, type OfflineZustand } from "./zustand";

const SERVER_ZUSTAND: OfflineZustand = {
  online: true,
  ausstehend: 0,
  aufnahmen: 0,
  fehler: 0,
  abgleichLaeuft: false,
  letzterAbgleich: null,
};

function anzahl(n: number, eins: string, mehr: string) {
  return `${n} ${n === 1 ? eins : mehr}`;
}

export function OfflineAnzeige() {
  const z = useSyncExternalStore(abonniereZustand, offlineZustand, () => SERVER_ZUSTAND);
  const [offen, setOffen] = useState(false);
  const [fehler, setFehler] = useState<FehlerEintrag[]>([]);
  const [aufnahmen, setAufnahmen] = useState<OffeneAufnahme[]>([]);

  useEffect(() => abgleichStarten(), []);

  useEffect(() => {
    if (!offen) return;
    void abgelehnteEintraege().then(setFehler);
    void offeneAufnahmen().then(setAufnahmen);
  }, [offen, z.fehler, z.aufnahmen, z.ausstehend]);

  const ruhig = z.online && z.ausstehend === 0 && z.aufnahmen === 0 && z.fehler === 0;
  if (ruhig && !offen) return null;

  let text: string;
  if (!z.online) {
    text =
      z.ausstehend > 0
        ? `Offline · ${anzahl(z.ausstehend, "Änderung wartet", "Änderungen warten")}`
        : "Offline · Änderungen werden lokal gespeichert";
  } else if (z.abgleichLaeuft) {
    text = "Wird abgeglichen …";
  } else if (z.fehler > 0) {
    text = anzahl(z.fehler, "Änderung abgelehnt", "Änderungen abgelehnt");
  } else if (z.ausstehend > 0) {
    text = anzahl(z.ausstehend, "Änderung wartet", "Änderungen warten");
  } else {
    text = anzahl(z.aufnahmen, "Aufnahme wartet auf KI", "Aufnahmen warten auf KI");
  }

  const Symbol = !z.online
    ? CloudOff
    : z.abgleichLaeuft
      ? Loader2
      : z.fehler > 0
        ? AlertTriangle
        : z.ausstehend > 0
          ? RefreshCw
          : Mic;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-3">
      <div className="pointer-events-auto max-w-md">
        {offen && (
          <div className="mb-2 max-h-[60vh] w-[min(28rem,calc(100vw-1.5rem))] overflow-auto rounded-xl border border-border bg-card p-3 text-sm shadow-lg">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-semibold">Offline-Betrieb</p>
              <button type="button" onClick={() => setOffen(false)} aria-label="Schließen">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-muted-foreground">
              {z.online
                ? "Verbindung zur Cloud besteht."
                : "Keine Verbindung zur Cloud. Sie können weiterarbeiten: Änderungen, Fotos und Sprachaufnahmen werden auf diesem PC gespeichert und automatisch übertragen, sobald wieder Internet da ist. KI-Funktionen brauchen Internet."}
            </p>
            {z.ausstehend > 0 && (
              <p className="mt-2">
                {anzahl(z.ausstehend, "Änderung wartet", "Änderungen warten")} auf Übertragung.
              </p>
            )}
            {z.letzterAbgleich && (
              <p className="mt-1 text-xs text-muted-foreground">
                Zuletzt abgeglichen: {new Date(z.letzterAbgleich).toLocaleTimeString("de-DE")}
              </p>
            )}
            {z.online && (z.ausstehend > 0 || z.aufnahmen > 0) && (
              <button
                type="button"
                onClick={() => void abgleichen()}
                className="mt-2 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold"
              >
                Jetzt abgleichen
              </button>
            )}

            {aufnahmen.length > 0 && (
              <div className="mt-3">
                <p className="font-semibold">Sprachaufnahmen ohne Auswertung</p>
                <ul className="mt-1 space-y-2">
                  {aufnahmen.map((a) => (
                    <li key={a.id} className="rounded-lg border border-border p-2">
                      <p className="font-medium">{a.projectName}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(a.recordedAt).toLocaleString("de-DE")}
                        {a.fehler
                          ? ` · ${a.fehler}`
                          : " · wird ausgewertet, sobald Internet da ist"}
                      </p>
                      {a.fehler && (
                        <div className="mt-1 flex gap-2">
                          <button
                            type="button"
                            className="text-xs font-semibold text-primary"
                            onClick={() =>
                              void aufnahmeErneut(a.id).then(() => {
                                void aufnahmenZaehlen();
                                void abgleichen();
                              })
                            }
                          >
                            Erneut auswerten
                          </button>
                          <button
                            type="button"
                            className="text-xs font-semibold text-destructive"
                            onClick={() => void aufnahmeVerwerfen(a.id)}
                          >
                            Verwerfen
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {fehler.length > 0 && (
              <div className="mt-3">
                <p className="font-semibold text-destructive">Von der Cloud abgelehnt</p>
                <ul className="mt-1 space-y-1">
                  {fehler.map((f, i) => (
                    <li key={i} className="text-xs">
                      <span className="font-medium">{f.beschreibung}</span>
                      <span className="text-muted-foreground">
                        {" "}
                        · {new Date(f.erfasst).toLocaleString("de-DE")} · {f.meldung}
                      </span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => void abgelehnteVerwerfen().then(() => setFehler([]))}
                  className="mt-2 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold"
                >
                  Hinweise entfernen
                </button>
              </div>
            )}
          </div>
        )}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setOffen((o) => !o)}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold shadow-lg ${
              !z.online
                ? "bg-amber-500 text-white"
                : z.fehler > 0
                  ? "bg-destructive text-destructive-foreground"
                  : "bg-foreground text-background"
            }`}
          >
            <Symbol className={`h-4 w-4 ${z.abgleichLaeuft ? "animate-spin" : ""}`} />
            {ruhig ? "Alles abgeglichen" : text}
          </button>
        </div>
      </div>
    </div>
  );
}
