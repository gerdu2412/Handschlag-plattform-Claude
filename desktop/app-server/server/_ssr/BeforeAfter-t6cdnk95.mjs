import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/BeforeAfter-t6cdnk95.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function BeforeAfter({ vorher, nachher, className = "" }) {
	const [pos, setPos] = (0, import_react.useState)(50);
	const ref = (0, import_react.useRef)(null);
	const move = (clientX) => {
		const el = ref.current;
		if (!el) return;
		const rect = el.getBoundingClientRect();
		setPos(Math.min(100, Math.max(0, (clientX - rect.left) / rect.width * 100)));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref,
		className: `relative aspect-[16/10] w-full select-none overflow-hidden rounded-2xl bg-muted ${className}`,
		onPointerMove: (e) => e.buttons === 1 && move(e.clientX),
		onPointerDown: (e) => move(e.clientX),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: nachher,
				alt: "Nachher",
				className: "absolute inset-0 size-full object-cover",
				loading: "lazy"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 overflow-hidden",
				style: { width: `${pos}%` },
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: vorher,
					alt: "Vorher",
					className: "absolute inset-0 h-full w-[100vw] max-w-none object-cover",
					style: { width: ref.current?.offsetWidth ?? "100%" },
					loading: "lazy"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-y-0 w-0.5 bg-background",
				style: { left: `${pos}%` },
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute top-1/2 left-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-background text-xs shadow-soft",
					children: "↔"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "absolute bottom-3 left-3 rounded-full bg-primary/80 px-3 py-1 text-xs text-primary-foreground",
				children: "Vorher"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "absolute right-3 bottom-3 rounded-full bg-accent/90 px-3 py-1 text-xs text-accent-foreground",
				children: "Nachher"
			})
		]
	});
}
//#endregion
export { BeforeAfter as t };
