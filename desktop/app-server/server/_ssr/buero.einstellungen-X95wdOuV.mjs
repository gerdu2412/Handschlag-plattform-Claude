import { o as __toESM } from "../_runtime.mjs";
import { D as PlugZap, E as Plug, V as Mail, ct as ChevronUp, dt as ChevronDown, ft as Check, m as ShieldCheck, v as Save } from "../_libs/lucide-react.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-Cl8BLIZe.mjs";
import { t as Button } from "./button-CymIm5Tg.mjs";
import { t as Input } from "./input-fm6wvc8U.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { O as cn, j as useBetrieb } from "./router-BnhyeSjW.mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, s as Textarea, t as Table } from "./table-CEXS6Ebh.mjs";
import { n as PageHeader } from "./ui-kit-txuIB0re.mjs";
import { a as mitarbeiter, i as integrationen } from "./mock--AotNH-x.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Label$1 } from "../_libs/radix-ui__react-label.mjs";
import { a as SelectItemIndicator, c as SelectPortal, d as SelectSeparator$1, f as SelectTrigger$1, i as SelectItem$1, l as SelectScrollDownButton$1, m as SelectViewport, n as SelectContent$1, o as SelectItemText, p as SelectValue$1, r as SelectIcon, s as SelectLabel$1, t as Select$1, u as SelectScrollUpButton$1 } from "../_libs/@radix-ui/react-select+[...].mjs";
import { c as postfachTesten, o as postfachLaden, s as postfachSpeichern, t as ANBIETER_VORLAGEN } from "./client-CK3p8Tp_.mjs";
// node_modules/.nitro/vite/services/ssr/assets/buero.einstellungen-X95wdOuV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var labelVariants = cva("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70");
var Label = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(Label$1, {
	ref,
	className: cn(labelVariants(), className),
	...props
}));
Label.displayName = Label$1.displayName;
var Select = Select$1;
var SelectValue = SelectValue$1;
var SelectTrigger = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsxs(SelectTrigger$1, {
	ref,
	className: cn("flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background cursor-pointer data-[placeholder]:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1", className),
	...props,
	children: [children, /* @__PURE__ */ import_jsx_runtime.jsx(SelectIcon, {
		asChild: true,
		children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: "h-4 w-4 opacity-50" })
	})]
}));
SelectTrigger.displayName = SelectTrigger$1.displayName;
var SelectScrollUpButton = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(SelectScrollUpButton$1, {
	ref,
	className: cn("flex cursor-default items-center justify-center py-1", className),
	...props,
	children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronUp, { className: "h-4 w-4" })
}));
SelectScrollUpButton.displayName = SelectScrollUpButton$1.displayName;
var SelectScrollDownButton = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(SelectScrollDownButton$1, {
	ref,
	className: cn("flex cursor-default items-center justify-center py-1", className),
	...props,
	children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: "h-4 w-4" })
}));
SelectScrollDownButton.displayName = SelectScrollDownButton$1.displayName;
var SelectContent = import_react.forwardRef(({ className, children, position = "popper", ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(SelectPortal, { children: /* @__PURE__ */ import_jsx_runtime.jsxs(SelectContent$1, {
	ref,
	className: cn("relative z-50 max-h-(--radix-select-content-available-height) min-w-[8rem] overflow-y-auto overflow-x-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--radix-select-content-transform-origin)", position === "popper" && "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1", className),
	position,
	...props,
	children: [
		/* @__PURE__ */ import_jsx_runtime.jsx(SelectScrollUpButton, {}),
		/* @__PURE__ */ import_jsx_runtime.jsx(SelectViewport, {
			className: cn("p-1", position === "popper" && "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]"),
			children
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx(SelectScrollDownButton, {})
	]
}) }));
SelectContent.displayName = SelectContent$1.displayName;
var SelectLabel = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(SelectLabel$1, {
	ref,
	className: cn("px-2 py-1.5 text-sm font-semibold", className),
	...props
}));
SelectLabel.displayName = SelectLabel$1.displayName;
var SelectItem = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsxs(SelectItem$1, {
	ref,
	className: cn("relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50", className),
	...props,
	children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
		className: "absolute right-2 flex h-3.5 w-3.5 items-center justify-center",
		children: /* @__PURE__ */ import_jsx_runtime.jsx(SelectItemIndicator, { children: /* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "h-4 w-4" }) })
	}), /* @__PURE__ */ import_jsx_runtime.jsx(SelectItemText, { children })]
}));
SelectItem.displayName = SelectItem$1.displayName;
var SelectSeparator = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(SelectSeparator$1, {
	ref,
	className: cn("-mx-1 my-1 h-px bg-muted", className),
	...props
}));
SelectSeparator.displayName = SelectSeparator$1.displayName;
var LEER = {
	imapHost: "",
	imapPort: 993,
	smtpHost: "",
	smtpPort: 465,
	benutzer: "",
	passwort: "",
	absenderName: "",
	ordner: "INBOX",
	aktiv: true,
	caldavUrl: ""
};
/** Postfach des Betriebs verbinden (IMAP-Abruf, SMTP-Versand). */
function PostfachEinstellungen() {
	const { betriebId, betriebName, rolle } = useBetrieb();
	const darf = [
		"administrator",
		"geschaeftsfuehrer",
		"buero"
	].includes(rolle);
	const [f, setF] = import_react.useState({
		...LEER,
		absenderName: betriebName
	});
	const [info, setInfo] = import_react.useState(null);
	const [hinweis, setHinweis] = import_react.useState(null);
	const [laeuft, setLaeuft] = import_react.useState(null);
	const [test, setTest] = import_react.useState(null);
	import_react.useEffect(() => {
		if (!darf) return;
		postfachLaden(betriebId).then((p) => {
			setInfo(p);
			if (p) setF({
				...p,
				passwort: ""
			});
		}).catch((e) => setHinweis(e instanceof Error ? e.message : String(e)));
	}, [betriebId, darf]);
	const setze = (k, v) => setF((alt) => ({
		...alt,
		[k]: v
	}));
	async function speichern() {
		setLaeuft("speichern");
		try {
			await postfachSpeichern(betriebId, f);
			const p = await postfachLaden(betriebId);
			setInfo(p);
			setF((alt) => ({
				...alt,
				passwort: ""
			}));
			toast.success("Postfach gespeichert");
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Speichern fehlgeschlagen.");
		} finally {
			setLaeuft(null);
		}
	}
	async function testen() {
		setLaeuft("testen");
		setTest(null);
		try {
			setTest(await postfachTesten());
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Test fehlgeschlagen.");
		} finally {
			setLaeuft(null);
		}
	}
	if (!darf) return null;
	return /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
		id: "postfach",
		className: "xl:col-span-2",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardHeader, { children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardTitle, {
			className: "flex items-center gap-2 text-base",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx(Mail, { className: "size-4" }), " E-Mail-Postfach"]
		}) }), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm text-muted-foreground",
					children: "Neue Mails werden alle 5 Minuten abgerufen, solange „Kundenanfragen“ offen ist, und als Anfrage angelegt. Die KI ordnet sie ein und entwirft Antworten. Gesendet wird nur nach Ihrer Freigabe und nur an den Absender der Mail."
				}),
				hinweis && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm text-destructive",
					children: hinweis
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex flex-wrap gap-2",
					children: Object.entries(ANBIETER_VORLAGEN).map(([name, v]) => /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => {
							setF((alt) => ({
								...alt,
								...v,
								caldavUrl: v.caldavUrl ?? ""
							}));
							if (v.hinweis) toast.info(v.hinweis);
						},
						children: name
					}, name))
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid gap-3 sm:grid-cols-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1.5 sm:col-span-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Label, { children: "IMAP-Server (Abruf)" }), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								value: f.imapHost,
								onChange: (e) => setze("imapHost", e.target.value),
								placeholder: "imap.beispiel.de"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Label, { children: "Port" }), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								type: "number",
								value: f.imapPort,
								onChange: (e) => setze("imapPort", Number(e.target.value) || 993)
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1.5 sm:col-span-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Label, { children: "SMTP-Server (Versand, optional)" }), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								value: f.smtpHost,
								onChange: (e) => setze("smtpHost", e.target.value),
								placeholder: "smtp.beispiel.de"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Label, { children: "Port" }), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								type: "number",
								value: f.smtpPort,
								onChange: (e) => setze("smtpPort", Number(e.target.value) || 465)
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1.5 sm:col-span-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Label, { children: "E-Mail-Adresse / Benutzer" }), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								value: f.benutzer,
								onChange: (e) => setze("benutzer", e.target.value),
								autoComplete: "off"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1.5 sm:col-span-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Label, { children: ["Passwort ", info?.passwortGesetzt ? "(gespeichert, leer lassen = behalten)" : ""] }), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								type: "password",
								value: f.passwort,
								onChange: (e) => setze("passwort", e.target.value),
								autoComplete: "new-password"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1.5 sm:col-span-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Label, { children: "Absendername" }), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								value: f.absenderName,
								onChange: (e) => setze("absenderName", e.target.value)
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Label, { children: "Ordner" }), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								value: f.ordner,
								onChange: (e) => setze("ordner", e.target.value)
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1.5 sm:col-span-4",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Label, { children: "Kalender des Postfachs (CalDAV-Adresse, optional)" }),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									value: f.caldavUrl,
									onChange: (e) => setze("caldavUrl", e.target.value),
									placeholder: "z. B. https://caldav.gmx.net – leer lassen, wenn nur der App-Kalender gilt"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs text-muted-foreground",
									children: "Belegte Zeiten aus diesem Kalender werden beim Terminabgleich berücksichtigt, bestätigte Termine können dort eingetragen werden. Google und Microsoft gehen hier noch nicht."
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "flex items-end gap-2 pb-2 text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "checkbox",
								checked: f.aktiv,
								onChange: (e) => setze("aktiv", e.target.checked)
							}), "Abruf aktiv"]
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						onClick: () => void speichern(),
						disabled: !!laeuft || !f.imapHost || !f.benutzer,
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(Save, { className: "size-4" }),
							" ",
							laeuft === "speichern" ? "Speichert …" : "Speichern"
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						variant: "secondary",
						onClick: () => void testen(),
						disabled: !!laeuft || !info,
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(PlugZap, { className: "size-4" }),
							" ",
							laeuft === "testen" ? "Prüft …" : "Verbindung testen"
						]
					})]
				}),
				test && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "rounded-lg bg-secondary/70 px-3 py-2 text-sm",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: ["Abruf (IMAP): ", test.imap] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: ["Versand (SMTP): ", test.smtp] }),
						test.kalender && /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: ["Kalender (CalDAV): ", test.kalender] })
					]
				}),
				info && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-xs text-muted-foreground",
					children: [info.zuletztAbgerufen ? `Zuletzt abgerufen: ${new Date(info.zuletztAbgerufen).toLocaleString("de-DE")}` : "Noch nicht abgerufen.", info.letzterFehler ? ` Letzter Fehler: ${info.letzterFehler}` : ""]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs text-muted-foreground",
					children: "Für die Demo am besten ein eigenes Test-Postfach verwenden. Das Passwort liegt in der Datenbank des Betriebs und ist nur für Leitung und Büro nutzbar."
				})
			]
		})]
	});
}
function Einstellungen() {
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(PageHeader, {
		title: "Einstellungen",
		subtitle: "Betrieb, KI und Schnittstellen konfigurieren."
	}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "grid gap-4 xl:grid-cols-2",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx(PostfachEinstellungen, {}),
			/* @__PURE__ */ import_jsx_runtime.jsxs(Card, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardHeader, { children: /* @__PURE__ */ import_jsx_runtime.jsx(CardTitle, {
				className: "text-base",
				children: "Firmendaten"
			}) }), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
				className: "grid gap-4 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "sm:col-span-2 flex items-center gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "flex size-14 items-center justify-center rounded-xl bg-primary text-lg font-semibold text-primary-foreground",
							children: "KH"
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							variant: "secondary",
							size: "sm",
							children: "Logo hochladen"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Label, { children: "Firmenname" }), /* @__PURE__ */ import_jsx_runtime.jsx(Input, { defaultValue: "Krüger Haustechnik GmbH" })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Label, { children: "E-Mail" }), /* @__PURE__ */ import_jsx_runtime.jsx(Input, { defaultValue: "buero@krueger-haustechnik.de" })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Label, { children: "Stundensatz Monteur" }), /* @__PURE__ */ import_jsx_runtime.jsx(Input, { defaultValue: "68 €" })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Label, { children: "Stundensatz Meister" }), /* @__PURE__ */ import_jsx_runtime.jsx(Input, { defaultValue: "89 €" })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1.5 sm:col-span-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Label, { children: "Textbaustein Angebot" }), /* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
							rows: 3,
							defaultValue: "Vielen Dank für Ihre Anfrage. Gerne unterbreiten wir Ihnen folgendes Angebot …"
						})]
					})
				]
			})] }),
			/* @__PURE__ */ import_jsx_runtime.jsxs(Card, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardHeader, { children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardTitle, {
				className: "flex items-center gap-2 text-base",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "size-4" }), " KI-Provider & Rollen"]
			}) }), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
				className: "space-y-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-1.5",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Label, { children: "KI-Provider" }),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Select, {
							defaultValue: "OpenAI",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(SelectTrigger, { children: /* @__PURE__ */ import_jsx_runtime.jsx(SelectValue, {}) }), /* @__PURE__ */ import_jsx_runtime.jsx(SelectContent, { children: [
								"OpenAI",
								"Azure OpenAI",
								"Claude",
								"Gemini"
							].map((p) => /* @__PURE__ */ import_jsx_runtime.jsx(SelectItem, {
								value: p,
								children: p
							}, p)) })]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs text-muted-foreground",
							children: "API-Schlüssel wird serverseitig gespeichert (Backend-Anbindung vorbereitet)."
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs(Table, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(TableHeader, { children: /* @__PURE__ */ import_jsx_runtime.jsxs(TableRow, { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(TableHead, { children: "Mitarbeiter" }),
					/* @__PURE__ */ import_jsx_runtime.jsx(TableHead, { children: "Rolle" }),
					/* @__PURE__ */ import_jsx_runtime.jsx(TableHead, { children: "Sichtbare Module" })
				] }) }), /* @__PURE__ */ import_jsx_runtime.jsx(TableBody, { children: mitarbeiter.map((m) => /* @__PURE__ */ import_jsx_runtime.jsxs(TableRow, { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(TableCell, {
						className: "font-medium",
						children: m.name
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(TableCell, {
						className: "text-muted-foreground",
						children: m.rolle
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(TableCell, {
						className: "text-xs text-muted-foreground",
						children: m.rolle === "Meister" ? "Anfragen, Angebote, Termine" : m.rolle === "Büro" ? "Anfragen, Dokumente, Rechnungen" : "Alle Module"
					})
				] }, m.id)) })] })]
			})] }),
			/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "xl:col-span-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardHeader, { children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardTitle, {
					className: "flex items-center gap-2 text-base",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plug, { className: "size-4" }), " Integrationen"]
				}) }), /* @__PURE__ */ import_jsx_runtime.jsx(CardContent, {
					className: "grid gap-3 sm:grid-cols-3 xl:grid-cols-4",
					children: integrationen.map((i) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between rounded-xl border border-border p-3.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm font-medium",
							children: i
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs text-muted-foreground",
							children: "nicht verbunden"
						})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							size: "sm",
							variant: "secondary",
							className: "h-7 text-xs",
							children: "Verbinden"
						})]
					}, i))
				})]
			})
		]
	})] });
}
export { Einstellungen as component };
