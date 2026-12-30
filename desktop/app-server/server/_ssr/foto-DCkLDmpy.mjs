import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as useAuth, r as useBetrieb } from "./auth-context-DOW6BsMq.mjs";
import { K as ImageUp, c as Trash2, dt as Check, i as User, pt as Camera, rt as Clock, x as RefreshCcw, z as MapPin } from "../_libs/lucide-react.mjs";
import { i as SectionTitle, n as Card, t as AppShell } from "./app-shell-CUkJL-aY.mjs";
import { s as useAuftraege } from "./stammdaten-DRe_X6nB.mjs";
import { a as formatRecordedAt, i as formatLocation, n as captureLocation } from "./voice-store-BFf3nObI.mjs";
import { i as loadPhotos, n as deletePhoto, o as savePhoto, r as fileToDataUrl, s as subscribePhotos, t as dataUrlToBlob } from "./photo-store-CfSaqBl3.mjs";
import { t as Route } from "./foto-BXJNpSwl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/foto-DCkLDmpy.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PhotoPage() {
	const { orderId: presetOrderId } = Route.useSearch();
	const navigate = useNavigate();
	const inputRef = (0, import_react.useRef)(null);
	const uploadRef = (0, import_react.useRef)(null);
	const { daten: orders } = useAuftraege();
	const [orderId, setOrderId] = (0, import_react.useState)(presetOrderId ?? "");
	(0, import_react.useEffect)(() => {
		if (!orderId && orders[0]) setOrderId(orders[0].id);
	}, [orderId, orders]);
	const [dataUrl, setDataUrl] = (0, import_react.useState)(null);
	const [takenAt, setTakenAt] = (0, import_react.useState)(null);
	const [location, setLocation] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [photos, setPhotos] = (0, import_react.useState)([]);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const { anzeigename: creatorName } = useAuth();
	const { betriebId } = useBetrieb();
	(0, import_react.useEffect)(() => {
		const laden = () => void loadPhotos().then(setPhotos).catch(() => setError("Gespeicherte Fotos konnten nicht geladen werden."));
		laden();
		return subscribePhotos(laden);
	}, []);
	const onPick = async (file) => {
		if (!file) return;
		setError(null);
		try {
			const url = await fileToDataUrl(file);
			setDataUrl(url);
			setTakenAt((/* @__PURE__ */ new Date()).toISOString());
			setLocation(await captureLocation());
		} catch {
			setError("Das Bild konnte nicht verarbeitet werden. Bitte erneut versuchen.");
		}
	};
	const save = async () => {
		const order = orders.find((o) => o.id === orderId);
		if (!dataUrl || !order || saving) return;
		setError(null);
		setSaving(true);
		try {
			await savePhoto(betriebId, {
				orderId: order.id,
				orderNr: order.nr,
				projectName: order.title,
				createdBy: creatorName,
				takenAt: takenAt ?? (/* @__PURE__ */ new Date()).toISOString(),
				location,
				note,
				bild: await dataUrlToBlob(dataUrl)
			});
		} catch {
			setError("Das Foto konnte nicht gespeichert werden. Bitte Verbindung prüfen und erneut versuchen.");
			return;
		} finally {
			setSaving(false);
		}
		setDataUrl(null);
		setNote("");
		setTakenAt(null);
		setLocation(null);
		navigate({
			to: "/bericht/$orderId",
			params: { orderId: order.id }
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		title: "Foto aufnehmen",
		subtitle: "Bild erfassen und Auftrag zuordnen",
		back: "/",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: inputRef,
				type: "file",
				accept: "image/*",
				capture: "environment",
				className: "hidden",
				onChange: (e) => void onPick(e.target.files?.[0])
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: uploadRef,
				type: "file",
				accept: "image/*",
				className: "hidden",
				onChange: (e) => void onPick(e.target.files?.[0])
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "mb-3 border-destructive/40 text-sm text-muted-foreground",
				children: error
			}),
			dataUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "space-y-3 p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: dataUrl,
					alt: "Aufgenommenes Baustellenfoto",
					className: "w-full rounded-xl object-cover"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => inputRef.current?.click(),
						className: "flex items-center justify-center gap-2 rounded-xl border border-border py-3 text-sm font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCcw, { className: "h-4 w-4" }), " Neu aufnehmen"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => uploadRef.current?.click(),
						className: "flex items-center justify-center gap-2 rounded-xl border border-border py-3 text-sm font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageUp, { className: "h-4 w-4" }), " Anderes Bild"]
					})]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => inputRef.current?.click(),
					className: "flex w-full flex-col items-center gap-3 rounded-2xl gradient-primary py-10 font-semibold text-primary-foreground shadow-float",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "h-8 w-8" }), "Kamera öffnen"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => uploadRef.current?.click(),
					className: "flex w-full items-center justify-center gap-2 rounded-xl border border-border py-3.5 text-sm font-semibold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageUp, { className: "h-4 w-4" }), " Foto vom Gerät hochladen"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Zuordnung" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] uppercase tracking-wider text-muted-foreground",
						children: "Auftrag"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						value: orderId,
						onChange: (e) => setOrderId(e.target.value),
						className: "mt-1 w-full rounded-lg border border-border bg-card px-2 py-2 text-base font-semibold outline-none",
						children: orders.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: o.id,
							children: [
								o.nr,
								" · ",
								o.title
							]
						}, o.id))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: note,
						onChange: (e) => setNote(e.target.value),
						rows: 2,
						placeholder: "Bildunterschrift für den Bericht (optional)",
						className: "w-full resize-y rounded-lg border border-border bg-card p-2 text-sm outline-none focus:border-primary"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-1.5 text-xs text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-3.5 w-3.5" }),
									" Ersteller: ",
									creatorName
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3.5 w-3.5" }),
									"Aufnahmezeit: ",
									takenAt ? formatRecordedAt(takenAt) : "wird beim Foto erfasst"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3.5 w-3.5" }),
									" ",
									formatLocation(location)
								]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				onClick: () => void save(),
				disabled: !dataUrl || saving,
				className: "mt-4 flex w-full items-center justify-center gap-2 rounded-xl gradient-primary py-4 font-semibold text-primary-foreground shadow-float disabled:opacity-50",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-5 w-5" }),
					" ",
					saving ? "Wird gespeichert …" : "Foto dem Bericht zuordnen"
				]
			}),
			photos.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: "Gespeicherte Fotos" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-3 gap-2",
				children: photos.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: p.url,
							alt: p.note || `Foto ${p.orderNr}`,
							className: "aspect-square w-full rounded-xl border border-border object-cover"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => void deletePhoto(p).catch(() => setError("Das Foto konnte nicht gelöscht werden.")),
							"aria-label": "Foto löschen",
							className: "absolute right-1 top-1 rounded-full bg-background/80 p-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5 text-destructive" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 truncate text-[10px] text-muted-foreground",
							children: p.orderNr
						})
					]
				}, p.id))
			})] })
		]
	});
}
//#endregion
export { PhotoPage as component };
