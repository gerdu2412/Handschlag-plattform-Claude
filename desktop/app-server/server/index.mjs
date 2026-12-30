globalThis.__nitro_main__ = import.meta.url;
import { i as serve, r as NodeResponse } from "./_libs/h3-v2+rou3+srvx.mjs";
import { a as toEventHandler, i as defineLazyEventHandler, n as HTTPError, r as defineHandler, t as H3Core } from "./_libs/h3+rou3+srvx.mjs";
import { i as withoutTrailingSlash, n as joinURL, r as withLeadingSlash, t as decodePath } from "./_libs/ufo.mjs";
import { promises } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
//#region #nitro-vite-setup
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
//#endregion
//#region node_modules/nitro/dist/runtime/internal/route-rules.mjs
var headers = ((m) => function headersRouteRule(event) {
	for (const [key, value] of Object.entries(m.options || {})) event.res.headers.set(key, value);
});
//#endregion
//#region #nitro/virtual/public-assets-data
var public_assets_data_default = {
	"/favicon.png": {
		"type": "image/png",
		"etag": "\"e5c-ZFHBmVuXAP+5TZaqw3l7OJChxfk\"",
		"mtime": "2026-12-16T13:23:45.000Z",
		"size": 3676,
		"path": "../public/favicon.png"
	},
	"/assets/AppShell-DwGzbgyQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"109d-352EhN1aAw69/YpsQPy47/erXpI\"",
		"mtime": "2026-12-30T23:47:37.476Z",
		"size": 4253,
		"path": "../public/assets/AppShell-DwGzbgyQ.js"
	},
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"a0-CKGXSIe7TSsqDTmGm/nY1t/o5d0\"",
		"mtime": "2026-12-16T13:23:45.000Z",
		"size": 160,
		"path": "../public/robots.txt"
	},
	"/assets/app-shell-Bn-aet20.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1726-h5KnAwEmIyVK+J6/D7zUW5k6hf0\"",
		"mtime": "2026-12-30T23:47:37.479Z",
		"size": 5926,
		"path": "../public/assets/app-shell-Bn-aet20.js"
	},
	"/assets/aufnahme-BDsqMT8z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3abd-+5zewnHuU1aROmHVQLGJrMbbgWk\"",
		"mtime": "2026-12-30T23:47:37.480Z",
		"size": 15037,
		"path": "../public/assets/aufnahme-BDsqMT8z.js"
	},
	"/assets/auftraege-BCiaGLc5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cb9-02BlePP1HCK6QgHQG4SbaO0RExo\"",
		"mtime": "2026-12-30T23:47:37.481Z",
		"size": 3257,
		"path": "../public/assets/auftraege-BCiaGLc5.js"
	},
	"/assets/auftrag-typen-Cvm2mEZm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b4-a3yWPA+EPUHVN7FggnOSCq8bgtk\"",
		"mtime": "2026-12-30T23:47:37.482Z",
		"size": 436,
		"path": "../public/assets/auftrag-typen-Cvm2mEZm.js"
	},
	"/assets/BeforeAfter-DIUrW8Tz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5be-8ipLUG1xLMwEMFZL8nVcHTyQknU\"",
		"mtime": "2026-12-30T23:47:37.476Z",
		"size": 1470,
		"path": "../public/assets/BeforeAfter-DIUrW8Tz.js"
	},
	"/assets/bell-vmknUuv7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"117-Gx4J8x9cm6CiGhEpVSOIh6nwx5w\"",
		"mtime": "2026-12-30T23:47:37.483Z",
		"size": 279,
		"path": "../public/assets/bell-vmknUuv7.js"
	},
	"/assets/beispieldaten-hinweis-yjJz4IH8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"374-At0MfxwfUAxf6ko/cqyxbnciaSQ\"",
		"mtime": "2026-12-30T23:47:37.482Z",
		"size": 884,
		"path": "../public/assets/beispieldaten-hinweis-yjJz4IH8.js"
	},
	"/assets/bericht-M1NBBnOy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4f0-N4EuuiDeXeUGqSIVrC/t3Ni+HCw\"",
		"mtime": "2026-12-30T23:47:37.484Z",
		"size": 1264,
		"path": "../public/assets/bericht-M1NBBnOy.js"
	},
	"/assets/bericht._orderId-DwjSQc9Y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20ba-Th7R8QQvbQqP3yRcsoUBWNHzxxs\"",
		"mtime": "2026-12-30T23:47:37.485Z",
		"size": 8378,
		"path": "../public/assets/bericht._orderId-DwjSQc9Y.js"
	},
	"/assets/booster-BrCkbYMY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13b-Rq82yEiJKdl48S5EncYFYEaXGfM\"",
		"mtime": "2026-12-30T23:47:37.485Z",
		"size": 315,
		"path": "../public/assets/booster-BrCkbYMY.js"
	},
	"/assets/booster.angebote-mmI4JLQl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8d7-thBdVrMPrALLg4EcE52xYIeOSYo\"",
		"mtime": "2026-12-30T23:47:37.486Z",
		"size": 2263,
		"path": "../public/assets/booster.angebote-mmI4JLQl.js"
	},
	"/assets/booster.auswertung-CGo5qIDY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c59-+lB1fTOVYZKLRdu5eSCa4FKQt7I\"",
		"mtime": "2026-12-30T23:47:37.487Z",
		"size": 3161,
		"path": "../public/assets/booster.auswertung-CGo5qIDY.js"
	},
	"/assets/booster.index-B3Bpy2zn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a32-jWQktSH79qfhF94Zdx9JD/JjrCs\"",
		"mtime": "2026-12-30T23:47:37.489Z",
		"size": 6706,
		"path": "../public/assets/booster.index-B3Bpy2zn.js"
	},
	"/assets/booster.ideen-CPiLXQ9k.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2f40-vKFqWtUpycZNyW1c3Nl0Jm751po\"",
		"mtime": "2026-12-30T23:47:37.488Z",
		"size": 12096,
		"path": "../public/assets/booster.ideen-CPiLXQ9k.js"
	},
	"/assets/booster.einstellungen-KtH4JjwI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1203-2+21JBORBcopQ2GY1iRVHZULyRU\"",
		"mtime": "2026-12-30T23:47:37.488Z",
		"size": 4611,
		"path": "../public/assets/booster.einstellungen-KtH4JjwI.js"
	},
	"/assets/booster.projekte.index-CJwKKbaX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"79b-HYPatXfKMvgmgsgZl2vFhnIrLXQ\"",
		"mtime": "2026-12-30T23:47:37.491Z",
		"size": 1947,
		"path": "../public/assets/booster.projekte.index-CJwKKbaX.js"
	},
	"/assets/booster.praesentation._id-DgvJ9mFM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9f5-/bA1iDZnP7iuGo1ltrp/s58ODAM\"",
		"mtime": "2026-12-30T23:47:37.490Z",
		"size": 2549,
		"path": "../public/assets/booster.praesentation._id-DgvJ9mFM.js"
	},
	"/assets/booster.kunden-BgBIEDdC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b59-FqnY/PLytYur1D6KI9+8pHRBaEM\"",
		"mtime": "2026-12-30T23:47:37.490Z",
		"size": 2905,
		"path": "../public/assets/booster.kunden-BgBIEDdC.js"
	},
	"/assets/booster.projekte.neu-Dteu83Yd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b66-GyfDQPmgYe3Xycx2R3JOz/+ay9I\"",
		"mtime": "2026-12-30T23:47:37.492Z",
		"size": 2918,
		"path": "../public/assets/booster.projekte.neu-Dteu83Yd.js"
	},
	"/assets/booster.projekte._id-BF1fMtk2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"31f0-JR6b/wzlnz8Yvf6OG0avyVQBMj4\"",
		"mtime": "2026-12-30T23:47:37.491Z",
		"size": 12784,
		"path": "../public/assets/booster.projekte._id-BF1fMtk2.js"
	},
	"/assets/booster.visualisierungen-D97YWygZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"430f-VSQgQdZ1qkOIs2XNFgqvLWavU3g\"",
		"mtime": "2026-12-30T23:47:37.493Z",
		"size": 17167,
		"path": "../public/assets/booster.visualisierungen-D97YWygZ.js"
	},
	"/assets/bot-oJ073EiR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13d-bbWXsvOopJtP9ftoHS3mgN3onkM\"",
		"mtime": "2026-12-30T23:47:37.493Z",
		"size": 317,
		"path": "../public/assets/bot-oJ073EiR.js"
	},
	"/assets/buero-BZJz82Q0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"981f-l/rFoM0XoLjAmMOF3rwi5nTS4iM\"",
		"mtime": "2026-12-30T23:47:37.496Z",
		"size": 38943,
		"path": "../public/assets/buero-BZJz82Q0.js"
	},
	"/assets/buero.anfragen-DCMnT1a5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3dc8-NK/b5r/rnSzctJ+aW6ZxX8k1ftA\"",
		"mtime": "2026-12-30T23:47:37.497Z",
		"size": 15816,
		"path": "../public/assets/buero.anfragen-DCMnT1a5.js"
	},
	"/assets/buero.angebote-DxOjItk-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1879-gixgmAhQH1WriFXYtgREOV4zlyw\"",
		"mtime": "2026-12-30T23:47:37.499Z",
		"size": 6265,
		"path": "../public/assets/buero.angebote-DxOjItk-.js"
	},
	"/assets/buero-aufgaben-Blc7IP1E.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"58-SkOtNqhWC6idg/KAYCDPxiy1XkQ\"",
		"mtime": "2026-12-30T23:47:37.496Z",
		"size": 88,
		"path": "../public/assets/buero-aufgaben-Blc7IP1E.js"
	},
	"/assets/buero.auswertungen-DR_ymnxq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5fd02-Gky6hV9hosxn/KMepbnyDsAupOc\"",
		"mtime": "2026-12-30T23:47:37.501Z",
		"size": 392450,
		"path": "../public/assets/buero.auswertungen-DR_ymnxq.js"
	},
	"/assets/buero.dashboard-CzJekRTa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ac9-43fAHZUqMJ+UNb1OPd3t5UCj6yU\"",
		"mtime": "2026-12-30T23:47:37.501Z",
		"size": 6857,
		"path": "../public/assets/buero.dashboard-CzJekRTa.js"
	},
	"/assets/buero.dokumente-V8yrN-Jz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12f0-TLp4E8e8SWRs5STS6G71LMNTXgg\"",
		"mtime": "2026-12-30T23:47:37.503Z",
		"size": 4848,
		"path": "../public/assets/buero.dokumente-V8yrN-Jz.js"
	},
	"/assets/buero.einstellungen-CRiL1pak.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9cb3-mhykKbTIO9R0J7fpdrgkmLoiXBg\"",
		"mtime": "2026-12-30T23:47:37.505Z",
		"size": 40115,
		"path": "../public/assets/buero.einstellungen-CRiL1pak.js"
	},
	"/assets/buero.rechnungen-flDqUdl2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2c77-a+Hc4DlWzu+yClsunK81ZNNXhqw\"",
		"mtime": "2026-12-30T23:47:37.506Z",
		"size": 11383,
		"path": "../public/assets/buero.rechnungen-flDqUdl2.js"
	},
	"/assets/buero.termine-DidUHTci.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ec4-IYJY0rXReeyqKNeCBtu9/5VL2JY\"",
		"mtime": "2026-12-30T23:47:37.506Z",
		"size": 7876,
		"path": "../public/assets/buero.termine-DidUHTci.js"
	},
	"/assets/building-2-BBNyLmVc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"174-WsSqmYcDJXFQdqQbhDzHOME22YU\"",
		"mtime": "2026-12-30T23:47:37.507Z",
		"size": 372,
		"path": "../public/assets/building-2-BBNyLmVc.js"
	},
	"/assets/button-Ctaby1Ek.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1254-P4W9euhCGi1cjLmqaOkr2II4chM\"",
		"mtime": "2026-12-30T23:47:37.508Z",
		"size": 4692,
		"path": "../public/assets/button-Ctaby1Ek.js"
	},
	"/assets/calendar-days-BlY3fE1I.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e3-cJ+OiZPX1j3KhcGTF91fyLA8kTo\"",
		"mtime": "2026-12-30T23:47:37.509Z",
		"size": 483,
		"path": "../public/assets/calendar-days-BlY3fE1I.js"
	},
	"/assets/camera-Cc-rYzf1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"145-RRBlhOi64E0AsAnnRSder496HM8\"",
		"mtime": "2026-12-30T23:47:37.509Z",
		"size": 325,
		"path": "../public/assets/camera-Cc-rYzf1.js"
	},
	"/assets/card-clEajHzV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"489-vRBo0P+DTOyNM2EHPwsL9ntHP6g\"",
		"mtime": "2026-12-30T23:47:37.510Z",
		"size": 1161,
		"path": "../public/assets/card-clEajHzV.js"
	},
	"/assets/check-2Bpo0Aqy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"71-7ZGAAHtNdZt5QcnHbLe4ce/ytIE\"",
		"mtime": "2026-12-30T23:47:37.511Z",
		"size": 113,
		"path": "../public/assets/check-2Bpo0Aqy.js"
	},
	"/assets/circle-check-hPM15d9r.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a7-aAuUJvtr6B8lFQZ6bPDLXUCOJyM\"",
		"mtime": "2026-12-30T23:47:37.516Z",
		"size": 167,
		"path": "../public/assets/circle-check-hPM15d9r.js"
	},
	"/assets/client-m0pEo_x0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"95e-IIGaw4sinMuaaUIGU+zojtSSC+E\"",
		"mtime": "2026-12-30T23:47:37.516Z",
		"size": 2398,
		"path": "../public/assets/client-m0pEo_x0.js"
	},
	"/assets/clipboard-list-Cnr7gIJJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"190-NHwCWFB6ND/SON6sLjLqhF6vxhM\"",
		"mtime": "2026-12-30T23:47:37.517Z",
		"size": 400,
		"path": "../public/assets/clipboard-list-Cnr7gIJJ.js"
	},
	"/assets/clock-BC8yS7h_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9e-dSid/TOE9zH5SHGZeWDqe8FzKx8\"",
		"mtime": "2026-12-30T23:47:37.517Z",
		"size": 158,
		"path": "../public/assets/clock-BC8yS7h_.js"
	},
	"/assets/Combination-B72FUS2U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d2e9-ObjrjpF5lKspAUs49kphVuWRxQo\"",
		"mtime": "2026-12-30T23:47:37.477Z",
		"size": 53993,
		"path": "../public/assets/Combination-B72FUS2U.js"
	},
	"/assets/data-CpgmEGaA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10f7-Nzgr8ypX0fBjgR81PcYOFcwYbVs\"",
		"mtime": "2026-12-30T23:47:37.519Z",
		"size": 4343,
		"path": "../public/assets/data-CpgmEGaA.js"
	},
	"/assets/details-Cg4cdlmx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dc8-hTCvg9VXOt+xPb+XyZjKME7ZHqI\"",
		"mtime": "2026-12-30T23:47:37.520Z",
		"size": 3528,
		"path": "../public/assets/details-Cg4cdlmx.js"
	},
	"/assets/dist-DI3n6D17.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"948-iYlp7SBoNntbsvvJ/6T2JKt4nAQ\"",
		"mtime": "2026-12-30T23:47:37.521Z",
		"size": 2376,
		"path": "../public/assets/dist-DI3n6D17.js"
	},
	"/assets/einrichtung-t5NsYfap.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"80b-AQryr6RXWAzCExZZUfAQFc+Fias\"",
		"mtime": "2026-12-30T23:47:37.521Z",
		"size": 2059,
		"path": "../public/assets/einrichtung-t5NsYfap.js"
	},
	"/assets/external-link-C_b0cI2Z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f0-JJqozZzM6YiXB3Cwwosnroh8QSs\"",
		"mtime": "2026-12-30T23:47:37.522Z",
		"size": 240,
		"path": "../public/assets/external-link-C_b0cI2Z.js"
	},
	"/assets/file-down-BzALe_9Q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"158-59QbsaVB4JI7+S4/nnVyO0Xu4rs\"",
		"mtime": "2026-12-30T23:47:37.522Z",
		"size": 344,
		"path": "../public/assets/file-down-BzALe_9Q.js"
	},
	"/assets/file-text-CvstK4TO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"176-xr6GJG7Oj08eUuedvNCeqYSIPZk\"",
		"mtime": "2026-12-30T23:47:37.523Z",
		"size": 374,
		"path": "../public/assets/file-text-CvstK4TO.js"
	},
	"/assets/folder-open-DKmnaQSx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"119-BvWqb7QBruHmjE7z2ujT+eduUWs\"",
		"mtime": "2026-12-30T23:47:37.524Z",
		"size": 281,
		"path": "../public/assets/folder-open-DKmnaQSx.js"
	},
	"/assets/foto-DV1yGi5A.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1845-gm/j3/kHwlFwucjAtN+jNi7Aj/s\"",
		"mtime": "2026-12-30T23:47:37.524Z",
		"size": 6213,
		"path": "../public/assets/foto-DV1yGi5A.js"
	},
	"/assets/inbox-nACN49bD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"113-NYLBvLkNYGAA9gav6v+S3TiBUP0\"",
		"mtime": "2026-12-30T23:47:37.525Z",
		"size": 275,
		"path": "../public/assets/inbox-nACN49bD.js"
	},
	"/assets/input-JG8nAcYw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"26d-VSOCzwAn6bTu5yGq3kUFuSeJsCY\"",
		"mtime": "2026-12-30T23:47:37.526Z",
		"size": 621,
		"path": "../public/assets/input-JG8nAcYw.js"
	},
	"/assets/jsx-runtime-KJkY8l8U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2157-uh2PnvJKYWZAlieFni6eRY8YAVs\"",
		"mtime": "2026-12-30T23:47:37.527Z",
		"size": 8535,
		"path": "../public/assets/jsx-runtime-KJkY8l8U.js"
	},
	"/assets/ki-CC80fWXV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c80-44M0SJ9+fLXM3G64WSbX5MfFb7I\"",
		"mtime": "2026-12-30T23:47:37.528Z",
		"size": 3200,
		"path": "../public/assets/ki-CC80fWXV.js"
	},
	"/assets/kunden-CksnZgH4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d58-bEjqEr/aQIqr5+/anm9bF6Y4KVc\"",
		"mtime": "2026-12-30T23:47:37.528Z",
		"size": 3416,
		"path": "../public/assets/kunden-CksnZgH4.js"
	},
	"/assets/link-YOn1mvIc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2c2d-ZrJ0f5XlWYqXOgFtzX9FoC20zOE\"",
		"mtime": "2026-12-30T23:47:37.530Z",
		"size": 11309,
		"path": "../public/assets/link-YOn1mvIc.js"
	},
	"/assets/login-DmXKYt1t.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d41-cOjEJvRUQzeGAPRD8H1RSEhaPAc\"",
		"mtime": "2026-12-30T23:47:37.531Z",
		"size": 3393,
		"path": "../public/assets/login-DmXKYt1t.js"
	},
	"/assets/mail-CLuc-_oV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ca-48jWa9xe3tfaxOWArH3uGGTzOHA\"",
		"mtime": "2026-12-30T23:47:37.532Z",
		"size": 202,
		"path": "../public/assets/mail-CLuc-_oV.js"
	},
	"/assets/map-pin-BzsLgiAM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f8-QT9fxldudK0QbdZftnlJwNLA7oA\"",
		"mtime": "2026-12-30T23:47:37.533Z",
		"size": 248,
		"path": "../public/assets/map-pin-BzsLgiAM.js"
	},
	"/assets/marke-pS2uzX-D.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dbd-jefW+R/9FICo8piOUe6PJfhW25o\"",
		"mtime": "2026-12-30T23:47:37.533Z",
		"size": 3517,
		"path": "../public/assets/marke-pS2uzX-D.js"
	},
	"/assets/Match-QgLrKnS9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1192-GtDrYJE8k3oS4lo/M0868yrQskk\"",
		"mtime": "2026-12-30T23:47:37.477Z",
		"size": 4498,
		"path": "../public/assets/Match-QgLrKnS9.js"
	},
	"/assets/matchContext-3ve4yMhq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8e-/npp7idg8m4LNMP+Cilem+y+ZSI\"",
		"mtime": "2026-12-30T23:47:37.534Z",
		"size": 142,
		"path": "../public/assets/matchContext-3ve4yMhq.js"
	},
	"/assets/material-catalog-DEzblNGx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"89f-lPSAebwrL+7DRBnaaKVYXywmuyQ\"",
		"mtime": "2026-12-30T23:47:37.535Z",
		"size": 2207,
		"path": "../public/assets/material-catalog-DEzblNGx.js"
	},
	"/assets/material-IztzOrsI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"143b-rOeZJOKUEZ/pyrrgpnFEYHGfDGc\"",
		"mtime": "2026-12-30T23:47:37.535Z",
		"size": 5179,
		"path": "../public/assets/material-IztzOrsI.js"
	},
	"/assets/materialabfrage-6s-mju3x.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1703-AtxiHLJFfe5h7E8IzKAlSN2IeGE\"",
		"mtime": "2026-12-30T23:47:37.536Z",
		"size": 5891,
		"path": "../public/assets/materialabfrage-6s-mju3x.js"
	},
	"/assets/materialbedarf-CBrVCxkZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"de7-vI/D6xfRoysX+SyxSzSsGqE3GpA\"",
		"mtime": "2026-12-30T23:47:37.537Z",
		"size": 3559,
		"path": "../public/assets/materialbedarf-CBrVCxkZ.js"
	},
	"/assets/modul-gesperrt-CrU9E_4R.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"701-f6shvAshqsA+JR/vRRBzU7Tff3U\"",
		"mtime": "2026-12-30T23:47:37.538Z",
		"size": 1793,
		"path": "../public/assets/modul-gesperrt-CrU9E_4R.js"
	},
	"/assets/mock-CoXL_5NA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1158-++mvRpFfd0nXK0Uky4nUDQnnd8o\"",
		"mtime": "2026-12-30T23:47:37.537Z",
		"size": 4440,
		"path": "../public/assets/mock-CoXL_5NA.js"
	},
	"/assets/module-CY_ybSvO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e2-6A6M3DBjbjs6ZPkarUpa1/3TiTk\"",
		"mtime": "2026-12-30T23:47:37.539Z",
		"size": 226,
		"path": "../public/assets/module-CY_ybSvO.js"
	},
	"/assets/montserrat-cyrillic-400-normal-jEs4Tk-Z.woff": {
		"type": "font/woff",
		"etag": "\"2aa0-Z5Dd4CcdfweMa4/BshRRz7wl3kg\"",
		"mtime": "2026-12-30T23:47:37.562Z",
		"size": 10912,
		"path": "../public/assets/montserrat-cyrillic-400-normal-jEs4Tk-Z.woff"
	},
	"/assets/montserrat-cyrillic-400-normal-BPq32Q8K.woff2": {
		"type": "font/woff2",
		"etag": "\"2ae4-BAOUDCqvFuM47p0Uw8GWesFDo5g\"",
		"mtime": "2026-12-30T23:47:37.562Z",
		"size": 10980,
		"path": "../public/assets/montserrat-cyrillic-400-normal-BPq32Q8K.woff2"
	},
	"/assets/montserrat-cyrillic-500-normal-T0SG181k.woff2": {
		"type": "font/woff2",
		"etag": "\"2b78-qz8VZy8qXF/Z1WRzI/ZnkyhDTA4\"",
		"mtime": "2026-12-30T23:47:37.564Z",
		"size": 11128,
		"path": "../public/assets/montserrat-cyrillic-500-normal-T0SG181k.woff2"
	},
	"/assets/montserrat-cyrillic-500-normal-CyGtXmN9.woff": {
		"type": "font/woff",
		"etag": "\"2af0-k+dqLgaPs9+hQxDsXew1F8yLIBs\"",
		"mtime": "2026-12-30T23:47:37.563Z",
		"size": 10992,
		"path": "../public/assets/montserrat-cyrillic-500-normal-CyGtXmN9.woff"
	},
	"/assets/montserrat-cyrillic-600-normal-CQEPC0hM.woff2": {
		"type": "font/woff2",
		"etag": "\"2b70-SId8mdxdiQUnXly44kdhDbK6c+8\"",
		"mtime": "2026-12-30T23:47:37.564Z",
		"size": 11120,
		"path": "../public/assets/montserrat-cyrillic-600-normal-CQEPC0hM.woff2"
	},
	"/assets/montserrat-cyrillic-600-normal-DUglwBrH.woff": {
		"type": "font/woff",
		"etag": "\"2ae0-qQqMEDfeobRRd4dM9wbK4VL7w3Y\"",
		"mtime": "2026-12-30T23:47:37.566Z",
		"size": 10976,
		"path": "../public/assets/montserrat-cyrillic-600-normal-DUglwBrH.woff"
	},
	"/assets/montserrat-cyrillic-700-normal-BvLYcGP1.woff": {
		"type": "font/woff",
		"etag": "\"2ab0-nVoqBHXGPFIa5v3aixeV9DdG6KA\"",
		"mtime": "2026-12-30T23:47:37.566Z",
		"size": 10928,
		"path": "../public/assets/montserrat-cyrillic-700-normal-BvLYcGP1.woff"
	},
	"/assets/montserrat-cyrillic-700-normal-D-Pqjtdp.woff2": {
		"type": "font/woff2",
		"etag": "\"2b98-p7Wwl3faGZ2QXba+O5jbex2or6M\"",
		"mtime": "2026-12-30T23:47:37.567Z",
		"size": 11160,
		"path": "../public/assets/montserrat-cyrillic-700-normal-D-Pqjtdp.woff2"
	},
	"/assets/montserrat-cyrillic-800-normal-B_mUCQ9O.woff": {
		"type": "font/woff",
		"etag": "\"2aac-7s99+We+SAdq7pXdZdIHiicwNB0\"",
		"mtime": "2026-12-30T23:47:37.568Z",
		"size": 10924,
		"path": "../public/assets/montserrat-cyrillic-800-normal-B_mUCQ9O.woff"
	},
	"/assets/montserrat-cyrillic-800-normal-DDmpGQGC.woff2": {
		"type": "font/woff2",
		"etag": "\"2bac-aytWJrStZ8Ryj6aPSag18W+PhtI\"",
		"mtime": "2026-12-30T23:47:37.569Z",
		"size": 11180,
		"path": "../public/assets/montserrat-cyrillic-800-normal-DDmpGQGC.woff2"
	},
	"/assets/montserrat-cyrillic-ext-400-normal-DRPPeomZ.woff": {
		"type": "font/woff",
		"etag": "\"2f38-O6SkN8RSgqnwHWUPMg8Y7T+khto\"",
		"mtime": "2026-12-30T23:47:37.570Z",
		"size": 12088,
		"path": "../public/assets/montserrat-cyrillic-ext-400-normal-DRPPeomZ.woff"
	},
	"/assets/montserrat-cyrillic-ext-400-normal-Xqov12YL.woff2": {
		"type": "font/woff2",
		"etag": "\"2ea4-WlWiYHEMXHyDDquS78xsBx7D7WQ\"",
		"mtime": "2026-12-30T23:47:37.572Z",
		"size": 11940,
		"path": "../public/assets/montserrat-cyrillic-ext-400-normal-Xqov12YL.woff2"
	},
	"/assets/montserrat-cyrillic-ext-500-normal-11xBT7e1.woff2": {
		"type": "font/woff2",
		"etag": "\"2eb4-nMEdFo08Jd6+Kr2eyVzd+YPGEHM\"",
		"mtime": "2026-12-30T23:47:37.572Z",
		"size": 11956,
		"path": "../public/assets/montserrat-cyrillic-ext-500-normal-11xBT7e1.woff2"
	},
	"/assets/montserrat-cyrillic-ext-500-normal-DOzfAZ45.woff": {
		"type": "font/woff",
		"etag": "\"2f18-pA1naGUmU89UHCfYGGeYyYMUN6s\"",
		"mtime": "2026-12-30T23:47:37.573Z",
		"size": 12056,
		"path": "../public/assets/montserrat-cyrillic-ext-500-normal-DOzfAZ45.woff"
	},
	"/assets/montserrat-cyrillic-ext-600-normal-BtBW-rpm.woff2": {
		"type": "font/woff2",
		"etag": "\"2f1c-8klix5SRWaO+tPKB/v43s6udJvc\"",
		"mtime": "2026-12-30T23:47:37.574Z",
		"size": 12060,
		"path": "../public/assets/montserrat-cyrillic-ext-600-normal-BtBW-rpm.woff2"
	},
	"/assets/montserrat-cyrillic-ext-600-normal-wReYPmz2.woff": {
		"type": "font/woff",
		"etag": "\"2f34-PPGmoElPFNdJyRVuelykBT5kZLI\"",
		"mtime": "2026-12-30T23:47:37.575Z",
		"size": 12084,
		"path": "../public/assets/montserrat-cyrillic-ext-600-normal-wReYPmz2.woff"
	},
	"/assets/montserrat-cyrillic-ext-700-normal-D-Mk2xRJ.woff": {
		"type": "font/woff",
		"etag": "\"2f2c-fzxCojsVlnue/J8ctghrSN3rf6g\"",
		"mtime": "2026-12-30T23:47:37.575Z",
		"size": 12076,
		"path": "../public/assets/montserrat-cyrillic-ext-700-normal-D-Mk2xRJ.woff"
	},
	"/assets/montserrat-cyrillic-ext-700-normal-MyDreaeu.woff2": {
		"type": "font/woff2",
		"etag": "\"2f1c-DHRdoXReqprKnUPWqLAD1httwfY\"",
		"mtime": "2026-12-30T23:47:37.576Z",
		"size": 12060,
		"path": "../public/assets/montserrat-cyrillic-ext-700-normal-MyDreaeu.woff2"
	},
	"/assets/montserrat-cyrillic-ext-800-normal-GOAQXnVZ.woff2": {
		"type": "font/woff2",
		"etag": "\"2f70-ID/hnxaPdISmbUXfnmVGyxKpHD0\"",
		"mtime": "2026-12-30T23:47:37.576Z",
		"size": 12144,
		"path": "../public/assets/montserrat-cyrillic-ext-800-normal-GOAQXnVZ.woff2"
	},
	"/assets/montserrat-cyrillic-ext-800-normal-mB3PmEeV.woff": {
		"type": "font/woff",
		"etag": "\"2f04-xe+crpUVyzP7ZboqKuus9MZ81+w\"",
		"mtime": "2026-12-30T23:47:37.577Z",
		"size": 12036,
		"path": "../public/assets/montserrat-cyrillic-ext-800-normal-mB3PmEeV.woff"
	},
	"/assets/montserrat-latin-400-normal-xItZbAXg.woff": {
		"type": "font/woff",
		"etag": "\"50a8-4bK85GhNQnM5K12kKDNIgaj5/L8\"",
		"mtime": "2026-12-30T23:47:37.579Z",
		"size": 20648,
		"path": "../public/assets/montserrat-latin-400-normal-xItZbAXg.woff"
	},
	"/assets/montserrat-latin-500-normal-Dok2oTci.woff": {
		"type": "font/woff",
		"etag": "\"5080-+tRWsyrnbL9nm4qZf8QadJwzQoc\"",
		"mtime": "2026-12-30T23:47:37.581Z",
		"size": 20608,
		"path": "../public/assets/montserrat-latin-500-normal-Dok2oTci.woff"
	},
	"/assets/montserrat-latin-500-normal-DRFEGfly.woff2": {
		"type": "font/woff2",
		"etag": "\"493c-EqfYHZNuWKtddyiBAPpEfoEyEgE\"",
		"mtime": "2026-12-30T23:47:37.579Z",
		"size": 18748,
		"path": "../public/assets/montserrat-latin-500-normal-DRFEGfly.woff2"
	},
	"/assets/montserrat-latin-400-normal-BLhwKU8k.woff2": {
		"type": "font/woff2",
		"etag": "\"495c-biZYrXPdoYPU+il5gJpzoMKdIck\"",
		"mtime": "2026-12-30T23:47:37.578Z",
		"size": 18780,
		"path": "../public/assets/montserrat-latin-400-normal-BLhwKU8k.woff2"
	},
	"/assets/montserrat-latin-600-normal-CdhFl4lI.woff": {
		"type": "font/woff",
		"etag": "\"5044-WGMKb2HDOrtug05bR828KXBPdmk\"",
		"mtime": "2026-12-30T23:47:37.583Z",
		"size": 20548,
		"path": "../public/assets/montserrat-latin-600-normal-CdhFl4lI.woff"
	},
	"/assets/montserrat-latin-600-normal-UVxSCcoG.woff2": {
		"type": "font/woff2",
		"etag": "\"4900-pPZKuKD6IaC1RRHFZpX9X1KzhMA\"",
		"mtime": "2026-12-30T23:47:37.584Z",
		"size": 18688,
		"path": "../public/assets/montserrat-latin-600-normal-UVxSCcoG.woff2"
	},
	"/assets/montserrat-latin-700-normal-BdjcYUrC.woff2": {
		"type": "font/woff2",
		"etag": "\"4988-rl2hXWaG6Hb2HUuUr3afIuZcBtU\"",
		"mtime": "2026-12-30T23:47:37.585Z",
		"size": 18824,
		"path": "../public/assets/montserrat-latin-700-normal-BdjcYUrC.woff2"
	},
	"/assets/montserrat-latin-700-normal-BWkrl476.woff": {
		"type": "font/woff",
		"etag": "\"50c0-DktVomtjpC2PDGnVYGRbb+EI2bE\"",
		"mtime": "2026-12-30T23:47:37.584Z",
		"size": 20672,
		"path": "../public/assets/montserrat-latin-700-normal-BWkrl476.woff"
	},
	"/assets/montserrat-latin-800-normal-axpkC1rd.woff2": {
		"type": "font/woff2",
		"etag": "\"4a44-ojeJahNRvgCRJeifjfE5CqSRI84\"",
		"mtime": "2026-12-30T23:47:37.588Z",
		"size": 19012,
		"path": "../public/assets/montserrat-latin-800-normal-axpkC1rd.woff2"
	},
	"/assets/montserrat-latin-800-normal-C3dfDxXV.woff": {
		"type": "font/woff",
		"etag": "\"50b4-uRo3NZ5JIaEhtYE4Yb5oy2BTW0U\"",
		"mtime": "2026-12-30T23:47:37.587Z",
		"size": 20660,
		"path": "../public/assets/montserrat-latin-800-normal-C3dfDxXV.woff"
	},
	"/assets/montserrat-latin-ext-400-normal-B8bwfy6Y.woff2": {
		"type": "font/woff2",
		"etag": "\"7e10-eO4GIuWdJO3Qzx83tdrueZyrsw0\"",
		"mtime": "2026-12-30T23:47:37.588Z",
		"size": 32272,
		"path": "../public/assets/montserrat-latin-ext-400-normal-B8bwfy6Y.woff2"
	},
	"/assets/montserrat-latin-ext-400-normal-BffdBkAA.woff": {
		"type": "font/woff",
		"etag": "\"9db0-YYQZiWs0IVmpOZtRXUQyAJz5qHw\"",
		"mtime": "2026-12-30T23:47:37.589Z",
		"size": 40368,
		"path": "../public/assets/montserrat-latin-ext-400-normal-BffdBkAA.woff"
	},
	"/assets/montserrat-latin-ext-500-normal-BKtbrd6n.woff2": {
		"type": "font/woff2",
		"etag": "\"7e24-+aenROc8tolF/9Adl5veC+30PtU\"",
		"mtime": "2026-12-30T23:47:37.590Z",
		"size": 32292,
		"path": "../public/assets/montserrat-latin-ext-500-normal-BKtbrd6n.woff2"
	},
	"/assets/montserrat-latin-ext-500-normal-DWPqqZgs.woff": {
		"type": "font/woff",
		"etag": "\"9dc8-50eLFvp/2VoCZU4I0+LJqIRZ2rQ\"",
		"mtime": "2026-12-30T23:47:37.590Z",
		"size": 40392,
		"path": "../public/assets/montserrat-latin-ext-500-normal-DWPqqZgs.woff"
	},
	"/assets/montserrat-latin-ext-600-normal-CSDhkhgS.woff": {
		"type": "font/woff",
		"etag": "\"a04c-IsrrKLlU9grx3BxFBVIcMRoBuj8\"",
		"mtime": "2026-12-30T23:47:37.591Z",
		"size": 41036,
		"path": "../public/assets/montserrat-latin-ext-600-normal-CSDhkhgS.woff"
	},
	"/assets/montserrat-latin-ext-600-normal-DSkTqI9L.woff2": {
		"type": "font/woff2",
		"etag": "\"81a8-h8khaqgR1tELXsgp2Jd8N31OpmI\"",
		"mtime": "2026-12-30T23:47:37.592Z",
		"size": 33192,
		"path": "../public/assets/montserrat-latin-ext-600-normal-DSkTqI9L.woff2"
	},
	"/assets/montserrat-latin-ext-700-normal-BOP2Nhf0.woff2": {
		"type": "font/woff2",
		"etag": "\"82fc-XDvrsjcht7SienQdg6KQtQ7MvtQ\"",
		"mtime": "2026-12-30T23:47:37.593Z",
		"size": 33532,
		"path": "../public/assets/montserrat-latin-ext-700-normal-BOP2Nhf0.woff2"
	},
	"/assets/montserrat-latin-ext-700-normal-DdDFr05Z.woff": {
		"type": "font/woff",
		"etag": "\"a180-4GCSOKJxAO807BD61P/CFS6eQ24\"",
		"mtime": "2026-12-30T23:47:37.593Z",
		"size": 41344,
		"path": "../public/assets/montserrat-latin-ext-700-normal-DdDFr05Z.woff"
	},
	"/assets/montserrat-latin-ext-800-normal-BBvmbyWk.woff2": {
		"type": "font/woff2",
		"etag": "\"8358-Dtm32m4H0rLs1yguaX8xBcmGBPY\"",
		"mtime": "2026-12-30T23:47:37.594Z",
		"size": 33624,
		"path": "../public/assets/montserrat-latin-ext-800-normal-BBvmbyWk.woff2"
	},
	"/assets/montserrat-latin-ext-800-normal-Wjq_OapB.woff": {
		"type": "font/woff",
		"etag": "\"a2d8-11gB1q/yepBXR1jVgyF9IRF28Ns\"",
		"mtime": "2026-12-30T23:47:37.596Z",
		"size": 41688,
		"path": "../public/assets/montserrat-latin-ext-800-normal-Wjq_OapB.woff"
	},
	"/assets/montserrat-vietnamese-400-normal-BeEscFYY.woff": {
		"type": "font/woff",
		"etag": "\"1c64-+sedllZNX0cqVuahrDnrdA+h4yU\"",
		"mtime": "2026-12-30T23:47:37.596Z",
		"size": 7268,
		"path": "../public/assets/montserrat-vietnamese-400-normal-BeEscFYY.woff"
	},
	"/assets/montserrat-vietnamese-400-normal-D4oHqQTd.woff2": {
		"type": "font/woff2",
		"etag": "\"1ed8-/6k5KsO2vKu/Gi3n605RziFEg/c\"",
		"mtime": "2026-12-30T23:47:37.605Z",
		"size": 7896,
		"path": "../public/assets/montserrat-vietnamese-400-normal-D4oHqQTd.woff2"
	},
	"/assets/montserrat-vietnamese-500-normal-DpeZlV_K.woff": {
		"type": "font/woff",
		"etag": "\"1c50-1AzSm/m8pywgIJN445wfJa9/ZAk\"",
		"mtime": "2026-12-30T23:47:37.607Z",
		"size": 7248,
		"path": "../public/assets/montserrat-vietnamese-500-normal-DpeZlV_K.woff"
	},
	"/assets/montserrat-vietnamese-500-normal-NT-t8RG1.woff2": {
		"type": "font/woff2",
		"etag": "\"1ec0-Y5d1Mc83yHFd51ljQKY+KMuS1lU\"",
		"mtime": "2026-12-30T23:47:37.609Z",
		"size": 7872,
		"path": "../public/assets/montserrat-vietnamese-500-normal-NT-t8RG1.woff2"
	},
	"/assets/montserrat-vietnamese-600-normal-DKe6qT_E.woff2": {
		"type": "font/woff2",
		"etag": "\"1ee0-Sds0N5g8wgAdC4lYpM/pd9Xxw2s\"",
		"mtime": "2026-12-30T23:47:37.610Z",
		"size": 7904,
		"path": "../public/assets/montserrat-vietnamese-600-normal-DKe6qT_E.woff2"
	},
	"/assets/montserrat-vietnamese-600-normal-SJ-HTWuM.woff": {
		"type": "font/woff",
		"etag": "\"1c88-V+Jv927Rl1BXcc307ZKNEkhp0qo\"",
		"mtime": "2026-12-30T23:47:37.610Z",
		"size": 7304,
		"path": "../public/assets/montserrat-vietnamese-600-normal-SJ-HTWuM.woff"
	},
	"/assets/montserrat-vietnamese-700-normal-C0x1De3p.woff2": {
		"type": "font/woff2",
		"etag": "\"1ee0-nU7lIy029+qoNeCLkmeF2zhr73o\"",
		"mtime": "2026-12-30T23:47:37.611Z",
		"size": 7904,
		"path": "../public/assets/montserrat-vietnamese-700-normal-C0x1De3p.woff2"
	},
	"/assets/montserrat-vietnamese-700-normal-DnwGT2D9.woff": {
		"type": "font/woff",
		"etag": "\"1c88-/VllKNORyBqOzJ6G6aqSr5GT408\"",
		"mtime": "2026-12-30T23:47:37.612Z",
		"size": 7304,
		"path": "../public/assets/montserrat-vietnamese-700-normal-DnwGT2D9.woff"
	},
	"/assets/montserrat-vietnamese-800-normal-BDwqwvSG.woff2": {
		"type": "font/woff2",
		"etag": "\"1edc-NFCuUvIZgmIJHL22pFeltLf3cBk\"",
		"mtime": "2026-12-30T23:47:37.613Z",
		"size": 7900,
		"path": "../public/assets/montserrat-vietnamese-800-normal-BDwqwvSG.woff2"
	},
	"/assets/index-CCoeVMxz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9d9ee-TmZQd7OUJwP+KkYt/5VgO00SkFM\"",
		"mtime": "2026-12-30T23:47:37.475Z",
		"size": 645614,
		"path": "../public/assets/index-CCoeVMxz.js"
	},
	"/assets/montserrat-vietnamese-800-normal-Chy8GRiB.woff": {
		"type": "font/woff",
		"etag": "\"1ca0-/rzSPcHEx5w8ot5209DotUFz2Es\"",
		"mtime": "2026-12-30T23:47:37.613Z",
		"size": 7328,
		"path": "../public/assets/montserrat-vietnamese-800-normal-Chy8GRiB.woff"
	},
	"/assets/package-BrAUQS2M.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"169-4mDpOrQYv2+HBWfhShJX09S19Zg\"",
		"mtime": "2026-12-30T23:47:37.540Z",
		"size": 361,
		"path": "../public/assets/package-BrAUQS2M.js"
	},
	"/assets/package-search-BWJfXgW5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1da-FPwQ61BsBDb20iE9U0d+pFdRcJo\"",
		"mtime": "2026-12-30T23:47:37.542Z",
		"size": 474,
		"path": "../public/assets/package-search-BWJfXgW5.js"
	},
	"/assets/phone-C46bRF4-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"137-utlhZ7UJKMXZMSEPMugOsiKBFbo\"",
		"mtime": "2026-12-30T23:47:37.543Z",
		"size": 311,
		"path": "../public/assets/phone-C46bRF4-.js"
	},
	"/assets/photo-store-DMhUhM_H.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c75-TfdevYwPFdezpKbofXBrdzpLta8\"",
		"mtime": "2026-12-30T23:47:37.544Z",
		"size": 3189,
		"path": "../public/assets/photo-store-DMhUhM_H.js"
	},
	"/assets/neu-39mWgzjh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dd1-CJYBC/CL8+HUJsRgOHbzQVxvXNw\"",
		"mtime": "2026-12-30T23:47:37.539Z",
		"size": 3537,
		"path": "../public/assets/neu-39mWgzjh.js"
	},
	"/assets/plus-sqMwEzjw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8e-jRwOKfNbZM/izjqybMVPfnIiEz4\"",
		"mtime": "2026-12-30T23:47:37.544Z",
		"size": 142,
		"path": "../public/assets/plus-sqMwEzjw.js"
	},
	"/assets/profil-Bd1I1wwx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d29-8vCALRItR9mXy+QQnqLI6rUn7Qw\"",
		"mtime": "2026-12-30T23:47:37.545Z",
		"size": 7465,
		"path": "../public/assets/profil-Bd1I1wwx.js"
	},
	"/assets/PositionenEditor-Cyr3qSBs.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"787-7BiV5MA/LMFnNLKFvJRY+wuo+ZU\"",
		"mtime": "2026-12-30T23:47:37.478Z",
		"size": 1927,
		"path": "../public/assets/PositionenEditor-Cyr3qSBs.js"
	},
	"/assets/qr-code-DrSq3MeK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"27f-pzMOQRGIFuYqFrSfRN9pBszzhRM\"",
		"mtime": "2026-12-30T23:47:37.546Z",
		"size": 639,
		"path": "../public/assets/qr-code-DrSq3MeK.js"
	},
	"/assets/receipt-Dl51hknD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"119-vj6RWMuBx1+llsRMbfIVJEFCxlA\"",
		"mtime": "2026-12-30T23:47:37.550Z",
		"size": 281,
		"path": "../public/assets/receipt-Dl51hknD.js"
	},
	"/assets/rollen-BAvqEqJG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10f-sCFqoOHwdFhV5bMJ3FabXDdiy+g\"",
		"mtime": "2026-12-30T23:47:37.551Z",
		"size": 271,
		"path": "../public/assets/rollen-BAvqEqJG.js"
	},
	"/assets/root-DLTE-HSj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20-vSYConOtSP6ciwr9zKsPixNwWmc\"",
		"mtime": "2026-12-30T23:47:37.552Z",
		"size": 32,
		"path": "../public/assets/root-DLTE-HSj.js"
	},
	"/assets/routes-DVVwqTKV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ec4-HOJc8QXSx6RF0gOtX2mQxhd6oTI\"",
		"mtime": "2026-12-30T23:47:37.554Z",
		"size": 7876,
		"path": "../public/assets/routes-DVVwqTKV.js"
	},
	"/assets/search-CW4YhHjQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a3-yY6PzRUWJ0CMK4/ROf+NaIJcPE4\"",
		"mtime": "2026-12-30T23:47:37.555Z",
		"size": 163,
		"path": "../public/assets/search-CW4YhHjQ.js"
	},
	"/assets/send-B0rC7Ciq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"117-bNcgEnTr/Km1wVDpnZ0+p9F08WU\"",
		"mtime": "2026-12-30T23:47:37.556Z",
		"size": 279,
		"path": "../public/assets/send-B0rC7Ciq.js"
	},
	"/assets/stammdaten-BnUw8FZJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1109-va9PACmMLS5fZ4RgI59rMTlbMNE\"",
		"mtime": "2026-12-30T23:47:37.557Z",
		"size": 4361,
		"path": "../public/assets/stammdaten-BnUw8FZJ.js"
	},
	"/assets/sparkles-DQY2Q5Hv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e3-TrlRXYE7D0q2rYdIRq+2/RfNnZs\"",
		"mtime": "2026-12-30T23:47:37.556Z",
		"size": 483,
		"path": "../public/assets/sparkles-DQY2Q5Hv.js"
	},
	"/assets/store-B8oh-fSH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"18b0-UNCWf15ivGYpOoWJNGBDtPyvXLs\"",
		"mtime": "2026-12-30T23:47:37.557Z",
		"size": 6320,
		"path": "../public/assets/store-B8oh-fSH.js"
	},
	"/assets/table-PgJfU9X6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"90a-0XhyphXZAwTeZvta1dtRnRy2IVw\"",
		"mtime": "2026-12-30T23:47:37.558Z",
		"size": 2314,
		"path": "../public/assets/table-PgJfU9X6.js"
	},
	"/assets/trash-2-C3R1sQ2p.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13d-1SP7ranUCHTbZCBmAnph26pyKew\"",
		"mtime": "2026-12-30T23:47:37.558Z",
		"size": 317,
		"path": "../public/assets/trash-2-C3R1sQ2p.js"
	},
	"/assets/styles-AmDCZGL3.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"1a99a-B0h8jfdbO7yFj/TK9lZtLnEIkYA\"",
		"mtime": "2026-12-30T23:47:37.615Z",
		"size": 108954,
		"path": "../public/assets/styles-AmDCZGL3.css"
	},
	"/assets/ui-kit-C1VW8_ZB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"625-g1Z67nYUeJoiQXwDuIPMZNjXjxk\"",
		"mtime": "2026-12-30T23:47:37.559Z",
		"size": 1573,
		"path": "../public/assets/ui-kit-C1VW8_ZB.js"
	},
	"/assets/user-KdNfs5lt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b9-UX+YLp7pxx0ltpPqi6sOjLLZURg\"",
		"mtime": "2026-12-30T23:47:37.560Z",
		"size": 185,
		"path": "../public/assets/user-KdNfs5lt.js"
	},
	"/assets/vis-bad-DTmnoXYB.jpg": {
		"type": "image/jpeg",
		"etag": "\"20498-siF0IxWp53zx4VG53d4/N0bluRU\"",
		"mtime": "2026-12-30T23:47:37.617Z",
		"size": 132248,
		"path": "../public/assets/vis-bad-DTmnoXYB.jpg"
	},
	"/assets/vis-kueche-iK8cmEC5.jpg": {
		"type": "image/jpeg",
		"etag": "\"1de48-Xt320zN6pyEl1aVZb5xYnEvYGXY\"",
		"mtime": "2026-12-30T23:47:37.618Z",
		"size": 122440,
		"path": "../public/assets/vis-kueche-iK8cmEC5.jpg"
	},
	"/assets/vis-terrasse-Duu2O4pK.jpg": {
		"type": "image/jpeg",
		"etag": "\"2a259-2F/AOEZRAVp7LbsV0dr2b62KlgE\"",
		"mtime": "2026-12-30T23:47:37.620Z",
		"size": 172633,
		"path": "../public/assets/vis-terrasse-Duu2O4pK.jpg"
	},
	"/assets/visualization-bDK8JHjv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d9-+inYoYawcaOsGRiH/vEdXA1FeEA\"",
		"mtime": "2026-12-30T23:47:37.561Z",
		"size": 473,
		"path": "../public/assets/visualization-bDK8JHjv.js"
	},
	"/assets/vis-vorher-Bl-Lv7Bo.jpg": {
		"type": "image/jpeg",
		"etag": "\"20e41-XqbDYwq5ORd1QxEhLs+2EHoB88w\"",
		"mtime": "2026-12-30T23:47:37.620Z",
		"size": 134721,
		"path": "../public/assets/vis-vorher-Bl-Lv7Bo.jpg"
	},
	"/assets/_customerId-BRZnjvPk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b95-uRRds7S8aXHXehYa+ezqR+QLjvo\"",
		"mtime": "2026-12-30T23:47:37.478Z",
		"size": 2965,
		"path": "../public/assets/_customerId-BRZnjvPk.js"
	},
	"/assets/_orderId-Cq8ThkhV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21c2-fwboKTdEHegV/16PHYRIKNTXPWk\"",
		"mtime": "2026-12-30T23:47:37.479Z",
		"size": 8642,
		"path": "../public/assets/_orderId-Cq8ThkhV.js"
	}
};
//#endregion
//#region #nitro/virtual/public-assets-node
function readAsset(id) {
	const serverDir = dirname(fileURLToPath(globalThis.__nitro_main__));
	return promises.readFile(resolve(serverDir, public_assets_data_default[id].path));
}
//#endregion
//#region #nitro/virtual/public-assets
var publicAssetBases = {};
function isPublicAssetURL(id = "") {
	if (public_assets_data_default[id]) return true;
	for (const base in publicAssetBases) if (id.startsWith(base)) return true;
	return false;
}
function getAsset(id) {
	return public_assets_data_default[id];
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/static.mjs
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
//#endregion
//#region #nitro/virtual/routing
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
var _lazy_Ykhqvn = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_Ykhqvn
	};
	return ((_m, p) => {
		return {
			data,
			params: { "_": p.slice(1) }
		};
	});
})();
var globalMiddleware = [toEventHandler(static_default)].filter(Boolean);
//#endregion
//#region node_modules/nitro/dist/runtime/internal/error/prod.mjs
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
//#endregion
//#region #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
//#endregion
//#region #nitro/virtual/app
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
//#endregion
//#region node_modules/nitro/dist/runtime/internal/app.mjs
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
//#endregion
//#region node_modules/nitro/dist/runtime/internal/error/hooks.mjs
function _captureError(error, type) {
	console.error(`[${type}]`, error);
	useNitroApp().captureError?.(error, { tags: [type] });
}
function trapUnhandledErrors() {
	process.on("unhandledRejection", (error) => _captureError(error, "unhandledRejection"));
	process.on("uncaughtException", (error) => _captureError(error, "uncaughtException"));
}
//#endregion
//#region #nitro/virtual/tracing
var tracingSrvxPlugins = [];
//#endregion
//#region node_modules/nitro/dist/presets/node/runtime/node-server.mjs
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
//#endregion
export { node_server_default as default };
