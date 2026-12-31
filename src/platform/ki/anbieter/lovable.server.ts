// Adapter für das Lovable AI Gateway. Ein weiterer Anbieter (z. B. Azure
// OpenAI in der EU) bekommt einen eigenen Adapter mit denselben Funktionen.

/** OpenAI-kompatibler Endpunkt; für die PC-App oder einen anderen Anbieter über KI_BASIS_URL änderbar. */
function basisUrl(): string {
  return (process.env["KI_BASIS_URL"] || "https://ai.gateway.lovable.dev/v1").replace(/\/+$/, "");
}

export class AnbieterFehler extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

function apiKey(): string {
  const key = process.env["KI_API_KEY"] || process.env["LOVABLE_API_KEY"];
  if (!key) throw new AnbieterFehler("KI-Schlüssel fehlt (KI_API_KEY oder LOVABLE_API_KEY)", 500);
  return key;
}

export type Nutzung = { tokensEin: number | null; tokensAus: number | null };

export async function chatJson(
  modell: string,
  system: string,
  user: string,
): Promise<{ inhalt: string; nutzung: Nutzung }> {
  const res = await fetch(`${basisUrl()}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: modell,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      response_format: { type: "json_object" },
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new AnbieterFehler(`chat ${res.status}: ${detail.slice(0, 500)}`, res.status);
  }
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };
  return {
    inhalt: data.choices?.[0]?.message?.content ?? "",
    nutzung: {
      tokensEin: data.usage?.prompt_tokens ?? null,
      tokensAus: data.usage?.completion_tokens ?? null,
    },
  };
}

/** Chat-Aufruf für eine reine Textantwort, ohne erzwungenes JSON-Format. */
export async function chatText(modell: string, system: string, user: string): Promise<string> {
  const res = await fetch(`${basisUrl()}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: modell,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new AnbieterFehler(`chat ${res.status}: ${detail.slice(0, 500)}`, res.status);
  }
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content ?? "";
}

export async function transkribiere(modell: string, audio: File): Promise<{ text: string }> {
  const form = new FormData();
  form.append("model", modell);
  form.append("file", audio, "recording.wav");
  const res = await fetch(`${basisUrl()}/audio/transcriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey()}` },
    body: form,
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new AnbieterFehler(`transcribe ${res.status}: ${detail.slice(0, 500)}`, res.status);
  }
  const data = (await res.json()) as { text?: string };
  return { text: data.text ?? "" };
}
