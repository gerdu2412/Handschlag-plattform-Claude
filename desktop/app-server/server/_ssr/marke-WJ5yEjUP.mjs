import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as cn } from "./utils-Bl4ZjpoY.mjs";
import { n as useAuth } from "./auth-context-DOW6BsMq.mjs";
import { t as MODULE } from "./module-Brypq7fy.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/marke-WJ5yEjUP.js
var import_jsx_runtime = require_jsx_runtime();
/** Umschalter zwischen den freigeschalteten Modulen des Betriebs. */
function ModulSchalter({ aktiv, className }) {
	const { mitgliedschaft } = useAuth();
	const verfuegbar = MODULE.filter((m) => m.start !== null && mitgliedschaft?.module.includes(m.id));
	if (verfuegbar.length < 2) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		"aria-label": "Module",
		className: cn("flex items-center gap-1 rounded-full border border-border bg-card p-1", className),
		children: verfuegbar.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: m.start,
			className: cn("rounded-full px-3 py-1 text-xs font-semibold transition-colors", m.id === aktiv ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"),
			children: m.kurz
		}, m.id))
	});
}
var icon_default = "data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2064%2064'%20role='img'%20aria-label='Handschlag%20mit%20KI'%3e%3cdefs%3e%3clinearGradient%20id='g'%20x1='0'%20y1='0'%20x2='1'%20y2='1'%3e%3cstop%20offset='0'%20stop-color='%230D3B66'/%3e%3cstop%20offset='1'%20stop-color='%231565C0'/%3e%3c/linearGradient%3e%3c/defs%3e%3crect%20width='64'%20height='64'%20rx='14'%20fill='url(%23g)'/%3e%3c!--%20zwei%20ineinandergreifende%20Hände,%20stark%20vereinfacht%20--%3e%3cpath%20d='M10%2034%20L22%2024%20L31%2027%20L36%2024%20L54%2034'%20fill='none'%20stroke='%23fff'%20stroke-width='4'%20stroke-linecap='round'%20stroke-linejoin='round'/%3e%3cpath%20d='M22%2024%20L30%2033%20Q33%2036%2036%2033%20L40%2029'%20fill='none'%20stroke='%23fff'%20stroke-width='4'%20stroke-linecap='round'%20stroke-linejoin='round'/%3e%3cpath%20d='M27%2038%20L31%2042%20M32%2035%20L37%2040%20M37%2032%20L42%2037'%20stroke='%23fff'%20stroke-width='3.5'%20stroke-linecap='round'/%3e%3ccircle%20cx='50'%20cy='14'%20r='6'%20fill='%2343B02A'/%3e%3cpath%20d='M50%2010.5%20L51%2013%20L53.5%2014%20L51%2015%20L50%2017.5%20L49%2015%20L46.5%2014%20L49%2013%20Z'%20fill='%23fff'/%3e%3c/svg%3e";
var wortmarke_default = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAzMDAgNjQiIHJvbGU9ImltZyIgYXJpYS1sYWJlbD0iSGFuZHNjaGxhZyBtaXQgS0kiPgogIDxkZWZzPgogICAgPGxpbmVhckdyYWRpZW50IGlkPSJnIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzBEM0I2NiIvPgogICAgICA8c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMxNTY1QzAiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+CiAgPC9kZWZzPgogIDxyZWN0IHdpZHRoPSI2NCIgaGVpZ2h0PSI2NCIgcng9IjE0IiBmaWxsPSJ1cmwoI2cpIi8+CiAgPHBhdGggZD0iTTEwIDM0IEwyMiAyNCBMMzEgMjcgTDM2IDI0IEw1NCAzNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgogIDxwYXRoIGQ9Ik0yMiAyNCBMMzAgMzMgUTMzIDM2IDM2IDMzIEw0MCAyOSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgogIDxwYXRoIGQ9Ik0yNyAzOCBMMzEgNDIgTTMyIDM1IEwzNyA0MCBNMzcgMzIgTDQyIDM3IiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMy41IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KICA8Y2lyY2xlIGN4PSI1MCIgY3k9IjE0IiByPSI2IiBmaWxsPSIjNDNCMDJBIi8+CiAgPHBhdGggZD0iTTUwIDEwLjUgTDUxIDEzIEw1My41IDE0IEw1MSAxNSBMNTAgMTcuNSBMNDkgMTUgTDQ2LjUgMTQgTDQ5IDEzIFoiIGZpbGw9IiNmZmYiLz4KICA8dGV4dCB4PSI3OCIgeT0iMzIiIGZvbnQtZmFtaWx5PSJTZWdvZSBVSSwgSW50ZXIsIEFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjI1IiBmb250LXdlaWdodD0iODAwIiBmaWxsPSIjMEQzQjY2Ij5IYW5kc2NobGFnPC90ZXh0PgogIDx0ZXh0IHg9Ijc5IiB5PSI1NCIgZm9udC1mYW1pbHk9IlNlZ29lIFVJLCBJbnRlciwgQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTUiIGZvbnQtd2VpZ2h0PSI3MDAiIGxldHRlci1zcGFjaW5nPSIyIiBmaWxsPSIjNDNCMDJBIj5NSVQgS0k8L3RleHQ+Cjwvc3ZnPgo=";
var markeIcon = { url: icon_default };
var markeWortmarke = { url: wortmarke_default };
//#endregion
export { markeIcon as n, markeWortmarke as r, ModulSchalter as t };
