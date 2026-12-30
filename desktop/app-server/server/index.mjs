globalThis.__nitro_main__ = import.meta.url;
import { i as serve, r as NodeResponse } from "./_libs/h3-v2+rou3+srvx.mjs";
import { i as toEventHandler, n as defineHandler, o as HTTPError, r as defineLazyEventHandler, t as H3Core } from "./_libs/h3+rou3+srvx.mjs";
import { i as withoutTrailingSlash, n as joinURL, r as withLeadingSlash, t as decodePath } from "./_libs/ufo.mjs";
import { promises } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
// #nitro-vite-setup
function lazyService(loader) {
	let promise, mod;
	return { fetch(req) {
		if (mod) return mod.fetch(req);
		if (!promise) promise = loader().then((_mod) => mod = _mod.default || _mod);
		return promise.then((mod) => mod.fetch(req));
	} };
}
var services = { ["ssr"]: lazyService(() => import("./_ssr/ssr.mjs")) };
globalThis.__nitro_vite_envs__ = services;
// node_modules/nitro/dist/runtime/internal/route-rules.mjs
var headers = ((m) => function headersRouteRule(event) {
	for (const [key, value] of Object.entries(m.options || {})) event.res.headers.set(key, value);
});
// #nitro/virtual/public-assets-data
var public_assets_data_default = {
	"/favicon.png": {
		"type": "image/png",
		"etag": "\"e5c-ZFHBmVuXAP+5TZaqw3l7OJChxfk\"",
		"mtime": "2026-12-16T21:32:55.024Z",
		"size": 3676,
		"path": "../public/favicon.png"
	},
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"ae-hLVBrSrDdpIw3Xl0dJPRkupPepQ\"",
		"mtime": "2026-12-16T21:32:55.024Z",
		"size": 174,
		"path": "../public/robots.txt"
	},
	"/assets/app-shell-Bp19_fgJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"165f-00OWTjdF2rGFl5rZprFamIH13uo\"",
		"mtime": "2026-12-16T21:35:28.964Z",
		"size": 5727,
		"path": "../public/assets/app-shell-Bp19_fgJ.js"
	},
	"/assets/AppShell-C_N6HrdX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fe0-jIfzPdT6PoW79IpY6YhYQqohBJo\"",
		"mtime": "2026-12-16T21:35:28.962Z",
		"size": 4064,
		"path": "../public/assets/AppShell-C_N6HrdX.js"
	},
	"/assets/aufnahme-CuAmHk0f.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"38d6-o1mWPzbtk+MzDEx6i74Btvhcabk\"",
		"mtime": "2026-12-16T21:35:28.964Z",
		"size": 14550,
		"path": "../public/assets/aufnahme-CuAmHk0f.js"
	},
	"/assets/auftraege-Ci_DVru_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c08-AXjBFIaQ/9+9M4SHPDXNzF5FDMg\"",
		"mtime": "2026-12-16T21:35:28.964Z",
		"size": 3080,
		"path": "../public/assets/auftraege-Ci_DVru_.js"
	},
	"/assets/auftrag-typen-Cvm2mEZm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b4-a3yWPA+EPUHVN7FggnOSCq8bgtk\"",
		"mtime": "2026-12-16T21:35:28.964Z",
		"size": 436,
		"path": "../public/assets/auftrag-typen-Cvm2mEZm.js"
	},
	"/assets/BeforeAfter-CBny-mmD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"592-nKMmOxDRFA/9sZ6csD+BgxmAo0A\"",
		"mtime": "2026-12-16T21:35:28.962Z",
		"size": 1426,
		"path": "../public/assets/BeforeAfter-CBny-mmD.js"
	},
	"/assets/beispieldaten-hinweis-lf1fxjXr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"337-VRxniW1jOMF83AFhx+g0M9txlYA\"",
		"mtime": "2026-12-16T21:35:28.964Z",
		"size": 823,
		"path": "../public/assets/beispieldaten-hinweis-lf1fxjXr.js"
	},
	"/assets/bell-DNY66dZV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"117-rTYacH7/zpxNGC3O7ioJju/2AFY\"",
		"mtime": "2026-12-16T21:35:28.964Z",
		"size": 279,
		"path": "../public/assets/bell-DNY66dZV.js"
	},
	"/assets/bericht-M1NBBnOy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4f0-N4EuuiDeXeUGqSIVrC/t3Ni+HCw\"",
		"mtime": "2026-12-16T21:35:28.964Z",
		"size": 1264,
		"path": "../public/assets/bericht-M1NBBnOy.js"
	},
	"/assets/bericht._orderId-CEKD17Fq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1f46-xI8rtsNYZUlbkSOJL6ijM1ZbYgY\"",
		"mtime": "2026-12-16T21:35:28.964Z",
		"size": 8006,
		"path": "../public/assets/bericht._orderId-CEKD17Fq.js"
	},
	"/assets/booster-D9fjSJ6G.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"eb-SOteTE2xBEbhFpZEHayRY4p0Djo\"",
		"mtime": "2026-12-16T21:35:28.964Z",
		"size": 235,
		"path": "../public/assets/booster-D9fjSJ6G.js"
	},
	"/assets/booster.angebote-DXbqfK6V.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"868-iW/EMKw+s5EZsoCOsXiiJgpnD4A\"",
		"mtime": "2026-12-16T21:35:28.966Z",
		"size": 2152,
		"path": "../public/assets/booster.angebote-DXbqfK6V.js"
	},
	"/assets/booster.auswertung-C-nYaMdE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"bd8-SvtJ3IcRsHhAoKs9FURROj0DMvA\"",
		"mtime": "2026-12-16T21:35:28.964Z",
		"size": 3032,
		"path": "../public/assets/booster.auswertung-C-nYaMdE.js"
	},
	"/assets/booster.einstellungen-86aJo2SC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"112f-t6hpQeqylsIVLRkTH5wkNG0YOI0\"",
		"mtime": "2026-12-16T21:35:28.966Z",
		"size": 4399,
		"path": "../public/assets/booster.einstellungen-86aJo2SC.js"
	},
	"/assets/booster.ideen-BLumD2Uo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2d96-I1IePF3w3agSUoVf1jngr+Q3Qmk\"",
		"mtime": "2026-12-16T21:35:28.966Z",
		"size": 11670,
		"path": "../public/assets/booster.ideen-BLumD2Uo.js"
	},
	"/assets/booster.index-Dkk47qW9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1908-Hyu/taEXgU5Sb3+dmkDYv19AhZw\"",
		"mtime": "2026-12-16T21:35:28.966Z",
		"size": 6408,
		"path": "../public/assets/booster.index-Dkk47qW9.js"
	},
	"/assets/booster.kunden-Bngx-YRv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ac9-erNRzITmiQFofvu3ESZ4Tn2qylQ\"",
		"mtime": "2026-12-16T21:35:28.966Z",
		"size": 2761,
		"path": "../public/assets/booster.kunden-Bngx-YRv.js"
	},
	"/assets/booster.praesentation._id-jd5Rmezs.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"964-tLm9WEBqSeM+pXWJtj8EnrWcMiU\"",
		"mtime": "2026-12-16T21:35:28.966Z",
		"size": 2404,
		"path": "../public/assets/booster.praesentation._id-jd5Rmezs.js"
	},
	"/assets/booster.projekte.index-7XDoAAaE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"73b-fvEKtm0Sn8Z2h3vzR1h9Tb1XLFo\"",
		"mtime": "2026-12-16T21:35:28.966Z",
		"size": 1851,
		"path": "../public/assets/booster.projekte.index-7XDoAAaE.js"
	},
	"/assets/booster.projekte.neu-CDu4svmh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"aba-JndD94HztRfbMQISXH0+qfuAYbk\"",
		"mtime": "2026-12-16T21:35:28.966Z",
		"size": 2746,
		"path": "../public/assets/booster.projekte.neu-CDu4svmh.js"
	},
	"/assets/booster.projekte._id-BwxP3zev.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2fbe-De+SxYNMXKnKfNW9SssyNgBeG80\"",
		"mtime": "2026-12-16T21:35:28.966Z",
		"size": 12222,
		"path": "../public/assets/booster.projekte._id-BwxP3zev.js"
	},
	"/assets/booster.visualisierungen-j08XJmW5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"40a5-mtcx9xwsktiWP6EibFy08FsGV5A\"",
		"mtime": "2026-12-16T21:35:28.966Z",
		"size": 16549,
		"path": "../public/assets/booster.visualisierungen-j08XJmW5.js"
	},
	"/assets/bot-C-gnQrrV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13d-RFu3xxPfBuB7hSBRtwUJfDhw9nw\"",
		"mtime": "2026-12-16T21:35:28.966Z",
		"size": 317,
		"path": "../public/assets/bot-C-gnQrrV.js"
	},
	"/assets/buero-aufgaben-Blc7IP1E.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"58-SkOtNqhWC6idg/KAYCDPxiy1XkQ\"",
		"mtime": "2026-12-16T21:35:28.966Z",
		"size": 88,
		"path": "../public/assets/buero-aufgaben-Blc7IP1E.js"
	},
	"/assets/buero-BqAZiBW0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9a13-1eaIXT2gnxPbxKuZ8Bgq+lmdYVA\"",
		"mtime": "2026-12-16T21:35:28.968Z",
		"size": 39443,
		"path": "../public/assets/buero-BqAZiBW0.js"
	},
	"/assets/buero.anfragen-ZUwg7YTx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"57e9-GhOzOVuUN090AxosH+HZ5yYRv98\"",
		"mtime": "2026-12-16T21:35:28.968Z",
		"size": 22505,
		"path": "../public/assets/buero.anfragen-ZUwg7YTx.js"
	},
	"/assets/buero.angebote-Br7vmbfv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1723-busJdMJj74GL9dPjpLGOFcwS1Cc\"",
		"mtime": "2026-12-16T21:35:28.968Z",
		"size": 5923,
		"path": "../public/assets/buero.angebote-Br7vmbfv.js"
	},
	"/assets/buero.dashboard-Dgt-sn0r.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"19a2-bgHj1wNGH1uhGURCS/nGr0vS650\"",
		"mtime": "2026-12-16T21:35:28.968Z",
		"size": 6562,
		"path": "../public/assets/buero.dashboard-Dgt-sn0r.js"
	},
	"/assets/buero.dokumente-DvuPbXcT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"122c-WlDcBOX+ffCmpOo4LfUlebYQRyg\"",
		"mtime": "2026-12-16T21:35:28.968Z",
		"size": 4652,
		"path": "../public/assets/buero.dokumente-DvuPbXcT.js"
	},
	"/assets/buero.einstellungen-ba22I6Dn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a223-GlMM493GgRLFPeQlhQFNyTpOaVA\"",
		"mtime": "2026-12-16T21:35:28.968Z",
		"size": 41507,
		"path": "../public/assets/buero.einstellungen-ba22I6Dn.js"
	},
	"/assets/buero.auswertungen--nE3Kqjl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"62503-8k0ZYk9z91hCSXFNeLD4D5uTL94\"",
		"mtime": "2026-12-16T21:35:28.968Z",
		"size": 402691,
		"path": "../public/assets/buero.auswertungen--nE3Kqjl.js"
	},
	"/assets/buero.rechnungen-BHU25OnR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2ab7-umz+rexAtDCUxFAPXIZuR5Gogrs\"",
		"mtime": "2026-12-16T21:35:28.968Z",
		"size": 10935,
		"path": "../public/assets/buero.rechnungen-BHU25OnR.js"
	},
	"/assets/buero.termine-CTBEZjil.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ba2-0+41ANylvPuphLt2hk2rDimQJYI\"",
		"mtime": "2026-12-16T21:35:28.968Z",
		"size": 7074,
		"path": "../public/assets/buero.termine-CTBEZjil.js"
	},
	"/assets/building-2-DLN6Tzq-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"174-uTzxl6cM/3Alg2MbJLgt1Xrb3x8\"",
		"mtime": "2026-12-16T21:35:28.970Z",
		"size": 372,
		"path": "../public/assets/building-2-DLN6Tzq-.js"
	},
	"/assets/button-DEn_armU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"141e-cO+8PK0Ldt7qoHLhIOVU2dz3vgI\"",
		"mtime": "2026-12-16T21:35:28.968Z",
		"size": 5150,
		"path": "../public/assets/button-DEn_armU.js"
	},
	"/assets/calendar-days-soSEzM5y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e3-nq9lTPBqn1dM6XVmt3o1ZJ9suYk\"",
		"mtime": "2026-12-16T21:35:28.970Z",
		"size": 483,
		"path": "../public/assets/calendar-days-soSEzM5y.js"
	},
	"/assets/camera-DSWn7E9O.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"145-i9c9qSVVsLPJuauUI1+XRzwbV74\"",
		"mtime": "2026-12-16T21:35:28.970Z",
		"size": 325,
		"path": "../public/assets/camera-DSWn7E9O.js"
	},
	"/assets/card-tNtsYvDj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"44b-5BLZH4rg63BisYfTB8wBHzMzx7c\"",
		"mtime": "2026-12-16T21:35:28.970Z",
		"size": 1099,
		"path": "../public/assets/card-tNtsYvDj.js"
	},
	"/assets/check-BPjFMwD9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"71-Tl8RxPP05IOF2mr1/dS6MdSk2BE\"",
		"mtime": "2026-12-16T21:35:28.970Z",
		"size": 113,
		"path": "../public/assets/check-BPjFMwD9.js"
	},
	"/assets/chevron-right-CZTAmn9y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"77-aIzzMaG0JmtBPPnmNuu4ukuR6/U\"",
		"mtime": "2026-12-16T21:35:28.970Z",
		"size": 119,
		"path": "../public/assets/chevron-right-CZTAmn9y.js"
	},
	"/assets/circle-check-yLQS2Vqo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a7-GeV8VI02ERO0+2BpDXqD5CeVhJA\"",
		"mtime": "2026-12-16T21:35:28.970Z",
		"size": 167,
		"path": "../public/assets/circle-check-yLQS2Vqo.js"
	},
	"/assets/client-CAlOPDo0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c83-bMWtRigoB+i6i3P/KIiARcaWfWM\"",
		"mtime": "2026-12-16T21:35:28.970Z",
		"size": 3203,
		"path": "../public/assets/client-CAlOPDo0.js"
	},
	"/assets/clipboard-list-BL5XeG-Q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"190-yOPL26RgePruEqZGiB5N70tLJjI\"",
		"mtime": "2026-12-16T21:35:28.970Z",
		"size": 400,
		"path": "../public/assets/clipboard-list-BL5XeG-Q.js"
	},
	"/assets/clock-wGz3l1_2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9e-v3sHZ7N3AHZAuKxHGA8H673Wjds\"",
		"mtime": "2026-12-16T21:35:28.972Z",
		"size": 158,
		"path": "../public/assets/clock-wGz3l1_2.js"
	},
	"/assets/Combination-7pkhfw3h.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e018-URw+taAqZ/FVxPGMCNqo91SGL3M\"",
		"mtime": "2026-12-16T21:35:28.962Z",
		"size": 57368,
		"path": "../public/assets/Combination-7pkhfw3h.js"
	},
	"/assets/data-RFzvzd8E.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10ee-Tcx4YQh5vaT/t819bf215HCc3zU\"",
		"mtime": "2026-12-16T21:35:28.970Z",
		"size": 4334,
		"path": "../public/assets/data-RFzvzd8E.js"
	},
	"/assets/details-Cg4cdlmx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dc8-hTCvg9VXOt+xPb+XyZjKME7ZHqI\"",
		"mtime": "2026-12-16T21:35:28.972Z",
		"size": 3528,
		"path": "../public/assets/details-Cg4cdlmx.js"
	},
	"/assets/dist-Biuz-_lP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"915-zwCDkfgA55l4QJdmuByQLecvWl4\"",
		"mtime": "2026-12-16T21:35:28.972Z",
		"size": 2325,
		"path": "../public/assets/dist-Biuz-_lP.js"
	},
	"/assets/einrichtung-lC9glhyS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b44-q6nmZVrZ0cyFalsH2La9g2VKhoM\"",
		"mtime": "2026-12-16T21:35:28.972Z",
		"size": 2884,
		"path": "../public/assets/einrichtung-lC9glhyS.js"
	},
	"/assets/external-link-DfTapkz5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f0-SmYyFkzOdP8jq45lpSq1TUOxK4E\"",
		"mtime": "2026-12-16T21:35:28.972Z",
		"size": 240,
		"path": "../public/assets/external-link-DfTapkz5.js"
	},
	"/assets/file-down-CFu98ceO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"158-yLHerGyRbQ2HwtA9caO2/3zLyqo\"",
		"mtime": "2026-12-16T21:35:28.972Z",
		"size": 344,
		"path": "../public/assets/file-down-CFu98ceO.js"
	},
	"/assets/file-text-BWhuPFUc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"176-wrbOwqmrgeZrvx5Y7jvbO1A1JTk\"",
		"mtime": "2026-12-16T21:35:28.972Z",
		"size": 374,
		"path": "../public/assets/file-text-BWhuPFUc.js"
	},
	"/assets/folder-open-xnxsmQwQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"119-uTe16zm99SDfDc8DojvCnGBwGGE\"",
		"mtime": "2026-12-16T21:35:28.972Z",
		"size": 281,
		"path": "../public/assets/folder-open-xnxsmQwQ.js"
	},
	"/assets/foto-DGEn9-0Q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1756-Fk86SMLzmcOfn+1656Puz9FxAI4\"",
		"mtime": "2026-12-16T21:35:28.972Z",
		"size": 5974,
		"path": "../public/assets/foto-DGEn9-0Q.js"
	},
	"/assets/inbox-sZ9pAVZH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"113-Uc2WYoyMLDedKmejQvbC5qacCww\"",
		"mtime": "2026-12-16T21:35:28.972Z",
		"size": 275,
		"path": "../public/assets/inbox-sZ9pAVZH.js"
	},
	"/assets/input-fTqQi2fH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"243-F09AMoS8e8nSL5FIfHnEP2ON68I\"",
		"mtime": "2026-12-16T21:35:28.972Z",
		"size": 579,
		"path": "../public/assets/input-fTqQi2fH.js"
	},
	"/assets/ki-D3D5Wq9g.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c1b-i+5a6p/cgLvea/E/zyrnmzxGixE\"",
		"mtime": "2026-12-16T21:35:28.974Z",
		"size": 3099,
		"path": "../public/assets/ki-D3D5Wq9g.js"
	},
	"/assets/kunden-3MI_QfYL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ca4-jzbrXAh0f30y3Oe2wuqDAh1xnaU\"",
		"mtime": "2026-12-16T21:35:28.972Z",
		"size": 3236,
		"path": "../public/assets/kunden-3MI_QfYL.js"
	},
	"/assets/login-DMTUd3h_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d2a-hmYGImADzivs1VrbUZyxLB10KhQ\"",
		"mtime": "2026-12-16T21:35:28.974Z",
		"size": 3370,
		"path": "../public/assets/login-DMTUd3h_.js"
	},
	"/assets/mail-DZDd1kVI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ca-673b1h1TItLlDuBpBqTiqc+jdLE\"",
		"mtime": "2026-12-16T21:35:28.974Z",
		"size": 202,
		"path": "../public/assets/mail-DZDd1kVI.js"
	},
	"/assets/map-pin-6PzDwCHs.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f8-Yz8EXWnAHt+dVsItOH3HNxINHwc\"",
		"mtime": "2026-12-16T21:35:28.974Z",
		"size": 248,
		"path": "../public/assets/map-pin-6PzDwCHs.js"
	},
	"/assets/material-catalog-CoxoRaIt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"897-eZK5mCqDtiEq++I+4kcDF7CUaog\"",
		"mtime": "2026-12-16T21:35:28.974Z",
		"size": 2199,
		"path": "../public/assets/material-catalog-CoxoRaIt.js"
	},
	"/assets/marke-Dkfxir9m.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d7f-5MlzWfqjwYa99/Nymik1wtd/QX0\"",
		"mtime": "2026-12-16T21:35:28.974Z",
		"size": 3455,
		"path": "../public/assets/marke-Dkfxir9m.js"
	},
	"/assets/material-MM0cpRYF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1368-aH6ha412f5kEU/4FzQOuFlYIoAE\"",
		"mtime": "2026-12-16T21:35:28.974Z",
		"size": 4968,
		"path": "../public/assets/material-MM0cpRYF.js"
	},
	"/assets/materialabfrage-DGSk7yLS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15fb-5EZ99Zp4dXGDMgznt1nbY75jArU\"",
		"mtime": "2026-12-16T21:35:28.974Z",
		"size": 5627,
		"path": "../public/assets/materialabfrage-DGSk7yLS.js"
	},
	"/assets/materialbedarf-BwNm7kBi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d2e-45w3+4lLipId+F+wY1M3AlKnVfY\"",
		"mtime": "2026-12-16T21:35:28.974Z",
		"size": 3374,
		"path": "../public/assets/materialbedarf-BwNm7kBi.js"
	},
	"/assets/mock-CoXL_5NA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1158-++mvRpFfd0nXK0Uky4nUDQnnd8o\"",
		"mtime": "2026-12-16T21:35:28.976Z",
		"size": 4440,
		"path": "../public/assets/mock-CoXL_5NA.js"
	},
	"/assets/modul-gesperrt-DTH5_xXJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"689-tS9YJduqAj0dRvMSS/uhHCv3CQo\"",
		"mtime": "2026-12-16T21:35:28.974Z",
		"size": 1673,
		"path": "../public/assets/modul-gesperrt-DTH5_xXJ.js"
	},
	"/assets/module-CY_ybSvO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e2-6A6M3DBjbjs6ZPkarUpa1/3TiTk\"",
		"mtime": "2026-12-16T21:35:28.976Z",
		"size": 226,
		"path": "../public/assets/module-CY_ybSvO.js"
	},
	"/assets/montserrat-cyrillic-400-normal-BPq32Q8K.woff2": {
		"type": "font/woff2",
		"etag": "\"2ae4-BAOUDCqvFuM47p0Uw8GWesFDo5g\"",
		"mtime": "2026-12-16T21:35:28.979Z",
		"size": 10980,
		"path": "../public/assets/montserrat-cyrillic-400-normal-BPq32Q8K.woff2"
	},
	"/assets/montserrat-cyrillic-400-normal-jEs4Tk-Z.woff": {
		"type": "font/woff",
		"etag": "\"2aa0-Z5Dd4CcdfweMa4/BshRRz7wl3kg\"",
		"mtime": "2026-12-16T21:35:28.979Z",
		"size": 10912,
		"path": "../public/assets/montserrat-cyrillic-400-normal-jEs4Tk-Z.woff"
	},
	"/assets/montserrat-cyrillic-500-normal-CyGtXmN9.woff": {
		"type": "font/woff",
		"etag": "\"2af0-k+dqLgaPs9+hQxDsXew1F8yLIBs\"",
		"mtime": "2026-12-16T21:35:28.981Z",
		"size": 10992,
		"path": "../public/assets/montserrat-cyrillic-500-normal-CyGtXmN9.woff"
	},
	"/assets/index-4qPOzf1B.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b00ba-5EZAJr62MkljIUn38g3UI8eeXwc\"",
		"mtime": "2026-12-16T21:35:28.962Z",
		"size": 721082,
		"path": "../public/assets/index-4qPOzf1B.js"
	},
	"/assets/montserrat-cyrillic-500-normal-T0SG181k.woff2": {
		"type": "font/woff2",
		"etag": "\"2b78-qz8VZy8qXF/Z1WRzI/ZnkyhDTA4\"",
		"mtime": "2026-12-16T21:35:28.979Z",
		"size": 11128,
		"path": "../public/assets/montserrat-cyrillic-500-normal-T0SG181k.woff2"
	},
	"/assets/montserrat-cyrillic-600-normal-CQEPC0hM.woff2": {
		"type": "font/woff2",
		"etag": "\"2b70-SId8mdxdiQUnXly44kdhDbK6c+8\"",
		"mtime": "2026-12-16T21:35:28.981Z",
		"size": 11120,
		"path": "../public/assets/montserrat-cyrillic-600-normal-CQEPC0hM.woff2"
	},
	"/assets/montserrat-cyrillic-600-normal-DUglwBrH.woff": {
		"type": "font/woff",
		"etag": "\"2ae0-qQqMEDfeobRRd4dM9wbK4VL7w3Y\"",
		"mtime": "2026-12-16T21:35:28.981Z",
		"size": 10976,
		"path": "../public/assets/montserrat-cyrillic-600-normal-DUglwBrH.woff"
	},
	"/assets/montserrat-cyrillic-700-normal-BvLYcGP1.woff": {
		"type": "font/woff",
		"etag": "\"2ab0-nVoqBHXGPFIa5v3aixeV9DdG6KA\"",
		"mtime": "2026-12-16T21:35:28.981Z",
		"size": 10928,
		"path": "../public/assets/montserrat-cyrillic-700-normal-BvLYcGP1.woff"
	},
	"/assets/montserrat-cyrillic-700-normal-D-Pqjtdp.woff2": {
		"type": "font/woff2",
		"etag": "\"2b98-p7Wwl3faGZ2QXba+O5jbex2or6M\"",
		"mtime": "2026-12-16T21:35:28.981Z",
		"size": 11160,
		"path": "../public/assets/montserrat-cyrillic-700-normal-D-Pqjtdp.woff2"
	},
	"/assets/montserrat-cyrillic-800-normal-B_mUCQ9O.woff": {
		"type": "font/woff",
		"etag": "\"2aac-7s99+We+SAdq7pXdZdIHiicwNB0\"",
		"mtime": "2026-12-16T21:35:28.981Z",
		"size": 10924,
		"path": "../public/assets/montserrat-cyrillic-800-normal-B_mUCQ9O.woff"
	},
	"/assets/montserrat-cyrillic-800-normal-DDmpGQGC.woff2": {
		"type": "font/woff2",
		"etag": "\"2bac-aytWJrStZ8Ryj6aPSag18W+PhtI\"",
		"mtime": "2026-12-16T21:35:28.981Z",
		"size": 11180,
		"path": "../public/assets/montserrat-cyrillic-800-normal-DDmpGQGC.woff2"
	},
	"/assets/montserrat-cyrillic-ext-400-normal-DRPPeomZ.woff": {
		"type": "font/woff",
		"etag": "\"2f38-O6SkN8RSgqnwHWUPMg8Y7T+khto\"",
		"mtime": "2026-12-16T21:35:28.981Z",
		"size": 12088,
		"path": "../public/assets/montserrat-cyrillic-ext-400-normal-DRPPeomZ.woff"
	},
	"/assets/montserrat-cyrillic-ext-400-normal-Xqov12YL.woff2": {
		"type": "font/woff2",
		"etag": "\"2ea4-WlWiYHEMXHyDDquS78xsBx7D7WQ\"",
		"mtime": "2026-12-16T21:35:28.981Z",
		"size": 11940,
		"path": "../public/assets/montserrat-cyrillic-ext-400-normal-Xqov12YL.woff2"
	},
	"/assets/montserrat-cyrillic-ext-500-normal-11xBT7e1.woff2": {
		"type": "font/woff2",
		"etag": "\"2eb4-nMEdFo08Jd6+Kr2eyVzd+YPGEHM\"",
		"mtime": "2026-12-16T21:35:28.983Z",
		"size": 11956,
		"path": "../public/assets/montserrat-cyrillic-ext-500-normal-11xBT7e1.woff2"
	},
	"/assets/montserrat-cyrillic-ext-500-normal-DOzfAZ45.woff": {
		"type": "font/woff",
		"etag": "\"2f18-pA1naGUmU89UHCfYGGeYyYMUN6s\"",
		"mtime": "2026-12-16T21:35:28.981Z",
		"size": 12056,
		"path": "../public/assets/montserrat-cyrillic-ext-500-normal-DOzfAZ45.woff"
	},
	"/assets/montserrat-cyrillic-ext-600-normal-BtBW-rpm.woff2": {
		"type": "font/woff2",
		"etag": "\"2f1c-8klix5SRWaO+tPKB/v43s6udJvc\"",
		"mtime": "2026-12-16T21:35:28.983Z",
		"size": 12060,
		"path": "../public/assets/montserrat-cyrillic-ext-600-normal-BtBW-rpm.woff2"
	},
	"/assets/montserrat-cyrillic-ext-600-normal-wReYPmz2.woff": {
		"type": "font/woff",
		"etag": "\"2f34-PPGmoElPFNdJyRVuelykBT5kZLI\"",
		"mtime": "2026-12-16T21:35:28.983Z",
		"size": 12084,
		"path": "../public/assets/montserrat-cyrillic-ext-600-normal-wReYPmz2.woff"
	},
	"/assets/montserrat-cyrillic-ext-700-normal-D-Mk2xRJ.woff": {
		"type": "font/woff",
		"etag": "\"2f2c-fzxCojsVlnue/J8ctghrSN3rf6g\"",
		"mtime": "2026-12-16T21:35:28.984Z",
		"size": 12076,
		"path": "../public/assets/montserrat-cyrillic-ext-700-normal-D-Mk2xRJ.woff"
	},
	"/assets/montserrat-cyrillic-ext-700-normal-MyDreaeu.woff2": {
		"type": "font/woff2",
		"etag": "\"2f1c-DHRdoXReqprKnUPWqLAD1httwfY\"",
		"mtime": "2026-12-16T21:35:28.983Z",
		"size": 12060,
		"path": "../public/assets/montserrat-cyrillic-ext-700-normal-MyDreaeu.woff2"
	},
	"/assets/montserrat-cyrillic-ext-800-normal-GOAQXnVZ.woff2": {
		"type": "font/woff2",
		"etag": "\"2f70-ID/hnxaPdISmbUXfnmVGyxKpHD0\"",
		"mtime": "2026-12-16T21:35:28.984Z",
		"size": 12144,
		"path": "../public/assets/montserrat-cyrillic-ext-800-normal-GOAQXnVZ.woff2"
	},
	"/assets/montserrat-cyrillic-ext-800-normal-mB3PmEeV.woff": {
		"type": "font/woff",
		"etag": "\"2f04-xe+crpUVyzP7ZboqKuus9MZ81+w\"",
		"mtime": "2026-12-16T21:35:28.984Z",
		"size": 12036,
		"path": "../public/assets/montserrat-cyrillic-ext-800-normal-mB3PmEeV.woff"
	},
	"/assets/montserrat-latin-400-normal-BLhwKU8k.woff2": {
		"type": "font/woff2",
		"etag": "\"495c-biZYrXPdoYPU+il5gJpzoMKdIck\"",
		"mtime": "2026-12-16T21:35:28.984Z",
		"size": 18780,
		"path": "../public/assets/montserrat-latin-400-normal-BLhwKU8k.woff2"
	},
	"/assets/montserrat-latin-400-normal-xItZbAXg.woff": {
		"type": "font/woff",
		"etag": "\"50a8-4bK85GhNQnM5K12kKDNIgaj5/L8\"",
		"mtime": "2026-12-16T21:35:28.984Z",
		"size": 20648,
		"path": "../public/assets/montserrat-latin-400-normal-xItZbAXg.woff"
	},
	"/assets/montserrat-latin-500-normal-Dok2oTci.woff": {
		"type": "font/woff",
		"etag": "\"5080-+tRWsyrnbL9nm4qZf8QadJwzQoc\"",
		"mtime": "2026-12-16T21:35:28.984Z",
		"size": 20608,
		"path": "../public/assets/montserrat-latin-500-normal-Dok2oTci.woff"
	},
	"/assets/montserrat-latin-500-normal-DRFEGfly.woff2": {
		"type": "font/woff2",
		"etag": "\"493c-EqfYHZNuWKtddyiBAPpEfoEyEgE\"",
		"mtime": "2026-12-16T21:35:28.985Z",
		"size": 18748,
		"path": "../public/assets/montserrat-latin-500-normal-DRFEGfly.woff2"
	},
	"/assets/montserrat-latin-600-normal-CdhFl4lI.woff": {
		"type": "font/woff",
		"etag": "\"5044-WGMKb2HDOrtug05bR828KXBPdmk\"",
		"mtime": "2026-12-16T21:35:28.986Z",
		"size": 20548,
		"path": "../public/assets/montserrat-latin-600-normal-CdhFl4lI.woff"
	},
	"/assets/montserrat-latin-600-normal-UVxSCcoG.woff2": {
		"type": "font/woff2",
		"etag": "\"4900-pPZKuKD6IaC1RRHFZpX9X1KzhMA\"",
		"mtime": "2026-12-16T21:35:28.984Z",
		"size": 18688,
		"path": "../public/assets/montserrat-latin-600-normal-UVxSCcoG.woff2"
	},
	"/assets/montserrat-latin-700-normal-BdjcYUrC.woff2": {
		"type": "font/woff2",
		"etag": "\"4988-rl2hXWaG6Hb2HUuUr3afIuZcBtU\"",
		"mtime": "2026-12-16T21:35:28.985Z",
		"size": 18824,
		"path": "../public/assets/montserrat-latin-700-normal-BdjcYUrC.woff2"
	},
	"/assets/montserrat-latin-700-normal-BWkrl476.woff": {
		"type": "font/woff",
		"etag": "\"50c0-DktVomtjpC2PDGnVYGRbb+EI2bE\"",
		"mtime": "2026-12-16T21:35:28.986Z",
		"size": 20672,
		"path": "../public/assets/montserrat-latin-700-normal-BWkrl476.woff"
	},
	"/assets/montserrat-latin-800-normal-axpkC1rd.woff2": {
		"type": "font/woff2",
		"etag": "\"4a44-ojeJahNRvgCRJeifjfE5CqSRI84\"",
		"mtime": "2026-12-16T21:35:28.986Z",
		"size": 19012,
		"path": "../public/assets/montserrat-latin-800-normal-axpkC1rd.woff2"
	},
	"/assets/montserrat-latin-800-normal-C3dfDxXV.woff": {
		"type": "font/woff",
		"etag": "\"50b4-uRo3NZ5JIaEhtYE4Yb5oy2BTW0U\"",
		"mtime": "2026-12-16T21:35:28.986Z",
		"size": 20660,
		"path": "../public/assets/montserrat-latin-800-normal-C3dfDxXV.woff"
	},
	"/assets/montserrat-latin-ext-400-normal-B8bwfy6Y.woff2": {
		"type": "font/woff2",
		"etag": "\"7e10-eO4GIuWdJO3Qzx83tdrueZyrsw0\"",
		"mtime": "2026-12-16T21:35:28.986Z",
		"size": 32272,
		"path": "../public/assets/montserrat-latin-ext-400-normal-B8bwfy6Y.woff2"
	},
	"/assets/montserrat-latin-ext-400-normal-BffdBkAA.woff": {
		"type": "font/woff",
		"etag": "\"9db0-YYQZiWs0IVmpOZtRXUQyAJz5qHw\"",
		"mtime": "2026-12-16T21:35:28.986Z",
		"size": 40368,
		"path": "../public/assets/montserrat-latin-ext-400-normal-BffdBkAA.woff"
	},
	"/assets/montserrat-latin-ext-500-normal-BKtbrd6n.woff2": {
		"type": "font/woff2",
		"etag": "\"7e24-+aenROc8tolF/9Adl5veC+30PtU\"",
		"mtime": "2026-12-16T21:35:28.987Z",
		"size": 32292,
		"path": "../public/assets/montserrat-latin-ext-500-normal-BKtbrd6n.woff2"
	},
	"/assets/montserrat-latin-ext-500-normal-DWPqqZgs.woff": {
		"type": "font/woff",
		"etag": "\"9dc8-50eLFvp/2VoCZU4I0+LJqIRZ2rQ\"",
		"mtime": "2026-12-16T21:35:28.986Z",
		"size": 40392,
		"path": "../public/assets/montserrat-latin-ext-500-normal-DWPqqZgs.woff"
	},
	"/assets/montserrat-latin-ext-600-normal-CSDhkhgS.woff": {
		"type": "font/woff",
		"etag": "\"a04c-IsrrKLlU9grx3BxFBVIcMRoBuj8\"",
		"mtime": "2026-12-16T21:35:28.988Z",
		"size": 41036,
		"path": "../public/assets/montserrat-latin-ext-600-normal-CSDhkhgS.woff"
	},
	"/assets/montserrat-latin-ext-600-normal-DSkTqI9L.woff2": {
		"type": "font/woff2",
		"etag": "\"81a8-h8khaqgR1tELXsgp2Jd8N31OpmI\"",
		"mtime": "2026-12-16T21:35:28.987Z",
		"size": 33192,
		"path": "../public/assets/montserrat-latin-ext-600-normal-DSkTqI9L.woff2"
	},
	"/assets/montserrat-latin-ext-700-normal-BOP2Nhf0.woff2": {
		"type": "font/woff2",
		"etag": "\"82fc-XDvrsjcht7SienQdg6KQtQ7MvtQ\"",
		"mtime": "2026-12-16T21:35:28.988Z",
		"size": 33532,
		"path": "../public/assets/montserrat-latin-ext-700-normal-BOP2Nhf0.woff2"
	},
	"/assets/montserrat-latin-ext-700-normal-DdDFr05Z.woff": {
		"type": "font/woff",
		"etag": "\"a180-4GCSOKJxAO807BD61P/CFS6eQ24\"",
		"mtime": "2026-12-16T21:35:28.987Z",
		"size": 41344,
		"path": "../public/assets/montserrat-latin-ext-700-normal-DdDFr05Z.woff"
	},
	"/assets/montserrat-latin-ext-800-normal-BBvmbyWk.woff2": {
		"type": "font/woff2",
		"etag": "\"8358-Dtm32m4H0rLs1yguaX8xBcmGBPY\"",
		"mtime": "2026-12-16T21:35:28.988Z",
		"size": 33624,
		"path": "../public/assets/montserrat-latin-ext-800-normal-BBvmbyWk.woff2"
	},
	"/assets/montserrat-latin-ext-800-normal-Wjq_OapB.woff": {
		"type": "font/woff",
		"etag": "\"a2d8-11gB1q/yepBXR1jVgyF9IRF28Ns\"",
		"mtime": "2026-12-16T21:35:28.988Z",
		"size": 41688,
		"path": "../public/assets/montserrat-latin-ext-800-normal-Wjq_OapB.woff"
	},
	"/assets/montserrat-vietnamese-400-normal-BeEscFYY.woff": {
		"type": "font/woff",
		"etag": "\"1c64-+sedllZNX0cqVuahrDnrdA+h4yU\"",
		"mtime": "2026-12-16T21:35:28.988Z",
		"size": 7268,
		"path": "../public/assets/montserrat-vietnamese-400-normal-BeEscFYY.woff"
	},
	"/assets/montserrat-vietnamese-400-normal-D4oHqQTd.woff2": {
		"type": "font/woff2",
		"etag": "\"1ed8-/6k5KsO2vKu/Gi3n605RziFEg/c\"",
		"mtime": "2026-12-16T21:35:28.988Z",
		"size": 7896,
		"path": "../public/assets/montserrat-vietnamese-400-normal-D4oHqQTd.woff2"
	},
	"/assets/montserrat-vietnamese-500-normal-DpeZlV_K.woff": {
		"type": "font/woff",
		"etag": "\"1c50-1AzSm/m8pywgIJN445wfJa9/ZAk\"",
		"mtime": "2026-12-16T21:35:28.989Z",
		"size": 7248,
		"path": "../public/assets/montserrat-vietnamese-500-normal-DpeZlV_K.woff"
	},
	"/assets/montserrat-vietnamese-500-normal-NT-t8RG1.woff2": {
		"type": "font/woff2",
		"etag": "\"1ec0-Y5d1Mc83yHFd51ljQKY+KMuS1lU\"",
		"mtime": "2026-12-16T21:35:28.988Z",
		"size": 7872,
		"path": "../public/assets/montserrat-vietnamese-500-normal-NT-t8RG1.woff2"
	},
	"/assets/montserrat-vietnamese-600-normal-DKe6qT_E.woff2": {
		"type": "font/woff2",
		"etag": "\"1ee0-Sds0N5g8wgAdC4lYpM/pd9Xxw2s\"",
		"mtime": "2026-12-16T21:35:28.990Z",
		"size": 7904,
		"path": "../public/assets/montserrat-vietnamese-600-normal-DKe6qT_E.woff2"
	},
	"/assets/montserrat-vietnamese-600-normal-SJ-HTWuM.woff": {
		"type": "font/woff",
		"etag": "\"1c88-V+Jv927Rl1BXcc307ZKNEkhp0qo\"",
		"mtime": "2026-12-16T21:35:28.989Z",
		"size": 7304,
		"path": "../public/assets/montserrat-vietnamese-600-normal-SJ-HTWuM.woff"
	},
	"/assets/montserrat-vietnamese-700-normal-C0x1De3p.woff2": {
		"type": "font/woff2",
		"etag": "\"1ee0-nU7lIy029+qoNeCLkmeF2zhr73o\"",
		"mtime": "2026-12-16T21:35:28.990Z",
		"size": 7904,
		"path": "../public/assets/montserrat-vietnamese-700-normal-C0x1De3p.woff2"
	},
	"/assets/montserrat-vietnamese-700-normal-DnwGT2D9.woff": {
		"type": "font/woff",
		"etag": "\"1c88-/VllKNORyBqOzJ6G6aqSr5GT408\"",
		"mtime": "2026-12-16T21:35:28.989Z",
		"size": 7304,
		"path": "../public/assets/montserrat-vietnamese-700-normal-DnwGT2D9.woff"
	},
	"/assets/montserrat-vietnamese-800-normal-BDwqwvSG.woff2": {
		"type": "font/woff2",
		"etag": "\"1edc-NFCuUvIZgmIJHL22pFeltLf3cBk\"",
		"mtime": "2026-12-16T21:35:28.990Z",
		"size": 7900,
		"path": "../public/assets/montserrat-vietnamese-800-normal-BDwqwvSG.woff2"
	},
	"/assets/montserrat-vietnamese-800-normal-Chy8GRiB.woff": {
		"type": "font/woff",
		"etag": "\"1ca0-/rzSPcHEx5w8ot5209DotUFz2Es\"",
		"mtime": "2026-12-16T21:35:28.990Z",
		"size": 7328,
		"path": "../public/assets/montserrat-vietnamese-800-normal-Chy8GRiB.woff"
	},
	"/assets/neu-CxMXCnos.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d32-P2cTOqNCnQwWklrtJloipq/6V3o\"",
		"mtime": "2026-12-16T21:35:28.976Z",
		"size": 3378,
		"path": "../public/assets/neu-CxMXCnos.js"
	},
	"/assets/package-FlcSYL_U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"169-icuif4YdrDEjI4KQ2uo0bAFWZSE\"",
		"mtime": "2026-12-16T21:35:28.976Z",
		"size": 361,
		"path": "../public/assets/package-FlcSYL_U.js"
	},
	"/assets/package-search-CR91DXau.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1da-dCNqn0v1iVvY29TsVi80NTsJ4Wk\"",
		"mtime": "2026-12-16T21:35:28.976Z",
		"size": 474,
		"path": "../public/assets/package-search-CR91DXau.js"
	},
	"/assets/phone-BYGLbvfp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"137-w/b3DtTnUeDiYhoxfiy92D+85vo\"",
		"mtime": "2026-12-16T21:35:28.976Z",
		"size": 311,
		"path": "../public/assets/phone-BYGLbvfp.js"
	},
	"/assets/photo-store-CJv7YGTA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c75-hYb9ojgGdllaa84F7jB7OEOz2Ew\"",
		"mtime": "2026-12-16T21:35:28.976Z",
		"size": 3189,
		"path": "../public/assets/photo-store-CJv7YGTA.js"
	},
	"/assets/plus-Bj3Csw7u.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8e-yjqaQgEyuZxE5qgaF7xF4FOIZ7Y\"",
		"mtime": "2026-12-16T21:35:28.978Z",
		"size": 142,
		"path": "../public/assets/plus-Bj3Csw7u.js"
	},
	"/assets/PositionenEditor-C29bW_2I.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"73a-h+6XwopPBm0Yh1cYSRWNvb6cFGE\"",
		"mtime": "2026-12-16T21:35:28.964Z",
		"size": 1850,
		"path": "../public/assets/PositionenEditor-C29bW_2I.js"
	},
	"/assets/profil-Bz4aV0HB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1546-XAbwTESW3J/LmYIr11jHTwYIxUI\"",
		"mtime": "2026-12-16T21:35:28.976Z",
		"size": 5446,
		"path": "../public/assets/profil-Bz4aV0HB.js"
	},
	"/assets/qr-code-DWBOdxAr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"27f-Quj9VTLNVFfMTrJRLhnQm4h5S5U\"",
		"mtime": "2026-12-16T21:35:28.978Z",
		"size": 639,
		"path": "../public/assets/qr-code-DWBOdxAr.js"
	},
	"/assets/receipt-BBtI1Jok.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"119-rtIeeOiOOfrN6z5sSoO6TKBMwpU\"",
		"mtime": "2026-12-16T21:35:28.976Z",
		"size": 281,
		"path": "../public/assets/receipt-BBtI1Jok.js"
	},
	"/assets/rollen-BAvqEqJG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10f-sCFqoOHwdFhV5bMJ3FabXDdiy+g\"",
		"mtime": "2026-12-16T21:35:28.978Z",
		"size": 271,
		"path": "../public/assets/rollen-BAvqEqJG.js"
	},
	"/assets/routes-CeOQskC7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d30-wddQZrH53PYM3xz5aoJ/zEs+Kkg\"",
		"mtime": "2026-12-16T21:35:28.978Z",
		"size": 7472,
		"path": "../public/assets/routes-CeOQskC7.js"
	},
	"/assets/search-D0iCH9L8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a3-BSd14UwQDTHwa2JayN4BB5ywx4M\"",
		"mtime": "2026-12-16T21:35:28.979Z",
		"size": 163,
		"path": "../public/assets/search-D0iCH9L8.js"
	},
	"/assets/send-96hM06el.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"117-5UE/bGaaw5w0hRXFOvdcuOPTgHQ\"",
		"mtime": "2026-12-16T21:35:28.978Z",
		"size": 279,
		"path": "../public/assets/send-96hM06el.js"
	},
	"/assets/sparkles-CxVZJOkx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e3-BTc6wuy05xyexDMLOPeXiniUO+c\"",
		"mtime": "2026-12-16T21:35:28.979Z",
		"size": 483,
		"path": "../public/assets/sparkles-CxVZJOkx.js"
	},
	"/assets/stammdaten-BqljBUBA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10c8-jBerJa8ZoEmoUS/4CaxJiyTS7nc\"",
		"mtime": "2026-12-16T21:35:28.978Z",
		"size": 4296,
		"path": "../public/assets/stammdaten-BqljBUBA.js"
	},
	"/assets/store-D7Kf7h7N.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"18b7-NxpTK7/KMelLPcQqrz23h/bBUXY\"",
		"mtime": "2026-12-16T21:35:28.979Z",
		"size": 6327,
		"path": "../public/assets/store-D7Kf7h7N.js"
	},
	"/assets/styles-CFLisYOX.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"1a83a-fX5hcIPOodG1VUMkXGWqwuSowyg\"",
		"mtime": "2026-12-16T21:35:28.991Z",
		"size": 108602,
		"path": "../public/assets/styles-CFLisYOX.css"
	},
	"/assets/table-B-lGbhj4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8bc-wr+7O0j85wWGTcLdrWO0NitHwrE\"",
		"mtime": "2026-12-16T21:35:28.979Z",
		"size": 2236,
		"path": "../public/assets/table-B-lGbhj4.js"
	},
	"/assets/trash-2-CMnyRWJ8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13d-mPpCyY5zxng8UPfj5PAsHJ/Z6jo\"",
		"mtime": "2026-12-16T21:35:28.979Z",
		"size": 317,
		"path": "../public/assets/trash-2-CMnyRWJ8.js"
	},
	"/assets/ui-kit-CeWt3UaX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5df-IrdRiI1ImRaw1QIShktoCQ2KWbU\"",
		"mtime": "2026-12-16T21:35:28.979Z",
		"size": 1503,
		"path": "../public/assets/ui-kit-CeWt3UaX.js"
	},
	"/assets/user-DE22Rvry.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b9-SxeGwH8x4I0W15JPsgUQU/prePs\"",
		"mtime": "2026-12-16T21:35:28.979Z",
		"size": 185,
		"path": "../public/assets/user-DE22Rvry.js"
	},
	"/assets/vis-bad-DTmnoXYB.jpg": {
		"type": "image/jpeg",
		"etag": "\"20498-siF0IxWp53zx4VG53d4/N0bluRU\"",
		"mtime": "2026-12-16T21:35:28.990Z",
		"size": 132248,
		"path": "../public/assets/vis-bad-DTmnoXYB.jpg"
	},
	"/assets/vis-kueche-iK8cmEC5.jpg": {
		"type": "image/jpeg",
		"etag": "\"1de48-Xt320zN6pyEl1aVZb5xYnEvYGXY\"",
		"mtime": "2026-12-16T21:35:28.991Z",
		"size": 122440,
		"path": "../public/assets/vis-kueche-iK8cmEC5.jpg"
	},
	"/assets/vis-vorher-Bl-Lv7Bo.jpg": {
		"type": "image/jpeg",
		"etag": "\"20e41-XqbDYwq5ORd1QxEhLs+2EHoB88w\"",
		"mtime": "2026-12-16T21:35:28.991Z",
		"size": 134721,
		"path": "../public/assets/vis-vorher-Bl-Lv7Bo.jpg"
	},
	"/assets/vis-terrasse-Duu2O4pK.jpg": {
		"type": "image/jpeg",
		"etag": "\"2a259-2F/AOEZRAVp7LbsV0dr2b62KlgE\"",
		"mtime": "2026-12-16T21:35:28.991Z",
		"size": 172633,
		"path": "../public/assets/vis-terrasse-Duu2O4pK.jpg"
	},
	"/assets/visualization-DTKCWDOm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d9-94+OdKrOid6dSPPWTy1TGnOfiAo\"",
		"mtime": "2026-12-16T21:35:28.979Z",
		"size": 473,
		"path": "../public/assets/visualization-DTKCWDOm.js"
	},
	"/assets/_customerId-DLmifJA_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"acd-r1KCQPLQZt9RrZ0BxW5bujMPWH0\"",
		"mtime": "2026-12-16T21:35:28.963Z",
		"size": 2765,
		"path": "../public/assets/_customerId-DLmifJA_.js"
	},
	"/assets/_orderId-JY9Z-Z7x.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fff-Ts/vv4rjIvjLSE9K+e8HEDo+Y10\"",
		"mtime": "2026-12-16T21:35:28.964Z",
		"size": 8191,
		"path": "../public/assets/_orderId-JY9Z-Z7x.js"
	}
};
// #nitro/virtual/public-assets-node
function readAsset(id) {
	const serverDir = dirname(fileURLToPath(globalThis.__nitro_main__));
	return promises.readFile(resolve(serverDir, public_assets_data_default[id].path));
}
// #nitro/virtual/public-assets
var publicAssetBases = {};
function isPublicAssetURL(id = "") {
	if (public_assets_data_default[id]) return true;
	for (const base in publicAssetBases) if (id.startsWith(base)) return true;
	return false;
}
function getAsset(id) {
	return public_assets_data_default[id];
}
// node_modules/nitro/dist/runtime/internal/static.mjs
var METHODS = /* @__PURE__ */ new Set(["HEAD", "GET"]);
var EncodingMap = {
	gzip: ".gz",
	br: ".br",
	zstd: ".zst"
};
var static_default = defineHandler((event) => {
	if (event.req.method && !METHODS.has(event.req.method)) return;
	let id = decodePath(withLeadingSlash(withoutTrailingSlash(event.url.pathname)));
	let asset;
	const encodings = [...(event.req.headers.get("accept-encoding") || "").split(",").map((e) => EncodingMap[e.trim()]).filter(Boolean).sort(), ""];
	for (const encoding of encodings) for (const _id of [id + encoding, joinURL(id, "index.html" + encoding)]) {
		const _asset = getAsset(_id);
		if (_asset) {
			asset = _asset;
			id = _id;
			break;
		}
	}
	if (!asset) {
		if (isPublicAssetURL(id)) {
			event.res.headers.delete("Cache-Control");
			throw new HTTPError({ status: 404 });
		}
		return;
	}
	if (encodings.length > 1) event.res.headers.append("Vary", "Accept-Encoding");
	if (event.req.headers.get("if-none-match") === asset.etag) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	const ifModifiedSinceH = event.req.headers.get("if-modified-since");
	const mtimeDate = new Date(asset.mtime);
	if (ifModifiedSinceH && asset.mtime && new Date(ifModifiedSinceH) >= mtimeDate) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	if (asset.type) event.res.headers.set("Content-Type", asset.type);
	if (asset.etag && !event.res.headers.has("ETag")) event.res.headers.set("ETag", asset.etag);
	if (asset.mtime && !event.res.headers.has("Last-Modified")) event.res.headers.set("Last-Modified", mtimeDate.toUTCString());
	if (asset.encoding && !event.res.headers.has("Content-Encoding")) event.res.headers.set("Content-Encoding", asset.encoding);
	if (asset.size > 0 && !event.res.headers.has("Content-Length")) event.res.headers.set("Content-Length", asset.size.toString());
	return readAsset(id);
});
// #nitro/virtual/routing
var findRouteRules = /* @__PURE__ */ (() => {
	const $0 = [{
		name: "headers",
		route: "/assets/**",
		handler: headers,
		options: { "cache-control": "public, max-age=31536000, immutable" }
	}];
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1) || "/";
		let s = p.split("/");
		if (s.length > 1) {
			if (s[1] === "assets") r.unshift({
				data: $0,
				params: { "_": s.slice(2).join("/") }
			});
		}
		return r;
	};
})();
var _lazy_YWeOxW = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_YWeOxW
	};
	return ((_m, p) => {
		return {
			data,
			params: { "_": p.slice(1) }
		};
	});
})();
var globalMiddleware = [toEventHandler(static_default)].filter(Boolean);
// node_modules/nitro/dist/runtime/internal/error/prod.mjs
var errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new NodeResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) return {
			status: 302,
			headers: new Headers({ location: `${baseURL}${url.pathname.slice(1)}${url.search}` })
		};
	}
	const headers = new Headers(unhandled ? {} : error.headers);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
