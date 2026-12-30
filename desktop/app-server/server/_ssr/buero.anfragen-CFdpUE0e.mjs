import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useNavigate, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { G as Inbox, T as Plus, V as Mail, Z as FileText, b as RefreshCw, f as Sparkles, ft as Check, g as Send, gt as CalendarPlus, nt as Copy, v as Save, yt as Bot } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-Cl8BLIZe.mjs";
import { t as Button } from "./button-CymIm5Tg.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, s as Textarea, t as Table } from "./table-CEXS6Ebh.mjs";
import { a as WorkflowSteps, i as StatusChip, n as PageHeader, r as Prio } from "./ui-kit-txuIB0re.mjs";
import { c as ladeAnfragen, d as ladeTermine, g as terminAnlegen, i as angebotAnlegen, n as anfrageAnlegen, r as anfrageEinordnen, t as anfrageAktualisieren } from "./store-hedEJ6YQ.mjs";
import { A as useAuth, g as kiAufgabe, j as useBetrieb } from "./router-BnhyeSjW.mjs";
import { a as ladeKundenRoh, i as kundeAnlegen } from "./stammdaten-DvFQGigL.mjs";
import { a as mailsAbrufen, i as kalenderEintragen, n as antwortSenden, o as postfachLaden, r as kalenderBelegt } from "./client-CK3p8Tp_.mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/buero.anfragen-CFdpUE0e.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var RASTER_MIN = 30;
/** Arbeitszeit für Alternativvorschläge. */
var ARBEIT_VON = 8;
var ARBEIT_BIS = 17;
var MIN = 6e4;
function ueberschneidet(b, e, x, puffer) {
	return b.getTime() < x.ende.getTime() + puffer * MIN && e.getTime() > x.beginn.getTime() - puffer * MIN;
}
function frei(b, e, belegt, puffer = 30) {
	return !belegt.some((x) => ueberschneidet(b, e, x, puffer));
}
/** Auf das nächste Raster (z. B. :00/:30) aufrunden. */
function aufRaster(d) {
	const r = new Date(d);
	r.setSeconds(0, 0);
	const m = r.getMinutes() % RASTER_MIN;
	if (m) r.setMinutes(r.getMinutes() + RASTER_MIN - m);
	return r;
}
function lokal(s) {
	return new Date(s);
}
function pruefeFenster(fenster, dauerMin, belegt, jetzt = /* @__PURE__ */ new Date()) {
	return fenster.map((f) => {
		const von = lokal(f.von);
		const bis = lokal(f.bis);
		const konflikte = belegt.filter((x) => x.beginn < bis && x.ende > von);
		if (bis <= jetzt) return {
			fenster: f,
			status: "vergangen",
			vorschlag: null,
			konflikte
		};
		const letzterBeginn = new Date(Math.max(bis.getTime() - dauerMin * MIN, von.getTime()));
		for (let b = aufRaster(new Date(Math.max(von.getTime(), jetzt.getTime()))); b <= letzterBeginn;) {
			const e = new Date(b.getTime() + dauerMin * MIN);
			if (frei(b, e, belegt)) return {
				fenster: f,
				status: "frei",
				vorschlag: b,
				konflikte
			};
			b = new Date(b.getTime() + RASTER_MIN * MIN);
		}
		return {
			fenster: f,
			status: "belegt",
			vorschlag: null,
			konflikte
		};
	});
}
/** Nächste freie Zeiten an Werktagen, höchstens eine je Tag. */
function freieAlternativen(dauerMin, belegt, anzahl = 3, ab = /* @__PURE__ */ new Date(), notdienst = false) {
	const optionen = [];
	const tag = new Date(ab);
	if (!notdienst) tag.setDate(tag.getDate() + 1);
	tag.setHours(0, 0, 0, 0);
	for (let t = 0; t < 21 && optionen.length < anzahl; t++) {
		const wt = tag.getDay();
		if (wt !== 0 && wt !== 6) {
			const start = new Date(tag);
			start.setHours(ARBEIT_VON, 0, 0, 0);
			const ende = new Date(tag);
			ende.setHours(ARBEIT_BIS, 0, 0, 0);
			let b = aufRaster(new Date(Math.max(start.getTime(), ab.getTime())));
			for (; b.getTime() + dauerMin * MIN <= ende.getTime(); b = new Date(b.getTime() + RASTER_MIN * MIN)) {
				const e = new Date(b.getTime() + dauerMin * MIN);
				if (frei(b, e, belegt)) {
					optionen.push({
						beginn: b,
						ende: e,
						grund: "nächste freie Zeit"
					});
					break;
				}
			}
		}
		tag.setDate(tag.getDate() + 1);
	}
	return optionen;
}
/** Fasst Prüfung und Alternativen zu einer Auswahlliste zusammen. */
function optionenAus(pruefung, dauerMin, belegt, notdienst = false) {
	const ausWunsch = pruefung.filter((p) => p.status === "frei" && p.vorschlag).map((p) => ({
		beginn: p.vorschlag,
		ende: new Date(p.vorschlag.getTime() + dauerMin * MIN),
		grund: `Wunsch des Kunden: ${p.fenster.text || "genanntes Zeitfenster"}`
	}));
	const alternativen = ausWunsch.length >= 2 ? [] : freieAlternativen(dauerMin, belegt, 3 - ausWunsch.length, /* @__PURE__ */ new Date(), notdienst).filter((a) => !ausWunsch.some((w) => Math.abs(w.beginn.getTime() - a.beginn.getTime()) < MIN));
	return [...ausWunsch, ...alternativen];
}
function zeitText(b, e) {
	return `${b.toLocaleDateString("de-DE", {
		weekday: "long",
		day: "2-digit",
		month: "2-digit",
		year: "numeric"
	})}, ${b.toLocaleTimeString("de-DE", {
		hour: "2-digit",
		minute: "2-digit"
	})}${e ? `–${e.toLocaleTimeString("de-DE", {
		hour: "2-digit",
		minute: "2-digit"
	})}` : ""} Uhr`;
}
/** Automatischer Abruf, solange die Seite offen ist. */
var ABRUF_INTERVALL_MS = 3e5;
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
	const [liste, setListe] = import_react.useState([]);
	const [laedt, setLaedt] = import_react.useState(true);
	const [aktivId, setAktivId] = import_react.useState(null);
	const [antwort, setAntwort] = import_react.useState("");
	const [beschaeftigt, setBeschaeftigt] = import_react.useState(null);
	const [neu, setNeu] = import_react.useState(false);
	const [eingang, setEingang] = import_react.useState("email");
	const [text, setText] = import_react.useState("");
	const aktiv = liste.find((a) => a.id === aktivId) ?? null;
	const [postfachDa, setPostfachDa] = import_react.useState(false);
	const [ruftAb, setRuftAb] = import_react.useState(false);
	const ruftAbRef = import_react.useRef(false);
	import_react.useEffect(() => {
		postfachLaden(betriebId).then((p) => setPostfachDa(!!p?.aktiv)).catch(() => setPostfachDa(false));
	}, [betriebId]);
	const abrufen = import_react.useCallback(async (still) => {
		if (ruftAbRef.current) return;
		ruftAbRef.current = true;
		setRuftAb(true);
		try {
			const r = await mailsAbrufen();
			if (r.neu === 0) {
				if (!still) toast.info(r.hinweis ?? "Keine neuen Mails.");
				return;
			}
			const alle = await ladeAnfragen();
			setListe(alle);
			toast.success(r.neu === 1 ? "1 neue Mail als Anfrage übernommen" : `${r.neu} neue Mails als Anfragen übernommen`);
			for (const id of r.ids) {
				const a = alle.find((x) => x.id === id);
				if (!a) continue;
				try {
					const k = await kiAufgabe("classify-inquiry", { text: a.originaltext });
					const neu = await anfrageEinordnen(id, k.ergebnis, k.aiRunId);
					setListe((l) => l.map((x) => x.id === id ? neu : x));
				} catch {}
			}
		} catch (e) {
			if (!still) toast.error(e instanceof Error ? e.message : "Abruf fehlgeschlagen.");
		} finally {
			ruftAbRef.current = false;
			setRuftAb(false);
		}
	}, []);
	import_react.useEffect(() => {
		if (!postfachDa) return;
		abrufen(true);
		const t = setInterval(() => void abrufen(true), ABRUF_INTERVALL_MS);
		return () => clearInterval(t);
	}, [postfachDa, abrufen]);
	async function perMailSenden() {
		if (!aktiv) return;
		setBeschaeftigt("senden");
		try {
			const r = await antwortSenden(aktiv.id);
			const neu = (await ladeAnfragen()).find((x) => x.id === aktiv.id);
			if (neu) ersetze(neu);
			toast.success(`Antwort an ${r.an} gesendet`);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Senden fehlgeschlagen.");
		} finally {
			setBeschaeftigt(null);
		}
	}
	import_react.useEffect(() => {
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
		setPlan(null);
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
	const [plan, setPlan] = import_react.useState(null);
	const [planWahl, setPlanWahl] = import_react.useState("");
	const [planKalender, setPlanKalender] = import_react.useState(true);
	async function terminVorschlagen() {
		if (!aktiv) return;
		setBeschaeftigt("termin");
		setPlan(null);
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
			const bis = new Date(Math.max(jetzt.getTime() + 18144e5, ...ergebnis.zeitfenster.map((f) => lokal(f.bis).getTime())));
			const appTermine = (await ladeTermine()).filter((t) => t.status !== "abgesagt" && t.status !== "erledigt").map((t) => ({
				beginn: new Date(t.beginn),
				ende: new Date(t.ende),
				titel: t.titel,
				quelle: "App"
			}));
			let kalender = [];
			let kalenderStatus = "keiner";
			let kalenderFehler = "";
			if (postfachDa) try {
				const k = await kalenderBelegt(jetzt, bis);
				if (k.kalender) {
					kalenderStatus = "geprueft";
					kalender = k.belegt.map((x) => ({
						beginn: new Date(x.beginn),
						ende: new Date(x.ende),
						titel: x.titel,
						quelle: "Kalender"
					}));
				}
			} catch (e) {
				kalenderStatus = "fehler";
				kalenderFehler = e instanceof Error ? e.message : String(e);
			}
			const belegt = [...appTermine, ...kalender];
			const pruefung = pruefeFenster(ergebnis.zeitfenster, ergebnis.dauer_minuten, belegt);
			const optionen = optionenAus(pruefung, ergebnis.dauer_minuten, belegt, ergebnis.art === "Notdienst");
			setPlan({
				vorschlag: ergebnis,
				aiRunId,
				pruefung,
				optionen,
				kalenderStatus,
				kalenderFehler
			});
			setPlanWahl(optionen[0] ? optionen[0].beginn.toISOString() : "");
			setPlanKalender(kalenderStatus === "geprueft");
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Termin konnte nicht vorgeschlagen werden.");
		} finally {
			setBeschaeftigt(null);
		}
	}
	/** Termin anlegen; mitZusage: zusätzlich Antwort mit verbindlicher Zusage entwerfen. */
	async function terminUebernehmen(mitZusage) {
		if (!aktiv || !plan || !planWahl) return;
		const beginn = new Date(planWahl);
		if (Number.isNaN(beginn.getTime())) return;
		const ende = new Date(beginn.getTime() + plan.vorschlag.dauer_minuten * 6e4);
		setBeschaeftigt("termin-anlegen");
		try {
			await terminAnlegen(betriebId, {
				anfrageId: aktiv.id,
				titel: plan.vorschlag.titel,
				art: plan.vorschlag.art,
				beginn: beginn.toISOString(),
				ende: ende.toISOString(),
				ort: plan.vorschlag.ort,
				kundeName: aktiv.kundeName,
				zustaendig: "",
				notiz: plan.vorschlag.notiz,
				status: mitZusage ? "geplant" : "vorschlag"
			}, plan.aiRunId);
			let kalenderHinweis = "";
			if (mitZusage && planKalender && plan.kalenderStatus === "geprueft") try {
				kalenderHinweis = ` und im Kalender „${(await kalenderEintragen({
					titel: `${plan.vorschlag.titel}${aktiv.kundeName ? ` – ${aktiv.kundeName}` : ""}`,
					beginn: beginn.toISOString(),
					ende: ende.toISOString(),
					ort: plan.vorschlag.ort,
					notiz: plan.vorschlag.notiz
				})).kalender}“ eingetragen`;
			} catch (e) {
				toast.error(`Termin in der App angelegt, aber nicht im Postfach-Kalender: ${e instanceof Error ? e.message : ""}`);
			}
			if (mitZusage) {
				const { ergebnis } = await kiAufgabe("draft-reply", {
					text: aktiv.originaltext,
					zusammenfassung: aktiv.zusammenfassung,
					betrieb: betriebName,
					absender: anzeigename,
					termin: zeitText(beginn, ende) + (plan.vorschlag.ort ? `, Ort: ${plan.vorschlag.ort}` : "")
				});
				setAntwort(ergebnis.antwort);
				ersetze(await anfrageAktualisieren(aktiv.id, {
					antwortEntwurf: ergebnis.antwort,
					status: "entwurf"
				}));
				toast.success(`Termin angelegt${kalenderHinweis}. Zusage als Antwortentwurf bereit – bitte prüfen.`);
			} else toast.success("Terminvorschlag angelegt (Büro → Termine)");
			setPlan(null);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Termin konnte nicht angelegt werden.");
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
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx(PageHeader, {
			title: "Kundenanfragen",
			subtitle: "Die KI kategorisiert, priorisiert und entwirft Antworten – Sie prüfen und geben frei.",
			action: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap gap-2",
				children: [postfachDa ? /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					variant: "secondary",
					onClick: () => void abrufen(false),
					disabled: ruftAb,
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: ruftAb ? "size-4 animate-spin" : "size-4" }), ruftAb ? "Ruft Postfach ab …" : "Postfach abrufen"]
				}) : /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
					variant: "ghost",
					asChild: true,
					children: /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: "/buero/einstellungen",
						hash: "postfach",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Mail, { className: "size-4" }), " Postfach verbinden"]
					})
				}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					onClick: () => setNeu((v) => !v),
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "size-4" }), " Anfrage erfassen"]
				})]
			})
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx(Card, {
			className: "mb-4",
			children: /* @__PURE__ */ import_jsx_runtime.jsx(CardContent, {
				className: "py-4",
				children: /* @__PURE__ */ import_jsx_runtime.jsx(WorkflowSteps, { steps: [
					"Anfrage erfassen",
					"KI ordnet ein",
					"Antwort entworfen",
					"Büro prüft",
					"Freigabe",
					"Versand"
				] })
			})
		}),
		neu && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
			className: "mb-4",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardHeader, { children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardTitle, {
				className: "flex items-center gap-2 text-base",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Inbox, { className: "size-4" }), " Neue Anfrage"]
			}) }), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center gap-2 text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-muted-foreground",
							children: "Eingang:"
						}), Object.keys(eingangLabel).map((e) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							onClick: () => setEingang(e),
							className: e === eingang ? "rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground" : "rounded-full border border-border px-3 py-1 text-xs",
							children: eingangLabel[e]
						}, e))]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
						value: text,
						onChange: (e) => setText(e.target.value),
						rows: 8,
						maxLength: 12e3,
						placeholder: "E-Mail, Formulartext oder Telefonnotiz hier einfügen …",
						className: "text-sm"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								onClick: () => void erfassen(true),
								disabled: !text.trim() || !!beschaeftigt,
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, { className: "size-4" }), beschaeftigt === "erfassen" ? "KI ordnet ein …" : "Mit KI einordnen und speichern"]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
								variant: "secondary",
								onClick: () => void erfassen(false),
								disabled: !text.trim() || !!beschaeftigt,
								children: "Ohne KI speichern"
							}),
							!text && /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
								variant: "ghost",
								onClick: () => setText(BEISPIEL),
								children: "Beispieltext einfügen"
							})
						]
					})
				]
			})]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "grid gap-4 2xl:grid-cols-[1.4fr_1fr]",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx(Card, {
				className: "overflow-hidden",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs(Table, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(TableHeader, { children: /* @__PURE__ */ import_jsx_runtime.jsxs(TableRow, { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(TableHead, { children: "Priorität" }),
					/* @__PURE__ */ import_jsx_runtime.jsx(TableHead, { children: "Kunde" }),
					/* @__PURE__ */ import_jsx_runtime.jsx(TableHead, { children: "Anliegen" }),
					/* @__PURE__ */ import_jsx_runtime.jsx(TableHead, { children: "Kategorie" }),
					/* @__PURE__ */ import_jsx_runtime.jsx(TableHead, { children: "Status" })
				] }) }), /* @__PURE__ */ import_jsx_runtime.jsxs(TableBody, { children: [liste.map((a) => /* @__PURE__ */ import_jsx_runtime.jsxs(TableRow, {
					onClick: () => waehlen(a),
					"data-state": a.id === aktivId ? "selected" : void 0,
					className: "cursor-pointer",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(TableCell, { children: /* @__PURE__ */ import_jsx_runtime.jsx(Prio, { level: a.prioritaet }) }),
						/* @__PURE__ */ import_jsx_runtime.jsx(TableCell, {
							className: "font-medium",
							children: a.kundeName || "Unbekannt"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(TableCell, {
							className: "text-muted-foreground",
							children: a.anliegen || a.originaltext.slice(0, 50)
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(TableCell, {
							className: "text-muted-foreground",
							children: a.kategorie
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(TableCell, { children: /* @__PURE__ */ import_jsx_runtime.jsx(StatusChip, { status: statusLabel[a.status] }) })
					]
				}, a.id)), !laedt && liste.length === 0 && /* @__PURE__ */ import_jsx_runtime.jsx(TableRow, { children: /* @__PURE__ */ import_jsx_runtime.jsx(TableCell, {
					colSpan: 5,
					className: "py-8 text-center text-sm text-muted-foreground",
					children: "Noch keine Anfragen. Erfassen Sie oben die erste Anfrage."
				}) })] })] })
			}), aktiv && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardHeader, { children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardTitle, {
				className: "flex items-center gap-2 text-base",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(Bot, { className: "size-4 text-success" }),
					" ",
					aktiv.kundeName || "Anfrage",
					" ·",
					" ",
					eingangLabel[aktiv.eingang]
				]
			}) }), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
				className: "space-y-4",
				children: [
					aktiv.zusammenfassung && /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mb-1 text-xs font-medium text-muted-foreground uppercase",
						children: "Zusammenfassung"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm",
						children: aktiv.zusammenfassung
					})] }),
					(aktiv.erkannteDaten.length > 0 || aktiv.kontakt) && /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mb-2 text-xs font-medium text-muted-foreground uppercase",
						children: "Erkannte Daten"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid gap-1.5 sm:grid-cols-2",
						children: [aktiv.kontakt && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-lg bg-secondary/70 px-3 py-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[11px] text-muted-foreground",
								children: "Kontakt"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm font-medium",
								children: aktiv.kontakt
							})]
						}), aktiv.erkannteDaten.map((d) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-lg bg-secondary/70 px-3 py-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[11px] text-muted-foreground",
								children: d.label
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm font-medium",
								children: d.wert
							})]
						}, d.label + d.wert))]
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsx(KundeZuordnen, {
						anfrage: aktiv,
						onGeaendert: ersetze
					}),
					plan && /* @__PURE__ */ import_jsx_runtime.jsx(TerminAbgleich, {
						plan,
						wahl: planWahl,
						onWahl: setPlanWahl,
						kalender: planKalender,
						onKalender: setPlanKalender,
						beschaeftigt,
						onUebernehmen: (z) => void terminUebernehmen(z),
						onSchliessen: () => setPlan(null)
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("details", {
						className: "text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("summary", {
							className: "cursor-pointer text-xs font-medium text-muted-foreground uppercase",
							children: "Originaltext"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-2 whitespace-pre-wrap text-muted-foreground",
							children: aktiv.originaltext
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mb-1.5 text-xs font-medium text-muted-foreground uppercase",
						children: "Antwort"
					}), /* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
						value: antwort,
						onChange: (e) => setAntwort(e.target.value),
						rows: 9,
						className: "text-sm",
						disabled: aktiv.status === "freigegeben" || aktiv.status === "versendet",
						placeholder: "Noch keine Antwort – mit KI entwerfen oder selbst schreiben."
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap gap-2",
						children: [
							(aktiv.status === "offen" || aktiv.status === "entwurf") && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									onClick: () => void antwortEntwerfen(),
									disabled: !!beschaeftigt,
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, { className: "size-4" }), beschaeftigt === "antwort" ? "KI schreibt …" : "Antwort mit KI entwerfen"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									variant: "secondary",
									onClick: () => void speichern(),
									disabled: !!beschaeftigt,
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Save, { className: "size-4" }), " Entwurf speichern"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									variant: "secondary",
									onClick: () => void speichern("freigegeben"),
									disabled: !!beschaeftigt || !antwort.trim(),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "size-4" }), " Prüfen und freigeben"]
								})
							] }),
							aktiv.status === "freigegeben" && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
								aktiv.mailAbsender && postfachDa && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									onClick: () => void perMailSenden(),
									disabled: !!beschaeftigt,
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Send, { className: "size-4" }), beschaeftigt === "senden" ? "Wird gesendet …" : `An ${aktiv.mailAbsender} senden`]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									variant: aktiv.mailAbsender && postfachDa ? "secondary" : "default",
									onClick: () => void kopieren(),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "size-4" }), " Antwort kopieren"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									variant: "secondary",
									onClick: () => void speichern("versendet"),
									disabled: !!beschaeftigt,
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "size-4" }), " Als versendet markieren"]
								})
							] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								variant: "secondary",
								onClick: () => void angebotEntwerfen(),
								disabled: !!beschaeftigt,
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(FileText, { className: "size-4" }), beschaeftigt === "angebot" ? "KI erstellt Angebot …" : "Angebot entwerfen"]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								variant: "secondary",
								onClick: () => void terminVorschlagen(),
								disabled: !!beschaeftigt,
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(CalendarPlus, { className: "size-4" }), beschaeftigt === "termin" ? "Prüft Kalender …" : "Termin abgleichen"]
							})
						]
					}),
					aktiv.status === "freigegeben" && !(aktiv.mailAbsender && postfachDa) && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-muted-foreground",
						children: aktiv.mailAbsender ? "Für den direkten Versand unter Büro → Einstellungen das Postfach verbinden. Bis dahin die Antwort kopieren und im eigenen Postfach senden." : "Diese Anfrage kam nicht per Mail. Antwort kopieren und selbst senden."
					}),
					aktiv.status === "versendet" && aktiv.versendetAm && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-xs text-muted-foreground",
						children: [
							"Gesendet am ",
							new Date(aktiv.versendetAm).toLocaleString("de-DE"),
							"."
						]
					})
				]
			})] })]
		})
	] });
}
/** Anfrage einem Kunden der Plattform zuordnen oder daraus einen neuen Kunden anlegen. */
function KundeZuordnen({ anfrage, onGeaendert }) {
	const { betriebId } = useBetrieb();
	const [kunden, setKunden] = import_react.useState([]);
	const [laeuft, setLaeuft] = import_react.useState(false);
	import_react.useEffect(() => {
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
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "flex flex-wrap items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "text-xs font-medium text-muted-foreground uppercase",
				children: "Kunde"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("select", {
				className: "h-8 min-w-[180px] flex-1 rounded-md border border-input bg-background px-2 text-sm",
				value: anfrage.kundeId ?? "",
				disabled: laeuft,
				onChange: (e) => void zuordnen(e.target.value || null),
				"aria-label": "Kunde zuordnen",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
					value: "",
					children: "– nicht zugeordnet –"
				}), kunden.map((k) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
					value: k.id,
					children: k.name
				}, k.id))]
			}),
			!anfrage.kundeId && anfrage.kundeName.trim() && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
				size: "sm",
				variant: "secondary",
				disabled: laeuft,
				onClick: () => void neuAnlegen(),
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "size-3.5" }),
					" „",
					anfrage.kundeName,
					"“ anlegen"
				]
			}),
			anfrage.kundeId && name && /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
				to: "/kunden/$customerId",
				params: { customerId: anfrage.kundeId },
				className: "text-xs font-semibold text-primary",
				children: "Kundenakte"
			})
		]
	});
}
/** Ergebnis des Terminabgleichs: Wunschfenster, Konflikte, Auswahl. */
function TerminAbgleich({ plan, wahl, onWahl, kalender, onKalender, beschaeftigt, onUebernehmen, onSchliessen }) {
	const v = plan.vorschlag;
	const eigene = wahl && !plan.optionen.some((o) => o.beginn.toISOString() === wahl);
	const lokalWert = (iso) => {
		const d = new Date(iso);
		if (Number.isNaN(d.getTime())) return "";
		const p = (n) => String(n).padStart(2, "0");
		return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-3 rounded-lg border border-border p-3",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-start justify-between gap-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs font-medium text-muted-foreground uppercase",
					children: "Terminabgleich"
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-sm font-medium",
					children: [
						v.titel,
						" · ",
						v.art,
						" · ",
						v.dauer_minuten,
						" Min."
					]
				})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
					variant: "ghost",
					size: "sm",
					onClick: onSchliessen,
					children: "Schließen"
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-1.5",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-xs text-muted-foreground",
						children: ["Wunschzeiten aus der Mail", plan.kalenderStatus === "geprueft" ? " · geprüft gegen App-Termine und Postfach-Kalender" : " · geprüft gegen die Termine der App"]
					}),
					plan.pruefung.length === 0 && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm",
						children: "Der Kunde nennt keine Wunschzeit."
					}),
					plan.pruefung.map((p) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-md bg-secondary/70 px-3 py-2 text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: p.status === "frei" ? "rounded-full bg-success/15 px-2 py-0.5 text-xs font-semibold text-success" : p.status === "belegt" ? "rounded-full bg-destructive/15 px-2 py-0.5 text-xs font-semibold text-destructive" : "rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground",
									children: p.status === "frei" ? "frei" : p.status === "belegt" ? "belegt" : "vorbei"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "font-medium",
									children: p.fenster.text || "Zeitfenster"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-muted-foreground",
									children: zeitText(lokal(p.fenster.von), lokal(p.fenster.bis))
								})
							]
						}), p.konflikte.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: [
								"Schon belegt:",
								" ",
								p.konflikte.slice(0, 4).map((k) => `${k.titel} (${k.beginn.toLocaleTimeString("de-DE", {
									hour: "2-digit",
									minute: "2-digit"
								})}–${k.ende.toLocaleTimeString("de-DE", {
									hour: "2-digit",
									minute: "2-digit"
								})}, ${k.quelle})`).join(" · ")
							]
						})]
					}, p.fenster.von + p.fenster.bis)),
					plan.kalenderStatus === "fehler" && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-xs text-destructive",
						children: ["Postfach-Kalender nicht geprüft: ", plan.kalenderFehler]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-1.5",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-muted-foreground",
						children: "Termin wählen"
					}),
					plan.optionen.map((o) => /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "flex cursor-pointer items-start gap-2 text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "radio",
							name: "terminwahl",
							className: "mt-1",
							checked: wahl === o.beginn.toISOString(),
							onChange: () => onWahl(o.beginn.toISOString())
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "font-medium",
							children: zeitText(o.beginn, o.ende)
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "block text-xs text-muted-foreground",
							children: o.grund
						})] })]
					}, o.beginn.toISOString())),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "flex items-center gap-2 text-sm",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "radio",
								name: "terminwahl",
								checked: !!eigene,
								onChange: () => onWahl(new Date(Date.now() + 864e5).toISOString())
							}),
							"Andere Zeit:",
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "datetime-local",
								className: "rounded-md border border-border bg-card px-2 py-1 text-sm",
								value: eigene ? lokalWert(wahl) : "",
								onChange: (e) => {
									const d = new Date(e.target.value);
									if (!Number.isNaN(d.getTime())) onWahl(d.toISOString());
								}
							})
						]
					})
				]
			}),
			plan.kalenderStatus === "geprueft" && /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
				className: "flex items-center gap-2 text-sm",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
					type: "checkbox",
					checked: kalender,
					onChange: (e) => onKalender(e.target.checked)
				}), "Bei Zusage auch im Postfach-Kalender eintragen"]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					onClick: () => onUebernehmen(true),
					disabled: !wahl || !!beschaeftigt,
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(CalendarPlus, { className: "size-4" }), beschaeftigt === "termin-anlegen" ? "Wird angelegt …" : "Termin anlegen und Zusage entwerfen"]
				}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
					variant: "secondary",
					onClick: () => onUebernehmen(false),
					disabled: !wahl || !!beschaeftigt,
					children: "Nur als Vorschlag anlegen"
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-xs text-muted-foreground",
				children: "Gesendet wird die Zusage erst, wenn Sie die Antwort prüfen und freigeben."
			})
		]
	});
}
export { Anfragen as component };
