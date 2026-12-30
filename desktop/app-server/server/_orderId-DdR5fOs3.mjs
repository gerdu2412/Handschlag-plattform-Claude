import { _ as lazyRouteComponent, v as createFileRoute } from "./_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_orderId-DdR5fOs3.js
var $$splitComponentImporter = () => import("./_orderId-DCKgMJ6c.mjs");
var Route = createFileRoute("/auftraege/$orderId")({
	head: () => ({ meta: [
		{ title: "Auftragsdetail | Handschlag mit KI" },
		{
			name: "description",
			content: "Auftrag mit Zeiten, Material, Fotos, Sprachprotokollen und automatischem KI-Baustellenbericht."
		},
		{
			property: "og:title",
			content: "Auftragsdetail | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Alle Baustellendaten eines Auftrags an einem Ort – inklusive KI-Bericht."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
