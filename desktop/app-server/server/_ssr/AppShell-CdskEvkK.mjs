import { b as Link, p as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as markeWortmarke, t as ModulSchalter } from "./marke-WJ5yEjUP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AppShell-CdskEvkK.js
var import_jsx_runtime = require_jsx_runtime();
var NAV = [
	{
		to: "/booster",
		label: "Dashboard",
		icon: "🏠",
		exact: true
	},
	{
		to: "/booster/kunden",
		label: "Kunden",
		icon: "👥"
	},
	{
		to: "/booster/projekte",
		label: "Projekte",
		icon: "📷"
	},
	{
		to: "/booster/visualisierungen",
		label: "Visualisierungen",
		icon: "🎨"
	},
	{
		to: "/booster/angebote",
		label: "Angebote",
		icon: "📑"
	},
	{
		to: "/booster/ideen",
		label: "Ideenbibliothek",
		icon: "💡"
	},
	{
		to: "/booster/auswertung",
		label: "Verkaufsauswertung",
		icon: "📊"
	},
	{
		to: "/booster/einstellungen",
		label: "Einstellungen",
		icon: "⚙️"
	}
];
function AppShell({ title, subtitle, actions, banner, children }) {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen w-full bg-background text-foreground",
		children: [banner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "px-6 pt-6",
			children: banner
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-sidebar px-4 py-6 lg:flex",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-6 rounded-2xl bg-gradient-brand p-4 text-primary-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium",
							children: "Zeigen statt erklären."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs opacity-80",
							children: "Begeistern statt überzeugen."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/booster",
						className: "mb-8 flex items-center gap-2 px-2",
						title: "Zurück zur Startseite",
						"aria-label": "Zurück zur Startseite",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: markeWortmarke.url,
							alt: "Handschlag – MIT KI FÜR DEN MITTELSTAND",
							className: "h-8 w-auto shrink-0 rounded-lg bg-white px-1.5 py-1",
							width: 462,
							height: 154
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "leading-tight",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-sm font-semibold",
								children: "Kreativ-Booster"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs text-muted-foreground",
								children: "Verkaufsassistent"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "flex flex-1 flex-col gap-1",
						children: NAV.map((item) => {
							const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: item.to,
								className: `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${active ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground" : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": true,
									children: item.icon
								}), item.label]
							}, item.to);
						})
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-4 px-6 py-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: markeWortmarke.url,
									alt: "Handschlag – MIT KI FÜR DEN MITTELSTAND",
									className: "mb-2 h-7 w-auto rounded-lg bg-white px-1.5 py-1 lg:hidden",
									width: 462,
									height: 154
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "text-2xl font-semibold tracking-tight",
									children: title
								}),
								subtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-muted-foreground",
									children: subtitle
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModulSchalter, { aktiv: "booster" }), actions]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "flex gap-1 overflow-x-auto border-t border-border px-4 py-2 lg:hidden",
						children: NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: item.to,
							className: "whitespace-nowrap rounded-lg px-3 py-1.5 text-xs text-muted-foreground",
							children: [
								item.icon,
								" ",
								item.label
							]
						}, item.to))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: "px-6 py-8",
					children
				})]
			})]
		})]
	});
}
function Card({ children, className = "" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `rounded-2xl border border-border bg-card p-5 shadow-soft ${className}`,
		children
	});
}
function SectionTitle({ children, hint }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-4 flex items-baseline justify-between gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-sm font-semibold uppercase tracking-wider text-muted-foreground",
			children
		}), hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs text-muted-foreground",
			children: hint
		})]
	});
}
function Badge({ children, tone = "neutral" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${{
			neutral: "bg-muted text-muted-foreground",
			green: "bg-accent/15 text-accent",
			navy: "bg-primary/10 text-primary"
		}[tone]}`,
		children
	});
}
//#endregion
export { SectionTitle as i, Badge as n, Card as r, AppShell as t };
