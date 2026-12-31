import { createFileRoute } from "@tanstack/react-router";

import { MAX_AUDIO_BYTES } from "@/platform/ki/aufgaben";

export const Route = createFileRoute("/api/transcribe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { runAiTask, fehlerAntwort } = await import("@/platform/ki/dienst.server");
        const { chatText, transkribiere } = await import("@/platform/ki/anbieter/lovable.server");
        try {
          const form = await request.formData().catch(() => null);
          const audio = form?.get("file");
          if (!(audio instanceof File) || audio.size < 2048) {
            return Response.json(
              { error: "Die Aufnahme war leer oder zu kurz. Bitte erneut aufnehmen." },
              { status: 400 },
            );
          }
          if (audio.size > MAX_AUDIO_BYTES) {
            return Response.json(
              { error: "Die Aufnahme ist zu groß. Bitte in kürzeren Abschnitten aufnehmen." },
              { status: 400 },
            );
          }
          const { ergebnis, aiRunId } = await runAiTask(
            request,
            "transcribe",
            null,
            async (modell) => {
              // Sprache automatisch erkennen, danach zur Kontrolle auf Deutsch übersetzen.
              const { text: original } = await transkribiere(modell, audio);
              if (!original.trim()) return { ergebnis: "", nutzung: null };
              const deutsch = await chatText(
                process.env["KI_MODELL_TEXT"] || "google/gemini-3.6-flash",
                "Du übersetzt gesprochene Sprache ins Deutsche. Erkenne die Ausgangssprache automatisch. Gib ausschließlich die vollständige deutsche Übersetzung aus. Bewahre Namen, Zahlen, Maße und fachliche Begriffe. Ergänze oder erfinde keine Inhalte.",
                original,
              );
              return { ergebnis: deutsch.trim(), nutzung: null };
            },
          );
          return Response.json({ text: ergebnis, aiRunId });
        } catch (e) {
          return fehlerAntwort(e);
        }
      },
    },
  },
});