// #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
// #nitro/virtual/app
function createNitroApp() {
	const captureError = (error, errorCtx) => {
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
		}
	};
	const h3App = createH3App({ onError(error, event) {
		return error_handler_default(error, event);
	} });
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks: void 0,
		captureError
	};
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => findRoute(event.req.method, event.url.pathname);
	h3App["~middleware"].push(...globalMiddleware);
	h3App["~getMiddleware"] = (event, route) => {
		const pathname = event.url.pathname;
		const method = event.req.method;
		const middleware = [];
		const routeRules = getRouteRules(method, pathname);
		event.context.routeRules = routeRules?.routeRules;
		if (routeRules?.routeRuleMiddleware.length) middleware.push(...routeRules.routeRuleMiddleware);
		middleware.push(...h3App["~middleware"]);
		if (route?.data?.middleware?.length) middleware.push(...route.data.middleware);
		return middleware;
	};
	return h3App;
}
// node_modules/nitro/dist/runtime/internal/app.mjs
var APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	return instance;
}
function getRouteRules(method, pathname) {
	const m = findRouteRules(method, pathname);
	if (!m?.length) return { routeRuleMiddleware: [] };
	const routeRules = {};
	for (const layer of m) for (const rule of layer.data) {
		const currentRule = routeRules[rule.name];
		if (currentRule) {
			if (rule.options === false) {
				delete routeRules[rule.name];
				continue;
			}
			if (typeof currentRule.options === "object" && typeof rule.options === "object") currentRule.options = {
				...currentRule.options,
				...rule.options
			};
			else currentRule.options = rule.options;
			currentRule.route = rule.route;
			currentRule.params = {
				...currentRule.params,
				...layer.params
			};
		} else if (rule.options !== false) routeRules[rule.name] = {
			...rule,
			params: layer.params
		};
	}
	const middleware = [];
	const orderedRules = Object.values(routeRules).sort((a, b) => (a.handler?.order || 0) - (b.handler?.order || 0));
	for (const rule of orderedRules) {
		if (rule.options === false || !rule.handler) continue;
		middleware.push(rule.handler(rule));
	}
	return {
		routeRules,
		routeRuleMiddleware: middleware
	};
}
// node_modules/nitro/dist/runtime/internal/error/hooks.mjs
function _captureError(error, type) {
	console.error(`[${type}]`, error);
	useNitroApp().captureError?.(error, { tags: [type] });
}
function trapUnhandledErrors() {
	process.on("unhandledRejection", (error) => _captureError(error, "unhandledRejection"));
	process.on("uncaughtException", (error) => _captureError(error, "uncaughtException"));
}
// #nitro/virtual/tracing
var tracingSrvxPlugins = [];
// node_modules/nitro/dist/presets/node/runtime/node-server.mjs
var _parsedPort = Number.parseInt(process.env.NITRO_PORT ?? process.env.PORT ?? "");
var port = Number.isNaN(_parsedPort) ? 3e3 : _parsedPort;
var host = process.env.NITRO_HOST || process.env.HOST;
var cert = process.env.NITRO_SSL_CERT;
var key = process.env.NITRO_SSL_KEY;
var nitroApp = useNitroApp();
serve({
	port,
	hostname: host,
	tls: cert && key ? {
		cert,
		key
	} : void 0,
	fetch: nitroApp.fetch,
	plugins: [...tracingSrvxPlugins]
});
trapUnhandledErrors();
var node_server_default = {};
export { node_server_default as default };
