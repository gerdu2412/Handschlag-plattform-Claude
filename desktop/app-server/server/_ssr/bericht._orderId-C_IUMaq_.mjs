import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { b as supabase } from "./client-DWPO6PvW.mjs";
import { r as useBetrieb } from "./auth-context-DOW6BsMq.mjs";
import { A as PenLine, B as Mail, Q as FileDown, X as FileText, dt as Check, f as Sparkles, pt as Camera } from "../_libs/lucide-react.mjs";
import { i as SectionTitle, n as Card, t as AppShell } from "./app-shell-CUkJL-aY.mjs";
import { c as useAuftrag } from "./stammdaten-DRe_X6nB.mjs";
import { u as voiceLogsForOrder } from "./voice-store-BFf3nObI.mjs";
import { a as photosForOrder, s as subscribePhotos } from "./photo-store-CfSaqBl3.mjs";
import { t as Route } from "./bericht._orderId-bUn3g397.mjs";
import { t as berichtAusProtokollen } from "./bericht-ExT_DGCM.mjs";
import { t as darfFreigeben } from "./rollen-D8Rm791U.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/bericht._orderId-C_IUMaq_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ReportPage() {
	const { orderId } = Route.useParams();
	const { daten: order, laedt, fehler } = useAuftrag(orderId);
	if (!order) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, {
		title: "Baustellenbericht",
		back: "/auftraege",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-10 text-center text-sm text-muted-foreground",
			children: laedt ? "Wird geladen …" : fehler ?? "Dieser Auftrag wurde nicht gefunden."
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportView, { order }, order.id);
}
function ReportView({ order }) {
	const [state, setState] = (0, import_react.useState)("idle");
	const { betriebName, rolle } = useBetrieb();
	const [logs, setLogs] = (0, import_react.useState)([]);
	const [quelle, setQuelle] = (0, import_react.useState)("auftrag");
	const [fehler, setFehler] = (0, import_react.useState)(null);
	const [freigabe, setFreigabe] = (0, import_react.useState)("offen");
	const darfFreigabe = darfFreigeben(rolle);
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [photos, setPhotos] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		const laden = () => void photosForOrder(order.id).then(setPhotos).catch((e) => console.error("Fotos konnten nicht geladen werden", e));
		laden();
		return subscribePhotos(laden);
	}, [order.id]);
	const [fields, setFields] = (0, import_react.useState)({
		project: order.title,
		customer: `${order.customer}, ${order.address}`,
		date: order.date,
		worktime: order.time,
		crew: order.crew.join(", "),
		activities: "",
		materials: order.materials.map((m) => `${m.name} (${m.qty})`).join(" · "),
		issues: "",
		rework: "",
		notes: ""
	});
	const set = (key) => (v) => setFields((f) => ({
		...f,
		[key]: v
	}));
	async function erstellen() {
		setFehler(null);
		setState("generating");
		try {
			const nutzbar = (await voiceLogsForOrder(order.id)).filter((l) => l.status !== "verworfen");
			setLogs(nutzbar);
			if (nutzbar.length > 0) {
				setFields(berichtAusProtokollen(order, nutzbar));
				setQuelle("protokolle");
				setFreigabe(nutzbar.every((l) => l.status === "freigegeben") ? "erledigt" : "offen");
			} else setQuelle("auftrag");
			setState("done");
		} catch {
			setFehler("Die Sprachprotokolle konnten nicht geladen werden. Bitte erneut versuchen.");
			setState("idle");
		}
	}
	async function freigeben() {
		if (!darfFreigabe || logs.length === 0) return;
		setFehler(null);
		setFreigabe("laeuft");
		const { error } = await supabase.from("sprachprotokolle").update({ status: "freigegeben" }).in("id", logs.map((l) => l.id));
		if (error) {
			setFehler("Die Freigabe ist fehlgeschlagen. Bitte erneut versuchen.");
			setFreigabe("offen");
			return;
		}
		setFreigabe("erledigt");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: "Baustellenbericht",
		subtitle: `${order.nr} · ${order.customer}`,
		back: "/auftraege",
		children: [fehler && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
			className: "mb-3 border-destructive/40 text-sm text-muted-foreground",
			children: fehler
		}), state !== "done" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "space-y-4 py-8 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/12 text-primary",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-7 w-7" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-semibold",
					children: "Bericht automatisch erstellen"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: "Die KI kombiniert Sprachprotokolle, Material, Fotos und Zeiten zu einem vollständigen Bericht."
				})] }),
				state === "generating" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-2 w-full overflow-hidden rounded-full bg-secondary",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-full w-2/3 animate-pulse gradient-primary" })
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => void erstellen(),
					className: "w-full rounded-xl gradient-primary py-4 font-semibold text-primary-foreground shadow-float",
					children: "Bericht erstellen"
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-3 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: editing ? "Bearbeitungsmodus – alle Felder editierbar" : quelle === "protokolle" ? `Entwurf aus ${logs.length} Sprachprotokoll${logs.length === 1 ? "" : "en"}` : "Noch keine Sprachprotokolle – nur Auftragsdaten"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setEditing((e) => !e),
					className: "flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold",
					children: [editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "h-3.5 w-3.5" }), editing ? "Fertig" : "Bearbeiten"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between border-b border-border pb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold",
							children: betriebName
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: ["Baustellenbericht ", order.nr]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-5 w-5 text-muted-foreground" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Projekt",
						value: fields.project,
						editing,
						onChange: set("project")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Kunde",
						value: fields.customer,
						editing,
						onChange: set("customer"),
						multiline: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Datum",
						value: fields.date,
						editing,
						onChange: set("date")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Arbeitszeit",
						value: fields.worktime,
						editing,
						onChange: set("worktime")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Mitarbeiter",
						value: fields.crew,
						editing,
						onChange: set("crew")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Tätigkeiten",
						value: fields.activities,
						editing,
						onChange: set("activities"),
						multiline: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Material",
						value: fields.materials,
						editing,
						onChange: set("materials"),
						multiline: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Besonderheiten",
						value: fields.issues,
						editing,
						onChange: set("issues"),
						multiline: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Nacharbeiten",
						value: fields.rework,
						editing,
						onChange: set("rework"),
						multiline: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Ergänzende Bemerkungen",
						value: fields.notes,
						editing,
						onChange: set("notes"),
						multiline: true,
						placeholder: "Freitext ergänzen …"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/foto",
					search: { orderId: order.id },
					className: "flex items-center gap-1 text-xs font-semibold text-primary",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "h-3.5 w-3.5" }), " Foto aufnehmen"]
				}),
				children: "Fotodokumentation"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2",
				children: [photos.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: p.url,
					alt: p.note || `Foto ${p.orderNr}`,
					className: "aspect-square w-full rounded-xl border border-border object-cover"
				}), p.note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", {
					className: "mt-1 truncate text-[10px] text-muted-foreground",
					children: p.note
				})] }, p.id)), photos.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "col-span-3 text-sm text-muted-foreground",
					children: "Noch keine Fotos zugeordnet."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Unterschrift Kunde" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "flex h-28 items-center justify-center border-dashed text-sm text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "mr-2 h-4 w-4" }), " Hier unterschreiben"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Export" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Export, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileDown, { className: "h-5 w-5" }),
						label: "PDF / Drucken",
						onClick: () => window.print()
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Export, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-5 w-5" }),
						label: "Word (folgt)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Export, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-5 w-5" }),
						label: "E-Mail (folgt)"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				onClick: () => void freigeben(),
				disabled: !darfFreigabe || quelle !== "protokolle" || freigabe !== "offen",
				className: "mt-4 flex w-full items-center justify-center gap-2 rounded-xl gradient-primary py-4 font-semibold text-primary-foreground shadow-float disabled:opacity-50",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-5 w-5" }), freigabe === "erledigt" ? "Bericht freigegeben" : freigabe === "laeuft" ? "Wird freigegeben …" : "Bericht freigeben"]
			}),
			!darfFreigabe && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-center text-xs text-muted-foreground",
				children: "Freigeben dürfen Bauleitung, Geschäftsführung und Administratoren."
			})
		] })]
	});
}
function Row({ label, value, editing, onChange, multiline, placeholder }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-[11px] uppercase tracking-wider text-muted-foreground",
		children: label
	}), editing ? multiline ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
		value,
		onChange: (e) => onChange(e.target.value),
		placeholder: placeholder ?? "—",
		rows: 2,
		className: "mt-1 w-full resize-y rounded-lg border border-border bg-card p-2 text-sm outline-none focus:border-primary"
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		value,
		onChange: (e) => onChange(e.target.value),
		placeholder: placeholder ?? "—",
		className: "mt-1 w-full rounded-lg border border-border bg-card p-2 text-sm outline-none focus:border-primary"
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm",
		children: value || "—"
	})] });
}
function Export({ icon, label, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		onClick,
		disabled: !onClick,
		className: "card-surface flex flex-col items-center gap-2 py-4 text-xs font-semibold disabled:opacity-50",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-primary",
			children: icon
		}), label]
	});
}
//#endregion
export { ReportPage as component };
