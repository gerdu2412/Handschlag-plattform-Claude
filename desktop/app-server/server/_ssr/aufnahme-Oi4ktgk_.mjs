import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as OfflineFehler } from "./client-DWPO6PvW.mjs";
import { n as useAuth, r as useBetrieb } from "./auth-context-DOW6BsMq.mjs";
import { D as Play, L as Mic, d as Square, dt as Check, f as Sparkles, i as User, j as Pause, o as TriangleAlert, rt as Clock, z as MapPin } from "../_libs/lucide-react.mjs";
import { i as SectionTitle, n as Card, r as Pill, t as AppShell } from "./app-shell-CUkJL-aY.mjs";
import { s as useAuftraege } from "./stammdaten-DRe_X6nB.mjs";
import { t as parseMinutes } from "./zeit-WV1kfGC0.mjs";
import { a as formatRecordedAt, c as saveVoiceLog, i as formatLocation, n as captureLocation, o as leereAuswertung, r as formatDuration, t as auswertungAusKi } from "./voice-store-BFf3nObI.mjs";
import { n as kiAufruf } from "./client-DwD0QBos.mjs";
import { i as aufnahmeVormerken, t as Route } from "./aufnahme-DYCd-dhz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/aufnahme-Oi4ktgk_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TARGET_RATE = 16e3;
function downsample(buffer, from, to) {
	if (to >= from) return buffer;
	const ratio = from / to;
	const length = Math.floor(buffer.length / ratio);
	const result = new Float32Array(length);
	for (let i = 0; i < length; i++) {
		const start = Math.floor(i * ratio);
		const end = Math.min(Math.floor((i + 1) * ratio), buffer.length);
		let sum = 0;
		let count = 0;
		for (let j = start; j < end; j++) {
			sum += buffer[j] ?? 0;
			count++;
		}
		result[i] = count ? sum / count : 0;
	}
	return result;
}
function encodeWav(chunks, sampleRate) {
	const total = chunks.reduce((n, c) => n + c.length, 0);
	const merged = new Float32Array(total);
	let offset = 0;
	for (const c of chunks) {
		merged.set(c, offset);
		offset += c.length;
	}
	const samples = downsample(merged, sampleRate, TARGET_RATE);
	const rate = sampleRate > TARGET_RATE ? TARGET_RATE : sampleRate;
	const buffer = /* @__PURE__ */ new ArrayBuffer(44 + samples.length * 2);
	const view = new DataView(buffer);
	const writeStr = (pos, s) => {
		for (let i = 0; i < s.length; i++) view.setUint8(pos + i, s.charCodeAt(i));
	};
	writeStr(0, "RIFF");
	view.setUint32(4, 36 + samples.length * 2, true);
	writeStr(8, "WAVE");
	writeStr(12, "fmt ");
	view.setUint32(16, 16, true);
	view.setUint16(20, 1, true);
	view.setUint16(22, 1, true);
	view.setUint32(24, rate, true);
	view.setUint32(28, rate * 2, true);
	view.setUint16(32, 2, true);
	view.setUint16(34, 16, true);
	writeStr(36, "data");
	view.setUint32(40, samples.length * 2, true);
	let pos = 44;
	for (let i = 0; i < samples.length; i++) {
		const s = Math.max(-1, Math.min(1, samples[i] ?? 0));
		view.setInt16(pos, s < 0 ? s * 32768 : s * 32767, true);
		pos += 2;
	}
	return new Blob([buffer], { type: "audio/wav" });
}
var MicRecorder = class {
	stream = null;
	ctx = null;
	source = null;
	node = null;
	chunks = [];
	paused = false;
	/** Aktueller Eingangspegel 0..1, für die Visualisierung. */
	level = 0;
	async start() {
		this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
		const Ctx = window.AudioContext ?? window.webkitAudioContext;
		this.ctx = new Ctx();
		this.source = this.ctx.createMediaStreamSource(this.stream);
		this.node = this.ctx.createScriptProcessor(4096, 1, 1);
		this.chunks = [];
		this.paused = false;
		this.node.onaudioprocess = (e) => {
			const input = e.inputBuffer.getChannelData(0);
			let peak = 0;
			for (let i = 0; i < input.length; i++) peak = Math.max(peak, Math.abs(input[i] ?? 0));
			this.level = peak;
			if (!this.paused) this.chunks.push(new Float32Array(input));
		};
		this.source.connect(this.node);
		this.node.connect(this.ctx.destination);
	}
	pause() {
		this.paused = true;
	}
	resume() {
		this.paused = false;
	}
	async stop() {
		const rate = this.ctx?.sampleRate ?? 48e3;
		this.stream?.getTracks().forEach((t) => t.stop());
		this.node?.disconnect();
		this.source?.disconnect();
		const blob = encodeWav(this.chunks, rate);
		await this.ctx?.close();
		this.stream = null;
		this.ctx = null;
		this.node = null;
		this.source = null;
		this.level = 0;
		return blob;
	}
};
var emptyExtraction = leereAuswertung;
function VoicePage() {
	const { anzeigename: creatorName } = useAuth();
	const { betriebId } = useBetrieb();
	const { orderId: initialOrderId } = Route.useSearch();
	const navigate = useNavigate();
	const { daten: orders, laedt: auftraegeLaden } = useAuftraege();
	const [orderId, setOrderId] = (0, import_react.useState)(initialOrderId ?? "");
	(0, import_react.useEffect)(() => {
		if (!orderId && orders[0]) setOrderId(orders[0].id);
	}, [orderId, orders]);
	const order = orders.find((o) => o.id === orderId);
	const [phase, setPhase] = (0, import_react.useState)("idle");
	const [ticks, setTicks] = (0, import_react.useState)(0);
	const [level, setLevel] = (0, import_react.useState)(0);
	const [error, setError] = (0, import_react.useState)(null);
	const [status, setStatus] = (0, import_react.useState)("");
	const [transcript, setTranscript] = (0, import_react.useState)("");
	const [extraction, setExtraction] = (0, import_react.useState)(emptyExtraction);
	const [recordedAt, setRecordedAt] = (0, import_react.useState)("");
	const [durationSec, setDurationSec] = (0, import_react.useState)(0);
	const [location, setLocation] = (0, import_react.useState)(null);
	const [locationState, setLocationState] = (0, import_react.useState)("idle");
	const [durationPrompt, setDurationPrompt] = (0, import_react.useState)(false);
	const [saved, setSaved] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	/** Aufnahme, deren Analyse fehlgeschlagen ist – für "Erneut versuchen". */
	const [pendingBlob, setPendingBlob] = (0, import_react.useState)(null);
	/** Auswertung scheiterte an fehlender Internetverbindung. */
	const [ohneNetz, setOhneNetz] = (0, import_react.useState)(false);
	const [aiRunId, setAiRunId] = (0, import_react.useState)(null);
	const recorder = (0, import_react.useRef)(null);
	const timer = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (phase === "recording") timer.current = setInterval(() => {
			setTicks((s) => s + 1);
			setLevel(recorder.current?.level ?? 0);
		}, 250);
		return () => {
			if (timer.current) clearInterval(timer.current);
		};
	}, [phase]);
	(0, import_react.useEffect)(() => {
		return () => {
			recorder.current?.stop().catch(() => void 0);
		};
	}, []);
	const elapsed = Math.floor(ticks / 4);
	const mmss = formatDuration(elapsed);
	const missingDurations = extraction.activities.filter((a) => a.minutes <= 0).length;
	async function startRecording() {
		setError(null);
		const rec = new MicRecorder();
		try {
			await rec.start();
		} catch {
			setError("Kein Zugriff auf das Mikrofon. Bitte die Berechtigung im Browser bzw. in den Geräteeinstellungen erlauben.");
			return;
		}
		recorder.current = rec;
		setTicks(0);
		setTranscript("");
		setExtraction(emptyExtraction);
		setSaved(false);
		setPendingBlob(null);
		setAiRunId(null);
		setDurationPrompt(false);
		setRecordedAt((/* @__PURE__ */ new Date()).toISOString());
		setLocation(null);
		setLocationState("pending");
		captureLocation().then((loc) => {
			setLocation(loc);
			setLocationState(loc ? "ok" : "denied");
		});
		setPhase("recording");
	}
	async function stopRecording() {
		const rec = recorder.current;
		if (!rec) return;
		setPhase("analyzing");
		setStatus("Audio wird verarbeitet …");
		setDurationSec(elapsed);
		let blob;
		try {
			blob = await rec.stop();
		} catch {
			setError("Die Aufnahme konnte nicht beendet werden. Bitte erneut aufnehmen.");
			setPhase("idle");
			setStatus("");
			return;
		} finally {
			recorder.current = null;
		}
		if (blob.size < 4096) {
			setError("Die Aufnahme war zu kurz oder es wurde nichts aufgezeichnet. Bitte erneut sprechen.");
			setPhase("idle");
			setTicks(0);
			return;
		}
		await analyze(blob, "");
	}
	/**
	* Transkribiert und strukturiert die Aufnahme. Bei einem Fehler bleiben
	* Aufnahme und ggf. Transkript erhalten, damit "Erneut versuchen" ohne
	* neues Einsprechen möglich ist.
	*/
	async function analyze(blob, knownTranscript) {
		setError(null);
		setPhase("analyzing");
		try {
			let text = knownTranscript;
			if (!text) {
				setStatus("Sprache wird transkribiert …");
				const form = new FormData();
				form.append("file", blob, "recording.wav");
				text = ((await kiAufruf("/api/transcribe", {
					method: "POST",
					body: form
				})).text ?? "").trim();
				if (!text) throw new Error("Es wurde keine Sprache erkannt. Bitte erneut aufnehmen.");
				setTranscript(text);
			}
			setStatus("KI strukturiert die Angaben …");
			const eData = await kiAufruf("/api/extract", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ text })
			});
			setAiRunId(eData.aiRunId ?? null);
			setPendingBlob(null);
			setExtraction(auswertungAusKi(eData));
			setPhase("result");
		} catch (e) {
			setOhneNetz(e instanceof OfflineFehler);
			setError(e instanceof OfflineFehler ? "Keine Internetverbindung. Sie können die Aufnahme speichern – die KI wertet sie automatisch aus, sobald wieder Internet da ist." : e instanceof Error ? e.message : "Unbekannter Fehler.");
			setPendingBlob(blob);
			setPhase("idle");
		} finally {
			setStatus("");
		}
	}
	function togglePause() {
		if (phase === "paused") {
			recorder.current?.resume();
			setPhase("recording");
		} else {
			recorder.current?.pause();
			setPhase("paused");
		}
	}
	async function spaeterAuswerten() {
		if (!pendingBlob || !order) {
			setError("Bitte zuerst einen Auftrag wählen.");
			return;
		}
		try {
			await aufnahmeVormerken({
				audio: pendingBlob,
				betriebId,
				orderId: order.id,
				orderNr: order.nr,
				projectName: `${order.nr} · ${order.title}`,
				createdBy: creatorName,
				recordedAt: recordedAt || (/* @__PURE__ */ new Date()).toISOString(),
				durationSec,
				location,
				transcript
			});
		} catch {
			setError("Die Aufnahme konnte lokal nicht gespeichert werden.");
			return;
		}
		setPendingBlob(null);
		setSaved(true);
		navigate({ to: "/" });
	}
	async function handleSave() {
		if (saving) return;
		setError(null);
		if (extraction.activities.length === 0) {
			setError("Es wurde keine Tätigkeit erkannt – bitte mindestens eine Tätigkeit ergänzen.");
			return;
		}
		if (missingDurations > 0) {
			setDurationPrompt(true);
			return;
		}
		if (!order) {
			setError("Bitte zuerst einen Auftrag wählen.");
			return;
		}
		setSaving(true);
		try {
			await saveVoiceLog(betriebId, {
				aiRunId,
				orderId: order.id,
				orderNr: order.nr,
				projectName: `${order.nr} · ${order.title}`,
				createdBy: creatorName,
				recordedAt: recordedAt || (/* @__PURE__ */ new Date()).toISOString(),
				durationSec,
				location,
				transcript,
				start: extraction.start,
				end: extraction.end,
				pause: extraction.pause,
				weather: extraction.weather,
				crew: extraction.crew,
				activities: extraction.activities,
				materials: extraction.materials,
				issues: extraction.issues,
				rework: extraction.rework
			});
		} catch {
			setError("Speichern fehlgeschlagen. Die Angaben bleiben erhalten – bitte Verbindung prüfen und erneut speichern.");
			return;
		} finally {
			setSaving(false);
		}
		setSaved(true);
		navigate({ to: "/" });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: "Sprachaufnahme",
		subtitle: order ? `${order.nr} · ${order.title}` : auftraegeLaden ? "" : "Kein Auftrag",
		back: "/",
		children: [
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mb-3 flex items-start gap-2 border-destructive/40 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "mt-0.5 h-4 w-4 shrink-0 text-destructive" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground",
							children: error
						}),
						pendingBlob && phase === "idle" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => void analyze(pendingBlob, transcript),
							className: "rounded-lg border border-border px-3 py-1.5 text-xs font-semibold",
							children: "Erneut versuchen, ohne neu aufzunehmen"
						}),
						pendingBlob && phase === "idle" && ohneNetz && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => void spaeterAuswerten(),
							className: "ml-2 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground",
							children: "Aufnahme speichern, später auswerten"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] uppercase tracking-wider text-muted-foreground",
					children: "Auftrag"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: orderId,
					onChange: (e) => setOrderId(e.target.value),
					className: "mt-1 w-full rounded-lg border border-border bg-card px-2 py-2 text-base font-semibold outline-none",
					children: orders.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: o.id,
						children: [
							o.nr,
							" · ",
							o.title
						]
					}, o.id))
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-1.5 text-xs text-muted-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-3.5 w-3.5" }),
								" Ersteller: ",
								creatorName
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3.5 w-3.5" }),
								"Aufnahmezeit:",
								" ",
								recordedAt ? formatRecordedAt(recordedAt) : "wird beim Start automatisch erfasst"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3.5 w-3.5" }),
								"Standort:",
								" ",
								locationState === "pending" ? "wird ermittelt …" : locationState === "denied" ? "nicht freigegeben" : locationState === "ok" ? formatLocation(location) : "wird beim Start automatisch erfasst"
							]
						})
					]
				})]
			}),
			phase !== "result" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mt-3 flex flex-col items-center gap-6 py-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-5xl font-semibold tracking-tight",
						children: mmss
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							phase === "idle" && "Bereit – einfach frei sprechen",
							phase === "recording" && "Aufnahme läuft …",
							phase === "paused" && "Pausiert",
							phase === "analyzing" && (status || "KI transkribiert und analysiert …")
						]
					}),
					phase === "analyzing" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-2 w-full overflow-hidden rounded-full bg-secondary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-full w-1/2 animate-pulse gradient-primary" })
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-5",
						children: [phase !== "idle" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: togglePause,
							className: "flex h-14 w-14 items-center justify-center rounded-full border border-border bg-card",
							"aria-label": "Pause",
							children: phase === "paused" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "h-6 w-6" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "h-6 w-6" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => void (phase === "idle" ? startRecording() : stopRecording()),
							className: "relative flex h-24 w-24 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-float",
							"aria-label": phase === "idle" ? "Aufnahme starten" : "Aufnahme stoppen",
							children: [phase === "recording" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute inset-0 rounded-full bg-destructive/60",
								style: { transform: `scale(${1 + Math.min(level, 1) * .5})` }
							}), phase === "idle" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "relative h-10 w-10" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "relative h-9 w-9" })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-xs text-muted-foreground",
						children: "Aufnahme läuft direkt auf dem Gerät · Transkription per KI"
					})
				]
			}),
			phase === "result" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "mt-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-primary",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-wider",
								children: "Transkript"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm leading-relaxed text-muted-foreground",
							children: transcript
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-xs text-muted-foreground",
							children: ["Länge der Aufnahme: ", formatDuration(durationSec)]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Automatisch erkannt" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Arbeitsbeginn",
							value: extraction.start,
							onChange: (v) => setExtraction((e) => ({
								...e,
								start: v
							}))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Arbeitsende",
							value: extraction.end,
							onChange: (v) => setExtraction((e) => ({
								...e,
								end: v
							}))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Pause",
							value: extraction.pause,
							onChange: (v) => setExtraction((e) => ({
								...e,
								pause: v
							}))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Wetter",
							value: extraction.weather,
							onChange: (v) => setExtraction((e) => ({
								...e,
								weather: v
							}))
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
					action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
						className: "bg-primary/12 text-primary",
						children: "KI"
					}),
					children: "Tätigkeiten & Dauer"
				}),
				durationPrompt && missingDurations > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "mb-3 flex items-start gap-2 border-destructive/40 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "mt-0.5 h-4 w-4 shrink-0 text-destructive" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-muted-foreground",
						children: [
							"Für ",
							missingDurations,
							" ",
							missingDurations === 1 ? "Tätigkeit fehlt" : "Tätigkeiten fehlt",
							" die Dauer. Bitte die Minuten eintragen, dann speichern."
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "space-y-3",
					children: [
						extraction.activities.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Nichts erkannt"
						}),
						extraction.activities.map((a, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-1.5 w-1.5 shrink-0 rounded-full bg-primary" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: a.text,
									onChange: (e) => setExtraction((prev) => ({
										...prev,
										activities: prev.activities.map((x, xi) => xi === i ? {
											...x,
											text: e.target.value
										} : x)
									})),
									className: "min-w-0 flex-1 bg-transparent text-sm outline-none"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: 0,
									inputMode: "decimal",
									value: a.minutes || "",
									placeholder: "Min",
									"aria-label": `Dauer in Minuten für ${a.text}`,
									onChange: (e) => setExtraction((prev) => ({
										...prev,
										activities: prev.activities.map((x, xi) => xi === i ? {
											...x,
											minutes: parseMinutes(e.target.value)
										} : x)
									})),
									className: `w-20 rounded-lg border bg-card px-2 py-1.5 text-right text-sm outline-none ${a.minutes > 0 ? "border-border" : "border-destructive/60"}`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "Min"
								})
							]
						}, i)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setExtraction((prev) => ({
								...prev,
								activities: [...prev.activities, {
									text: "Neue Tätigkeit",
									minutes: 0
								}]
							})),
							className: "text-sm font-semibold text-primary",
							children: "+ Tätigkeit ergänzen"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListCard, {
					title: "Eingesetzte Mitarbeiter",
					items: extraction.crew,
					onChange: (v) => setExtraction((e) => ({
						...e,
						crew: v
					}))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListCard, {
					title: "Material",
					items: extraction.materials,
					onChange: (v) => setExtraction((e) => ({
						...e,
						materials: v
					}))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListCard, {
					title: "Besonderheiten / Probleme",
					items: extraction.issues,
					onChange: (v) => setExtraction((e) => ({
						...e,
						issues: v
					}))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListCard, {
					title: "Nacharbeiten",
					items: extraction.rework,
					onChange: (v) => setExtraction((e) => ({
						...e,
						rework: v
					}))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] uppercase tracking-wider text-muted-foreground",
								children: "Projekt / Auftrag zuordnen"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: orderId,
								onChange: (e) => setOrderId(e.target.value),
								className: "mt-1 w-full rounded-lg border border-border bg-card px-2 py-2 text-base font-semibold outline-none",
								children: orders.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: o.id,
									children: [
										o.nr,
										" · ",
										o.title
									]
								}, o.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: order?.customer
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => void handleSave(),
							disabled: saving,
							className: "flex w-full items-center justify-center gap-2 rounded-xl gradient-primary py-4 font-semibold text-primary-foreground shadow-float",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-5 w-5" }), saved ? "Gespeichert" : saving ? "Wird gespeichert …" : order ? `Zu ${order.nr} speichern` : "Speichern"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								setPhase("idle");
								setTicks(0);
								setTranscript("");
								setExtraction(emptyExtraction);
								setDurationPrompt(false);
								setSaved(false);
							},
							className: "w-full rounded-xl border border-border bg-card py-4 text-sm font-semibold",
							children: "Neue Aufnahme"
						})
					]
				})
			] })
		]
	});
}
function Field({ label, value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-[11px] uppercase tracking-wider text-muted-foreground",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		value,
		onChange: (e) => onChange(e.target.value),
		placeholder: "—",
		className: "mt-1 w-full bg-transparent text-base font-semibold outline-none"
	})] });
}
function ListCard({ title, items, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
		action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
			className: "bg-primary/12 text-primary",
			children: "KI"
		}),
		children: title
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "space-y-2",
		children: [items.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Nichts erkannt"
		}), items.map((i, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-2 text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				value: i,
				onChange: (e) => onChange(items.map((x, xi) => xi === idx ? e.target.value : x)),
				className: "w-full bg-transparent outline-none"
			})]
		}, idx))]
	})] });
}
//#endregion
export { VoicePage as component };
