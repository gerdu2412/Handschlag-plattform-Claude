import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as cn } from "./utils-Bl4ZjpoY.mjs";
import { St as ArrowRight } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ui-kit-DD4ItgUP.js
var import_jsx_runtime = require_jsx_runtime();
function PageHeader({ title, subtitle, action }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-6 flex flex-wrap items-end justify-between gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "text-2xl font-semibold tracking-tight",
			children: title
		}), subtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-muted-foreground",
			children: subtitle
		})] }), action]
	});
}
function Ampel({ status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("inline-block size-2.5 rounded-full", {
		gruen: "bg-success",
		gelb: "bg-warning",
		rot: "bg-destructive"
	}[status]) });
}
function Prio({ level }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("rounded-full px-2.5 py-0.5 text-xs font-medium", {
			Hoch: "bg-destructive/10 text-destructive",
			Mittel: "bg-warning/20 text-warning-foreground",
			Niedrig: "bg-secondary text-muted-foreground"
		}[level]),
		children: level
	});
}
function StatusChip({ status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("rounded-full px-2.5 py-0.5 text-xs font-medium", [
			"Versendet",
			"Angenommen",
			"Geprüft",
			"Abgeschlossen"
		].includes(status) ? "bg-success/12 text-success" : "bg-secondary text-secondary-foreground"),
		children: status
	});
}
function WorkflowSteps({ steps }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-wrap items-center gap-2",
		children: steps.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium shadow-xs",
				children: s
			}), i < steps.length - 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-3.5 text-muted-foreground" })]
		}, s))
	});
}
//#endregion
export { WorkflowSteps as a, StatusChip as i, PageHeader as n, Prio as r, Ampel as t };
