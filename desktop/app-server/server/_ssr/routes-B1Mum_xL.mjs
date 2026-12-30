import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { b as supabase } from "./client-DWPO6PvW.mjs";
import { n as useAuth, r as useBetrieb } from "./auth-context-DOW6BsMq.mjs";
import { L as Mic, N as Package, P as PackageSearch, W as Inbox, X as FileText, ct as ChevronRight, it as ClipboardList, ot as CircleCheck, pt as Camera, rt as Clock } from "../_libs/lucide-react.mjs";
import { i as SectionTitle, n as Card, r as Pill, t as AppShell } from "./app-shell-CUkJL-aY.mjs";
import { n as statusTone } from "./auftrag-typen-Dv8_Fixm.mjs";
import { s as useAuftraege } from "./stammdaten-DRe_X6nB.mjs";
import { a as formatRecordedAt, l as subscribeVoiceLogs, r as formatDuration, s as loadVoiceLogs } from "./voice-store-BFf3nObI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-B1Mum_xL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Dashboard() {
	const [savedVoiceLogs, setSavedVoiceLogs] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		const laden = () => void loadVoiceLogs(3).then(setSavedVoiceLogs).catch((e) => console.error("Sprachprotokolle konnten nicht geladen werden", e));
		laden();
		return subscribeVoiceLogs(laden);
	}, []);
	const { anzeigename } = useAuth();
	const { module, rolle } = useBetrieb();
	const { daten: orders, laedt } = useAuftraege();
	const mitBuero = module.includes("buero") && rolle !== "monteur";
	const [buero, setBuero] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!mitBuero) return;
		Promise.all([supabase.from("anfragen").select("id", {
			count: "exact",
			head: true
		}).in("status", ["offen", "entwurf"]), supabase.from("angebote").select("id", {
			count: "exact",
			head: true
		}).in("status", ["entwurf", "geprueft"])]).then(([a, b]) => setBuero({
			anfragen: a.count ?? 0,
			angebote: b.count ?? 0
		}));
	}, [mitBuero]);
	const heuteIso = (/* @__PURE__ */ new Date()).toDateString();
	const heutigeLogs = savedVoiceLogs.filter((v) => new Date(v.recordedAt).toDateString() === heuteIso);
	const minutenHeute = heutigeLogs.reduce((s, v) => s + v.activities.reduce((t, a) => t + (a.minutes > 0 ? a.minutes : 0), 0), 0);
	const vorname = anzeigename.split(/[\s@]/)[0] || "";
	const datum = (/* @__PURE__ */ new Date()).toLocaleDateString("de-DE", {
		weekday: "long",
		day: "numeric",
		month: "long"
	});
	const today = orders.filter((o) => o.date === "Heute");
	const openTasks = orders.flatMap((o) => o.tasks.filter((t) => !t.done).map((t) => ({
		...t,
		order: o
	})));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: vorname ? `Moin, ${vorname}` : "Moin",
		subtitle: datum,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "col-span-2 gradient-primary border-0 text-primary-foreground shadow-float",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs/5 opacity-80",
									children: "Erfasste Tätigkeiten heute"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-3xl font-semibold tracking-tight",
									children: [
										String(Math.floor(minutenHeute / 60)).padStart(2, "0"),
										":",
										String(minutenHeute % 60).padStart(2, "0"),
										" h"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-xs opacity-80",
									children: [
										"aus ",
										heutigeLogs.length,
										" Sprachprotokoll",
										heutigeLogs.length === 1 ? "" : "en"
									]
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex h-14 w-14 items-center justify-center rounded-full bg-white/15",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-7 w-7" })
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/aufnahme",
						search: { orderId: void 0 },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "flex h-full flex-col gap-2 border-primary/30",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "relative flex h-12 w-12 items-center justify-center rounded-full bg-destructive text-destructive-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "pulse-ring absolute inset-0 rounded-full bg-destructive" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "relative h-5 w-5" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold",
									children: "Sprachaufnahme"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Zeiten & Tätigkeiten diktieren"
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/foto",
						search: { orderId: void 0 },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "flex h-full flex-col gap-2 border-primary/30",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "h-5 w-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold",
									children: "Foto aufnehmen"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Bild dem Bericht zuordnen"
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
						to: "/auftraege",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "h-5 w-5 text-primary" }),
						value: today.length.toString(),
						label: "Aufträge heute"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
						to: "/auftraege",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5 text-warning" }),
						value: openTasks.length.toString(),
						label: "offene Aufgaben"
					}),
					mitBuero && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
						to: "/buero/anfragen",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inbox, { className: "h-5 w-5 text-info" }),
						value: buero ? buero.anfragen.toString() : "–",
						label: "offene Anfragen"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
						to: "/buero/angebote",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-5 w-5 text-accent" }),
						value: buero ? buero.angebote.toString() : "–",
						label: "Angebote in Arbeit"
					})] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/materialbedarf",
				className: "mb-3 flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-4 shadow-sm active:scale-[0.99]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, { className: "h-5 w-5 text-primary" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-sm font-semibold",
						children: "Material"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-xs text-muted-foreground",
						children: "Benötigtes Material für anstehende Aufträge"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-5 w-5 text-muted-foreground" })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/materialabfrage",
				className: "mb-5 flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-4 shadow-sm active:scale-[0.99]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PackageSearch, { className: "h-5 w-5 text-accent" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-sm font-semibold",
						children: "Materialabfrage"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-xs text-muted-foreground",
						children: "Bestand prüfen · Baumärkte im Umkreis mit Preis"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-5 w-5 text-muted-foreground" })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/auftraege",
					className: "text-xs font-semibold text-primary",
					children: "Alle"
				}),
				children: "Heutige Aufträge"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [!laedt && today.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					className: "text-sm text-muted-foreground",
					children: "Heute sind keine Aufträge geplant."
				}), today.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/auftraege/$orderId",
					params: { orderId: o.id },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "mb-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-medium text-muted-foreground",
										children: [
											o.nr,
											" · ",
											o.time
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate font-semibold",
										children: o.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-sm text-muted-foreground",
										children: o.customer
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
								className: statusTone(o.status),
								children: o.status
							})]
						})
					})
				}, o.id))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Letzte Sprachaufnahmen" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "divide-y divide-border p-0",
				children: [savedVoiceLogs.slice(0, 3).map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/auftraege/$orderId",
					params: { orderId: v.orderId },
					className: "flex items-center gap-3 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex h-10 w-10 items-center justify-center rounded-full bg-success/15 text-success",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate text-sm font-medium",
								children: v.projectName || v.orderNr
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "truncate text-xs text-muted-foreground",
								children: [
									v.createdBy,
									" · ",
									formatRecordedAt(v.recordedAt),
									" · ",
									formatDuration(v.durationSec)
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
							className: "bg-success/15 text-success",
							children: v.status === "freigegeben" ? "Freigegeben" : "Entwurf"
						})
					]
				}, v.id)), savedVoiceLogs.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-4 text-sm text-muted-foreground",
					children: "Noch keine Sprachaufnahmen."
				})]
			})
		]
	});
}
function StatTile({ to, icon, value, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "h-full",
			children: [
				icon,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-2xl font-semibold tracking-tight",
					children: value
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: label
				})
			]
		})
	});
}
//#endregion
export { Dashboard as component };
