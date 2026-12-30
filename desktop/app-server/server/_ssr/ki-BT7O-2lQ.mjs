import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as cn } from "./utils-Bl4ZjpoY.mjs";
import { B as Mail, X as FileText, f as Sparkles, g as Send, gt as CalendarDays, n as WandSparkles } from "../_libs/lucide-react.mjs";
import { t as AppShell } from "./app-shell-CUkJL-aY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ki-BT7O-2lQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var prompts = [
	{
		icon: FileText,
		label: "Baustellenbericht für A-2310 schreiben"
	},
	{
		icon: Mail,
		label: "Antwort auf Anfrage Vogt KG entwerfen"
	},
	{
		icon: WandSparkles,
		label: "Angebotstext professioneller formulieren"
	},
	{
		icon: CalendarDays,
		label: "Termine dieser Woche zusammenfassen"
	}
];
function AiPage() {
	const [messages, setMessages] = (0, import_react.useState)([{
		role: "ai",
		text: "Hallo Marco! Ich kann Berichte schreiben, Anfragen analysieren, Angebote vorbereiten oder Texte verbessern. Womit soll ich starten?"
	}]);
	const [input, setInput] = (0, import_react.useState)("");
	const send = (text) => {
		if (!text.trim()) return;
		setMessages((m) => [...m, {
			role: "user",
			text
		}]);
		setInput("");
		setTimeout(() => {
			setMessages((m) => [...m, {
				role: "ai",
				text: "Ich habe die Sprachprotokolle, Zeiten, Materialien und Fotos zu diesem Auftrag ausgewertet. Entwurf erstellt: Arbeitszeit 6,5 h, 2 Monteure, Pufferspeicher 800 l gesetzt, Nacharbeit: Wanddurchfuehrung erweitern. Soll ich daraus ein PDF erzeugen?"
			}]);
		}, 700);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: "KI-Assistent",
		subtitle: "Immer auf Ihre Betriebsdaten trainiert",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: messages.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: cn("flex", m.role === "user" ? "justify-end" : "justify-start"),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: cn("max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed", m.role === "user" ? "gradient-primary text-primary-foreground" : "card-surface"),
						children: [m.role === "ai" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mb-1 flex items-center gap-1.5 text-xs font-semibold text-primary",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-3.5 w-3.5" }), " Assistent"]
						}), m.text]
					})
				}, i))
			}),
			messages.length === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5 space-y-2",
				children: prompts.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => send(p.label),
					className: "card-surface flex w-full items-center gap-3 p-4 text-left text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(p.icon, { className: "h-4 w-4 shrink-0 text-primary" }), p.label]
				}, p.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed bottom-24 left-1/2 w-full max-w-md -translate-x-1/2 px-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-float",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: input,
						onChange: (e) => setInput(e.target.value),
						onKeyDown: (e) => e.key === "Enter" && send(input),
						placeholder: "Frage stellen …",
						className: "flex-1 bg-transparent px-2 text-sm outline-none"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => send(input),
						className: "flex h-10 w-10 items-center justify-center rounded-xl gradient-primary text-primary-foreground",
						"aria-label": "Senden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" })
					})]
				})
			})
		]
	});
}
//#endregion
export { AiPage as component };
