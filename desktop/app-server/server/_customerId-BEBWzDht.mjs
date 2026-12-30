import { _ as lazyRouteComponent, v as createFileRoute } from "./_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_customerId-BEBWzDht.js
var $$splitComponentImporter = () => import("./_customerId-pTkV7GhE.mjs");
var Route = createFileRoute("/kunden/$customerId")({
	head: () => ({ meta: [
		{ title: "Kundenakte | Handschlag mit KI" },
		{
			name: "description",
			content: "Kundenakte mit Stammdaten, Ansprechpartnern, Aufträgen, Angeboten und Historie."
		},
		{
			property: "og:title",
			content: "Kundenakte | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Alle Vorgänge eines Kunden auf einen Blick – mobil verfügbar."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
