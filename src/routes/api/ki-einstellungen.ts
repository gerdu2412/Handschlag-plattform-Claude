import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const PROVIDER = ["openai", "azure", "anthropic", "gemini", "compatible"] as const;
type ProviderId = (typeof PROVIDER)[number];
const BASIS: Record<ProviderId, string> = {
  openai: "https://api.openai.com/v1",
  azure: "",
  anthropic: "https://api.anthropic.com/v1",
  gemini: "https://generativelanguage.googleapis.com/v1beta/openai",
  compatible: "https://ai.gateway.lovable.dev/v1",
};

function sichereBasisUrl(id: ProviderId, raw: string): boolean {
  if (!raw) return true;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (url.protocol !== "https:" || url.username || url.password) return false;
  const host = url.hostname.toLowerCase();
  if (id === "openai") return host === "api.openai.com";
  if (id === "anthropic") return host === "api.anthropic.com";
  if (id === "gemini") return host === "generativelanguage.googleapis.com";
  if (id === "azure")
    return host.endsWith(".openai.azure.com") || host.endsWith(".services.ai.azure.com");
  return (
    host !== "localhost" &&
    host !== "::1" &&
    !host.endsWith(".localhost") &&
    !/^127\./.test(host) &&
    !/^10\./.test(host) &&
    !/^192\.168\./.test(host) &&
    !/^172\.(1[6-9]|2\d|3[01])\./.test(host) &&
    !/^169\.254\./.test(host)
  );
}

function env(name: string) {
  const value = process.env[name];
  if (!value) throw new Error("Supabase-Serverkonfiguration fehlt.");
  return value;
}

export const Route = createFileRoute("/api/ki-einstellungen")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const authorization = request.headers.get("authorization") ?? "";
          const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
          if (!token) return Response.json({ error: "Bitte zuerst anmelden." }, { status: 401 });
          const userDb = createClient<Database>(
            env("SUPABASE_URL"),
            env("SUPABASE_PUBLISHABLE_KEY"),
            {
              global: { headers: { Authorization: `Bearer ${token}` } },
              auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
            },
          );
          const { data: claims, error: authError } = await userDb.auth.getClaims(token);
          const userId = claims?.claims?.sub;
          if (authError || !userId)
            return Response.json(
              { error: "Sitzung abgelaufen. Bitte neu anmelden." },
              { status: 401 },
            );
          const { data: member, error: memberError } = await userDb
            .from("mitgliedschaften")
            .select("betrieb_id,rolle")
            .eq("user_id", userId)
            .order("erstellt_am", { ascending: true })
            .limit(1)
            .maybeSingle();
          if (memberError || !member)
            return Response.json({ error: "Kein Betrieb zugeordnet." }, { status: 403 });
          if (!["administrator", "geschaeftsfuehrer", "buero"].includes(member.rolle)) {
            return Response.json(
              { error: "Nur Leitung und Büro dürfen KI-Anbieter konfigurieren." },
              { status: 403 },
            );
          }
          const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
          if (!body) return Response.json({ error: "Ungültige Eingabe." }, { status: 400 });
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data: stored, error: loadError } = await supabaseAdmin
            .from("betrieb_ki_anbieter")
            .select(
              "anbieter,api_key,basis_url,modell_text,modell_transkription,text_aktiv,transkription_aktiv",
            )
            .eq("betrieb_id", member.betrieb_id);
          if (loadError)
            return Response.json(
              { error: "KI-Schlüsselablage fehlt. Bitte die neue Supabase-Migration einspielen." },
              { status: 503 },
            );
          const current = new Map((stored ?? []).map((row) => [row.anbieter, row]));
          if (body["aktion"] === "laden") {
            return Response.json({
              anbieter: PROVIDER.map((id) => {
                const row = current.get(id);
                return {
                  id,
                  konfiguriert: Boolean(row?.api_key),
                  basisUrl: row?.basis_url || BASIS[id],
                  modellText: row?.modell_text || "",
                  modellTranskription: row?.modell_transkription || "",
                  textAktiv: Boolean(row?.text_aktiv),
                  transkriptionAktiv: Boolean(row?.transkription_aktiv),
                };
              }),
            });
          }
          if (body["aktion"] !== "speichern" || !Array.isArray(body["anbieter"])) {
            return Response.json({ error: "Unbekannte Aktion." }, { status: 400 });
          }
          const anbieter = body["anbieter"] as Record<string, unknown>[];
          const rows = [];
          for (const id of PROVIDER) {
            const input = anbieter.find((item) => item["id"] === id);
            if (!input) continue;
            const prior = current.get(id);
            const candidateKey = typeof input["apiKey"] === "string" ? input["apiKey"].trim() : "";
            const apiKey =
              input["schluesselLoeschen"] === true ? null : candidateKey || prior?.api_key || null;
            const basisUrl =
              typeof input["basisUrl"] === "string"
                ? input["basisUrl"].trim().replace(/\/+$/, "")
                : "";
            if (!sichereBasisUrl(id, basisUrl)) {
              return Response.json(
                { error: `Die Basis-URL für ${id} ist ungültig oder nicht zugelassen.` },
                { status: 400 },
              );
            }
            rows.push({
              betrieb_id: member.betrieb_id,
              anbieter: id,
              api_key: apiKey,
              basis_url: basisUrl || BASIS[id],
              modell_text:
                typeof input["modellText"] === "string" ? input["modellText"].trim() : "",
              modell_transkription:
                typeof input["modellTranskription"] === "string"
                  ? input["modellTranskription"].trim()
                  : "",
              text_aktiv: input["textAktiv"] === true,
              transkription_aktiv: input["transkriptionAktiv"] === true,
              geaendert_am: new Date().toISOString(),
            });
          }
          const selectedText = rows.find((row) => row.text_aktiv);
          const selectedSpeech = rows.find((row) => row.transkription_aktiv);
          if (!selectedText || !selectedText.api_key)
            return Response.json(
              { error: "Bitte einen Textanbieter mit API-Schlüssel auswählen." },
              { status: 400 },
            );
          if (!selectedSpeech || !selectedSpeech.api_key)
            return Response.json(
              { error: "Bitte einen Transkriptionsanbieter mit API-Schlüssel auswählen." },
              { status: 400 },
            );
          if (["anthropic", "gemini"].includes(selectedSpeech.anbieter)) {
            return Response.json(
              {
                error:
                  "Für Sprachtranskription bitte OpenAI, Azure oder einen kompatiblen Audioanbieter auswählen.",
              },
              { status: 400 },
            );
          }
          const { error } = await supabaseAdmin
            .from("betrieb_ki_anbieter")
            .upsert(rows, { onConflict: "betrieb_id,anbieter" });
          if (error)
            return Response.json(
              { error: "KI-Anbieter konnten nicht gespeichert werden." },
              { status: 500 },
            );
          return Response.json({ ok: true });
        } catch (error) {
          const { istNetzfehler } = await import("@/platform/ki/dienst.server");
          if (istNetzfehler(error))
            return Response.json(
              { error: "Keine Internetverbindung.", offline: true },
              { status: 503 },
            );
          console.error("[ki-einstellungen]", error);
          return Response.json(
            { error: "KI-Einstellungen konnten nicht geladen werden." },
            { status: 500 },
          );
        }
      },
    },
  },
});
