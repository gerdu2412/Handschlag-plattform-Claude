// Serveradapter fuer OpenAI, Azure OpenAI, Anthropic, Gemini und OpenAI-kompatible Gateways.
export class AnbieterFehler extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export type Nutzung = { tokensEin: number | null; tokensAus: number | null };
export type AnbieterId = "openai" | "azure" | "anthropic" | "gemini" | "compatible";
export type AnbieterZugang = { id: AnbieterId; apiKey: string; basisUrl: string };

function standardBasisUrl(id: AnbieterId): string {
  switch (id) {
    case "openai":
      return "https://api.openai.com/v1";
    case "azure":
      return "";
    case "anthropic":
      return "https://api.anthropic.com/v1";
    case "gemini":
      return "https://generativelanguage.googleapis.com/v1beta/openai";
    case "compatible":
      return process.env["KI_BASIS_URL"] || "https://ai.gateway.lovable.dev/v1";
  }
}

function standardZugang(zugang?: AnbieterZugang): AnbieterZugang {
  if (zugang)
    return {
      ...zugang,
      basisUrl: (zugang.basisUrl || standardBasisUrl(zugang.id)).replace(/\/+$/, ""),
    };
  return {
    id: "compatible",
    apiKey: process.env["KI_API_KEY"] || process.env["LOVABLE_API_KEY"] || "",
    basisUrl: standardBasisUrl("compatible").replace(/\/+$/, ""),
  };
}

function header(zugang: AnbieterZugang): Record<string, string> {
  if (!zugang.apiKey)
    throw new AnbieterFehler("Für den gewählten KI-Anbieter fehlt der API-Schlüssel.", 500);
  return zugang.id === "azure"
    ? { "api-key": zugang.apiKey }
    : { Authorization: `Bearer ${zugang.apiKey}` };
}

async function chat(
  modell: string,
  system: string,
  user: string,
  input: AnbieterZugang | undefined,
  json: boolean,
): Promise<{ inhalt: string; nutzung: Nutzung }> {
  const zugang = standardZugang(input);
  if (zugang.id === "azure" && !zugang.basisUrl) {
    throw new AnbieterFehler("Für Azure bitte die Basis-URL mit Deployment eintragen.", 500);
  }
  const anthropic = zugang.id === "anthropic";
  const url = anthropic
    ? `${zugang.basisUrl}/messages`
    : zugang.id === "azure"
      ? `${zugang.basisUrl}/chat/completions?api-version=2024-10-21`
      : `${zugang.basisUrl}/chat/completions`;
  const headers: Record<string, string> = { ...header(zugang), "Content-Type": "application/json" };
  if (anthropic) headers["anthropic-version"] = "2023-06-01";
  const body = anthropic
    ? {
        model: modell,
        max_tokens: 4096,
        system: json
          ? `${system}\nAntworte ausschließlich mit einem gültigen JSON-Objekt.`
          : system,
        messages: [{ role: "user", content: user }],
      }
    : {
        ...(zugang.id === "azure" ? {} : { model: modell }),
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        ...(json ? { response_format: { type: "json_object" } } : {}),
      };
  const res = await fetch(url, { method: "POST", headers, body: JSON.stringify(body) });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new AnbieterFehler(`chat ${res.status}: ${detail.slice(0, 500)}`, res.status);
  }
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
    content?: { text?: string }[];
    usage?: {
      prompt_tokens?: number;
      completion_tokens?: number;
      input_tokens?: number;
      output_tokens?: number;
    };
  };
  return {
    inhalt:
      data.choices?.[0]?.message?.content ?? data.content?.map((x) => x.text ?? "").join("") ?? "",
    nutzung: {
      tokensEin: data.usage?.prompt_tokens ?? data.usage?.input_tokens ?? null,
      tokensAus: data.usage?.completion_tokens ?? data.usage?.output_tokens ?? null,
    },
  };
}

export function chatJson(modell: string, system: string, user: string, zugang?: AnbieterZugang) {
  return chat(modell, system, user, zugang, true);
}

export async function chatText(
  modell: string,
  system: string,
  user: string,
  zugang?: AnbieterZugang,
): Promise<string> {
  return (await chat(modell, system, user, zugang, false)).inhalt;
}

export async function transkribiere(
  modell: string,
  audio: File,
  zugangInput?: AnbieterZugang,
): Promise<{ text: string }> {
  const zugang = standardZugang(zugangInput);
  if (!["openai", "azure", "compatible"].includes(zugang.id)) {
    throw new AnbieterFehler(
      "Sprachtranskription benötigt OpenAI, Azure OpenAI oder einen kompatiblen Audioanbieter.",
      400,
    );
  }
  if (zugang.id === "azure" && !zugang.basisUrl) {
    throw new AnbieterFehler("Für Azure bitte die Basis-URL mit Audio-Deployment eintragen.", 500);
  }
  const form = new FormData();
  if (zugang.id !== "azure") form.append("model", modell);
  form.append("file", audio, "recording.wav");
  const url =
    zugang.id === "azure"
      ? `${zugang.basisUrl}/audio/transcriptions?api-version=2024-06-01`
      : `${zugang.basisUrl}/audio/transcriptions`;
  const res = await fetch(url, { method: "POST", headers: header(zugang), body: form });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new AnbieterFehler(`transcribe ${res.status}: ${detail.slice(0, 500)}`, res.status);
  }
  const data = (await res.json()) as { text?: string };
  return { text: data.text ?? "" };
}
