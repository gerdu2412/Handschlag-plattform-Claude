//#region node_modules/.nitro/vite/services/ssr/assets/auftrag-typen-Dv8_Fixm.js
var orderStatuses = [
	"Neu",
	"Geplant",
	"Unterwegs",
	"In Arbeit",
	"Abgeschlossen",
	"Abgerechnet"
];
function statusTone(status) {
	switch (status) {
		case "Neu": return "bg-info/15 text-info";
		case "Geplant": return "bg-muted text-muted-foreground";
		case "Unterwegs": return "bg-warning/20 text-warning";
		case "In Arbeit": return "bg-primary/15 text-primary";
		case "Abgeschlossen": return "bg-success/15 text-success";
		case "Abgerechnet": return "bg-accent/20 text-accent-foreground";
	}
}
//#endregion
export { statusTone as n, orderStatuses as t };
