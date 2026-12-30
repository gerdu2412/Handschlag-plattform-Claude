import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as useAuth, r as useBetrieb } from "./auth-context-DOW6BsMq.mjs";
import { R as Map, U as Languages, W as Inbox, X as FileText, _t as Building2, ct as ChevronRight, f as Sparkles, k as PenTool, nt as CloudOff, p as Shield, r as Users, yt as Bell } from "../_libs/lucide-react.mjs";
import { a as ThemeToggle, i as SectionTitle, n as Card, r as Pill, t as AppShell } from "./app-shell-CUkJL-aY.mjs";
import { n as rollenLabel } from "./rollen-D8Rm791U.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/profil-DwoF98Wt.js
var import_jsx_runtime = require_jsx_runtime();
var settings = [
	{
		icon: Users,
		label: "Benutzer & Rollen",
		hint: "Monteur · Bauleiter · Büro · Admin"
	},
	{
		icon: Bell,
		label: "Benachrichtigungen",
		hint: "Aufträge, Anfragen, KI-Berichte"
	},
	{
		icon: Sparkles,
		label: "KI-Einstellungen",
		hint: "Sprache, Genauigkeit, Autofreigabe"
	},
	{
		icon: PenTool,
		label: "Signaturen",
		hint: "Unterschrift & Briefabschluss"
	},
	{
		icon: Building2,
		label: "Firmenlogo & Stammdaten",
		hint: "Mandant: Berger Haustechnik"
	},
	{
		icon: Shield,
		label: "Datenschutz (DSGVO)",
		hint: "Verschlüsselung, Löschfristen"
	},
	{
		icon: Languages,
		label: "Sprache",
		hint: "Deutsch"
	}
];
var roadmap = [
	{
		phase: "MVP",
		items: [
			"Sprachdokumentation + KI-Strukturierung",
			"Aufträge, Kunden, Material & Fotos",
			"Automatischer Baustellenbericht (PDF)",
			"Anfragen-Klassifizierung & Antwortentwürfe"
		]
	},
	{
		phase: "Version 2",
		items: [
			"Angebots- & Auftragsgenerator mit Preisdatenbank",
			"Offline-Sync und Foto-Warteschlange",
			"Einsatzplanung & Disposition, Routen",
			"Push-Benachrichtigungen, Freigabe-Workflows"
		]
	},
	{
		phase: "Enterprise",
		items: [
			"Mehrmandanten-Verwaltung & SSO",
			"ERP-/DATEV-Schnittstellen, REST-API",
			"Predictive Maintenance & Ersatzteilprognosen",
			"Auditierbare KI-Protokolle, ISO-/DSGVO-Reporting"
		]
	}
];
function ProfilePage() {
	const { anzeigename, abmelden } = useAuth();
	const { betriebName, rolle } = useBetrieb();
	const initialen = anzeigename.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((t) => t[0]?.toUpperCase()).join("") || "?";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: "Profil",
		subtitle: betriebName,
		action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeToggle, {}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "flex items-center gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-14 w-14 items-center justify-center rounded-full gradient-primary text-lg font-semibold text-primary-foreground",
						children: initialen
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: anzeigename
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: rollenLabel[rolle]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => void abmelden(),
						className: "ml-auto rounded-lg border border-border px-3 py-1.5 text-xs font-semibold",
						children: "Abmelden"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Schnellzugriff" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/anfragen",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "h-full",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inbox, { className: "h-5 w-5 text-info" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm font-semibold",
							children: "Kundenanfragen"
						})]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/angebote",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "h-full",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-5 w-5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm font-semibold",
							children: "Angebote"
						})]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Einstellungen" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "divide-y divide-border p-0",
				children: settings.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					className: "flex w-full items-center gap-3 p-4 text-left",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, { className: "h-4 w-4 shrink-0 text-muted-foreground" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								children: s.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate text-xs text-muted-foreground",
								children: s.hint
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4 text-muted-foreground" })
					]
				}, s.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "System" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "space-y-3 text-sm text-muted-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudOff, { className: "h-4 w-4" }), " Offline-Modus: geplant (Release 1)"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "h-4 w-4" }), " Verschlüsselte Übertragung, Daten in Supabase"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Map, { className: "h-4 w-4" }),
							" Betrieb: ",
							betriebName
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Roadmap" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: roadmap.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
					className: "bg-primary/12 text-primary",
					children: r.phase
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 space-y-1.5 text-sm text-muted-foreground",
					children: r.items.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" }), i]
					}, i))
				})] }, r.phase))
			})
		]
	});
}
//#endregion
export { ProfilePage as component };
