import { T as Plus, c as Trash2 } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-CymIm5Tg.mjs";
import { t as Input } from "./input-fm6wvc8U.mjs";
import { o as euro } from "./store-hedEJ6YQ.mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/PositionenEditor-CZ9FfUiw.js
var import_jsx_runtime = require_jsx_runtime();
function zahl(wert) {
	const n = Number(wert.replace(",", "."));
	return Number.isFinite(n) ? n : 0;
}
/** Positionsliste für Angebote und Rechnungen: Leistung, Menge, Einheit, Einzelpreis. */
function PositionenEditor({ positionen, onChange, gesperrt }) {
	const position = (i, teil) => onChange(positionen.map((p, j) => j === i ? {
		...p,
		...teil
	} : p));
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [positionen.map((p, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "flex flex-wrap items-center gap-2 rounded-xl border border-border p-3",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
				value: p.text,
				disabled: gesperrt,
				onChange: (e) => position(i, { text: e.target.value }),
				className: "h-8 min-w-[180px] flex-1",
				"aria-label": "Leistung"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
				type: "number",
				step: "any",
				value: p.menge,
				disabled: gesperrt,
				onChange: (e) => position(i, { menge: zahl(e.target.value) }),
				className: "h-8 w-20",
				"aria-label": "Menge"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
				value: p.einheit,
				disabled: gesperrt,
				onChange: (e) => position(i, { einheit: e.target.value }),
				className: "h-8 w-16",
				"aria-label": "Einheit"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
				type: "number",
				step: "any",
				value: p.einzelpreis,
				disabled: gesperrt,
				onChange: (e) => position(i, { einzelpreis: zahl(e.target.value) }),
				className: `h-8 w-24 ${p.einzelpreis <= 0 ? "border-warning" : ""}`,
				"aria-label": "Einzelpreis netto"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "w-24 text-right text-sm font-semibold",
				children: euro(p.menge * p.einzelpreis)
			}),
			!gesperrt && /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
				size: "icon",
				variant: "ghost",
				className: "size-8 print:hidden",
				"aria-label": "Position entfernen",
				onClick: () => onChange(positionen.filter((_, j) => j !== i)),
				children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "size-4" })
			})
		]
	}, i)), !gesperrt && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
		variant: "secondary",
		className: "print:hidden",
		onClick: () => onChange([...positionen, {
			text: "",
			menge: 1,
			einheit: "psch",
			einzelpreis: 0
		}]),
		children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "size-4" }), " Position ergänzen"]
	})] });
}
export { PositionenEditor as t };
