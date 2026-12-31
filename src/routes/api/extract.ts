import { createFileRoute } from "@tanstack/react-router";

import {
  EXTRACT_REPORT_PROMPT,
  MAX_TRANSKRIPT_ZEICHEN,
  normalisiereBerichtsDaten,
} from "@/platform/ki/aufgaben";

export const Route = createFileRoute("/api/extract")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { runAiTask, fehlerAntwort } = await import("@/platform/ki/dienst.server");
        const { chatJson } = await import("@/platform/ki/anbieter/lovable.server");
        try {
          const body = (await request.json().catch(() => null)) as { text?: unknown } | null;
          const text = typeof body?.text === "string" ? body.text.trim() : "";
          if (!text) {
            return Response.json({ error: "Kein Transkript übergeben." }, { status: 400 });
          }
          if (text.length > MAX_TRANSKRIPT_ZEICHEN) {
            return Response.json(
              { error: "Das Transkript ist zu lang. Bitte in kürzeren Abschnitten aufnehmen." },
              { status: 400 },
            );
          }
          const { ergebnis, aiRunId } = await runAiTask(
            request,
            "extract-report",
            text.length,
            async (modell, ctx) => {
              const { inhalt, nutzung } = await chatJson(
                modell,
                EXTRACT_REPORT_PROMPT,
                text,
                ctx.anbieterZugang,
              );
              const bereinigt = inhalt
                .trim()
                .replace(/^```(?:json)?/i, "")
                .replace(/```$/, "")
                .trim();
              let roh: unknown = null;
              try {
                roh = JSON.parse(bereinigt);
              } catch {
                roh = null;
              }
              return { ergebnis: normalisiereBerichtsDaten(roh), nutzung };
            },
          );
          return Response.json({ ...ergebnis, aiRunId });
        } catch (e) {
          return fehlerAntwort(e);
        }
      },
    },
  },
});
