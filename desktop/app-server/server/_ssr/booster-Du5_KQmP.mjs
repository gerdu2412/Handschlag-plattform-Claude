import { g as Outlet } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as useBetrieb } from "./auth-context-DOW6BsMq.mjs";
import { t as ModulGesperrt } from "./modul-gesperrt-IFTzyELO.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booster-Du5_KQmP.js
var import_jsx_runtime = require_jsx_runtime();
function BoosterLayout() {
	const { module } = useBetrieb();
	if (!module.includes("booster")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModulGesperrt, { modul: "booster" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {});
}
//#endregion
export { BoosterLayout as component };
