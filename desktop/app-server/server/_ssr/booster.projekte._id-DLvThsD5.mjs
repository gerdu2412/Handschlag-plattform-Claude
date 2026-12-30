import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as kiAufgabe } from "./client-DwD0QBos.mjs";
import { i as SectionTitle, n as Badge, r as Card, t as AppShell } from "./AppShell-CdskEvkK.mjs";
import { S as prompts, T as visualisierungenFor, _ as kundeById, b as projektById, f as beraterById, i as PALETTEN, l as angebotFor, n as IMAGES, p as formatEuro, r as MATERIALIEN, x as projekte, y as moodboards } from "./data-BgVEQVaw.mjs";
import { n as mockImageProvider, t as exportService } from "./visualization-DSrzFCMO.mjs";
import { t as BeforeAfter } from "./BeforeAfter-t6cdnk95.mjs";
import { t as Route } from "./booster.projekte._id-CabZf0k2.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booster.projekte._id-DLvThsD5.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SCHRITTE = [
	"Projektfoto",
	"Bereich markieren",
	"Prompt auswählen",
	"KI erzeugt Varianten",
	"Vergleich",
	"Speichern"
];
function ProjektDetail() {
	const { id } = Route.useParams();
	const projekt = projektById(id) ?? projekte[0];
	const vis = visualisierungenFor(projekt.id)[0];
	const angebot = angebotFor(projekt.id);
	const moodboard = moodboards.find((m) => m.projektId === projekt.id) ?? moodboards[0];
	const [varianten, setVarianten] = (0, import_react.useState)(vis?.varianten ?? []);
	const [aktiv, setAktiv] = (0, import_react.useState)(0);
	const [material, setMaterial] = (0, import_react.useState)("Holz");
	const [palette, setPalette] = (0, import_react.useState)("Modern");
	const [schritt, setSchritt] = (0, import_react.useState)(3);
	const [laedt, setLaedt] = (0, import_react.useState)(false);
	const [lightbox, setLightbox] = (0, import_react.useState)(null);
	const [chat, setChat] = (0, import_react.useState)([{
		rolle: "ki",
		text: "Wie darf ich den Entwurf anpassen? Z. B. „Mehr Tageslicht“ oder „Eiche statt Nussbaum“."
	}]);
	const aktuelle = varianten[aktiv];
	const [verkaufstext, setVerkaufstext] = (0, import_react.useState)(null);
	const [textLaedt, setTextLaedt] = (0, import_react.useState)(false);
	async function verkaufstextErzeugen() {
		setTextLaedt(true);
		try {
			const { ergebnis } = await kiAufgabe("write-sales-text", {
				projekt: projekt.titel,
				gewerk: projekt.gewerk,
				stil: aktuelle?.stil ?? projekt.stil,
				material,
				palette,
				budget: projekt.budget,
				bemerkung: projekt.bemerkung,
				kunde: kundeById(projekt.kundeId)?.name ?? ""
			});
			setVerkaufstext(ergebnis);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Verkaufstext konnte nicht erstellt werden.");
		} finally {
			setTextLaedt(false);
		}
	}
	async function textKopieren() {
		if (!verkaufstext) return;
		const t = [
			verkaufstext.ueberschrift,
			verkaufstext.text,
			...verkaufstext.argumente.map((a) => `• ${a}`)
		].filter(Boolean).join("\n");
		try {
			await navigator.clipboard.writeText(t);
			toast.success("Text kopiert");
		} catch {
			toast.error("Kopieren nicht möglich.");
		}
	}
	async function regenerate(hinweis) {
		setLaedt(true);
		setSchritt(3);
		const neue = await mockImageProvider.generate({
			projektArt: projekt.art,
			stil: aktuelle?.stil ?? projekt.stil,
			material,
			palette,
			prompt: hinweis
		});
		setVarianten(neue);
		setLaedt(false);
		setSchritt(4);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: projekt.titel,
		subtitle: `${kundeById(projekt.kundeId)?.name} · ${projekt.gewerk}`,
		actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			onClick: () => exportService.export("PDF", projekt.titel),
			className: "rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-muted",
			children: "Export"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/booster/praesentation/$id",
			params: { id: projekt.id },
			className: "rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft",
			children: "Live-Beratung starten"
		})] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "lg:col-span-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
						hint: "Vorher / Nachher-Slider",
						children: "Originalfoto & Visualisierung"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BeforeAfter, {
						vorher: IMAGES.vorher,
						nachher: aktuelle?.bild ?? projekt.bild
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "lg:col-span-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Projektinformationen" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
							className: "space-y-3 text-sm",
							children: [
								["Kunde", kundeById(projekt.kundeId)?.name],
								["Berater", beraterById(projekt.beraterId)?.name],
								["Gewerk", projekt.gewerk],
								["Projektart", projekt.art],
								["Stilrichtung", projekt.stil],
								["Budget", formatEuro(projekt.budget)],
								["Angebot", angebot?.nummer ?? "—"]
							].map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between gap-4 border-b border-border pb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-muted-foreground",
									children: k
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "text-right font-medium",
									children: v
								})]
							}, k))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 text-sm text-muted-foreground",
							children: projekt.bemerkung
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								tone: projekt.status === "Abgeschlossen" ? "green" : "navy",
								children: projekt.status
							})
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Zeitachse Visualisierung" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "flex flex-wrap items-center gap-2",
					children: SCHRITTE.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setSchritt(i),
							className: `rounded-full px-4 py-2 text-xs font-medium transition-colors ${i <= schritt ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`,
							children: [
								i + 1,
								". ",
								s
							]
						}), i < SCHRITTE.length - 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: "→"
						})]
					}, s))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
					hint: laedt ? "Varianten werden erzeugt …" : "4 Beispielvarianten · Bild-KI folgt",
					children: "Varianten"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-6 sm:grid-cols-2 xl:grid-cols-4",
					children: varianten.map((v, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `animate-rise overflow-hidden rounded-2xl border bg-card shadow-soft transition-all ${i === aktiv ? "border-accent ring-2 ring-accent/30" : "border-border"} ${laedt ? "animate-pulse opacity-60" : ""}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setAktiv(i),
							className: "block w-full",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: v.bild,
								alt: v.name,
								width: 1280,
								height: 860,
								loading: "lazy",
								className: "aspect-[16/11] w-full object-cover"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-display font-semibold",
									children: v.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: v.stil
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 flex flex-wrap gap-1.5 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setVarianten((p) => p.map((x, j) => j === i ? {
												...x,
												favorit: !x.favorit
											} : x)),
											className: `rounded-lg px-2.5 py-1.5 ${v.favorit ? "bg-accent/15 text-accent" : "bg-muted"}`,
											children: [v.favorit ? "❤" : "♡", " Favorit"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => setLightbox(v.bild),
											className: "rounded-lg bg-muted px-2.5 py-1.5",
											children: "⬇ Export"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/booster/angebote",
											className: "rounded-lg bg-muted px-2.5 py-1.5",
											children: "📄 Angebot"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => regenerate(`Variante ähnlich ${v.stil}`),
											className: "rounded-lg bg-muted px-2.5 py-1.5",
											children: "➕ Variante"
										})
									]
								})
							]
						})]
					}, v.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 grid gap-6 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Materialkonfigurator" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-[1fr_1.4fr] gap-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: MATERIALIEN.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								setMaterial(m);
								regenerate(`Material ${m}`);
							},
							className: `w-full rounded-xl px-4 py-2.5 text-left text-sm transition-colors ${material === m ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-secondary"}`,
							children: m
						}, m))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: aktuelle?.bild ?? projekt.bild,
						alt: "Live-Visualisierung",
						width: 1280,
						height: 860,
						loading: "lazy",
						className: `aspect-[4/3] w-full rounded-xl object-cover ${laedt ? "animate-pulse" : ""}`
					})]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Farbkonfigurator" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: PALETTEN.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								setPalette(p);
								regenerate(`Farbpalette ${p}`);
							},
							className: `rounded-full px-4 py-2 text-sm transition-colors ${palette === p ? "bg-accent text-accent-foreground" : "bg-muted hover:bg-secondary"}`,
							children: p
						}, p))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-5 grid grid-cols-5 gap-2",
						children: moodboard.farben.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-16 rounded-xl",
							style: { backgroundColor: f }
						}, f))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-sm text-muted-foreground",
						children: [
							"Palette „",
							palette,
							"“ · Material ",
							material,
							" – Bild aktualisiert sich live."
						]
					})
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 grid gap-6 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
						hint: "automatisch erzeugt",
						children: "Moodboard"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-3 gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: projekt.bild,
								alt: "",
								className: "col-span-2 row-span-2 h-full rounded-xl object-cover",
								loading: "lazy"
							}),
							moodboard.farben.slice(0, 2).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "aspect-square rounded-xl",
								style: { backgroundColor: f }
							}, f)),
							[
								"Stoffe",
								"Licht",
								"Möbel",
								"Pflanzen",
								"Oberflächen",
								"Materialien"
							].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid aspect-square place-items-center rounded-xl bg-muted text-xs text-muted-foreground",
								children: t
							}, t))
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => exportService.export("PDF", moodboard.titel),
						className: "mt-4 rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-muted",
						children: "Moodboard als PDF"
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
					hint: "Promptbibliothek",
					children: "Prompt auswählen"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "max-h-80 space-y-2 overflow-y-auto pr-1",
					children: prompts.slice(0, 8).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => regenerate(p.beschreibung),
						className: "w-full rounded-xl border border-border p-3 text-left transition-colors hover:bg-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								children: p.titel
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 line-clamp-2 text-xs text-muted-foreground",
								children: p.beschreibung
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: [
									p.material,
									" · ",
									p.licht,
									" · ",
									p.kamera
								]
							})
						]
					}, p.id))
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 grid gap-6 lg:grid-cols-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "lg:col-span-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Angebotsgenerator" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center gap-2 text-xs",
							children: [
								"Visualisierung",
								"Projektdaten",
								"Leistung",
								"Optionen",
								"Angebotsentwurf",
								"PDF"
							].map((s, i, a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-muted px-3 py-1.5",
									children: s
								}), i < a.length - 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "→"
								})]
							}, s))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5 grid gap-4 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: aktuelle?.bild ?? projekt.bild,
								alt: "Titelbild Angebot",
								className: "rounded-xl object-cover",
								loading: "lazy"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "space-y-2 text-sm text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Titelbild & Vorher-Nachher-Vergleich" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
										"• Materialliste (",
										material,
										", Palette ",
										palette,
										")"
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Optionen & Preisvarianten" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Haftungshinweis: Visualisierungen sind unverbindliche Darstellungen." })
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => exportService.export("PDF", `Angebot ${projekt.titel}`),
							className: "mt-5 rounded-xl bg-gradient-brand px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-soft",
							children: "Angebots-PDF erstellen"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Upselling-Empfehlungen" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2 text-sm",
						children: [
							"LED-Beleuchtung",
							"Pergola",
							"Outdoor-Küche",
							"Pflanzkonzept",
							"Premium-Holz"
						].map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between rounded-xl bg-muted px-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: u }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-accent",
								children: "empfohlen"
							})]
						}, u))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-sm text-muted-foreground",
						children: "Geschätzter Mehrumsatz"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-display text-3xl font-semibold text-accent",
						children: ["+", formatEuro(4800)]
					})
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mt-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "KI-Assistent" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "max-h-56 space-y-2 overflow-y-auto",
						children: chat.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: `w-fit max-w-[80%] rounded-2xl px-4 py-2 text-sm ${m.rolle === "ki" ? "bg-muted" : "ml-auto bg-primary text-primary-foreground"}`,
							children: m.text
						}, i))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 flex flex-wrap gap-2",
						children: [
							"Zeige moderne Terrassen.",
							"Erstelle eine Premium-Version.",
							"Verwende Eiche statt Nussbaum.",
							"Mehr Tageslicht.",
							"Weniger Pflanzen.",
							"Erstelle ein Moodboard."
						].map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								setChat((c) => [
									...c,
									{
										rolle: "user",
										text: v
									},
									{
										rolle: "ki",
										text: `Neue Variante wird erzeugt: „${v}“`
									}
								]);
								regenerate(v);
							},
							className: "rounded-full bg-muted px-3 py-1.5 text-xs hover:bg-secondary",
							children: v
						}, v))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mt-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
						hint: "Entwurf – vor dem Gespräch prüfen",
						children: "Verkaufstext zur Variante"
					}),
					verkaufstext ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 text-sm",
						children: [
							verkaufstext.ueberschrift && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-base font-semibold",
								children: verkaufstext.ueberschrift
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: verkaufstext.text }),
							verkaufstext.argumente.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "list-disc space-y-1 pl-5",
								children: verkaufstext.argumente.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: a }, a))
							}),
							verkaufstext.rueckfragen.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
								children: "Fragen an den Kunden"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-1 list-disc space-y-1 pl-5 text-muted-foreground",
								children: verkaufstext.rueckfragen.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: f }, f))
							})] })
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Die KI formuliert aus Projekt, Stil und Material einen kurzen Text mit Argumenten und Rückfragen für das Kundengespräch."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => void verkaufstextErzeugen(),
							disabled: textLaedt,
							className: "rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft disabled:opacity-60",
							children: textLaedt ? "KI schreibt …" : verkaufstext ? "Neu formulieren" : "Verkaufstext erstellen"
						}), verkaufstext && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => void textKopieren(),
							className: "rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-muted",
							children: "Kopieren"
						})]
					})
				]
			}),
			lightbox && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 grid place-items-center bg-primary/90 p-6 backdrop-blur",
				onClick: () => setLightbox(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: lightbox,
					alt: "Vollbild",
					className: "max-h-[85vh] rounded-2xl object-contain"
				})
			})
		]
	});
}
//#endregion
export { ProjektDetail as component };
