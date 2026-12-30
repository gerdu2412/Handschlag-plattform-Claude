import { n as clsx } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/utils-Bl4ZjpoY.js
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
/** true für eine UUID (z. B. Auftrags-ID aus der Datenbank). */
function istUuid(v) {
	return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
}
//#endregion
export { istUuid as n, cn as t };
