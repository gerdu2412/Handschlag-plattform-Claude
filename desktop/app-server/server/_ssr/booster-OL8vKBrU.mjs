import { g as Outlet } from "../_libs/@tanstack/react-router+[...].mjs";
import { j as useBetrieb } from "./router-BnhyeSjW.mjs";
import { t as ModulGesperrt } from "./modul-gesperrt-CY7DGj7r.mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/booster-OL8vKBrU.js
var import_jsx_runtime = require_jsx_runtime();
function BoosterLayout() {
	const { module } = useBetrieb();
	if (!module.includes("booster")) return /* @__PURE__ */ import_jsx_runtime.jsx(ModulGesperrt, { modul: "booster" });
	return /* @__PURE__ */ import_jsx_runtime.jsx(Outlet, {});
}
export { BoosterLayout as component };
