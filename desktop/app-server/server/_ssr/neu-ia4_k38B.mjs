import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/neu-ia4_k38B.js
var $$splitComponentImporter = () => import("./neu-Cv1xRtJp.mjs");
var Route = createFileRoute("/auftraege/neu")({
	validateSearch: (s) => typeof s["angebotId"] === "string" ? { angebotId: s["angebotId"] } : {},
	head: () => ({ meta: [{ title: "Neuer Auftrag | Handschlag mit KI" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
