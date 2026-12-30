import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/buero.rechnungen-CB8xYByp.js
var $$splitComponentImporter = () => import("./buero.rechnungen-C1ALywK_.mjs");
var Route = createFileRoute("/buero/rechnungen")({
	validateSearch: (s) => typeof s["id"] === "string" ? { id: s["id"] } : {},
	head: () => ({ meta: [{ title: "Rechnungen – Feierabend-Garant" }, {
		name: "description",
		content: "Vom Baustellenbericht zum Rechnungsentwurf – mit Ampelsystem für Vollständigkeit."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
