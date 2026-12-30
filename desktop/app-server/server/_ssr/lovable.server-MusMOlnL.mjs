import { r as __exportAll } from "../_runtime.mjs";
import { i as __exportAll$1 } from "./server-PB3xX7Ij.mjs";
// node_modules/.nitro/vite/services/ssr/assets/lovable.server-MusMOlnL.js
var lovable_server_MusMOlnL_exports = /* @__PURE__ */ __exportAll({ n: () => lovable_server_exports });
var lovable_server_exports = /* @__PURE__ */ __exportAll$1({
	chatJson: () => chatJson,
	transkribiere: () => transkribiere
});
/** OpenAI-kompatibler Endpunkt; für die PC-App oder einen anderen Anbieter über KI_BASIS_URL änderbar. */
function basisUrl() {
	return (process.env["KI_BASIS_URL"] || "https://ai.gateway.lovable.dev/v1").replace(/\/+$/, "");
}
var AnbieterFehler = class extends Error {
	status;
	constructor(message, status) {
		super(message);
		this.status = status;
	}
};
function apiKey() {
	const key = process.env["KI_API_KEY"] || process.env["LOVABLE_API_KEY"];
	if (!key) throw new AnbieterFehler("KI-Schlüssel fehlt (KI_API_KEY oder LOVABLE_API_KEY)", 500);
	return key;
}
async function chatJson(modell, system, user) {
	const res = await fetch(`${basisUrl()}/chat/completions`, {
		method: "POST",
		headers: {
			Authorization: `Bearer ${apiKey()}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			model: modell,
			messages: [{
				role: "system",
				content: system
			}, {
				role: "user",
				content: user
			}],
			response_format: { type: "json_object" }
		})
	});
	if (!res.ok) {
		const detail = await res.text().catch(() => "");
		throw new AnbieterFehler(`chat ${res.status}: ${detail.slice(0, 500)}`, res.status);
	}
	const data = await res.json();
	return {
		inhalt: data.choices?.[0]?.message?.content ?? "",
		nutzung: {
			tokensEin: data.usage?.prompt_tokens ?? null,
			tokensAus: data.usage?.completion_tokens ?? null
		}
	};
}
async function transkribiere(modell, audio, sprache) {
	const form = new FormData();
	form.append("model", modell);
	form.append("file", audio, "recording.wav");
	form.append("language", sprache);
	const res = await fetch(`${basisUrl()}/audio/transcriptions`, {
		method: "POST",
		headers: { Authorization: `Bearer ${apiKey()}` },
		body: form
	});
	if (!res.ok) {
		const detail = await res.text().catch(() => "");
		throw new AnbieterFehler(`transcribe ${res.status}: ${detail.slice(0, 500)}`, res.status);
	}
	return { text: (await res.json()).text ?? "" };
}
export { lovable_server_MusMOlnL_exports as n, AnbieterFehler as t };
