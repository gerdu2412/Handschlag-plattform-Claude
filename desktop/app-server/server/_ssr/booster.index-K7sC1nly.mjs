import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as markeIcon, r as markeWortmarke } from "./marke-WJ5yEjUP.mjs";
import { i as SectionTitle, n as Badge, r as Card, t as AppShell } from "./AppShell-CdskEvkK.mjs";
import { C as topProjekte, _ as kundeById, g as kpis, p as formatEuro, u as angebote, x as projekte } from "./data-BgVEQVaw.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booster.index-K7sC1nly.js
var import_jsx_runtime = require_jsx_runtime();
var STATUS_TONE = {
	Abgeschlossen: "green",
	Angebot: "navy"
};
function Dashboard() {
	const aktuelle = projekte.slice(0, 6);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, {
		title: "Dashboard",
		subtitle: "Zeigen statt erklären. Begeistern statt überzeugen.",
		actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/booster/projekte",
			className: "rounded-xl border border-border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted",
			children: "Alle Projekte"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/booster/projekte/neu",
			className: "rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft",
			children: "Neues Projekt"
		})] }),
		banner: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "overflow-hidden rounded-3xl bg-gradient-brand px-8 py-12 text-primary-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "https://preview--radiant-times-app.lovable.app/",
							className: "group relative shrink-0",
							title: "Zurück zur Homepage",
							"aria-label": "Zurück zur Homepage",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: markeWortmarke.url,
								alt: "Handschlag – MIT KI FÜR DEN MITTELSTAND",
								className: "h-12 w-auto rounded-lg bg-white px-2 py-1 transition-opacity hover:opacity-90 sm:h-14",
								width: 462,
								height: 154
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "pointer-events-none absolute left-1/2 top-full z-30 mt-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-card px-3 py-1.5 text-xs font-medium text-card-foreground opacity-0 shadow-soft transition-opacity duration-150 group-hover:opacity-100",
								children: "Zurück zur Homepage"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-3xl font-semibold sm:text-4xl",
							children: "Kreativ- & Verkaufs-Booster"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-lg opacity-90",
						children: "Der KI-Verkaufsassistent für das Handwerk"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm opacity-75",
						children: "Zeigen statt erklären. Begeistern statt überzeugen."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: markeIcon.url,
					alt: "Kreativ- & Verkaufs-Booster Logo",
					className: "h-12 w-auto shrink-0 rounded-lg bg-white px-2 py-1 sm:h-14",
					width: 1242,
					height: 1242
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 grid gap-6 md:grid-cols-3",
				children: [
					[
						"🎨",
						"Visualisieren statt skizzieren",
						"Entwürfe in Minuten statt Tagen"
					],
					[
						"📈",
						"Hochwertigere Angebote",
						"durch fotorealistische Projektvorschauen"
					],
					[
						"🤝",
						"Schnellere Entscheidungen",
						"und mehr Premium-Verkäufe"
					]
				].map(([icon, titel, text]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-primary-foreground/10 p-5 backdrop-blur",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-2xl",
							children: icon
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 font-medium",
							children: titel
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm opacity-80",
							children: text
						})
					]
				}, titel))
			})]
		}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-6 xl:grid-cols-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "xl:col-span-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
						hint: "letzte 30 Tage",
						children: "Aktuelle Projekte"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-border",
						children: aktuelle.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/booster/projekte/$id",
							params: { id: p.id },
							className: "flex items-center gap-4 py-3 transition-colors hover:bg-muted/50",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: p.bild,
									alt: p.titel,
									className: "size-14 rounded-xl object-cover",
									loading: "lazy",
									width: 1280,
									height: 860
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-sm font-medium",
										children: kundeById(p.kundeId)?.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "truncate text-xs text-muted-foreground",
										children: [
											p.art,
											" · letzte Visualisierung ",
											p.erstellt
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									tone: STATUS_TONE[p.status] ?? "neutral",
									children: p.status
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden w-28 text-right text-sm font-medium sm:block",
									children: formatEuro(p.budget)
								})
							]
						}, p.id))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Verkaufsübersicht" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3",
						children: [
							["Visualisierungen", kpis.visualisierungen],
							["Angebote", kpis.angebote],
							["Abschlüsse", kpis.abschluesse]
						].map(([label, value], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-baseline justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm text-muted-foreground",
									children: label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-display text-2xl font-semibold",
									children: value
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-1 h-1.5 overflow-hidden rounded-full bg-muted",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full rounded-full bg-gradient-brand",
									style: { width: `${value / kpis.visualisierungen * 100}%` }
								})
							}),
							i < 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 text-center text-xs text-muted-foreground",
								children: "↓"
							})
						] }, label))
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Premium-Umsatz" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-display text-4xl font-semibold text-accent",
							children: [
								"+",
								kpis.premiumUplift,
								" %"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: "Upselling durch Visualisierungen"
						})
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
					hint: "Vorher / Nachher",
					children: "Abschlussquote mit KI"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex h-44 items-end gap-8 pt-2",
					children: [[
						"Vorher",
						kpis.quoteVorher,
						"bg-muted-foreground/30"
					], [
						"Mit KI",
						kpis.quoteNachher,
						"bg-gradient-brand"
					]].map(([label, value, cls]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-1 flex-col items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-sm font-medium",
								children: [value, " %"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `w-full rounded-t-xl ${cls}`,
								style: { height: `${value * 1.6}px` }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: label
							})
						]
					}, label))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Top-Projekte" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-3",
					children: topProjekte.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: t.wert
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1 h-1.5 overflow-hidden rounded-full bg-muted",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full rounded-full bg-accent",
							style: { width: `${t.wert}%` }
						})
					})] }, t.name))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Offene Angebote" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-3 text-sm",
						children: angebote.slice(0, 5).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: a.nummer
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: formatEuro(a.summe)
							})]
						}, a.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/booster/angebote",
						className: "mt-4 inline-block text-sm font-medium text-accent hover:underline",
						children: "Alle Angebote →"
					})
				] })
			]
		})
	});
}
//#endregion
export { Dashboard as component };
