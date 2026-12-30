import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/mail")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const dienst = await import("@/platform/mail/dienst.server");
        try {
          const body = await request.json().catch(() => null) as Record<string, unknown> | null;
          const datum = (value: unknown) => {
            const date = typeof value === "string" ? new Date(value) : null;
            return date && !Number.isNaN(date.getTime()) ? date : null;
          };
          const text = (value: unknown, limit: number) => typeof value === "string" ? value.slice(0, limit) : "";
          switch (body?.["aktion"]) {
            case "abrufen":
              return Response.json(await dienst.mailsAbrufen(request));
            case "testen":
              return Response.json(await dienst.verbindungTesten(request));
            case "senden":
              if (typeof body["anfrageId"] !== "string") return Response.json({ error: "Anfrage fehlt." }, { status: 400 });
              return Response.json(await dienst.antwortSenden(request, body["anfrageId"]));
            case "kalender_belegt": {
              const von = datum(body["von"]);
              const bis = datum(body["bis"]);
              if (!von || !bis || bis <= von) return Response.json({ error: "Zeitraum fehlt." }, { status: 400 });
              return Response.json(await dienst.kalenderBelegt(request, von, bis));
            }
            case "kalender_eintragen": {
              const termin = body["termin"] as Record<string, unknown> | undefined;
              const beginn = datum(termin?.["beginn"]);
              const ende = datum(termin?.["ende"]);
              if (!termin || !beginn || !ende || ende <= beginn) {
                return Response.json({ error: "Termin unvollständig." }, { status: 400 });
              }
              return Response.json(await dienst.kalenderTerminEintragen(request, {
                titel: text(termin["titel"], 200) || "Termin",
                beginn,
                ende,
                ort: text(termin["ort"], 300),
                notiz: text(termin["notiz"], 2000),
              }));
            }
            default:
              return Response.json({ error: "Unbekannte Aktion." }, { status: 400 });
          }
        } catch (error) {
          return dienst.mailFehlerAntwort(error);
        }
      },
    },
  },
});
