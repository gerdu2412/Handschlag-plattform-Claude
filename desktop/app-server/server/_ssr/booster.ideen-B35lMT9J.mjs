import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as Badge, r as Card, t as AppShell } from "./AppShell-CdskEvkK.mjs";
import { a as PROJEKTARTEN, c as STILE, m as ideen, p as formatEuro, r as MATERIALIEN } from "./data-BgVEQVaw.mjs";
import { n as kaufobjekteFor } from "./details-C2D630t1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booster.ideen-B35lMT9J.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var KEY = "kv-booster.eigene-ideen";
function read(fallback) {
	if (typeof window === "undefined") return fallback;
	try {
		const raw = window.localStorage.getItem(KEY);
		if (raw === null) return fallback;
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : fallback;
	} catch {
		return fallback;
	}
}
/** Speichert neue, bearbeitete und gelöschte Ideen dauerhaft im Browser. */
function useEigeneIdeen(seed) {
	const [ideen, setIdeen] = (0, import_react.useState)(seed);
	const [geladen, setGeladen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setIdeen(read(seed));
		setGeladen(true);
	}, [seed]);
	(0, import_react.useEffect)(() => {
		if (!geladen) return;
		try {
			window.localStorage.setItem(KEY, JSON.stringify(ideen));
		} catch {}
	}, [ideen, geladen]);
	return {
		ideen,
		setIdeen
	};
}
var ATTRIBUT_VORSCHLAEGE = [
	"Holz",
	"Stein",
	"Glas",
	"Metall",
	"Beton",
	"Textil",
	"Matt",
	"Hochglanz",
	"Warmes Licht",
	"Barrierefrei",
	"Nachhaltig",
	"Premium"
];
var quelleLink = (quelle) => `https://www.google.com/search?q=${encodeURIComponent(quelle.split("·")[0].trim())}`;
function buildIdee(raw) {
	return {
		...raw,
		attribute: [raw.material, raw.stil],
		gegenstaende: kaufobjekteFor(raw.kategorie).map((o) => ({
			...o,
			link: quelleLink(o.quelle)
		}))
	};
}
var INITIAL_IDEEN = ideen.map(buildIdee);
var inputCls = "w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring";
function IdeenPage() {
	const { ideen: items, setIdeen: setItems } = useEigeneIdeen(INITIAL_IDEEN);
	const [kategorie, setKategorie] = (0, import_react.useState)("Alle");
	const [stil, setStil] = (0, import_react.useState)("Alle");
	const [material, setMaterial] = (0, import_react.useState)("Alle");
	const [q, setQ] = (0, import_react.useState)("");
	const [neuOffen, setNeuOffen] = (0, import_react.useState)(false);
	const [detailId, setDetailId] = (0, import_react.useState)(null);
	const list = items.filter((i) => (kategorie === "Alle" || i.kategorie === kategorie) && (stil === "Alle" || i.stil === stil) && (material === "Alle" || i.material === material) && i.titel.toLowerCase().includes(q.toLowerCase()));
	const detail = (0, import_react.useMemo)(() => items.find((i) => i.id === detailId) ?? null, [items, detailId]);
	const update = (id, patch) => setItems((prev) => prev.map((i) => i.id === id ? {
		...i,
		...patch
	} : i));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: "Ideenbibliothek",
		subtitle: "Inspiration für Bad, Terrasse, Wohnzimmer, Küche, Fassade und Garten",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mb-6 flex flex-wrap gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: q,
						onChange: (e) => setQ(e.target.value),
						placeholder: "Suche",
						className: "min-w-52 flex-1 rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring"
					}),
					[
						[
							kategorie,
							setKategorie,
							["Alle", ...PROJEKTARTEN]
						],
						[
							stil,
							setStil,
							["Alle", ...STILE]
						],
						[
							material,
							setMaterial,
							["Alle", ...MATERIALIEN]
						]
					].map(([value, setter, options], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						value,
						onChange: (e) => setter(e.target.value),
						className: "rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring",
						children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: o }, o))
					}, i)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setNeuOffen(true),
						className: "rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90",
						children: "+ Neue Idee"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-6 sm:grid-cols-2 xl:grid-cols-4",
				children: list.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "animate-rise group overflow-hidden rounded-2xl border border-border bg-card shadow-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative aspect-[4/3] overflow-hidden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setDetailId(i.id),
								className: "block size-full cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: i.bild,
									alt: i.titel,
									width: 1280,
									height: 860,
									loading: "lazy",
									className: "size-full object-cover transition-transform duration-500 group-hover:scale-105"
								})
							}),
							i.trend && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute top-3 left-3 rounded-full bg-accent px-2.5 py-1 text-xs text-accent-foreground",
								children: "Trend"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setItems((prev) => prev.filter((x) => x.id !== i.id)),
								"aria-label": "Idee löschen",
								title: "Idee löschen",
								className: "absolute top-3 right-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium text-destructive opacity-0 transition group-hover:opacity-100",
								children: "Löschen"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setDetailId(i.id),
						className: "w-full space-y-2 p-4 text-left",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display font-semibold",
								children: i.titel
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-1.5",
								children: [i.attribute.slice(0, 3).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: a }, a)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									tone: "navy",
									children: i.kategorie
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground",
								children: ["ab ", formatEuro(i.budget)]
							})
						]
					})]
				}, i.id))
			}),
			neuOffen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeueIdeeDialog, {
				onClose: () => setNeuOffen(false),
				onSave: (idee) => {
					setItems((prev) => [idee, ...prev]);
					setNeuOffen(false);
				}
			}),
			detail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IdeeDetailDialog, {
				idee: detail,
				onClose: () => setDetailId(null),
				onChange: (patch) => update(detail.id, patch),
				onDelete: () => {
					setItems((prev) => prev.filter((x) => x.id !== detail.id));
					setDetailId(null);
				}
			})
		]
	});
}
function Overlay({ children, onClose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-foreground/40 p-4 backdrop-blur-sm",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "my-8 w-full max-w-3xl rounded-2xl border border-border bg-card p-6 shadow-soft",
			children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 flex justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onClose,
					className: "rounded-xl border border-border px-4 py-2 text-sm font-medium transition hover:bg-muted",
					children: "Schließen"
				})
			})]
		})
	});
}
function NeueIdeeDialog({ onClose, onSave }) {
	const [titel, setTitel] = (0, import_react.useState)("");
	const [kategorie, setKategorie] = (0, import_react.useState)(PROJEKTARTEN[0]);
	const [stil, setStil] = (0, import_react.useState)(STILE[0]);
	const [material, setMaterial] = (0, import_react.useState)(MATERIALIEN[0]);
	const [budget, setBudget] = (0, import_react.useState)(15e3);
	const [bild, setBild] = (0, import_react.useState)("");
	const [trend, setTrend] = (0, import_react.useState)(false);
	const speichern = () => {
		const seed = ideen.find((s) => s.kategorie === kategorie) ?? ideen[0];
		onSave({
			id: `idee-${Date.now()}`,
			titel: titel.trim() || `${stil} ${kategorie}`,
			kategorie,
			stil,
			material,
			budget,
			trend,
			bild: bild || seed.bild,
			attribute: [material, stil],
			gegenstaende: kaufobjekteFor(kategorie).map((o) => ({
				...o,
				link: quelleLink(o.quelle)
			}))
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Overlay, {
		onClose,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl font-semibold",
				children: "Neue Idee anlegen"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 grid gap-4 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mb-1 block text-muted-foreground",
							children: "Titel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputCls,
							value: titel,
							onChange: (e) => setTitel(e.target.value),
							placeholder: "z. B. Naturbad Eiche"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mb-1 block text-muted-foreground",
							children: "Kategorie"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: inputCls,
							value: kategorie,
							onChange: (e) => setKategorie(e.target.value),
							children: PROJEKTARTEN.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: o }, o))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mb-1 block text-muted-foreground",
							children: "Stil"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: inputCls,
							value: stil,
							onChange: (e) => setStil(e.target.value),
							children: STILE.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: o }, o))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mb-1 block text-muted-foreground",
							children: "Material"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: inputCls,
							value: material,
							onChange: (e) => setMaterial(e.target.value),
							children: MATERIALIEN.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: o }, o))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mb-1 block text-muted-foreground",
							children: "Budget ab (€)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							className: inputCls,
							value: budget,
							onChange: (e) => setBudget(Number(e.target.value) || 0)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mb-1 block text-muted-foreground",
							children: "Bild hochladen"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "file",
							accept: "image/*",
							className: inputCls,
							onChange: (e) => {
								const f = e.target.files?.[0];
								if (!f) return;
								const reader = new FileReader();
								reader.onload = () => {
									if (typeof reader.result === "string") setBild(reader.result);
								};
								reader.readAsDataURL(f);
							}
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: trend,
							onChange: (e) => setTrend(e.target.checked)
						}), "Als Trend markieren"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: speichern,
				className: "mt-5 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90",
				children: "Idee speichern"
			})
		]
	});
}
function IdeeDetailDialog({ idee, onClose, onChange, onDelete }) {
	const [neuesAttribut, setNeuesAttribut] = (0, import_react.useState)("");
	const [neu, setNeu] = (0, import_react.useState)({
		bezeichnung: "",
		preis: "",
		quelle: "",
		link: ""
	});
	const summe = idee.gegenstaende.reduce((s, g) => s + g.preis, 0);
	const addAttribut = (wert) => {
		const v = wert.trim();
		if (!v || idee.attribute.includes(v)) return;
		onChange({ attribute: [...idee.attribute, v] });
		setNeuesAttribut("");
	};
	const patchGegenstand = (id, patch) => onChange({ gegenstaende: idee.gegenstaende.map((g) => g.id === id ? {
		...g,
		...patch
	} : g) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Overlay, {
		onClose,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: idee.titel,
					onChange: (e) => onChange({ titel: e.target.value }),
					className: "font-display w-full rounded-xl border border-transparent bg-transparent text-xl font-semibold outline-none hover:border-input focus:border-ring"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: [
						idee.kategorie,
						" · ab ",
						formatEuro(idee.budget)
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onDelete,
					className: "rounded-xl border border-border px-3 py-2 text-sm text-destructive hover:bg-muted",
					children: "Idee löschen"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: idee.bild,
				alt: idee.titel,
				className: "mt-4 aspect-[16/9] w-full rounded-xl object-cover"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mt-6 text-sm font-semibold uppercase tracking-wider text-muted-foreground",
				children: "Attribute"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 flex flex-wrap gap-2",
				children: idee.attribute.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-xs",
					children: [a, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => onChange({ attribute: idee.attribute.filter((x) => x !== a) }),
						"aria-label": `${a} entfernen`,
						className: "text-muted-foreground hover:text-destructive",
						children: "×"
					})]
				}, a))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: ATTRIBUT_VORSCHLAEGE.filter((a) => !idee.attribute.includes(a)).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => addAttribut(a),
					className: "rounded-full border border-dashed border-border px-3 py-1 text-xs text-muted-foreground hover:border-ring hover:text-foreground",
					children: ["+ ", a]
				}, a))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: inputCls,
					placeholder: "Eigenes Attribut, z. B. Holz",
					value: neuesAttribut,
					onChange: (e) => setNeuesAttribut(e.target.value),
					onKeyDown: (e) => e.key === "Enter" && addAttribut(neuesAttribut)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => addAttribut(neuesAttribut),
					className: "rounded-xl border border-border px-4 text-sm font-medium hover:bg-muted",
					children: "Hinzufügen"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mt-6 text-sm font-semibold uppercase tracking-wider text-muted-foreground",
				children: "Gezeigte Gegenstände"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 space-y-2",
				children: idee.gegenstaende.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-2 rounded-xl border border-border p-3 sm:grid-cols-[2fr_100px_1.5fr_auto]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputCls,
							value: g.bezeichnung,
							onChange: (e) => patchGegenstand(g.id, { bezeichnung: e.target.value })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							className: inputCls,
							value: g.preis,
							onChange: (e) => patchGegenstand(g.id, { preis: Number(e.target.value) || 0 })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputCls,
								value: g.quelle,
								onChange: (e) => patchGegenstand(g.id, { quelle: e.target.value })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputCls,
								value: g.link,
								placeholder: "https://…",
								onChange: (e) => patchGegenstand(g.id, { link: e.target.value })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: g.link,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "rounded-xl border border-border px-3 py-2 text-xs hover:bg-muted",
								children: "Quelle"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => onChange({ gegenstaende: idee.gegenstaende.filter((x) => x.id !== g.id) }),
								className: "rounded-xl border border-border px-3 py-2 text-xs text-destructive hover:bg-muted",
								children: "Entfernen"
							})]
						})
					]
				}, g.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-right text-sm font-medium",
				children: ["Summe Material: ", formatEuro(summe)]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid gap-2 rounded-xl border border-dashed border-border p-3 sm:grid-cols-[2fr_100px_1.5fr_auto]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputCls,
						placeholder: "Bezeichnung",
						value: neu.bezeichnung,
						onChange: (e) => setNeu({
							...neu,
							bezeichnung: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputCls,
						type: "number",
						placeholder: "Preis",
						value: neu.preis,
						onChange: (e) => setNeu({
							...neu,
							preis: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputCls,
							placeholder: "Quelle",
							value: neu.quelle,
							onChange: (e) => setNeu({
								...neu,
								quelle: e.target.value
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputCls,
							placeholder: "Link",
							value: neu.link,
							onChange: (e) => setNeu({
								...neu,
								link: e.target.value
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							if (!neu.bezeichnung.trim()) return;
							onChange({ gegenstaende: [...idee.gegenstaende, {
								id: `g-${Date.now()}`,
								bezeichnung: neu.bezeichnung.trim(),
								preis: Number(neu.preis) || 0,
								quelle: neu.quelle.trim() || "Eigene Quelle",
								link: neu.link.trim() || quelleLink(neu.quelle || neu.bezeichnung)
							}] });
							setNeu({
								bezeichnung: "",
								preis: "",
								quelle: "",
								link: ""
							});
						},
						className: "rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90",
						children: "+ Hinzufügen"
					})
				]
			})
		]
	});
}
//#endregion
export { IdeenPage as component };
