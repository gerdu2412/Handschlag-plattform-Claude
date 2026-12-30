import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/buero.angebote-DqvoHxTj.js
var $$splitComponentImporter = () => import("./buero.angebote-C55QHX14.mjs");
var Route = createFileRoute("/buero/angebote")({
	validateSearch: (s) => typeof s["id"] === "string" ? { id: s["id"] } : {},
	head: () => ({ meta: [{ title: "Angebotsassistent – Feierabend-Garant" }, {
		name: "description",
		content: "Angebotsentwürfe aus Kundenanfragen prüfen, bearbeiten und freigeben."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
