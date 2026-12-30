import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link, p as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as cn } from "./utils-Bl4ZjpoY.mjs";
import { n as markeIcon, r as markeWortmarke, t as ModulSchalter } from "./marke-WJ5yEjUP.mjs";
import { I as Moon, f as Sparkles, i as User, it as ClipboardList, l as Sun, lt as ChevronLeft, q as House, r as Users } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/app-shell-CUkJL-aY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function useTheme() {
	const [dark, setDark] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const stored = window.localStorage.getItem("hw-theme");
		const isDark = stored ? stored === "dark" : true;
		setDark(isDark);
		document.documentElement.classList.toggle("dark", isDark);
	}, []);
	const toggle = () => {
		setDark((prev) => {
			const next = !prev;
			document.documentElement.classList.toggle("dark", next);
			window.localStorage.setItem("hw-theme", next ? "dark" : "light");
			return next;
		});
	};
	return {
		dark,
		toggle
	};
}
function ThemeToggle() {
	const { dark, toggle } = useTheme();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		onClick: toggle,
		"aria-label": "Design-Modus wechseln",
		className: "flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground",
		children: dark ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, { className: "h-5 w-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, { className: "h-5 w-5" })
	});
}
var nav = [
	{
		to: "/",
		label: "Home",
		icon: House
	},
	{
		to: "/auftraege",
		label: "Aufträge",
		icon: ClipboardList
	},
	{
		to: "/kunden",
		label: "Kunden",
		icon: Users
	},
	{
		to: "/ki",
		label: "KI",
		icon: Sparkles
	},
	{
		to: "/profil",
		label: "Profil",
		icon: User
	}
];
function AppShell({ children, title, subtitle, back, action, hideNav }) {
	const path = useRouterState({ select: (s) => s.location.pathname });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-background",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex min-h-screen w-full max-w-md flex-col border-border/60 bg-background sm:border-x",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "sticky top-0 z-20 border-b border-border/70 bg-background/85 px-4 pb-3 pt-4 backdrop-blur-xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-center gap-3",
							children: [
								back && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: back,
									className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground",
									"aria-label": "Zurück",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-5 w-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: "https://preview--radiant-times-app.lovable.app/?__lovable_load_id=8c2e4171-02f2-4f4f-a177-36180ecbee8a",
									onClick: (e) => {
										e.preventDefault();
										const target = e.currentTarget.href;
										const hash = new URL(target).hash;
										window.location.href = hash ? target : target.split("#")[0];
										if (!hash) window.scrollTo(0, 0);
									},
									className: "flex shrink-0 items-center",
									"aria-label": "Zurück zur Homepage",
									title: "Zurück zur Homepage",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: markeWortmarke.url,
										alt: "Handschlag – Mit KI für den Mittelstand",
										className: "h-9 w-auto shrink-0 rounded-lg dark:bg-white dark:p-1"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "shrink-0 text-[1.35rem] font-extrabold uppercase leading-none tracking-tight text-primary",
									children: "Digitaler Geselle"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: markeIcon.url,
									alt: "Handschlag mit KI",
									className: "h-9 w-9 shrink-0 rounded-full object-contain dark:hidden"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: markeIcon.url,
									alt: "Handschlag mit KI",
									className: "hidden h-9 w-9 shrink-0 rounded-full object-contain dark:block"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative mt-2 flex min-w-0 items-center justify-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 px-12 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "truncate text-base font-semibold tracking-tight text-muted-foreground",
									children: title
								}), subtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-xs text-muted-foreground/80",
									children: subtitle
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute right-0 top-1/2 flex -translate-y-1/2 items-center gap-2",
								children: action ?? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeToggle, {})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModulSchalter, {
							aktiv: "geselle",
							className: "mx-auto mt-2 w-fit"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: "flex-1 px-4 pb-32 pt-4",
					children
				}),
				!hideNav && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "fixed bottom-0 z-30 w-full max-w-md border-t border-border/70 bg-background/90 px-2 pb-4 pt-2 backdrop-blur-xl",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "flex items-center justify-between",
						children: nav.map((item) => {
							const active = item.to === "/" ? path === "/" : path.startsWith(item.to);
							const Icon = item.icon;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "flex-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: item.to,
									className: cn("flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-medium transition-colors", active ? "text-primary" : "text-muted-foreground"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: cn("flex h-9 w-14 items-center justify-center rounded-full transition-colors", active && "bg-primary/12"),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-[22px] w-[22px]" })
									}), item.label]
								})
							}, item.to);
						})
					})
				})
			]
		})
	});
}
function SectionTitle({ children, action }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-3 mt-6 flex items-baseline justify-between first:mt-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-sm font-semibold uppercase tracking-wider text-muted-foreground",
			children
		}), action]
	});
}
function Card({ children, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("card-surface p-4", className),
		children
	});
}
function Pill({ children, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold", className),
		children
	});
}
//#endregion
export { ThemeToggle as a, SectionTitle as i, Card as n, Pill as r, AppShell as t };
