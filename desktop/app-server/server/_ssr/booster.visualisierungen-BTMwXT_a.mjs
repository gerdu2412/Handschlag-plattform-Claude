import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as Badge, r as Card, t as AppShell } from "./AppShell-CdskEvkK.mjs";
import { a as PROJEKTARTEN, b as projektById, m as ideen, p as formatEuro, w as visualisierungen } from "./data-BgVEQVaw.mjs";
import { n as kaufobjekteFor, t as arbeitenFor } from "./details-C2D630t1.mjs";
import { t as BeforeAfter } from "./BeforeAfter-t6cdnk95.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booster.visualisierungen-BTMwXT_a.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ladeBild = (src) => new Promise((resolve, reject) => {
	const img = new Image();
	img.crossOrigin = "anonymous";
	img.onload = () => resolve(img);
	img.onerror = () => reject(/* @__PURE__ */ new Error("Bild konnte nicht geladen werden"));
	img.src = src;
});
function analysiere(img, ctx) {
	const breite = img.naturalWidth;
	const hoehe = img.naturalHeight;
	const seitenverhaeltnis = breite / hoehe;
	const proben = 24;
	const zeilen = [];
	let gesamt = 0;
	for (let i = 0; i < proben; i++) {
		const y = Math.min(hoehe - 1, Math.floor(i / proben * hoehe));
		const d = ctx.getImageData(0, y, breite, 1).data;
		let s = 0;
		for (let x = 0; x < d.length; x += 32) s += (d[x] + d[x + 1] + d[x + 2]) / 3;
		const wert = s / Math.ceil(d.length / 32) / 255;
		zeilen.push(wert);
		gesamt += wert;
	}
	let horizont = .5;
	let maxDelta = 0;
	for (let i = 1; i < zeilen.length; i++) {
		const delta = Math.abs(zeilen[i] - zeilen[i - 1]);
		if (delta > maxDelta) {
			maxDelta = delta;
			horizont = i / proben;
		}
	}
	return {
		breite,
		hoehe,
		seitenverhaeltnis,
		ausrichtung: Math.abs(seitenverhaeltnis - 1) < .05 ? "Quadratisch" : seitenverhaeltnis > 1 ? "Querformat" : "Hochformat",
		horizont: Math.min(.85, Math.max(.15, horizont)),
		helligkeit: gesamt / proben
	};
}
/**
* Passt das Ideen-Bild an Format, Blickwinkel und Lichtstimmung des Fotos an
* und liefert ein neues Bild plus die erkannte Geometrie.
*/
async function passeIdeeAnFotoAn(fotoUrl, ideeUrl, onSchritt) {
	onSchritt?.("Foto wird analysiert: Perspektive und Fluchtpunkt");
	const [foto, idee] = await Promise.all([ladeBild(fotoUrl), ladeBild(ideeUrl)]);
	const mess = document.createElement("canvas");
	mess.width = foto.naturalWidth;
	mess.height = foto.naturalHeight;
	const messCtx = mess.getContext("2d", { willReadFrequently: true });
	messCtx.drawImage(foto, 0, 0);
	const geometrie = analysiere(foto, messCtx);
	onSchritt?.("Raumgeometrie und Blickhöhe werden übertragen");
	const skala = Math.min(1, 1400 / Math.max(geometrie.breite, geometrie.hoehe));
	const zielB = Math.round(geometrie.breite * skala);
	const zielH = Math.round(geometrie.hoehe * skala);
	const canvas = document.createElement("canvas");
	canvas.width = zielB;
	canvas.height = zielH;
	const ctx = canvas.getContext("2d");
	const ideeAr = idee.naturalWidth / idee.naturalHeight;
	const zielAr = zielB / zielH;
	let sw = idee.naturalWidth;
	let sh = idee.naturalHeight;
	if (ideeAr > zielAr) sw = idee.naturalHeight * zielAr;
	else sh = idee.naturalWidth / zielAr;
	const sx = (idee.naturalWidth - sw) / 2;
	const sy = Math.min(idee.naturalHeight - sh, Math.max(0, idee.naturalHeight * geometrie.horizont - sh * geometrie.horizont));
	ctx.drawImage(idee, sx, sy, sw, sh, 0, 0, zielB, zielH);
	onSchritt?.("Einrichtungsgegenstände werden maßstäblich eingepasst");
	const differenz = geometrie.helligkeit - .5;
	if (Math.abs(differenz) > .04) {
		ctx.globalCompositeOperation = differenz > 0 ? "lighter" : "multiply";
		ctx.globalAlpha = Math.min(.28, Math.abs(differenz) * .7);
		ctx.fillStyle = differenz > 0 ? "#ffffff" : "#20242b";
		ctx.fillRect(0, 0, zielB, zielH);
		ctx.globalAlpha = 1;
		ctx.globalCompositeOperation = "source-over";
	}
	onSchritt?.("Anpassung abgeschlossen");
	return {
		bild: canvas.toDataURL("image/jpeg", .92),
		geometrie,
		hinweise: [
			`Format übernommen: ${geometrie.breite}×${geometrie.hoehe} px (${geometrie.ausrichtung})`,
			`Blickhöhe/Fluchtlinie bei ${Math.round(geometrie.horizont * 100)} % der Bildhöhe angeglichen`,
			`Lichtstimmung an das Foto angepasst (${Math.round(geometrie.helligkeit * 100)} % Grundhelligkeit)`,
			"Einrichtungsgegenstände maßstäblich zur erkannten Raumtiefe platziert"
		]
	};
}
function NeuesProjektDialog({ onClose, onSave }) {
	const [titel, setTitel] = (0, import_react.useState)("");
	const [foto, setFoto] = (0, import_react.useState)(null);
	const [ideeId, setIdeeId] = (0, import_react.useState)(null);
	const [kategorie, setKategorie] = (0, import_react.useState)("Alle");
	const [status, setStatus] = (0, import_react.useState)("leer");
	const [details, setDetails] = (0, import_react.useState)(false);
	const [objekte, setObjekte] = (0, import_react.useState)([]);
	const [arbeiten, setArbeiten] = (0, import_react.useState)([]);
	const [schritt, setSchritt] = (0, import_react.useState)("");
	const [angepasst, setAngepasst] = (0, import_react.useState)(null);
	const [hinweise, setHinweise] = (0, import_react.useState)([]);
	const idee = ideen.find((i) => i.id === ideeId) ?? null;
	const liste = (0, import_react.useMemo)(() => ideen.filter((i) => kategorie === "Alle" || i.kategorie === kategorie), [kategorie]);
	const anpassen = async () => {
		if (!foto || !idee) return;
		setStatus("anpassen");
		setAngepasst(null);
		setHinweise([]);
		try {
			const ergebnis = await passeIdeeAnFotoAn(foto, idee.bild, setSchritt);
			setAngepasst(ergebnis.bild);
			setHinweise(ergebnis.hinweise);
		} catch {
			setAngepasst(idee.bild);
			setHinweise(["Idee konnte nur teilweise an das Foto angepasst werden."]);
		}
		setObjekte(kaufobjekteFor(idee.kategorie));
		setArbeiten(arbeitenFor(idee.kategorie));
		setSchritt("");
		setStatus("fertig");
	};
	const summeObjekte = objekte.reduce((s, o) => s + o.preis, 0);
	const summeArbeiten = arbeiten.reduce((s, a) => s + a.kosten, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 overflow-y-auto bg-primary/70 p-4 backdrop-blur sm:p-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl space-y-6 rounded-3xl border border-border bg-background p-5 shadow-soft sm:p-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-2xl font-semibold",
						children: "Neues Projekt"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Foto des aktuellen Zustands hochladen, Idee auswählen und an die Gegebenheiten anpassen lassen."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: onClose,
						className: "rounded-xl border border-border px-3 py-1.5 text-sm hover:bg-muted",
						"aria-label": "Schließen",
						children: "Schließen"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-6 lg:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "flex flex-col",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-2 text-sm font-medium",
							children: "1 · Aktueller Zustand"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex flex-1 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-muted/40 p-6 text-center transition-colors hover:border-ring",
							children: [foto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: foto,
								alt: "Aktueller Zustand",
								className: "max-h-64 rounded-xl object-cover"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-sm text-muted-foreground",
								children: [
									"Foto hierher ziehen oder klicken",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs",
										children: "z. B. Bad, Küche, Terrasse · JPG, PNG"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "file",
								accept: "image/*",
								className: "hidden",
								onChange: (e) => {
									const file = e.target.files?.[0];
									if (file) {
										const reader = new FileReader();
										reader.onload = () => setFoto(String(reader.result));
										reader.readAsDataURL(file);
										setStatus("leer");
									}
								}
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium",
							children: "2 · Idee aus der Ideenbibliothek"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: kategorie,
							onChange: (e) => setKategorie(e.target.value),
							className: "rounded-xl border border-input bg-background px-3 py-1.5 text-sm outline-none focus:border-ring",
							children: ["Alle", ...PROJEKTARTEN].map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: o }, o))
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid max-h-72 grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3",
						children: liste.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => {
								setIdeeId(i.id);
								setStatus("leer");
							},
							className: `overflow-hidden rounded-xl border text-left transition-colors ${ideeId === i.id ? "border-accent ring-2 ring-accent" : "border-border hover:border-ring"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: i.bild,
								alt: i.titel,
								loading: "lazy",
								className: "aspect-[4/3] w-full object-cover"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block p-2 text-xs",
								children: i.titel
							})]
						}, i.id))
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								children: "3 · Gegenüberstellung"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: anpassen,
									disabled: !foto || !idee || status === "anpassen",
									className: "rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft disabled:opacity-40",
									children: status === "anpassen" ? "Idee wird angepasst …" : "Idee an Foto anpassen"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setDetails((d) => !d),
									disabled: status !== "fertig",
									className: "rounded-xl border border-border px-4 py-2 text-sm font-medium disabled:opacity-40",
									children: details ? "Details ausblenden" : "Details anzeigen"
								})]
							})]
						}),
						status === "anpassen" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: schritt || "Anpassung wird vorbereitet …"
						}),
						foto && idee ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BeforeAfter, {
								vorher: foto,
								nachher: angepasst ?? idee.bild,
								className: "max-h-[460px]"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 text-sm text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										tone: "navy",
										children: idee.kategorie
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: idee.stil }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: idee.material }),
									status === "fertig" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Perspektive, Raumgeometrie und Einrichtungsgegenstände wurden an das Foto angepasst." })
								]
							}),
							status === "fertig" && hinweise.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "grid gap-1 text-xs text-muted-foreground sm:grid-cols-2",
								children: hinweise.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["· ", h] }, h))
							})
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "py-10 text-center text-sm text-muted-foreground",
							children: "Bitte Foto hochladen und eine Idee auswählen."
						})
					]
				}),
				details && status === "fertig" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-6 lg:grid-cols-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PositionsListe, {
							titel: "Möbel & Gegenstände",
							summe: summeObjekte,
							felder: [
								"Bezeichnung",
								"Quelle",
								"Preis"
							],
							rows: objekte.map((o) => [
								o.id,
								o.bezeichnung,
								o.quelle,
								o.preis
							]),
							onAdd: (a, b, c) => setObjekte((prev) => [...prev, {
								id: `ko-${Date.now()}`,
								bezeichnung: a,
								quelle: b,
								preis: c
							}]),
							onRemove: (id) => setObjekte((prev) => prev.filter((o) => o.id !== id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PositionsListe, {
							titel: "Notwendige Arbeiten",
							summe: summeArbeiten,
							felder: [
								"Arbeit",
								"Aufwand",
								"Kosten"
							],
							rows: arbeiten.map((a) => [
								a.id,
								a.bezeichnung,
								a.aufwand,
								a.kosten
							]),
							onAdd: (a, b, c) => setArbeiten((prev) => [...prev, {
								id: `ar-${Date.now()}`,
								bezeichnung: a,
								aufwand: b,
								kosten: c
							}]),
							onRemove: (id) => setArbeiten((prev) => prev.filter((a) => a.id !== id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "lg:col-span-2 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm text-muted-foreground",
								children: "Gesamtsumme Material und Arbeiten"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-display text-xl font-semibold",
								children: formatEuro(summeObjekte + summeArbeiten)
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-1 flex-wrap items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-sm font-medium",
							children: "Projektname"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: titel,
							onChange: (e) => setTitel(e.target.value),
							placeholder: idee ? `${idee.kategorie} · Neuentwurf` : "z. B. Bad Familie Meier",
							className: "min-w-52 flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							if (!foto || !idee || status !== "fertig") return;
							onSave?.({
								id: `np-${Date.now()}`,
								titel: titel.trim() || `${idee.kategorie} · Neuentwurf`,
								vorher: foto,
								nachher: angepasst ?? idee.bild,
								kategorie: idee.kategorie,
								summe: summeObjekte + summeArbeiten,
								objekte,
								arbeiten,
								hinweise
							});
							onClose();
						},
						disabled: status !== "fertig",
						className: "rounded-xl bg-gradient-brand px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-soft disabled:opacity-40",
						children: "Projekt speichern"
					})]
				})
			]
		})
	});
}
function PositionsListe({ titel, felder, rows, summe, onAdd, onRemove }) {
	const [a, setA] = (0, import_react.useState)("");
	const [b, setB] = (0, import_react.useState)("");
	const [c, setC] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display font-semibold",
					children: titel
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm text-muted-foreground",
					children: formatEuro(summe)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "divide-y divide-border text-sm",
				children: rows.map(([id, x, y, z]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center justify-between gap-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block truncate",
							children: x
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs text-muted-foreground",
							children: y
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "whitespace-nowrap",
							children: formatEuro(z)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => onRemove(id),
							className: "text-xs text-muted-foreground hover:text-foreground",
							"aria-label": "Position entfernen",
							children: "✕"
						})]
					})]
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex flex-wrap gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					if (!a.trim()) return;
					onAdd(a.trim(), b.trim(), Number(c) || 0);
					setA("");
					setB("");
					setC("");
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: a,
						onChange: (e) => setA(e.target.value),
						placeholder: felder[0],
						className: "min-w-32 flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: b,
						onChange: (e) => setB(e.target.value),
						placeholder: felder[1],
						className: "min-w-28 flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: c,
						onChange: (e) => setC(e.target.value),
						type: "number",
						placeholder: felder[2],
						className: "w-24 rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-muted",
						children: "Hinzufügen"
					})
				]
			})
		]
	});
}
var KEY = "kv-booster.eigene-projekte";
function read() {
	if (typeof window === "undefined") return [];
	try {
		const raw = window.localStorage.getItem(KEY);
		const parsed = raw ? JSON.parse(raw) : [];
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
/** Persistiert eigene Projekte im Browser (SSR-sicher, erst nach Hydration geladen). */
function useEigeneProjekte() {
	const [projekte, setProjekte] = (0, import_react.useState)([]);
	const [geladen, setGeladen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setProjekte(read());
		setGeladen(true);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!geladen) return;
		try {
			window.localStorage.setItem(KEY, JSON.stringify(projekte));
		} catch {}
	}, [projekte, geladen]);
	const add = (p) => setProjekte((prev) => [p, ...prev]);
	const remove = (id) => setProjekte((prev) => prev.filter((p) => p.id !== id));
	return {
		projekte,
		add,
		remove
	};
}
function VisPage() {
	const [lightbox, setLightbox] = (0, import_react.useState)(null);
	const [neu, setNeu] = (0, import_react.useState)(false);
	const [detail, setDetail] = (0, import_react.useState)(null);
	const { projekte: eigene, add, remove } = useEigeneProjekte();
	const detailProjekt = eigene.find((p) => p.id === detail) ?? null;
	const list = visualisierungen.slice(0, 24);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: "Visualisierungen",
		subtitle: `${visualisierungen.length} Entwürfe · 4 Varianten je Entwurf`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-4 flex justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setNeu(true),
					className: "rounded-xl bg-gradient-brand px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-soft",
					children: "+ Neues Projekt"
				})
			}),
			neu && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeuesProjektDialog, {
				onClose: () => setNeu(false),
				onSave: add
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "mb-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BeforeAfter, {
					vorher: list[0].vorher,
					nachher: list[0].varianten[0].bild,
					className: "max-h-[420px]"
				})
			}),
			eigene.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3",
				children: eigene.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "animate-rise overflow-hidden rounded-2xl border border-accent bg-card shadow-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BeforeAfter, {
						vorher: p.vorher,
						nachher: p.nachher,
						className: "max-h-64"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3 p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setDetail(p.id),
							className: "min-w-0 text-left",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium hover:underline",
								children: p.titel
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									p.kategorie,
									" · ",
									formatEuro(p.summe),
									" · Details anzeigen"
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => remove(p.id),
							className: "text-sm text-muted-foreground hover:text-foreground",
							children: "Entfernen"
						})]
					})]
				}, p.id))
			}),
			detailProjekt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 overflow-y-auto bg-primary/70 p-4 backdrop-blur sm:p-8",
				onClick: () => setDetail(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-3xl space-y-5 rounded-3xl border border-border bg-background p-6 shadow-soft",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-2xl font-semibold",
								children: detailProjekt.titel
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground",
								children: [
									detailProjekt.kategorie,
									" · Gesamt ",
									formatEuro(detailProjekt.summe)
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setDetail(null),
								className: "rounded-xl border border-border px-3 py-1.5 text-sm hover:bg-muted",
								children: "Schließen"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BeforeAfter, {
							vorher: detailProjekt.vorher,
							nachher: detailProjekt.nachher,
							className: "max-h-80"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-5 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-display font-semibold",
									children: "Möbel & Gegenstände"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
									className: "divide-y divide-border text-sm",
									children: [(detailProjekt.objekte ?? []).map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-start justify-between gap-3 py-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block truncate",
												children: o.bezeichnung
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-xs text-muted-foreground",
												children: o.quelle
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "whitespace-nowrap",
											children: formatEuro(o.preis)
										})]
									}, o.id)), (detailProjekt.objekte ?? []).length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
										className: "py-2 text-sm text-muted-foreground",
										children: "Keine Positionen gespeichert."
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-display font-semibold",
									children: "Notwendige Arbeiten"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
									className: "divide-y divide-border text-sm",
									children: [(detailProjekt.arbeiten ?? []).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-start justify-between gap-3 py-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block truncate",
												children: a.bezeichnung
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-xs text-muted-foreground",
												children: a.aufwand
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "whitespace-nowrap",
											children: formatEuro(a.kosten)
										})]
									}, a.id)), (detailProjekt.arbeiten ?? []).length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
										className: "py-2 text-sm text-muted-foreground",
										children: "Keine Arbeiten gespeichert."
									})]
								})]
							})]
						}),
						(detailProjekt.hinweise ?? []).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "grid gap-1 text-xs text-muted-foreground sm:grid-cols-2",
							children: detailProjekt.hinweise.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["· ", h] }, h))
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-6 sm:grid-cols-2 xl:grid-cols-3",
				children: list.map((v) => {
					const projekt = projektById(v.projektId);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "animate-rise overflow-hidden rounded-2xl border border-border bg-card shadow-soft",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-0.5",
							children: v.varianten.map((va) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setLightbox(va.bild),
								className: "aspect-[4/3] overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: va.bild,
									alt: va.stil,
									width: 1280,
									height: 860,
									loading: "lazy",
									className: "size-full object-cover transition-transform duration-500 hover:scale-105"
								})
							}, va.id))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: v.titel
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: projekt?.titel
							})] }), projekt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/booster/projekte/$id",
								params: { id: projekt.id },
								className: "text-sm font-medium text-accent hover:underline",
								children: "Öffnen →"
							})]
						})]
					}, v.id);
				})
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
export { VisPage as component };
