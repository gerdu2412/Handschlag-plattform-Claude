import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useNavigate, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as useAuth, r as useBetrieb } from "./auth-context-DOW6BsMq.mjs";
import { T as Plus, W as Inbox, X as FileText, dt as Check, f as Sparkles, ht as CalendarPlus, tt as Copy, v as Save, vt as Bot } from "../_libs/lucide-react.mjs";
import { a as ladeKundenRoh, i as kundeAnlegen } from "./stammdaten-DRe_X6nB.mjs";
import { t as kiAufgabe } from "./client-DwD0QBos.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Button } from "./button-BiXrvAZ9.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-FGXhGFaY.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, s as Textarea, t as Table } from "./table-BqL-s5zW.mjs";
import { a as WorkflowSteps, i as StatusChip, n as PageHeader, r as Prio } from "./ui-kit-DD4ItgUP.mjs";
import { h as terminAnlegen, n as anfrageAnlegen, r as angebotAnlegen, s as ladeAnfragen, t as anfrageAktualisieren } from "./store-mU-N1UQU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/buero.anfragen-D-xyFMDr.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var statusLabel = {
	offen: "Offen",
	entwurf: "Entwurf",
	freigegeben: "Geprüft",
	versendet: "Versendet",
	erledigt: "Abgeschlossen"
};
var eingangLabel = {
	email: "E-Mail",
	formular: "Kontaktformular",
	telefon: "Telefonnotiz",
	manuell: "Manuell"
};
var BEISPIEL = `Betreff: Heizung ausgefallen

Guten Tag,

seit gestern Abend läuft unsere Gasheizung nicht mehr (Vaillant ecoTEC, ca. 2016), auch kein Warmwasser.
Mehrfamilienhaus Hauptstraße 14, 61348 Bad Homburg. Können Sie kurzfristig jemanden schicken?
Erreichbar unter 06172 123456.

Viele Grüße
Peter Müller`;
function Anfragen() {
	const navigate = useNavigate();
	const { anzeigename } = useAuth();
	const { betriebId, betriebName } = useBetrieb();
	const [liste, setListe] = (0, import_react.useState)([]);
	const [laedt, setLaedt] = (0, import_react.useState)(true);
	const [aktivId, setAktivId] = (0, import_react.useState)(null);
	const [antwort, setAntwort] = (0, import_react.useState)("");
	const [beschaeftigt, setBeschaeftigt] = (0, import_react.useState)(null);
	const [neu, setNeu] = (0, import_react.useState)(false);
	const [eingang, setEingang] = (0, import_react.useState)("email");
	const [text, setText] = (0, import_react.useState)("");
	const aktiv = liste.find((a) => a.id === aktivId) ?? null;
	(0, import_react.useEffect)(() => {
		ladeAnfragen().then((l) => {
			setListe(l);
			if (l[0]) {
				setAktivId(l[0].id);
				setAntwort(l[0].antwortEntwurf);
			} else setNeu(true);
		}).catch(() => toast.error("Anfragen konnten nicht geladen werden.")).finally(() => setLaedt(false));
	}, []);
	const ersetze = (a) => setListe((l) => l.map((x) => x.id === a.id ? a : x));
	const waehlen = (a) => {
		setAktivId(a.id);
		setAntwort(a.antwortEntwurf);
	};
	async function erfassen(mitKi) {
		const t = text.trim();
		if (!t) return;
		setBeschaeftigt("erfassen");
		try {
			let einordnung = null;
			let aiRunId = null;
			if (mitKi) try {
				const r = await kiAufgabe("classify-inquiry", { text: t });
				einordnung = r.ergebnis;
				aiRunId = r.aiRunId;
			} catch (e) {
				toast.error(`${e instanceof Error ? e.message : "KI nicht erreichbar."} Sie können die Anfrage auch ohne KI speichern.`);
				return;
			}
			const a = await anfrageAnlegen(betriebId, eingang, t, einordnung, aiRunId);
			setListe((l) => [a, ...l]);
			waehlen(a);
			setText("");
			setNeu(false);
			toast.success(mitKi ? "Anfrage eingeordnet und gespeichert" : "Anfrage gespeichert");
		} catch {
			toast.error("Die Anfrage konnte nicht gespeichert werden.");
		} finally {
			setBeschaeftigt(null);
		}
	}
	async function antwortEntwerfen() {
		if (!aktiv) return;
		setBeschaeftigt("antwort");
		try {
			const { ergebnis } = await kiAufgabe("draft-reply", {
				text: aktiv.originaltext,
				zusammenfassung: aktiv.zusammenfassung,
				betrieb: betriebName,
				absender: anzeigename
			});
			setAntwort(ergebnis.antwort);
			ersetze(await anfrageAktualisieren(aktiv.id, {
				antwortEntwurf: ergebnis.antwort,
				status: "entwurf"
			}));
			toast.success("Antwortentwurf erstellt – bitte prüfen");
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Antwort konnte nicht erstellt werden.");
		} finally {
			setBeschaeftigt(null);
		}
	}
	async function speichern(status) {
		if (!aktiv) return;
		setBeschaeftigt(status ?? "speichern");
		try {
			ersetze(await anfrageAktualisieren(aktiv.id, {
				antwortEntwurf: antwort,
				...status ? { status } : aktiv.status === "offen" && antwort ? { status: "entwurf" } : {}
			}));
			toast.success(status === "freigegeben" ? "Antwort freigegeben" : status === "versendet" ? "Als versendet markiert" : "Entwurf gespeichert");
		} catch {
			toast.error("Speichern fehlgeschlagen.");
		} finally {
			setBeschaeftigt(null);
		}
	}
	async function angebotEntwerfen() {
		if (!aktiv) return;
		setBeschaeftigt("angebot");
		try {
			const { ergebnis, aiRunId } = await kiAufgabe("draft-offer", {
				text: aktiv.originaltext,
				zusammenfassung: aktiv.zusammenfassung,
				kunde: aktiv.kundeName
			});
			const angebot = await angebotAnlegen(betriebId, aktiv, ergebnis, aiRunId);
			toast.success(`Angebotsentwurf ${angebot.nummer} erstellt`);
			navigate({
				to: "/buero/angebote",
				search: { id: angebot.id }
			});
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Angebot konnte nicht erstellt werden.");
		} finally {
			setBeschaeftigt(null);
		}
	}
	async function terminVorschlagen() {
		if (!aktiv) return;
		setBeschaeftigt("termin");
		try {
			const jetzt = /* @__PURE__ */ new Date();
			const { ergebnis, aiRunId } = await kiAufgabe("draft-appointment", {
				text: aktiv.originaltext,
				zusammenfassung: aktiv.zusammenfassung,
				heute: jetzt.toLocaleDateString("de-DE", {
					weekday: "long",
					year: "numeric",
					month: "2-digit",
					day: "2-digit"
				})
			});
			let beginn = ergebnis.wunschtermin ? new Date(ergebnis.wunschtermin) : null;
			if (!beginn || Number.isNaN(beginn.getTime()) || beginn < jetzt) {
				beginn = new Date(jetzt);
				beginn.setDate(beginn.getDate() + 1);
				while (beginn.getDay() === 0 || beginn.getDay() === 6) beginn.setDate(beginn.getDate() + 1);
				beginn.setHours(8, 0, 0, 0);
			}
			const ende = new Date(beginn.getTime() + ergebnis.dauer_minuten * 6e4);
			const termin = await terminAnlegen(betriebId, {
				anfrageId: aktiv.id,
				titel: ergebnis.titel,
				art: ergebnis.art,
				beginn: beginn.toISOString(),
				ende: ende.toISOString(),
				ort: ergebnis.ort,
				kundeName: aktiv.kundeName,
				zustaendig: "",
				notiz: ergebnis.wunschtermin ? ergebnis.notiz : [ergebnis.notiz, "Kein Wunschtermin genannt, Uhrzeit ist ein Platzhalter."].filter(Boolean).join(" "),
				status: "vorschlag"
			}, aiRunId);
			toast.success("Terminvorschlag angelegt");
			navigate({
				to: "/buero/termine",
				search: { id: termin.id }
			});
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Termin konnte nicht vorgeschlagen werden.");
		} finally {
			setBeschaeftigt(null);
		}
	}
	async function kopieren() {
		try {
			await navigator.clipboard.writeText(antwort);
			toast.success("Antwort kopiert");
		} catch {
			toast.error("Kopieren nicht möglich.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Kundenanfragen",
			subtitle: "Die KI kategorisiert, priorisiert und entwirft Antworten – Sie prüfen und geben frei.",
			action: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				onClick: () => setNeu((v) => !v),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), " Anfrage erfassen"]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
			className: "mb-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "py-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkflowSteps, { steps: [
					"Anfrage erfassen",
					"KI ordnet ein",
					"Antwort entworfen",
					"Büro prüft",
					"Freigabe",
					"Versand"
				] })
			})
		}),
		neu && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "mb-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "flex items-center gap-2 text-base",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inbox, { className: "size-4" }), " Neue Anfrage"]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: "Eingang:"
						}), Object.keys(eingangLabel).map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setEingang(e),
							className: e === eingang ? "rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground" : "rounded-full border border-border px-3 py-1 text-xs",
							children: eingangLabel[e]
						}, e))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						value: text,
						onChange: (e) => setText(e.target.value),
						rows: 8,
						maxLength: 12e3,
						placeholder: "E-Mail, Formulartext oder Telefonnotiz hier einfügen …",
						className: "text-sm"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => void erfassen(true),
								disabled: !text.trim() || !!beschaeftigt,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" }), beschaeftigt === "erfassen" ? "KI ordnet ein …" : "Mit KI einordnen und speichern"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "secondary",
								onClick: () => void erfassen(false),
								disabled: !text.trim() || !!beschaeftigt,
								children: "Ohne KI speichern"
							}),
							!text && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								onClick: () => setText(BEISPIEL),
								children: "Beispieltext einfügen"
							})
						]
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 2xl:grid-cols-[1.4fr_1fr]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Priorität" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Kunde" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Anliegen" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Kategorie" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" })
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [liste.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
					onClick: () => waehlen(a),
					"data-state": a.id === aktivId ? "selected" : void 0,
					className: "cursor-pointer",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Prio, { level: a.prioritaet }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "font-medium",
							children: a.kundeName || "Unbekannt"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-muted-foreground",
							children: a.anliegen || a.originaltext.slice(0, 50)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-muted-foreground",
							children: a.kategorie
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusChip, { status: statusLabel[a.status] }) })
					]
				}, a.id)), !laedt && liste.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 5,
					className: "py-8 text-center text-sm text-muted-foreground",
					children: "Noch keine Anfragen. Erfassen Sie oben die erste Anfrage."
				}) })] })] })
			}), aktiv && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "flex items-center gap-2 text-base",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bot, { className: "size-4 text-success" }),
					" ",
					aktiv.kundeName || "Anfrage",
					" ·",
					" ",
					eingangLabel[aktiv.eingang]
				]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-4",
				children: [
					aktiv.zusammenfassung && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-1 text-xs font-medium text-muted-foreground uppercase",
						children: "Zusammenfassung"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: aktiv.zusammenfassung
					})] }),
					(aktiv.erkannteDaten.length > 0 || aktiv.kontakt) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-2 text-xs font-medium text-muted-foreground uppercase",
						children: "Erkannte Daten"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-1.5 sm:grid-cols-2",
						children: [aktiv.kontakt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg bg-secondary/70 px-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground",
								children: "Kontakt"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								children: aktiv.kontakt
							})]
						}), aktiv.erkannteDaten.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg bg-secondary/70 px-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground",
								children: d.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								children: d.wert
							})]
						}, d.label + d.wert))]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KundeZuordnen, {
						anfrage: aktiv,
						onGeaendert: ersetze
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
							className: "cursor-pointer text-xs font-medium text-muted-foreground uppercase",
							children: "Originaltext"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 whitespace-pre-wrap text-muted-foreground",
							children: aktiv.originaltext
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-1.5 text-xs font-medium text-muted-foreground uppercase",
						children: "Antwort"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						value: antwort,
						onChange: (e) => setAntwort(e.target.value),
						rows: 9,
						className: "text-sm",
						disabled: aktiv.status === "freigegeben" || aktiv.status === "versendet",
						placeholder: "Noch keine Antwort – mit KI entwerfen oder selbst schreiben."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							(aktiv.status === "offen" || aktiv.status === "entwurf") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									onClick: () => void antwortEntwerfen(),
									disabled: !!beschaeftigt,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" }), beschaeftigt === "antwort" ? "KI schreibt …" : "Antwort mit KI entwerfen"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "secondary",
									onClick: () => void speichern(),
									disabled: !!beschaeftigt,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "size-4" }), " Entwurf speichern"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "secondary",
									onClick: () => void speichern("freigegeben"),
									disabled: !!beschaeftigt || !antwort.trim(),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4" }), " Prüfen und freigeben"]
								})
							] }),
							aktiv.status === "freigegeben" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => void kopieren(),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-4" }), " Antwort kopieren"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "secondary",
								onClick: () => void speichern("versendet"),
								disabled: !!beschaeftigt,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4" }), " Als versendet markieren"]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "secondary",
								onClick: () => void angebotEntwerfen(),
								disabled: !!beschaeftigt,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-4" }), beschaeftigt === "angebot" ? "KI erstellt Angebot …" : "Angebot entwerfen"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "secondary",
								onClick: () => void terminVorschlagen(),
								disabled: !!beschaeftigt,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarPlus, { className: "size-4" }), beschaeftigt === "termin" ? "KI plant …" : "Termin vorschlagen"]
							})
						]
					}),
					aktiv.status === "freigegeben" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Der direkte E-Mail-Versand folgt mit der E-Mail-Anbindung. Bis dahin die freigegebene Antwort kopieren und im eigenen Postfach senden."
					})
				]
			})] })]
		})
	] });
}
/** Anfrage einem Kunden der Plattform zuordnen oder daraus einen neuen Kunden anlegen. */
function KundeZuordnen({ anfrage, onGeaendert }) {
	const { betriebId } = useBetrieb();
	const [kunden, setKunden] = (0, import_react.useState)([]);
	const [laeuft, setLaeuft] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		ladeKundenRoh().then((k) => setKunden(k.map(({ id, name }) => ({
			id,
			name
		})))).catch(() => setKunden([]));
	}, [anfrage.kundeId]);
	async function zuordnen(kundeId) {
		setLaeuft(true);
		try {
			onGeaendert(await anfrageAktualisieren(anfrage.id, { kundeId }));
		} catch {
			toast.error("Zuordnung fehlgeschlagen.");
		} finally {
			setLaeuft(false);
		}
	}
	async function neuAnlegen() {
		const daten = (label) => anfrage.erkannteDaten.find((d) => d.label.toLowerCase().includes(label))?.wert ?? "";
		const email = /\S+@\S+\.\S+/.exec(anfrage.kontakt)?.[0] ?? "";
		setLaeuft(true);
		try {
			const k = await kundeAnlegen(betriebId, {
				name: anfrage.kundeName.trim(),
				email,
				telefon: email ? "" : anfrage.kontakt,
				adresse: daten("adresse")
			});
			onGeaendert(await anfrageAktualisieren(anfrage.id, { kundeId: k.id }));
			toast.success(`Kunde ${k.name} angelegt`);
		} catch {
			toast.error("Kunde konnte nicht angelegt werden.");
		} finally {
			setLaeuft(false);
		}
	}
	const name = kunden.find((k) => k.id === anfrage.kundeId)?.name;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs font-medium text-muted-foreground uppercase",
				children: "Kunde"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				className: "h-8 min-w-[180px] flex-1 rounded-md border border-input bg-background px-2 text-sm",
				value: anfrage.kundeId ?? "",
				disabled: laeuft,
				onChange: (e) => void zuordnen(e.target.value || null),
				"aria-label": "Kunde zuordnen",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: "",
					children: "– nicht zugeordnet –"
				}), kunden.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: k.id,
					children: k.name
				}, k.id))]
			}),
			!anfrage.kundeId && anfrage.kundeName.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				variant: "secondary",
				disabled: laeuft,
				onClick: () => void neuAnlegen(),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3.5" }),
					" „",
					anfrage.kundeName,
					"“ anlegen"
				]
			}),
			anfrage.kundeId && name && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/kunden/$customerId",
				params: { customerId: anfrage.kundeId },
				className: "text-xs font-semibold text-primary",
				children: "Kundenakte"
			})
		]
	});
}
//#endregion
export { Anfragen as component };
