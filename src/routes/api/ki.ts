import { createFileRoute } from "@tanstack/react-router";

import { AUFGABEN } from "@/platform/ki/aufgaben";
import { BOOSTER_AUFGABEN } from "@/platform/ki/booster-aufgaben";
import { BUERO_AUFGABEN, parseKiJson } from "@/platform/ki/buero-aufgaben";

/** Alle textbasierten Aufgaben, die über /api/ki laufen. */
const TEXT_AUFGABEN = { ...BUERO_AUFGABEN, ...BOOSTER_AUFGABEN };
type TextAufgabe = keyof typeof TEXT_AUFGABEN;

function istTextAufgabe(v: unknown): v is TextAufgabe {
  return typeof v === "string" && Object.hasOwn(TEXT_AUFGABEN, v);
}

/**
 * Allgemeiner Einstieg in den zentralen KI-Dienst für textbasierte Aufgaben.
 * Body: { aufgabe: <Büro- oder Booster-Aufgabe>, eingabe: {...} }
 */
export const Route = createFileRoute("/api/ki")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { runAiTask, fehlerAntwort } = await import("@/platform/ki/dienst.server");
        const { chatJson } = await import("@/platform/ki/anbieter/lovable.server");
        try {
          const body = (await request.json().catch(() => null)) as {
            aufgabe?: unknown;
            eingabe?: unknown;
          } | null;
          if (!istTextAufgabe(body?.aufgabe)) {
            return Response.json({ error: "Unbekannte KI-Aufgabe." }, { status: 400 });
          }
          const aufgabe = body.aufgabe;
          const def: {
            system: string;
            nachricht: (e: unknown) => string | null;
            pruefe: (raw: unknown) => unknown;
          } = TEXT_AUFGABEN[aufgabe];
          const nachricht = def.nachricht(body.eingabe);
          if (!nachricht) {
            return Response.json({ error: "Die Eingabe fehlt oder ist zu lang." }, { status: 400 });
          }
          const { ergebnis, aiRunId } = await runAiTask(
            request,
            AUFGABEN[aufgabe].id,
            nachricht.length,
            async (modell, ctx) => {
              const { inhalt, nutzung } = await chatJson(
                modell,
                def.system,
                nachricht,
                ctx.anbieterZugang,
              );
              return { ergebnis: def.pruefe(parseKiJson(inhalt)), nutzung };
            },
          );
          return Response.json({ ergebnis, aiRunId });
        } catch (e) {
          return fehlerAntwort(e);
        }
      },
    },
  },
});
