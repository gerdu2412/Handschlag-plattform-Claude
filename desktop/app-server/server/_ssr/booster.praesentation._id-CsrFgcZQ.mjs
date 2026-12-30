import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { T as visualisierungenFor, b as projektById, n as IMAGES, x as projekte } from "./data-BgVEQVaw.mjs";
import { n as mockImageProvider } from "./visualization-DSrzFCMO.mjs";
import { t as Route } from "./booster.praesentation._id-CglLfwlN.mjs";
import { t as BeforeAfter } from "./BeforeAfter-t6cdnk95.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booster.praesentation._id-CsrFgcZQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FEEDBACK = [
	"Gefällt mir",
	"Nicht mein Stil",
	"Mehr Holz",
	"Mehr Licht",
	"Moderner",
	"Heller",
	"Dunkler"
];
function Praesentation() {
	const { id } = Route.useParams();
	const projekt = projektById(id) ?? projekte[0];
	const [varianten, setVarianten] = (0, import_react.useState)(visualisierungenFor(projekt.id)[0]?.varianten ?? []);
	const [aktiv, setAktiv] = (0, import_react.useState)(0);
	const [laedt, setLaedt] = (0, import_react.useState)(false);
	const [vergleich, setVergleich] = (0, import_react.useState)(false);
	async function feedback(text) {
		setLaedt(true);
		const neue = await mockImageProvider.generate({
			projektArt: projekt.art,
			stil: varianten[aktiv]?.stil ?? projekt.stil,
			prompt: text
		});
		setVarianten(neue);
		setAktiv(0);
		setLaedt(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-screen flex-col bg-primary text-primary-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center justify-between px-6 py-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-lg font-semibold",
					children: projekt.titel
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setVergleich((v) => !v),
						className: "rounded-xl bg-primary-foreground/10 px-4 py-2 text-sm backdrop-blur",
						children: vergleich ? "Nur Visualisierung" : "Vorher / Nachher"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/booster/projekte/$id",
						params: { id: projekt.id },
						className: "rounded-xl bg-primary-foreground/10 px-4 py-2 text-sm backdrop-blur",
						children: "Kundenmodus beenden"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "flex flex-1 items-center justify-center px-6 pb-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-6xl",
					children: [vergleich ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BeforeAfter, {
						vorher: IMAGES.vorher,
						nachher: varianten[aktiv]?.bild ?? projekt.bild
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: varianten[aktiv]?.bild ?? projekt.bild,
						alt: "Visualisierung",
						width: 1280,
						height: 860,
						className: `aspect-[16/10] w-full rounded-3xl object-cover shadow-lift transition-opacity ${laedt ? "animate-pulse opacity-60" : ""}`
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 grid grid-cols-4 gap-3",
						children: varianten.map((v, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setAktiv(i),
							className: `overflow-hidden rounded-2xl transition-all ${i === aktiv ? "ring-2 ring-accent" : "opacity-70 hover:opacity-100"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: v.bild,
								alt: v.stil,
								className: "aspect-[16/10] w-full object-cover",
								loading: "lazy"
							})
						}, v.id))
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "flex flex-wrap justify-center gap-3 border-t border-primary-foreground/15 px-6 py-6",
				children: FEEDBACK.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					disabled: laedt,
					onClick: () => feedback(f),
					className: "rounded-full bg-primary-foreground/10 px-6 py-3 text-sm font-medium backdrop-blur transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-50",
					children: f
				}, f))
			})
		]
	});
}
//#endregion
export { Praesentation as component };
