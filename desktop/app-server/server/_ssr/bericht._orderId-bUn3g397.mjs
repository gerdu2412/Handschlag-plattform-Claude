import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/bericht._orderId-bUn3g397.js
var $$splitComponentImporter = () => import("./bericht._orderId-C_IUMaq_.mjs");
var Route = createFileRoute("/bericht/$orderId")({
	head: () => ({ meta: [
		{ title: "Automatischer Baustellenbericht | Handschlag mit KI" },
		{
			name: "description",
			content: "Die KI kombiniert Sprache, Material, Fotos und Zeiten zu einem fertigen Baustellenbericht mit PDF-, Word- und E-Mail-Export."
		},
		{
			property: "og:title",
			content: "Automatischer Baustellenbericht | Handschlag mit KI"
		},
		{
			property: "og:description",
			content: "Ein Klick, fertiger Bericht inklusive Fotodokumentation und Unterschrift."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
