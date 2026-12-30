import { i as __toESM } from "./_runtime.mjs";
import { u as require_react } from "./_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { t as cn } from "./_ssr/utils-Bl4ZjpoY.mjs";
import { C as QrCode, L as Mic, N as Package, O as Phone, X as FileText, at as Circle, f as Sparkles, ot as CircleCheck, pt as Camera, r as Users, rt as Clock, z as MapPin } from "./_libs/lucide-react.mjs";
import { i as SectionTitle, n as Card, r as Pill, t as AppShell } from "./_ssr/app-shell-CUkJL-aY.mjs";
import { n as statusTone } from "./_ssr/auftrag-typen-Dv8_Fixm.mjs";
import { c as useAuftrag, o as statusSetzen, t as aufgabeSetzen } from "./_ssr/stammdaten-DRe_X6nB.mjs";
import { a as formatRecordedAt, i as formatLocation, r as formatDuration, u as voiceLogsForOrder } from "./_ssr/voice-store-BFf3nObI.mjs";
import { t as Route } from "./_orderId-DdR5fOs3.mjs";
import { a as photosForOrder } from "./_ssr/photo-store-CfSaqBl3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_orderId-DCKgMJ6c.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var tabs = [
	"Übersicht",
	"Material",
	"Fotos",
	"Dokumentation"
];
/** Nächster Arbeitsschritt, den auch Monteure melden dürfen. */
var NAECHSTER = {
	Neu: "Unterwegs",
	Geplant: "Unterwegs",
	Unterwegs: "In Arbeit",
	"In Arbeit": "Abgeschlossen"
};
function OrderDetail() {
	const { orderId } = Route.useParams();
	const { daten: order, laedt, fehler, neuLaden } = useAuftrag(orderId);
	if (!order) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, {
		title: "Auftrag",
		back: "/auftraege",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-10 text-center text-sm text-muted-foreground",
			children: laedt ? "Wird geladen …" : fehler ?? "Dieser Auftrag wurde nicht gefunden."
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrderView, {
		order,
		neuLaden
	}, order.id);
}
function OrderView({ order, neuLaden }) {
	const [tab, setTab] = (0, import_react.useState)("Übersicht");
	const [tasks, setTasks] = (0, import_react.useState)(order.tasks);
	const [savedLogs, setSavedLogs] = (0, import_react.useState)([]);
	const [fotos, setFotos] = (0, import_react.useState)([]);
	const [hinweis, setHinweis] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		voiceLogsForOrder(order.id).then(setSavedLogs).catch((e) => console.error("Sprachprotokolle konnten nicht geladen werden", e));
		photosForOrder(order.id).then(setFotos).catch((e) => console.error("Fotos konnten nicht geladen werden", e));
	}, [order.id]);
	async function aufgabeUmschalten(i) {
		const t = tasks[i];
		if (!t) return;
		setTasks((prev) => prev.map((x, xi) => xi === i ? {
			...x,
			done: !x.done
		} : x));
		try {
			await aufgabeSetzen(order.id, t.id, !t.done);
		} catch {
			setTasks((prev) => prev.map((x, xi) => xi === i ? {
				...x,
				done: t.done
			} : x));
			setHinweis("Aufgabe konnte nicht gespeichert werden.");
		}
	}
	const naechster = NAECHSTER[order.status];
	async function weiter() {
		if (!naechster) return;
		setHinweis(null);
		try {
			await statusSetzen(order.id, naechster);
			neuLaden();
		} catch {
			setHinweis("Status konnte nicht geändert werden.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: order.nr,
		subtitle: order.customer,
		back: "/auftraege",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold leading-tight",
						children: order.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
						className: statusTone(order.status),
						children: order.status
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 space-y-2 text-sm text-muted-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4" }),
								" ",
								order.address
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-4 w-4" }),
								" ",
								order.contact
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-4 w-4" }),
								" ",
								order.date,
								" · ",
								order.time
							]
						}),
						order.crew.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-4 w-4" }),
								" ",
								order.crew.join(", ")
							]
						})
					]
				}),
				naechster && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => void weiter(),
					className: "mt-4 w-full rounded-xl border border-border bg-secondary py-2.5 text-sm font-semibold",
					children: ["Status: ", naechster]
				}),
				hinweis && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-destructive",
					children: hinweis
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 grid grid-cols-2 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/aufnahme",
						search: { orderId: order.id },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionTile, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "h-5 w-5" }),
							label: "Sprachaufnahme",
							primary: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/foto",
						search: { orderId: order.id },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionTile, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "h-5 w-5" }),
							label: "Foto aufnehmen"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/bericht/$orderId",
						params: { orderId: order.id },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionTile, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-5 w-5" }),
							label: "Bericht erstellen"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/material",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionTile, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "h-5 w-5" }),
							label: "QR / Barcode"
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 flex gap-1 rounded-xl bg-secondary p-1",
				children: tabs.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setTab(t),
					className: cn("flex-1 rounded-lg py-2 text-xs font-semibold transition-colors", tab === t ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"),
					children: t
				}, t))
			}),
			tab === "Übersicht" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Aufgaben" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "space-y-1 p-2",
					children: [tasks.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "px-2 py-3 text-sm text-muted-foreground",
						children: "Keine Aufgaben hinterlegt."
					}), tasks.map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => void aufgabeUmschalten(i),
						className: "flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left",
						children: [t.done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5 shrink-0 text-success" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, { className: "h-5 w-5 shrink-0 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: cn("text-sm", t.done && "text-muted-foreground line-through"),
							children: t.label
						})]
					}, t.id))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Zeiterfassung" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-2xl font-semibold",
						children: [order.hours.toFixed(2), " h"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Summe der Tätigkeiten aus den Sprachprotokollen"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
						className: "bg-primary/12 text-primary",
						children: "automatisch"
					})]
				})
			] }),
			tab === "Material" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Verbautes Material" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "divide-y divide-border p-0",
				children: [order.materials.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-4 text-sm text-muted-foreground",
					children: "Kein Material hinterlegt."
				}), order.materials.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, { className: "h-4 w-4 text-muted-foreground" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "flex-1 text-sm",
							children: m.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold",
							children: m.qty
						})
					]
				}, m.name))]
			})] }),
			tab === "Fotos" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SectionTitle, { children: [
				"Fotodokumentation (",
				fotos.length,
				")"
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2",
				children: [fotos.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: f.url,
					alt: f.note || `Foto ${f.orderNr}`,
					className: "aspect-square rounded-xl border border-border object-cover"
				}, f.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/foto",
					search: { orderId: order.id },
					className: "flex aspect-square items-center justify-center rounded-xl border border-dashed border-border bg-secondary text-muted-foreground",
					"aria-label": "Foto aufnehmen",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "h-5 w-5" })
				})]
			})] }),
			tab === "Dokumentation" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Sprachprotokolle" }),
				savedLogs.map((log) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "mb-3 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm font-semibold",
								children: ["Aufnahme ", formatDuration(log.durationSec)]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
								className: "bg-primary/12 text-primary",
								children: "gespeichert"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1 text-xs text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-3.5 w-3.5" }),
										" ",
										log.createdBy
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3.5 w-3.5" }),
										" ",
										formatRecordedAt(log.recordedAt)
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3.5 w-3.5" }),
										" ",
										formatLocation(log.location)
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-1 border-t border-border pt-2",
							children: log.activities.map((a, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: a.text }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-semibold",
									children: [a.minutes, " Min"]
								})]
							}, i))
						})
					]
				}, log.id)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [savedLogs.length, " Aufnahmen · automatisch transkribiert"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/aufnahme",
						search: { orderId: order.id },
						className: "inline-flex items-center gap-2 text-sm font-semibold text-primary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "h-4 w-4" }), " Neue Aufnahme"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Berichte & Dokumente" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					className: "space-y-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-4 w-4 text-muted-foreground" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "flex-1 text-sm",
								children: order.aiReport ? "KI-Baustellenbericht (PDF)" : "Noch kein Bericht"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/bericht/$orderId",
								params: { orderId: order.id },
								className: "text-sm font-semibold text-primary",
								children: "Öffnen"
							})
						]
					})
				})
			] })
		]
	});
}
function ActionTile({ icon, label, primary }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("card-surface flex h-24 flex-col justify-between p-4", primary && "gradient-primary border-0 text-primary-foreground shadow-float"),
		children: [icon, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm font-semibold",
			children: label
		})]
	});
}
//#endregion
export { OrderDetail as component };
