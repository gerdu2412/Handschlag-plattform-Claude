//#region node_modules/.nitro/vite/services/ssr/assets/rollen-D8Rm791U.js
var rollenLabel = {
	administrator: "Administrator",
	geschaeftsfuehrer: "Geschäftsführer",
	buero: "Büro",
	bauleiter: "Bauleiter / Meister",
	monteur: "Monteur",
	verkauf: "Verkauf"
};
/** Rollen, die Einträge anderer sehen und Berichte freigeben dürfen. */
var LEITUNG = [
	"administrator",
	"geschaeftsfuehrer",
	"bauleiter"
];
function darfFreigeben(rolle) {
	return !!rolle && LEITUNG.includes(rolle);
}
//#endregion
export { rollenLabel as n, darfFreigeben as t };
