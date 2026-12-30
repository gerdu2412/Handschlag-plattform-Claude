import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { C as useRouter, Ut as redirect, _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, p as useRouterState, v as createFileRoute, x as Navigate, y as createRootRouteWithContext } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Route$33 } from "../_customerId-BEBWzDht.mjs";
import { S as warteschlangeLaden, _ as setzeAbgleichAusloeser, a as abgelehnteVerwerfen, c as beiWiederOnline, d as koerperWiederherstellen, f as meldeDatenGeaendert, g as offlineZustand, h as offlineVerfuegbar, i as abgelehnteEintraege, m as meldeOnline, o as abonniereZustand, p as meldeOffline, r as abgelehnt, s as ausstehendeEintraege, u as erledigt, v as setzeZustand, x as versuchGezaehlt } from "./client-DWPO6PvW.mjs";
import { n as useAuth, t as AuthProvider } from "./auth-context-DOW6BsMq.mjs";
import { L as Mic, V as LoaderCircle, b as RefreshCw, nt as CloudOff, o as TriangleAlert, t as X } from "../_libs/lucide-react.mjs";
import { t as Route$34 } from "../_orderId-DdR5fOs3.mjs";
import { a as aufnahmenVerarbeiten, n as aufnahmeErneut, o as aufnahmenZaehlen, r as aufnahmeVerwerfen, s as offeneAufnahmen, t as Route$35 } from "./aufnahme-DYCd-dhz.mjs";
import { t as Route$36 } from "./bericht._orderId-bUn3g397.mjs";
import { t as Route$37 } from "./booster.praesentation._id-CglLfwlN.mjs";
import { t as Route$38 } from "./booster.projekte._id-CabZf0k2.mjs";
import { t as Toaster } from "../_libs/sonner.mjs";
import { a as parseKiJson, i as obj, n as BUERO_AUFGABEN, o as str, t as Route$39 } from "./buero.termine-qcINnsUr.mjs";
import { t as Route$40 } from "./buero.angebote-DqvoHxTj.mjs";
import { t as Route$41 } from "./buero.rechnungen-CB8xYByp.mjs";
import { n as EXTRACT_REPORT_PROMPT, r as normalisiereBerichtsDaten, t as AUFGABEN } from "./aufgaben-Dbgk3jvP.mjs";
import { t as Route$42 } from "./foto-BXJNpSwl.mjs";
import { t as Route$43 } from "./neu-ia4_k38B.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { t as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-B_2H7lCg.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles--YYDcz0e.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const message = error instanceof Response ? `Response ${error.status}${error.url ? ` at ${error.url}` : ""}` : error instanceof Error ? error.message : String(error);
	const stack = error instanceof Error ? error.stack : void 0;
	window.__lovableReportRuntimeError?.({
		message,
		...stack !== void 0 && { stack },
		filename: window.location.pathname
	});
}
/** Seiten, die ohne Anmeldung erreichbar sind. */
var OEFFENTLICH = ["/login"];
/**
* Schützt alle Seiten der App: ohne Sitzung geht es zur Anmeldung, ohne
* Betrieb zur Einrichtung. Die eigentliche Durchsetzung passiert in der
* Datenbank (Row Level Security) und im KI-Dienst; das hier ist die Führung
* durch die Oberfläche.
*/
function AuthGate({ children }) {
	const pfad = useRouterState({ select: (s) => s.location.pathname });
	const { laedt, session, mitgliedschaft } = useAuth();
	if (OEFFENTLICH.includes(pfad)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
	if (laedt) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground",
		children: "Wird geladen …"
	});
	if (!session) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/login",
		replace: true
	});
	if (!mitgliedschaft && pfad !== "/einrichtung") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/einrichtung",
		replace: true
	});
	if (mitgliedschaft && pfad === "/einrichtung") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/",
		replace: true
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
var Toaster$1 = ({ ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
var PRUEF_INTERVALL = 2e4;
var MAX_VERSUCHE = 5;
var laeuft = null;
var erneut = false;
var gestartet = false;
async function zugangsToken() {
	const { supabase } = await import("./client-DWPO6PvW.mjs").then((n) => n.l).then((n) => n.t);
	const { data } = await supabase.auth.getSession();
	return data.session?.access_token ?? null;
}
async function meldungAus(antwort) {
	const text = await antwort.text().catch(() => "");
	try {
		const j = JSON.parse(text);
		return j.message ?? j.error ?? (text || `Fehler ${antwort.status}`);
	} catch {
		return text || `Fehler ${antwort.status}`;
	}
}
/** Ein Eintrag; true = weiter mit dem nächsten, false = Abgleich anhalten. */
async function uebertrage(e, token) {
	const headers = new Headers(e.headers);
	headers.set("authorization", `Bearer ${token}`);
	let antwort;
	try {
		antwort = await fetch(e.url, {
			method: e.methode,
			headers,
			body: koerperWiederherstellen(e.koerper)
		});
	} catch {
		meldeOffline();
		return false;
	}
	meldeOnline();
	if (antwort.ok) {
		await erledigt(e);
		return true;
	}
	const meldung = await meldungAus(antwort);
	if (antwort.status === 409 || /duplicate|already exists/i.test(meldung)) {
		await erledigt(e);
		return true;
	}
	if (antwort.status === 401 || antwort.status === 408 || antwort.status === 429 || antwort.status >= 500) {
		await versuchGezaehlt(e);
		if (e.versuche >= MAX_VERSUCHE) {
			await abgelehnt(e, meldung);
			return true;
		}
		if (antwort.status === 401) {
			const { supabase } = await import("./client-DWPO6PvW.mjs").then((n) => n.l).then((n) => n.t);
			await supabase.auth.refreshSession().catch(() => void 0);
		}
		return false;
	}
	await abgelehnt(e, meldung);
	return true;
}
async function durchlauf() {
	await warteschlangeLaden();
	const eintraege = ausstehendeEintraege();
	if (eintraege.length > 0) {
		const token = await zugangsToken();
		if (!token) return;
		for (const e of eintraege) if (!await uebertrage(e, token)) return;
		meldeDatenGeaendert();
	}
	if (offlineZustand().online) await aufnahmenVerarbeiten();
	setzeZustand({ letzterAbgleich: Date.now() });
}
/** Startet einen Abgleich (oder hängt einen weiteren an einen laufenden an). */
function abgleichen() {
	if (!offlineVerfuegbar()) return Promise.resolve();
	if (laeuft) {
		erneut = true;
		return laeuft;
	}
	setzeZustand({ abgleichLaeuft: true });
	laeuft = (async () => {
		try {
			do {
				erneut = false;
				await durchlauf();
			} while (erneut && offlineZustand().online);
		} catch (e) {
			console.error("[offline] Abgleich fehlgeschlagen", e);
		} finally {
			laeuft = null;
			setzeZustand({ abgleichLaeuft: false });
		}
	})();
	return laeuft;
}
/** Prüft, ob die Cloud erreichbar ist (beliebige HTTP-Antwort zählt). */
async function erreichbar() {
	const basis = {
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": true,
		"TSS_DEV_SERVER": "false",
		"TSS_DEV_SSR_STYLES_BASEPATH": "/",
		"TSS_DEV_SSR_STYLES_ENABLED": "true",
		"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
		"TSS_INLINE_CSS_ENABLED": "false",
		"TSS_ROUTER_BASEPATH": "",
		"TSS_SERVER_FN_BASE": "/_serverFn/",
		"VITE_SUPABASE_PROJECT_ID": "cgjujokseumcylsxeqxp",
		"VITE_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_zHeCSurqS0Jw70u0Dg38rw_LN2yolXe",
		"VITE_SUPABASE_URL": "https://cgjujokseumcylsxeqxp.supabase.co"
	}["VITE_SUPABASE_URL"];
	const key = {
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": true,
		"TSS_DEV_SERVER": "false",
		"TSS_DEV_SSR_STYLES_BASEPATH": "/",
		"TSS_DEV_SSR_STYLES_ENABLED": "true",
		"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
		"TSS_INLINE_CSS_ENABLED": "false",
		"TSS_ROUTER_BASEPATH": "",
		"TSS_SERVER_FN_BASE": "/_serverFn/",
		"VITE_SUPABASE_PROJECT_ID": "cgjujokseumcylsxeqxp",
		"VITE_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_zHeCSurqS0Jw70u0Dg38rw_LN2yolXe",
		"VITE_SUPABASE_URL": "https://cgjujokseumcylsxeqxp.supabase.co"
	}["VITE_SUPABASE_PUBLISHABLE_KEY"];
	if (!basis) return navigator.onLine;
	const ctrl = new AbortController();
	const uhr = setTimeout(() => ctrl.abort(), 6e3);
	try {
		await fetch(`${basis.replace(/\/+$/, "")}/auth/v1/health`, {
			headers: key ? { apikey: key } : {},
			signal: ctrl.signal,
			cache: "no-store"
		});
		return true;
	} catch {
		return false;
	} finally {
		clearTimeout(uhr);
	}
}
async function pruefen() {
	const z = offlineZustand();
	if (z.online && z.ausstehend === 0 && z.aufnahmen === 0) return;
	if (await erreichbar()) {
		meldeOnline();
		abgleichen();
	} else meldeOffline();
}
/** Einmalig beim Start der App im Browser aufrufen. */
function abgleichStarten() {
	if (gestartet || !offlineVerfuegbar()) return;
	gestartet = true;
	setzeAbgleichAusloeser(() => void abgleichen());
	beiWiederOnline(() => void abgleichen());
	window.addEventListener("online", () => void pruefen());
	window.addEventListener("offline", () => meldeOffline());
	setInterval(() => void pruefen(), PRUEF_INTERVALL);
	Promise.all([warteschlangeLaden(), aufnahmenZaehlen()]).then(() => {
		if (!navigator.onLine) meldeOffline();
		pruefen();
		abgleichen();
	});
}
var SERVER_ZUSTAND = {
	online: true,
	ausstehend: 0,
	aufnahmen: 0,
	fehler: 0,
	abgleichLaeuft: false,
	letzterAbgleich: null
};
function anzahl(n, eins, mehr) {
	return `${n} ${n === 1 ? eins : mehr}`;
}
function OfflineAnzeige() {
	const z = (0, import_react.useSyncExternalStore)(abonniereZustand, offlineZustand, () => SERVER_ZUSTAND);
	const [offen, setOffen] = (0, import_react.useState)(false);
	const [fehler, setFehler] = (0, import_react.useState)([]);
	const [aufnahmen, setAufnahmen] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => abgleichStarten(), []);
	(0, import_react.useEffect)(() => {
		if (!offen) return;
		abgelehnteEintraege().then(setFehler);
		offeneAufnahmen().then(setAufnahmen);
	}, [
		offen,
		z.fehler,
		z.aufnahmen,
		z.ausstehend
	]);
	const ruhig = z.online && z.ausstehend === 0 && z.aufnahmen === 0 && z.fehler === 0;
	if (ruhig && !offen) return null;
	let text;
	if (!z.online) text = z.ausstehend > 0 ? `Offline · ${anzahl(z.ausstehend, "Änderung wartet", "Änderungen warten")}` : "Offline · Änderungen werden lokal gespeichert";
	else if (z.abgleichLaeuft) text = "Wird abgeglichen …";
	else if (z.fehler > 0) text = anzahl(z.fehler, "Änderung abgelehnt", "Änderungen abgelehnt");
	else if (z.ausstehend > 0) text = anzahl(z.ausstehend, "Änderung wartet", "Änderungen warten");
	else text = anzahl(z.aufnahmen, "Aufnahme wartet auf KI", "Aufnahmen warten auf KI");
	const Symbol = !z.online ? CloudOff : z.abgleichLaeuft ? LoaderCircle : z.fehler > 0 ? TriangleAlert : z.ausstehend > 0 ? RefreshCw : Mic;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pointer-events-auto max-w-md",
			children: [offen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-2 max-h-[60vh] w-[min(28rem,calc(100vw-1.5rem))] overflow-auto rounded-xl border border-border bg-card p-3 text-sm shadow-lg",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-2 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: "Offline-Betrieb"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setOffen(false),
							"aria-label": "Schließen",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: z.online ? "Verbindung zur Cloud besteht." : "Keine Verbindung zur Cloud. Sie können weiterarbeiten: Änderungen, Fotos und Sprachaufnahmen werden auf diesem PC gespeichert und automatisch übertragen, sobald wieder Internet da ist. KI-Funktionen brauchen Internet."
					}),
					z.ausstehend > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2",
						children: [anzahl(z.ausstehend, "Änderung wartet", "Änderungen warten"), " auf Übertragung."]
					}),
					z.letzterAbgleich && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: ["Zuletzt abgeglichen: ", new Date(z.letzterAbgleich).toLocaleTimeString("de-DE")]
					}),
					z.online && (z.ausstehend > 0 || z.aufnahmen > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => void abgleichen(),
						className: "mt-2 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold",
						children: "Jetzt abgleichen"
					}),
					aufnahmen.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: "Sprachaufnahmen ohne Auswertung"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-1 space-y-2",
							children: aufnahmen.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "rounded-lg border border-border p-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-medium",
										children: a.projectName
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [new Date(a.recordedAt).toLocaleString("de-DE"), a.fehler ? ` · ${a.fehler}` : " · wird ausgewertet, sobald Internet da ist"]
									}),
									a.fehler && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-1 flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "text-xs font-semibold text-primary",
											onClick: () => void aufnahmeErneut(a.id).then(() => {
												aufnahmenZaehlen();
												abgleichen();
											}),
											children: "Erneut auswerten"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "text-xs font-semibold text-destructive",
											onClick: () => void aufnahmeVerwerfen(a.id),
											children: "Verwerfen"
										})]
									})
								]
							}, a.id))
						})]
					}),
					fehler.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold text-destructive",
								children: "Von der Cloud abgelehnt"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-1 space-y-1",
								children: fehler.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium",
										children: f.beschreibung
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-muted-foreground",
										children: [
											" ",
											"· ",
											new Date(f.erfasst).toLocaleString("de-DE"),
											" · ",
											f.meldung
										]
									})]
								}, i))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void abgelehnteVerwerfen().then(() => setFehler([])),
								className: "mt-2 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold",
								children: "Hinweise entfernen"
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex justify-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setOffen((o) => !o),
					className: `flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold shadow-lg ${!z.online ? "bg-amber-500 text-white" : z.fehler > 0 ? "bg-destructive text-destructive-foreground" : "bg-foreground text-background"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Symbol, { className: `h-4 w-4 ${z.abgleichLaeuft ? "animate-spin" : ""}` }), ruhig ? "Alles abgeglichen" : text]
				})
			})]
		})
	});
}
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var Route$32 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "Handschlag mit KI – KI-App für Handwerksbetriebe" },
			{
				name: "description",
				content: "Mobile App für Monteure und Büro: Sprachdokumentation, KI-Berichte, Aufträge, Kunden und Angebote."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		],
		links: [{
			rel: "stylesheet",
			href: styles_default
		}, {
			rel: "icon",
			href: "/favicon.png",
			type: "image/png"
		}]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: (0, import_react.lazy)(() => Promise.resolve({ default: ErrorComponent }))
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "de",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$32.useRouteContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthProvider, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthGate, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OfflineAnzeige, {})
		] })
	});
}
var $$splitComponentImporter$25 = () => import("./routes-B1Mum_xL.mjs");
var Route$31 = createFileRoute("/")({
	head: () => ({ meta: [
		{ title: "Handschlag mit KI – KI-App für Handwerksbetriebe" },
		{
			name: "description",
			content: "Mobile App für Monteure und Büro: Sprachdokumentation, KI-Berichte, Aufträge, Kunden und Angebote in einem Tool."
		},
		{
			property: "og:title",
			content: "Handschlag mit KI – KI-App für Handwerksbetriebe"
		},
		{
			property: "og:description",
			content: "Sprachbasierte Baustellendokumentation, automatische Berichte und KI-Angebote für Heizung, Sanitär, Elektro und Anlagenbau."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$25, "component")
});
var Route$30 = createFileRoute("/anfragen")({ beforeLoad: () => {
	throw redirect({ to: "/buero/anfragen" });
} });
var Route$29 = createFileRoute("/angebote")({ beforeLoad: () => {
	throw redirect({ to: "/buero/angebote" });
} });
var $$splitComponentImporter$24 = () => import("./booster-Du5_KQmP.mjs");
var Route$28 = createFileRoute("/booster")({
	head: () => ({ meta: [{ title: "Kreativ-Booster – Verkaufsassistent fürs Handwerk" }, {
		name: "description",
		content: "Visualisierungen, Ideen und Präsentationen für Verkaufsgespräche beim Kunden."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$24, "component")
});
var $$splitComponentImporter$23 = () => import("./buero-BoQJsNU0.mjs");
var Route$27 = createFileRoute("/buero")({
	head: () => ({ meta: [{ title: "Feierabend-Garant – KI-Büroassistent fürs Handwerk" }, {
		name: "description",
		content: "Kundenanfragen, Angebote, Dokumente und Rechnungen automatisiert bearbeiten – bis zu 2 Stunden Bürozeit pro Tag sparen."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$23, "component")
});
var $$splitComponentImporter$22 = () => import("./einrichtung-BefspqXa.mjs");
var Route$26 = createFileRoute("/einrichtung")({
	head: () => ({ meta: [{ title: "Betrieb einrichten | Digitaler Geselle" }] }),
	component: lazyRouteComponent($$splitComponentImporter$22, "component")
});
var $$splitComponentImporter$21 = () => import("./ki-BT7O-2lQ.mjs");
var Route$25 = createFileRoute("/ki")({
	head: () => ({ meta: [
		{ title: "KI-Assistent für Handwerksbetriebe | Handschlag mit KI" },
		{
			name: "description",
			content: "Chat-Assistent, der Berichte schreibt, Kundenanfragen analysiert, Angebote vorbereitet und Termine zusammenfasst."
		},
		{
			property: "og:title",
			content: "KI-Assistent für Handwerksbetriebe | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Fragen stellen, Texte verbessern, Angebote und Berichte automatisch erzeugen."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$21, "component")
});
var $$splitComponentImporter$20 = () => import("./login-DZiDLYjf.mjs");
var Route$24 = createFileRoute("/login")({
	head: () => ({ meta: [{ title: "Anmelden | Digitaler Geselle" }] }),
	component: lazyRouteComponent($$splitComponentImporter$20, "component")
});
var $$splitComponentImporter$19 = () => import("./material-DATOqbjs.mjs");
var Route$23 = createFileRoute("/material")({
	head: () => ({ meta: [
		{ title: "Material & Fotos erfassen | Handschlag mit KI" },
		{
			name: "description",
			content: "Fotos mit Zeitstempel und GPS, QR- und Barcode-Scan sowie Materialerfassung per Sprache, Suche oder Favoriten."
		},
		{
			property: "og:title",
			content: "Material & Fotos erfassen | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "KI erkennt Material, Schäden und Montagefortschritt direkt aus dem Foto."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$19, "component")
});
var $$splitComponentImporter$18 = () => import("./materialabfrage-CeH8Hh36.mjs");
var Route$22 = createFileRoute("/materialabfrage")({
	head: () => ({ meta: [
		{ title: "Materialabfrage – Bestand & Baumärkte | Handschlag mit KI" },
		{
			name: "description",
			content: "Produkt eingeben, Firmenbestand prüfen und bei fehlendem Lagerbestand Baumärkte im Umkreis mit Preis, Navigation und Angebot finden."
		},
		{
			property: "og:title",
			content: "Materialabfrage | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Bestandsabfrage und Beschaffungsvorschläge inklusive Übernahme in den Auftrag."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$18, "component")
});
var $$splitComponentImporter$17 = () => import("./materialbedarf-CXNM7kRo.mjs");
var Route$21 = createFileRoute("/materialbedarf")({
	head: () => ({ meta: [
		{ title: "Materialbedarf anstehende Aufträge | Handschlag mit KI" },
		{
			name: "description",
			content: "Übersicht des benötigten Materials für alle anstehenden und laufenden Aufträge – gebündelt als Packliste je Auftrag."
		},
		{
			property: "og:title",
			content: "Materialbedarf | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Alle Materialien der anstehenden Aufträge auf einen Blick."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$17, "component")
});
var $$splitComponentImporter$16 = () => import("./profil-DwoF98Wt.mjs");
var Route$20 = createFileRoute("/profil")({
	head: () => ({ meta: [
		{ title: "Profil, Rollen & Einstellungen | Handschlag mit KI" },
		{
			name: "description",
			content: "Benutzer, Rollen und Rechte, Datenschutz, Firmenlogo, Signaturen, KI-Einstellungen und Roadmap der App."
		},
		{
			property: "og:title",
			content: "Profil, Rollen & Einstellungen | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "DSGVO-konform, mehrmandantenfähig, Offline-Modus mit Synchronisation."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$16, "component")
});
var Route$19 = createFileRoute("/api/extract")({ server: { handlers: { POST: async ({ request }) => {
	const { runAiTask, fehlerAntwort } = await import("./dienst.server-DGneaW8h.mjs");
	const { chatJson } = await import("./lovable.server-BDetFBQm.mjs");
	try {
		const body = await request.json().catch(() => null);
		const text = typeof body?.text === "string" ? body.text.trim() : "";
		if (!text) return Response.json({ error: "Kein Transkript übergeben." }, { status: 400 });
		if (text.length > 2e4) return Response.json({ error: "Das Transkript ist zu lang. Bitte in kürzeren Abschnitten aufnehmen." }, { status: 400 });
		const { ergebnis, aiRunId } = await runAiTask(request, "extract-report", text.length, async (modell) => {
			const { inhalt, nutzung } = await chatJson(modell, EXTRACT_REPORT_PROMPT, text);
			const bereinigt = inhalt.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
			let roh = null;
			try {
				roh = JSON.parse(bereinigt);
			} catch {
				roh = null;
			}
			return {
				ergebnis: normalisiereBerichtsDaten(roh),
				nutzung
			};
		});
		return Response.json({
			...ergebnis,
			aiRunId
		});
	} catch (e) {
		return fehlerAntwort(e);
	}
} } } });
var liste = (v, max) => (Array.isArray(v) ? v : []).map((x) => str(x, 300)).filter(Boolean).slice(0, max);
var BOOSTER_AUFGABEN = { "write-sales-text": {
	system: `Du hilfst einem Handwerksbetrieb im Verkaufsgespräch beim Kunden.
