import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/foto-BXJNpSwl.js
var $$splitComponentImporter = () => import("./foto-DCkLDmpy.mjs");
var Route = createFileRoute("/foto")({
	head: () => ({ meta: [
		{ title: "Foto aufnehmen | Handschlag mit KI" },
		{
			name: "description",
			content: "Baustellenfoto mit der Gerätekamera aufnehmen, automatisch mit Ersteller, Zeit und Standort versehen und einem Auftrag für den Bericht zuordnen."
		},
		{
			property: "og:title",
			content: "Foto aufnehmen | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Fotos direkt mit dem Gerät erfassen und dem Auftragsbericht zuordnen."
		}
	] }),
	validateSearch: (search) => ({ orderId: typeof search["orderId"] === "string" ? search["orderId"] : void 0 }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