Schreibe zu einer Visualisierung einen kurzen, ehrlichen Verkaufstext in Sie-Form.
Keine Superlative, keine erfundenen Eigenschaften, Preise, Garantien oder Lieferzeiten.
Nur was aus Projekt, Stil, Material und Bemerkung hervorgeht.
Antworte ausschließlich mit JSON:
{"ueberschrift":"max. 8 Wörter","text":"3-4 Sätze","argumente":["3-5 kurze Nutzenargumente"],"rueckfragen":["2-3 Fragen an den Kunden, um das Angebot zu präzisieren"]}
Deutsch.`,
	nachricht: (e) => {
		const o = obj(e);
		if (!o || !str(o["projekt"])) return null;
		const budget = typeof o["budget"] === "number" && o["budget"] > 0 ? o["budget"] : 0;
		return [
			`Projekt: ${str(o["projekt"], 200)}`,
			`Gewerk: ${str(o["gewerk"], 100)}`,
			`Kunde: ${str(o["kunde"], 200)}`,
			`Stil: ${str(o["stil"], 100)}`,
			`Material: ${str(o["material"], 100)}`,
			`Farbwelt: ${str(o["palette"], 100)}`,
			budget ? `Budgetrahmen des Kunden: ${budget} EUR` : "",
			str(o["bemerkung"]) ? `Bemerkung: ${str(o["bemerkung"], 1e3)}` : ""
		].filter(Boolean).join("\n");
	},
	pruefe: (raw) => {
		const o = obj(raw);
		const text = str(o?.["text"], 1500);
		if (!o || !text) return null;
		return {
			ueberschrift: str(o["ueberschrift"], 120),
			text,
			argumente: liste(o["argumente"], 6),
			rueckfragen: liste(o["rueckfragen"], 4)
		};
	}
} };
/** Alle textbasierten Aufgaben, die über /api/ki laufen. */
var TEXT_AUFGABEN = {
	...BUERO_AUFGABEN,
	...BOOSTER_AUFGABEN
};
function istTextAufgabe(v) {
	return typeof v === "string" && Object.hasOwn(TEXT_AUFGABEN, v);
}
/**
* Allgemeiner Einstieg in den zentralen KI-Dienst für textbasierte Aufgaben.
* Body: { aufgabe: <Büro- oder Booster-Aufgabe>, eingabe: {...} }
*/
var Route$18 = createFileRoute("/api/ki")({ server: { handlers: { POST: async ({ request }) => {
	const { runAiTask, fehlerAntwort } = await import("./dienst.server-DGneaW8h.mjs");
	const { chatJson } = await import("./lovable.server-BDetFBQm.mjs");
	try {
		const body = await request.json().catch(() => null);
		if (!istTextAufgabe(body?.aufgabe)) return Response.json({ error: "Unbekannte KI-Aufgabe." }, { status: 400 });
		const aufgabe = body.aufgabe;
		const def = TEXT_AUFGABEN[aufgabe];
		const nachricht = def.nachricht(body.eingabe);
		if (!nachricht) return Response.json({ error: "Die Eingabe fehlt oder ist zu lang." }, { status: 400 });
		const { ergebnis, aiRunId } = await runAiTask(request, AUFGABEN[aufgabe].id, nachricht.length, async (modell) => {
			const { inhalt, nutzung } = await chatJson(modell, def.system, nachricht);
			return {
				ergebnis: def.pruefe(parseKiJson(inhalt)),
				nutzung
			};
		});
		return Response.json({
			ergebnis,
			aiRunId
		});
	} catch (e) {
		return fehlerAntwort(e);
	}
} } } });
var Route$17 = createFileRoute("/api/transcribe")({ server: { handlers: { POST: async ({ request }) => {
	const { runAiTask, fehlerAntwort } = await import("./dienst.server-DGneaW8h.mjs");
	const { transkribiere } = await import("./lovable.server-BDetFBQm.mjs");
	try {
		const audio = (await request.formData().catch(() => null))?.get("file");
		if (!(audio instanceof File) || audio.size < 2048) return Response.json({ error: "Die Aufnahme war leer oder zu kurz. Bitte erneut aufnehmen." }, { status: 400 });
		if (audio.size > 20971520) return Response.json({ error: "Die Aufnahme ist zu groß. Bitte in kürzeren Abschnitten aufnehmen." }, { status: 400 });
		const { ergebnis, aiRunId } = await runAiTask(request, "transcribe", null, async (modell) => {
			const { text } = await transkribiere(modell, audio, "de");
			return {
				ergebnis: text,
				nutzung: null
			};
		});
		return Response.json({
			text: ergebnis,
			aiRunId
		});
	} catch (e) {
		return fehlerAntwort(e);
	}
} } } });
var $$splitComponentImporter$15 = () => import("./auftraege-BHBLQpQ3.mjs");
var Route$16 = createFileRoute("/auftraege/")({
	head: () => ({ meta: [
		{ title: "Aufträge verwalten | Handschlag mit KI" },
		{
			name: "description",
			content: "Alle Aufträge nach Status filtern: Neu, Geplant, Unterwegs, In Arbeit, Abgeschlossen und Abgerechnet."
		},
		{
			property: "og:title",
			content: "Aufträge verwalten | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Auftragsliste mit Status, Terminen, Kunden und KI-Dokumentation."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$15, "component")
});
var $$splitComponentImporter$14 = () => import("./booster.index-K7sC1nly.mjs");
var Route$15 = createFileRoute("/booster/")({
	head: () => ({ meta: [
		{ title: "Dashboard – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "KI-Design- und Verkaufsassistent für Handwerksbetriebe: Projekte, Visualisierungen, Angebote und Verkaufs-KPIs auf einen Blick."
		},
		{
			property: "og:title",
			content: "Kreativ- & Verkaufs-Booster – Dashboard"
		},
		{
			property: "og:description",
			content: "Zeigen statt erklären. Begeistern statt überzeugen. Der KI-Verkaufsassistent für das Handwerk."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$14, "component")
});
var $$splitComponentImporter$13 = () => import("./booster.angebote-CleIW6ba.mjs");
var Route$14 = createFileRoute("/booster/angebote")({
	head: () => ({ meta: [
		{ title: "Angebote – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "Angebote mit Visualisierung, Preisvarianten und Premium-Optionen als PDF."
		},
		{
			property: "og:title",
			content: "Angebote"
		},
		{
			property: "og:description",
			content: "Emotionale Angebote mit fotorealistischen Projektvorschauen."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$13, "component")
});
var $$splitComponentImporter$12 = () => import("./booster.auswertung-C4dB8ZJU.mjs");
var Route$13 = createFileRoute("/booster/auswertung")({
	head: () => ({ meta: [
		{ title: "Verkaufsauswertung – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "KPIs zu Abschlussquote, Premiumverkauf, Auftragswert und Bearbeitungszeit."
		},
		{
			property: "og:title",
			content: "Verkaufsauswertung"
		},
		{
			property: "og:description",
			content: "Messbar mehr Abschlüsse durch KI-Visualisierungen."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$12, "component")
});
var $$splitComponentImporter$11 = () => import("./booster.einstellungen-6kpYJ30V.mjs");
var Route$12 = createFileRoute("/booster/einstellungen")({
	head: () => ({ meta: [
		{ title: "Einstellungen – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "Corporate Design, Promptbibliothek, Rollen, Integrationen und KI-Anbieter."
		},
		{
			property: "og:title",
			content: "Einstellungen"
		},
		{
			property: "og:description",
			content: "Betrieb, Design und KI-Anbindung konfigurieren."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$11, "component")
});
var $$splitComponentImporter$10 = () => import("./booster.ideen-B35lMT9J.mjs");
var Route$11 = createFileRoute("/booster/ideen")({
	head: () => ({ meta: [
		{ title: "Ideenbibliothek – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "Inspirationen nach Stil, Material, Budget und Trend für Kundengespräche."
		},
		{
			property: "og:title",
			content: "Ideenbibliothek"
		},
		{
			property: "og:description",
			content: "Stile, Materialien und Trends für jedes Gewerk."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./booster.kunden-DG91TGrd.mjs");
var Route$10 = createFileRoute("/booster/kunden")({
	head: () => ({ meta: [
		{ title: "Kundenverwaltung – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "Alle Kunden mit Projektstatus, Visualisierungen, Angeboten und Berater."
		},
		{
			property: "og:title",
			content: "Kundenverwaltung"
		},
		{
			property: "og:description",
			content: "Kunden, Projekte und Angebote zentral im Blick."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./booster.visualisierungen-BTMwXT_a.mjs");
var Route$9 = createFileRoute("/booster/visualisierungen")({
	head: () => ({ meta: [
		{ title: "Visualisierungen – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "Alle KI-Visualisierungen mit Varianten, Vorher-Nachher-Vergleich und Lightbox."
		},
		{
			property: "og:title",
			content: "Visualisierungen"
		},
		{
			property: "og:description",
			content: "Fotorealistische Entwürfe für jedes Kundenprojekt."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var Route$8 = createFileRoute("/buero/")({ beforeLoad: () => {
	throw redirect({ to: "/buero/dashboard" });
} });
var $$splitComponentImporter$7 = () => import("./buero.anfragen-D-xyFMDr.mjs");
var Route$7 = createFileRoute("/buero/anfragen")({
	head: () => ({ meta: [{ title: "Kundenanfragen – Feierabend-Garant" }, {
		name: "description",
		content: "Eingehende Kundenanfragen mit KI-Zusammenfassung und vorbereiteter Antwort."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
/** Anfrage einem Kunden der Plattform zuordnen oder daraus einen neuen Kunden anlegen. */
var $$splitComponentImporter$6 = () => import("./buero.auswertungen-DAQ7muic.mjs");
var Route$6 = createFileRoute("/buero/auswertungen")({
	head: () => ({ meta: [
		{ title: "Auswertungen – Feierabend-Garant" },
		{
			name: "description",
			content: "Zeitersparnis, Bearbeitungszeit, Antwortzeit und Top-Zeitfresser im Überblick."
		},
		{
			property: "og:title",
			content: "Auswertungen – Feierabend-Garant"
		},
		{
			property: "og:description",
			content: "Zeitersparnis und Kennzahlen Ihres Büros im Überblick."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./buero.dashboard-2t6q5aoc.mjs");
var Route$5 = createFileRoute("/buero/dashboard")({
	head: () => ({ meta: [
		{ title: "Dashboard – Feierabend-Garant" },
		{
			name: "description",
			content: "Heutige Aufgaben, Zeitersparnis und Automatisierungen auf einen Blick."
		},
		{
			property: "og:title",
			content: "Dashboard – Feierabend-Garant"
		},
		{
			property: "og:description",
			content: "Heutige Aufgaben, Zeitersparnis und Automatisierungen auf einen Blick."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("./buero.dokumente-DNIiS5XQ.mjs");
var Route$4 = createFileRoute("/buero/dokumente")({
	head: () => ({ meta: [
		{ title: "Dokumente – Feierabend-Garant" },
		{
			name: "description",
			content: "Automatische Dokumentenablage: KI erkennt Typ, Kunde, Projekt und Datum."
		},
		{
			property: "og:title",
			content: "Dokumente – Feierabend-Garant"
		},
		{
			property: "og:description",
			content: "Automatische Dokumentenablage mit KI-Erkennung."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var $$splitComponentImporter$3 = () => import("./buero.einstellungen-BzLYbJdk.mjs");
var Route$3 = createFileRoute("/buero/einstellungen")({
	head: () => ({ meta: [
		{ title: "Einstellungen – Feierabend-Garant" },
		{
			name: "description",
			content: "Firmendaten, Stundensätze, Textbausteine, KI-Provider, Rollen und Integrationen."
		},
		{
			property: "og:title",
			content: "Einstellungen – Feierabend-Garant"
		},
		{
			property: "og:description",
			content: "Firmendaten, KI-Provider, Rollen und Integrationen verwalten."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./kunden-Fv9eI9dh.mjs");
var Route$2 = createFileRoute("/kunden/")({
	head: () => ({ meta: [
		{ title: "Kundenverwaltung | Handschlag mit KI" },
		{
			name: "description",
			content: "Stammdaten, Ansprechpartner, Standorte und komplette Historie aller Kunden im Handwerksbetrieb."
		},
		{
			property: "og:title",
			content: "Kundenverwaltung | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Kunden, Angebote, Aufträge und Rechnungen übersichtlich auf dem Smartphone."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./booster.projekte.index-CnkNTM0k.mjs");
var Route$1 = createFileRoute("/booster/projekte/")({
	head: () => ({ meta: [
		{ title: "Projekte – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "Alle Kundenprojekte mit Fotos, Status, Budget und Visualisierungen."
		},
		{
			property: "og:title",
			content: "Projekte"
		},
		{
			property: "og:description",
			content: "Kundenprojekte anlegen, visualisieren und verkaufen."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./booster.projekte.neu-B8Kydk8q.mjs");
var Route = createFileRoute("/booster/projekte/neu")({
	head: () => ({ meta: [
		{ title: "Neues Projekt anlegen – Kreativ- & Verkaufs-Booster" },
		{
			name: "description",
			content: "Kundenprojekt mit Gewerk, Projektart, Budget und Stilrichtung anlegen."
		},
		{
			property: "og:title",
			content: "Neues Projekt anlegen"
		},
		{
			property: "og:description",
			content: "In wenigen Schritten zum visualisierten Kundenprojekt."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
var IndexRoute = Route$31.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$32
});
var AnfragenRoute = Route$30.update({
	id: "/anfragen",
	path: "/anfragen",
	getParentRoute: () => Route$32
});
var AngeboteRoute = Route$29.update({
	id: "/angebote",
	path: "/angebote",
	getParentRoute: () => Route$32
});
var AufnahmeRoute = Route$35.update({
	id: "/aufnahme",
	path: "/aufnahme",
	getParentRoute: () => Route$32
});
var BoosterRoute = Route$28.update({
	id: "/booster",
	path: "/booster",
	getParentRoute: () => Route$32
});
var BueroRoute = Route$27.update({
	id: "/buero",
	path: "/buero",
	getParentRoute: () => Route$32
});
var EinrichtungRoute = Route$26.update({
	id: "/einrichtung",
	path: "/einrichtung",
	getParentRoute: () => Route$32
});
var FotoRoute = Route$42.update({
	id: "/foto",
	path: "/foto",
	getParentRoute: () => Route$32
});
var KiRoute = Route$25.update({
	id: "/ki",
	path: "/ki",
	getParentRoute: () => Route$32
});
var LoginRoute = Route$24.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$32
});
var MaterialRoute = Route$23.update({
	id: "/material",
	path: "/material",
	getParentRoute: () => Route$32
});
var MaterialabfrageRoute = Route$22.update({
	id: "/materialabfrage",
	path: "/materialabfrage",
	getParentRoute: () => Route$32
});
var MaterialbedarfRoute = Route$21.update({
	id: "/materialbedarf",
	path: "/materialbedarf",
	getParentRoute: () => Route$32
});
var ProfilRoute = Route$20.update({
	id: "/profil",
	path: "/profil",
	getParentRoute: () => Route$32
});
var ApiExtractRoute = Route$19.update({
	id: "/api/extract",
	path: "/api/extract",
	getParentRoute: () => Route$32
});
var ApiKiRoute = Route$18.update({
	id: "/api/ki",
	path: "/api/ki",
	getParentRoute: () => Route$32
});
var ApiTranscribeRoute = Route$17.update({
	id: "/api/transcribe",
	path: "/api/transcribe",
	getParentRoute: () => Route$32
});
var AuftraegeIndexRoute = Route$16.update({
	id: "/auftraege/",
	path: "/auftraege/",
	getParentRoute: () => Route$32
});
var AuftraegeOrderIdRoute = Route$34.update({
	id: "/auftraege/$orderId",
	path: "/auftraege/$orderId",
	getParentRoute: () => Route$32
});
var AuftraegeNeuRoute = Route$43.update({
	id: "/auftraege/neu",
	path: "/auftraege/neu",
	getParentRoute: () => Route$32
});
var BerichtOrderIdRoute = Route$36.update({
	id: "/bericht/$orderId",
	path: "/bericht/$orderId",
	getParentRoute: () => Route$32
});
var BoosterIndexRoute = Route$15.update({
	id: "/",
	path: "/",
	getParentRoute: () => BoosterRoute
});
var BoosterAngeboteRoute = Route$14.update({
	id: "/angebote",
	path: "/angebote",
	getParentRoute: () => BoosterRoute
});
var BoosterAuswertungRoute = Route$13.update({
	id: "/auswertung",
	path: "/auswertung",
	getParentRoute: () => BoosterRoute
});
var BoosterEinstellungenRoute = Route$12.update({
	id: "/einstellungen",
	path: "/einstellungen",
	getParentRoute: () => BoosterRoute
});
var BoosterIdeenRoute = Route$11.update({
	id: "/ideen",
	path: "/ideen",
	getParentRoute: () => BoosterRoute
});
var BoosterKundenRoute = Route$10.update({
	id: "/kunden",
	path: "/kunden",
	getParentRoute: () => BoosterRoute
});
var BoosterVisualisierungenRoute = Route$9.update({
	id: "/visualisierungen",
	path: "/visualisierungen",
	getParentRoute: () => BoosterRoute
});
var BueroIndexRoute = Route$8.update({
	id: "/",
	path: "/",
	getParentRoute: () => BueroRoute
});
var BueroAnfragenRoute = Route$7.update({
	id: "/anfragen",
	path: "/anfragen",
	getParentRoute: () => BueroRoute
});
var BueroAngeboteRoute = Route$40.update({
	id: "/angebote",
	path: "/angebote",
	getParentRoute: () => BueroRoute
});
var BueroAuswertungenRoute = Route$6.update({
	id: "/auswertungen",
	path: "/auswertungen",
	getParentRoute: () => BueroRoute
});
var BueroDashboardRoute = Route$5.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => BueroRoute
});
var BueroDokumenteRoute = Route$4.update({
	id: "/dokumente",
	path: "/dokumente",
	getParentRoute: () => BueroRoute
});
var BueroEinstellungenRoute = Route$3.update({
	id: "/einstellungen",
	path: "/einstellungen",
	getParentRoute: () => BueroRoute
});
var BueroRechnungenRoute = Route$41.update({
	id: "/rechnungen",
	path: "/rechnungen",
	getParentRoute: () => BueroRoute
});
var BueroTermineRoute = Route$39.update({
	id: "/termine",
	path: "/termine",
	getParentRoute: () => BueroRoute
});
var KundenIndexRoute = Route$2.update({
	id: "/kunden/",
	path: "/kunden/",
	getParentRoute: () => Route$32
});
var KundenCustomerIdRoute = Route$33.update({
	id: "/kunden/$customerId",
	path: "/kunden/$customerId",
	getParentRoute: () => Route$32
});
var BoosterPraesentationIdRoute = Route$37.update({
	id: "/praesentation/$id",
	path: "/praesentation/$id",
	getParentRoute: () => BoosterRoute
});
var BoosterProjekteIndexRoute = Route$1.update({
	id: "/projekte/",
	path: "/projekte/",
	getParentRoute: () => BoosterRoute
});
var BoosterRouteChildren = {
	BoosterAngeboteRoute,
	BoosterAuswertungRoute,
	BoosterEinstellungenRoute,
	BoosterIdeenRoute,
	BoosterKundenRoute,
	BoosterVisualisierungenRoute,
	BoosterIndexRoute,
	BoosterPraesentationIdRoute,
	BoosterProjekteIdRoute: Route$38.update({
		id: "/projekte/$id",
		path: "/projekte/$id",
		getParentRoute: () => BoosterRoute
	}),
	BoosterProjekteNeuRoute: Route.update({
		id: "/projekte/neu",
		path: "/projekte/neu",
		getParentRoute: () => BoosterRoute
	}),
	BoosterProjekteIndexRoute
};
var BoosterRouteWithChildren = BoosterRoute._addFileChildren(BoosterRouteChildren);
var BueroRouteChildren = {
	BueroAnfragenRoute,
	BueroAngeboteRoute,
	BueroAuswertungenRoute,
	BueroDashboardRoute,
	BueroDokumenteRoute,
	BueroEinstellungenRoute,
	BueroRechnungenRoute,
	BueroTermineRoute,
	BueroIndexRoute
};
var rootRouteChildren = {
	IndexRoute,
	AnfragenRoute,
	AngeboteRoute,
	AufnahmeRoute,
	BoosterRoute: BoosterRouteWithChildren,
	BueroRoute: BueroRoute._addFileChildren(BueroRouteChildren),
	EinrichtungRoute,
	FotoRoute,
	KiRoute,
	LoginRoute,
	MaterialRoute,
	MaterialabfrageRoute,
	MaterialbedarfRoute,
	ProfilRoute,
	ApiExtractRoute,
	ApiKiRoute,
	ApiTranscribeRoute,
	AuftraegeOrderIdRoute,
	AuftraegeNeuRoute,
	BerichtOrderIdRoute,
	KundenCustomerIdRoute,
	AuftraegeIndexRoute,
	KundenIndexRoute
};
var routeTree = Route$32._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	return createRouter({
		routeTree,
		context: { queryClient: new QueryClient() },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { getRouter };
