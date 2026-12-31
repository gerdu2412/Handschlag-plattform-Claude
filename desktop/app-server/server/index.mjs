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
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"a0-CKGXSIe7TSsqDTmGm/nY1t/o5d0\"",
		"mtime": "2026-12-16T13:23:45.000Z",
		"size": 160,
		"path": "../public/robots.txt"
	},
	"/favicon.png": {
		"type": "image/png",
		"etag": "\"e5c-ZFHBmVuXAP+5TZaqw3l7OJChxfk\"",
		"mtime": "2026-12-16T13:23:45.000Z",
		"size": 3676,
		"path": "../public/favicon.png"
	},
	"/assets/app-shell-DPr2Y1cw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1726-Cl0fREYCNKOMJ8Rbn7zqub4XbVI\"",
		"mtime": "2026-12-31T00:19:42.469Z",
		"size": 5926,
		"path": "../public/assets/app-shell-DPr2Y1cw.js"
	},
	"/assets/AppShell-Crl7DQGd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"109d-Nmtyx0yEARIj0dCFoCrsrLgfiKE\"",
		"mtime": "2026-12-31T00:19:42.463Z",
		"size": 4253,
		"path": "../public/assets/AppShell-Crl7DQGd.js"
	},
	"/assets/aufnahme-j6n_7FhH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3e12-DqfXRTFZkz70yQ+NAd+aZtCjc/I\"",
		"mtime": "2026-12-31T00:19:42.470Z",
		"size": 15890,
		"path": "../public/assets/aufnahme-j6n_7FhH.js"
	},
	"/assets/auftraege-fk1b-LaP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cb9-bPy4wiey+UELc6INJvNzDCXlqic\"",
		"mtime": "2026-12-31T00:19:42.470Z",
		"size": 3257,
		"path": "../public/assets/auftraege-fk1b-LaP.js"
	},
	"/assets/auftrag-typen-Cvm2mEZm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b4-a3yWPA+EPUHVN7FggnOSCq8bgtk\"",
		"mtime": "2026-12-31T00:19:42.471Z",
		"size": 436,
		"path": "../public/assets/auftrag-typen-Cvm2mEZm.js"
	},
	"/assets/BeforeAfter-DIUrW8Tz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5be-8ipLUG1xLMwEMFZL8nVcHTyQknU\"",
		"mtime": "2026-12-31T00:19:42.464Z",
		"size": 1470,
		"path": "../public/assets/BeforeAfter-DIUrW8Tz.js"
	},
	"/assets/beispieldaten-hinweis-DnVH_LyM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"374-ZoA7Jjbpg5w/9HNrFxbs9mdinNI\"",
		"mtime": "2026-12-31T00:19:42.471Z",
		"size": 884,
		"path": "../public/assets/beispieldaten-hinweis-DnVH_LyM.js"
	},
	"/assets/bell-BiXsrE_-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"117-YzXJG6IsBbM09NgEI1OTtLXu37E\"",
		"mtime": "2026-12-31T00:19:42.472Z",
		"size": 279,
		"path": "../public/assets/bell-BiXsrE_-.js"
	},
	"/assets/bericht-M1NBBnOy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4f0-N4EuuiDeXeUGqSIVrC/t3Ni+HCw\"",
		"mtime": "2026-12-31T00:19:42.473Z",
		"size": 1264,
		"path": "../public/assets/bericht-M1NBBnOy.js"
	},
	"/assets/bericht._orderId-a4ahRFgq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20ba-1MLcpRofsQE+SIjnTUR3Dt9fa/A\"",
		"mtime": "2026-12-31T00:19:42.473Z",
		"size": 8378,
		"path": "../public/assets/bericht._orderId-a4ahRFgq.js"
	},
	"/assets/booster-C-1MN90D.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13b-KFTC9L7FpGwS+iOWYqDqX4yWA8U\"",
		"mtime": "2026-12-31T00:19:42.474Z",
		"size": 315,
		"path": "../public/assets/booster-C-1MN90D.js"
	},
	"/assets/booster.angebote-DOs3yYXE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8d7-e5jlQTb1HwoE+2IYdwnbabdIPbk\"",
		"mtime": "2026-12-31T00:19:42.474Z",
		"size": 2263,
		"path": "../public/assets/booster.angebote-DOs3yYXE.js"
	},
	"/assets/booster.index-BAgoTQQ5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a32-x7HykPP/hve+09cLKzRkd+n4PLM\"",
		"mtime": "2026-12-31T00:19:42.477Z",
		"size": 6706,
		"path": "../public/assets/booster.index-BAgoTQQ5.js"
	},
	"/assets/booster.auswertung-BGFBzWmp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c59-6iYLrkFay+uB9qX9Y+7IM/zunAY\"",
		"mtime": "2026-12-31T00:19:42.475Z",
		"size": 3161,
		"path": "../public/assets/booster.auswertung-BGFBzWmp.js"
	},
	"/assets/booster.einstellungen-DT9a1DBJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1203-g+o03BWJAcHXfkLVT0Qu5/Kd1Kw\"",
		"mtime": "2026-12-31T00:19:42.476Z",
		"size": 4611,
		"path": "../public/assets/booster.einstellungen-DT9a1DBJ.js"
	},
	"/assets/booster.ideen-Bq8uxtsg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2f40-je+1W2+qYF+B1/8g0g7G9gGrwq0\"",
		"mtime": "2026-12-31T00:19:42.476Z",
		"size": 12096,
		"path": "../public/assets/booster.ideen-Bq8uxtsg.js"
	},
	"/assets/booster.kunden-5ANMRikI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b59-bhSq7axbQxE3zFVqMT/RsUKNLVw\"",
		"mtime": "2026-12-31T00:19:42.478Z",
		"size": 2905,
		"path": "../public/assets/booster.kunden-5ANMRikI.js"
	},
	"/assets/booster.praesentation._id-D8kjMrP1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9f5-yFV13MecpcR7RcxISZBPmByBRMA\"",
		"mtime": "2026-12-31T00:19:42.479Z",
		"size": 2549,
		"path": "../public/assets/booster.praesentation._id-D8kjMrP1.js"
	},
	"/assets/booster.projekte.index-DlKl42ZE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"79b-z56Q5sPWzX+UUzdiqiShPcrXGdo\"",
		"mtime": "2026-12-31T00:19:42.482Z",
		"size": 1947,
		"path": "../public/assets/booster.projekte.index-DlKl42ZE.js"
	},
	"/assets/booster.projekte.neu-Dh-aG56q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b66-fURPt8pYZLYzdsybOEjM219i1Pw\"",
		"mtime": "2026-12-31T00:19:42.483Z",
		"size": 2918,
		"path": "../public/assets/booster.projekte.neu-Dh-aG56q.js"
	},
	"/assets/bot-DZCPjWkd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13d-T/cmxEIe9AiFy3VXHK564vX3zmA\"",
		"mtime": "2026-12-31T00:19:42.485Z",
		"size": 317,
		"path": "../public/assets/bot-DZCPjWkd.js"
	},
	"/assets/booster.projekte._id-BRFMIy_H.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"31f0-jyZKNr1OprFT6IEe5Yu46tQooKw\"",
		"mtime": "2026-12-31T00:19:42.481Z",
		"size": 12784,
		"path": "../public/assets/booster.projekte._id-BRFMIy_H.js"
	},
	"/assets/booster.visualisierungen-EFWBZXxJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"430f-hpZkBZVOPhPeaoX9Wxnp1i+Q6b8\"",
		"mtime": "2026-12-31T00:19:42.484Z",
		"size": 17167,
		"path": "../public/assets/booster.visualisierungen-EFWBZXxJ.js"
	},
	"/assets/buero-aufgaben-Blc7IP1E.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"58-SkOtNqhWC6idg/KAYCDPxiy1XkQ\"",
		"mtime": "2026-12-31T00:19:42.486Z",
		"size": 88,
		"path": "../public/assets/buero-aufgaben-Blc7IP1E.js"
	},
	"/assets/buero-D0Uztpjx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"981f-NSY6nG1XSWPjUv7/gWKPPpH8utE\"",
		"mtime": "2026-12-31T00:19:42.486Z",
		"size": 38943,
		"path": "../public/assets/buero-D0Uztpjx.js"
	},
	"/assets/buero.angebote-1eh-PAZF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1879-5HR77JOBOc1NSFQFrHRwZGNMVGE\"",
		"mtime": "2026-12-31T00:19:42.489Z",
		"size": 6265,
		"path": "../public/assets/buero.angebote-1eh-PAZF.js"
	},
	"/assets/buero.dashboard-D8wFsyo8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ac9-WV/G+ZT5dZFWO12cMAby9xgY74Y\"",
		"mtime": "2026-12-31T00:19:42.491Z",
		"size": 6857,
		"path": "../public/assets/buero.dashboard-D8wFsyo8.js"
	},
	"/assets/buero.auswertungen-Bg7TqIod.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5fd02-L3SsnmWfovVxXCPNi7E7KsbqQIY\"",
		"mtime": "2026-12-31T00:19:42.489Z",
		"size": 392450,
		"path": "../public/assets/buero.auswertungen-Bg7TqIod.js"
	},
	"/assets/buero.dokumente-BIo-ZyXt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12f0-bAaYvFenigQ6neBeavciyVC0Tfc\"",
		"mtime": "2026-12-31T00:19:42.491Z",
		"size": 4848,
		"path": "../public/assets/buero.dokumente-BIo-ZyXt.js"
	},
	"/assets/buero.anfragen-D6lA6sEb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3dc8-7FouzGeHWnyTT5AYwdQotcSoSUM\"",
		"mtime": "2026-12-31T00:19:42.487Z",
		"size": 15816,
		"path": "../public/assets/buero.anfragen-D6lA6sEb.js"
	},
	"/assets/buero.einstellungen-BHqBeUzU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9cb3-wvc+nTjSloRuegYYoa5rI4Ifmhc\"",
		"mtime": "2026-12-31T00:19:42.492Z",
		"size": 40115,
		"path": "../public/assets/buero.einstellungen-BHqBeUzU.js"
	},
	"/assets/buero.rechnungen-xM1MfZ-o.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2c77-Or8pAdJWvUV5H3AFyrXYy29AV3M\"",
		"mtime": "2026-12-31T00:19:42.492Z",
		"size": 11383,
		"path": "../public/assets/buero.rechnungen-xM1MfZ-o.js"
	},
	"/assets/buero.termine-DINeKT1P.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ec4-zE9r1gxlavXq5yBlaAjglpqqnP0\"",
		"mtime": "2026-12-31T00:19:42.493Z",
		"size": 7876,
		"path": "../public/assets/buero.termine-DINeKT1P.js"
	},
	"/assets/building-2-DeP88fPs.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"174-vm8BsBuOwozkrXA4tuPtl8t/6so\"",
		"mtime": "2026-12-31T00:19:42.494Z",
		"size": 372,
		"path": "../public/assets/building-2-DeP88fPs.js"
	},
	"/assets/calendar-days-DyL9OT1M.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e3-Yy4RiIqdg8r7Dc4mtDByTyrw9/Q\"",
		"mtime": "2026-12-31T00:19:42.496Z",
		"size": 483,
		"path": "../public/assets/calendar-days-DyL9OT1M.js"
	},
	"/assets/button-BqI7kaZW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1254-gI/vVMXTAuXVqGS4fFwtckDcGNU\"",
		"mtime": "2026-12-31T00:19:42.495Z",
		"size": 4692,
		"path": "../public/assets/button-BqI7kaZW.js"
	},
	"/assets/camera-B651o4Q2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"145-VVt9YYhWvL7BwV3nF9/Qn9yJ4DU\"",
		"mtime": "2026-12-31T00:19:42.496Z",
		"size": 325,
		"path": "../public/assets/camera-B651o4Q2.js"
	},
	"/assets/card-DewFfKA7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"489-NNrhd50w3zvF8CrpjJZLB2lL3Nw\"",
		"mtime": "2026-12-31T00:19:42.497Z",
		"size": 1161,
		"path": "../public/assets/card-DewFfKA7.js"
	},
	"/assets/check-CKC5kJYp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"71-jBGJ/8d5eW3UkJtqolF1LIIEla4\"",
		"mtime": "2026-12-31T00:19:42.498Z",
		"size": 113,
		"path": "../public/assets/check-CKC5kJYp.js"
	},
	"/assets/circle-check-B2J5IWSy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a7-6tmzy7b6h3ZnL11gcpO4sjyZ3i0\"",
		"mtime": "2026-12-31T00:19:42.499Z",
		"size": 167,
		"path": "../public/assets/circle-check-B2J5IWSy.js"
	},
	"/assets/client-CTLAGG9d.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"95e-oVq2tmPKXM5p4MQYnFp5MPrAMOg\"",
		"mtime": "2026-12-31T00:19:42.500Z",
		"size": 2398,
		"path": "../public/assets/client-CTLAGG9d.js"
	},
	"/assets/clipboard-list-Bifq-YvW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"190-KrNUwZo45X/IFqxzmDSRBkkhH/8\"",
		"mtime": "2026-12-31T00:19:42.501Z",
		"size": 400,
		"path": "../public/assets/clipboard-list-Bifq-YvW.js"
	},
	"/assets/clock-BUNZICez.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9e-2IrGUcvNnUenz5XCXC6ZkSpIb8A\"",
		"mtime": "2026-12-31T00:19:42.502Z",
		"size": 158,
		"path": "../public/assets/clock-BUNZICez.js"
	},
	"/assets/data-CpgmEGaA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10f7-Nzgr8ypX0fBjgR81PcYOFcwYbVs\"",
		"mtime": "2026-12-31T00:19:42.502Z",
		"size": 4343,
		"path": "../public/assets/data-CpgmEGaA.js"
	},
	"/assets/Combination-BxDUXQ90.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d2e9-YujozLSaNEkexQQWMUUbdVrkuho\"",
		"mtime": "2026-12-31T00:19:42.465Z",
		"size": 53993,
		"path": "../public/assets/Combination-BxDUXQ90.js"
	},
	"/assets/details-Cg4cdlmx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dc8-hTCvg9VXOt+xPb+XyZjKME7ZHqI\"",
		"mtime": "2026-12-31T00:19:42.503Z",
		"size": 3528,
		"path": "../public/assets/details-Cg4cdlmx.js"
	},
	"/assets/dist-BbQjQSKY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"948-4Z0jG6V/Q2FRbQ1rJIvUVga8pus\"",
		"mtime": "2026-12-31T00:19:42.504Z",
		"size": 2376,
		"path": "../public/assets/dist-BbQjQSKY.js"
	},
	"/assets/einrichtung-Jl5TWv-i.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"80b-FV/CCyi/15SJktMt6BT9/Q0rEKw\"",
		"mtime": "2026-12-31T00:19:42.504Z",
		"size": 2059,
		"path": "../public/assets/einrichtung-Jl5TWv-i.js"
	},
	"/assets/file-down-CQVyxY3X.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"158-+d+H0RvOuqdxJvg9FQYbb+MTea4\"",
		"mtime": "2026-12-31T00:19:42.506Z",
		"size": 344,
		"path": "../public/assets/file-down-CQVyxY3X.js"
	},
	"/assets/file-text-Bp_D9Uwj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"176-2y6lyIoh/gkU44XJmbYlKx+3e3U\"",
		"mtime": "2026-12-31T00:19:42.507Z",
		"size": 374,
		"path": "../public/assets/file-text-Bp_D9Uwj.js"
	},
	"/assets/external-link-B3unN5Kb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f0-oqtRZ+JunGYs3n/Scp5fyVn2nPc\"",
		"mtime": "2026-12-31T00:19:42.505Z",
		"size": 240,
		"path": "../public/assets/external-link-B3unN5Kb.js"
	},
	"/assets/folder-open-ZIoc0H4d.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"119-4TXyMJfinHrw57C3NpbXhkPmy2E\"",
		"mtime": "2026-12-31T00:19:42.509Z",
		"size": 281,
		"path": "../public/assets/folder-open-ZIoc0H4d.js"
	},
	"/assets/inbox-BKmXBhiC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"113-ecqYlHL2tE4D1iy/V2sDb/bBhIs\"",
		"mtime": "2026-12-31T00:19:42.510Z",
		"size": 275,
		"path": "../public/assets/inbox-BKmXBhiC.js"
	},
	"/assets/foto-8bnLNVKh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e4f-5i/Osdu7pJmUqm2kOtinojy3Uqk\"",
		"mtime": "2026-12-31T00:19:42.509Z",
		"size": 7759,
		"path": "../public/assets/foto-8bnLNVKh.js"
	},
	"/assets/input-D-wgfGPq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"26d-/ModvaDT8/O6sRt/NMWMbNV4UWU\"",
		"mtime": "2026-12-31T00:19:42.511Z",
		"size": 621,
		"path": "../public/assets/input-D-wgfGPq.js"
	},
	"/assets/ki-Cixs_Q6U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c80-O2ANcGY1vwr5Ubud+sdyNkltf2M\"",
		"mtime": "2026-12-31T00:19:42.514Z",
		"size": 3200,
		"path": "../public/assets/ki-Cixs_Q6U.js"
	},
	"/assets/kunden-gHCA5CVk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d58-1oWfRuzpMvWAz+S0unEJSWoeq54\"",
		"mtime": "2026-12-31T00:19:42.516Z",
		"size": 3416,
		"path": "../public/assets/kunden-gHCA5CVk.js"
	},
	"/assets/jsx-runtime-KJkY8l8U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2157-uh2PnvJKYWZAlieFni6eRY8YAVs\"",
		"mtime": "2026-12-31T00:19:42.511Z",
		"size": 8535,
		"path": "../public/assets/jsx-runtime-KJkY8l8U.js"
	},
	"/assets/login-BDTWRg2J.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d41-FX1sRxngOpqGAIlXBcbdb8z2AiA\"",
		"mtime": "2026-12-31T00:19:42.517Z",
		"size": 3393,
		"path": "../public/assets/login-BDTWRg2J.js"
	},
	"/assets/link-YOn1mvIc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2c2d-ZrJ0f5XlWYqXOgFtzX9FoC20zOE\"",
		"mtime": "2026-12-31T00:19:42.516Z",
		"size": 11309,
		"path": "../public/assets/link-YOn1mvIc.js"
	},
	"/assets/mail-BE_GNemV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ca-QqEGAXgmUm0rOx8kczgnQJ6WXUM\"",
		"mtime": "2026-12-31T00:19:42.518Z",
		"size": 202,
		"path": "../public/assets/mail-BE_GNemV.js"
	},
	"/assets/Match-QgLrKnS9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1192-GtDrYJE8k3oS4lo/M0868yrQskk\"",
		"mtime": "2026-12-31T00:19:42.466Z",
		"size": 4498,
		"path": "../public/assets/Match-QgLrKnS9.js"
	},
	"/assets/matchContext-3ve4yMhq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8e-/npp7idg8m4LNMP+Cilem+y+ZSI\"",
		"mtime": "2026-12-31T00:19:42.520Z",
		"size": 142,
		"path": "../public/assets/matchContext-3ve4yMhq.js"
	},
	"/assets/marke-BpHI2uMW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dbd-vzaZPDmpY55qJo/IzY10BUkEvmg\"",
		"mtime": "2026-12-31T00:19:42.519Z",
		"size": 3517,
		"path": "../public/assets/marke-BpHI2uMW.js"
	},
	"/assets/map-pin-L_obB-uJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f8-E1pcHiYT+7hNvyf59jpGk5O/tLM\"",
		"mtime": "2026-12-31T00:19:42.518Z",
		"size": 248,
		"path": "../public/assets/map-pin-L_obB-uJ.js"
	},
	"/assets/material-catalog-DEzblNGx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"89f-lPSAebwrL+7DRBnaaKVYXywmuyQ\"",
		"mtime": "2026-12-31T00:19:42.522Z",
		"size": 2207,
		"path": "../public/assets/material-catalog-DEzblNGx.js"
	},
	"/assets/material-AIYSWL9A.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"143b-id9MECsknPoInbIlfsHAbBZQ8r4\"",
		"mtime": "2026-12-31T00:19:42.521Z",
		"size": 5179,
		"path": "../public/assets/material-AIYSWL9A.js"
	},
	"/assets/materialbedarf-z_VI4G1B.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"de7-tdHjO+UUgxt4CGvqNnVY1rEy0oo\"",
		"mtime": "2026-12-31T00:19:42.523Z",
		"size": 3559,
		"path": "../public/assets/materialbedarf-z_VI4G1B.js"
	},
	"/assets/module-CY_ybSvO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e2-6A6M3DBjbjs6ZPkarUpa1/3TiTk\"",
		"mtime": "2026-12-31T00:19:42.525Z",
		"size": 226,
		"path": "../public/assets/module-CY_ybSvO.js"
	},
	"/assets/materialabfrage-DfUYupZz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1703-+mmBhPSDzMSenCK33Mx7q0TIu5M\"",
		"mtime": "2026-12-31T00:19:42.522Z",
		"size": 5891,
		"path": "../public/assets/materialabfrage-DfUYupZz.js"
	},
	"/assets/modul-gesperrt-CzwodZ1U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"701-OjHnNK1nScfk36SCA4W69DDiAGc\"",
		"mtime": "2026-12-31T00:19:42.524Z",
		"size": 1793,
		"path": "../public/assets/modul-gesperrt-CzwodZ1U.js"
	},
	"/assets/mock-CoXL_5NA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1158-++mvRpFfd0nXK0Uky4nUDQnnd8o\"",
		"mtime": "2026-12-31T00:19:42.524Z",
		"size": 4440,
		"path": "../public/assets/mock-CoXL_5NA.js"
	},
	"/assets/montserrat-cyrillic-400-normal-BPq32Q8K.woff2": {
		"type": "font/woff2",
		"etag": "\"2ae4-BAOUDCqvFuM47p0Uw8GWesFDo5g\"",
		"mtime": "2026-12-31T00:19:42.539Z",
		"size": 10980,
		"path": "../public/assets/montserrat-cyrillic-400-normal-BPq32Q8K.woff2"
	},
	"/assets/montserrat-cyrillic-400-normal-jEs4Tk-Z.woff": {
		"type": "font/woff",
		"etag": "\"2aa0-Z5Dd4CcdfweMa4/BshRRz7wl3kg\"",
		"mtime": "2026-12-31T00:19:42.540Z",
		"size": 10912,
		"path": "../public/assets/montserrat-cyrillic-400-normal-jEs4Tk-Z.woff"
	},
	"/assets/montserrat-cyrillic-500-normal-CyGtXmN9.woff": {
		"type": "font/woff",
		"etag": "\"2af0-k+dqLgaPs9+hQxDsXew1F8yLIBs\"",
		"mtime": "2026-12-31T00:19:42.540Z",
		"size": 10992,
		"path": "../public/assets/montserrat-cyrillic-500-normal-CyGtXmN9.woff"
	},
	"/assets/montserrat-cyrillic-500-normal-T0SG181k.woff2": {
		"type": "font/woff2",
		"etag": "\"2b78-qz8VZy8qXF/Z1WRzI/ZnkyhDTA4\"",
		"mtime": "2026-12-31T00:19:42.541Z",
		"size": 11128,
		"path": "../public/assets/montserrat-cyrillic-500-normal-T0SG181k.woff2"
	},
	"/assets/montserrat-cyrillic-600-normal-CQEPC0hM.woff2": {
		"type": "font/woff2",
		"etag": "\"2b70-SId8mdxdiQUnXly44kdhDbK6c+8\"",
		"mtime": "2026-12-31T00:19:42.542Z",
		"size": 11120,
		"path": "../public/assets/montserrat-cyrillic-600-normal-CQEPC0hM.woff2"
	},
	"/assets/montserrat-cyrillic-600-normal-DUglwBrH.woff": {
		"type": "font/woff",
		"etag": "\"2ae0-qQqMEDfeobRRd4dM9wbK4VL7w3Y\"",
		"mtime": "2026-12-31T00:19:42.545Z",
		"size": 10976,
		"path": "../public/assets/montserrat-cyrillic-600-normal-DUglwBrH.woff"
	},
	"/assets/montserrat-cyrillic-700-normal-BvLYcGP1.woff": {
		"type": "font/woff",
		"etag": "\"2ab0-nVoqBHXGPFIa5v3aixeV9DdG6KA\"",
		"mtime": "2026-12-31T00:19:42.546Z",
		"size": 10928,
		"path": "../public/assets/montserrat-cyrillic-700-normal-BvLYcGP1.woff"
	},
	"/assets/montserrat-cyrillic-700-normal-D-Pqjtdp.woff2": {
		"type": "font/woff2",
		"etag": "\"2b98-p7Wwl3faGZ2QXba+O5jbex2or6M\"",
		"mtime": "2026-12-31T00:19:42.546Z",
		"size": 11160,
		"path": "../public/assets/montserrat-cyrillic-700-normal-D-Pqjtdp.woff2"
	},
	"/assets/montserrat-cyrillic-800-normal-B_mUCQ9O.woff": {
		"type": "font/woff",
		"etag": "\"2aac-7s99+We+SAdq7pXdZdIHiicwNB0\"",
		"mtime": "2026-12-31T00:19:42.547Z",
		"size": 10924,
		"path": "../public/assets/montserrat-cyrillic-800-normal-B_mUCQ9O.woff"
	},
	"/assets/montserrat-cyrillic-800-normal-DDmpGQGC.woff2": {
		"type": "font/woff2",
		"etag": "\"2bac-aytWJrStZ8Ryj6aPSag18W+PhtI\"",
		"mtime": "2026-12-31T00:19:42.548Z",
		"size": 11180,
		"path": "../public/assets/montserrat-cyrillic-800-normal-DDmpGQGC.woff2"
	},
	"/assets/montserrat-cyrillic-ext-400-normal-DRPPeomZ.woff": {
		"type": "font/woff",
		"etag": "\"2f38-O6SkN8RSgqnwHWUPMg8Y7T+khto\"",
		"mtime": "2026-12-31T00:19:42.548Z",
		"size": 12088,
		"path": "../public/assets/montserrat-cyrillic-ext-400-normal-DRPPeomZ.woff"
	},
	"/assets/montserrat-cyrillic-ext-400-normal-Xqov12YL.woff2": {
		"type": "font/woff2",
		"etag": "\"2ea4-WlWiYHEMXHyDDquS78xsBx7D7WQ\"",
		"mtime": "2026-12-31T00:19:42.549Z",
		"size": 11940,
		"path": "../public/assets/montserrat-cyrillic-ext-400-normal-Xqov12YL.woff2"
	},
	"/assets/montserrat-cyrillic-ext-500-normal-11xBT7e1.woff2": {
		"type": "font/woff2",
		"etag": "\"2eb4-nMEdFo08Jd6+Kr2eyVzd+YPGEHM\"",
		"mtime": "2026-12-31T00:19:42.550Z",
		"size": 11956,
		"path": "../public/assets/montserrat-cyrillic-ext-500-normal-11xBT7e1.woff2"
	},
	"/assets/montserrat-cyrillic-ext-500-normal-DOzfAZ45.woff": {
		"type": "font/woff",
		"etag": "\"2f18-pA1naGUmU89UHCfYGGeYyYMUN6s\"",
		"mtime": "2026-12-31T00:19:42.551Z",
		"size": 12056,
		"path": "../public/assets/montserrat-cyrillic-ext-500-normal-DOzfAZ45.woff"
	},
	"/assets/montserrat-cyrillic-ext-600-normal-BtBW-rpm.woff2": {
		"type": "font/woff2",
		"etag": "\"2f1c-8klix5SRWaO+tPKB/v43s6udJvc\"",
		"mtime": "2026-12-31T00:19:42.552Z",
		"size": 12060,
		"path": "../public/assets/montserrat-cyrillic-ext-600-normal-BtBW-rpm.woff2"
	},
	"/assets/montserrat-cyrillic-ext-600-normal-wReYPmz2.woff": {
		"type": "font/woff",
		"etag": "\"2f34-PPGmoElPFNdJyRVuelykBT5kZLI\"",
		"mtime": "2026-12-31T00:19:42.553Z",
		"size": 12084,
		"path": "../public/assets/montserrat-cyrillic-ext-600-normal-wReYPmz2.woff"
	},
	"/assets/montserrat-cyrillic-ext-700-normal-D-Mk2xRJ.woff": {
		"type": "font/woff",
		"etag": "\"2f2c-fzxCojsVlnue/J8ctghrSN3rf6g\"",
		"mtime": "2026-12-31T00:19:42.553Z",
		"size": 12076,
		"path": "../public/assets/montserrat-cyrillic-ext-700-normal-D-Mk2xRJ.woff"
	},
	"/assets/montserrat-cyrillic-ext-700-normal-MyDreaeu.woff2": {
		"type": "font/woff2",
		"etag": "\"2f1c-DHRdoXReqprKnUPWqLAD1httwfY\"",
		"mtime": "2026-12-31T00:19:42.554Z",
		"size": 12060,
		"path": "../public/assets/montserrat-cyrillic-ext-700-normal-MyDreaeu.woff2"
	},
	"/assets/montserrat-cyrillic-ext-800-normal-GOAQXnVZ.woff2": {
		"type": "font/woff2",
		"etag": "\"2f70-ID/hnxaPdISmbUXfnmVGyxKpHD0\"",
		"mtime": "2026-12-31T00:19:42.555Z",
		"size": 12144,
		"path": "../public/assets/montserrat-cyrillic-ext-800-normal-GOAQXnVZ.woff2"
	},
	"/assets/montserrat-cyrillic-ext-800-normal-mB3PmEeV.woff": {
		"type": "font/woff",
		"etag": "\"2f04-xe+crpUVyzP7ZboqKuus9MZ81+w\"",
		"mtime": "2026-12-31T00:19:42.556Z",
		"size": 12036,
		"path": "../public/assets/montserrat-cyrillic-ext-800-normal-mB3PmEeV.woff"
	},
	"/assets/montserrat-latin-400-normal-BLhwKU8k.woff2": {
		"type": "font/woff2",
		"etag": "\"495c-biZYrXPdoYPU+il5gJpzoMKdIck\"",
		"mtime": "2026-12-31T00:19:42.557Z",
		"size": 18780,
		"path": "../public/assets/montserrat-latin-400-normal-BLhwKU8k.woff2"
	},
	"/assets/montserrat-latin-500-normal-Dok2oTci.woff": {
		"type": "font/woff",
		"etag": "\"5080-+tRWsyrnbL9nm4qZf8QadJwzQoc\"",
		"mtime": "2026-12-31T00:19:42.560Z",
		"size": 20608,
		"path": "../public/assets/montserrat-latin-500-normal-Dok2oTci.woff"
	},
	"/assets/montserrat-latin-400-normal-xItZbAXg.woff": {
		"type": "font/woff",
		"etag": "\"50a8-4bK85GhNQnM5K12kKDNIgaj5/L8\"",
		"mtime": "2026-12-31T00:19:42.558Z",
		"size": 20648,
		"path": "../public/assets/montserrat-latin-400-normal-xItZbAXg.woff"
	},
	"/assets/montserrat-latin-500-normal-DRFEGfly.woff2": {
		"type": "font/woff2",
		"etag": "\"493c-EqfYHZNuWKtddyiBAPpEfoEyEgE\"",
		"mtime": "2026-12-31T00:19:42.559Z",
		"size": 18748,
		"path": "../public/assets/montserrat-latin-500-normal-DRFEGfly.woff2"
	},
	"/assets/montserrat-latin-600-normal-CdhFl4lI.woff": {
		"type": "font/woff",
		"etag": "\"5044-WGMKb2HDOrtug05bR828KXBPdmk\"",
		"mtime": "2026-12-31T00:19:42.561Z",
		"size": 20548,
		"path": "../public/assets/montserrat-latin-600-normal-CdhFl4lI.woff"
	},
	"/assets/montserrat-latin-600-normal-UVxSCcoG.woff2": {
		"type": "font/woff2",
		"etag": "\"4900-pPZKuKD6IaC1RRHFZpX9X1KzhMA\"",
		"mtime": "2026-12-31T00:19:42.563Z",
		"size": 18688,
		"path": "../public/assets/montserrat-latin-600-normal-UVxSCcoG.woff2"
	},
	"/assets/montserrat-latin-700-normal-BdjcYUrC.woff2": {
		"type": "font/woff2",
		"etag": "\"4988-rl2hXWaG6Hb2HUuUr3afIuZcBtU\"",
		"mtime": "2026-12-31T00:19:42.564Z",
		"size": 18824,
		"path": "../public/assets/montserrat-latin-700-normal-BdjcYUrC.woff2"
	},
	"/assets/montserrat-latin-700-normal-BWkrl476.woff": {
		"type": "font/woff",
		"etag": "\"50c0-DktVomtjpC2PDGnVYGRbb+EI2bE\"",
		"mtime": "2026-12-31T00:19:42.563Z",
		"size": 20672,
		"path": "../public/assets/montserrat-latin-700-normal-BWkrl476.woff"
	},
	"/assets/montserrat-latin-800-normal-axpkC1rd.woff2": {
		"type": "font/woff2",
		"etag": "\"4a44-ojeJahNRvgCRJeifjfE5CqSRI84\"",
		"mtime": "2026-12-31T00:19:42.565Z",
		"size": 19012,
		"path": "../public/assets/montserrat-latin-800-normal-axpkC1rd.woff2"
	},
	"/assets/montserrat-latin-800-normal-C3dfDxXV.woff": {
		"type": "font/woff",
		"etag": "\"50b4-uRo3NZ5JIaEhtYE4Yb5oy2BTW0U\"",
		"mtime": "2026-12-31T00:19:42.565Z",
		"size": 20660,
		"path": "../public/assets/montserrat-latin-800-normal-C3dfDxXV.woff"
	},
	"/assets/montserrat-latin-ext-400-normal-B8bwfy6Y.woff2": {
		"type": "font/woff2",
		"etag": "\"7e10-eO4GIuWdJO3Qzx83tdrueZyrsw0\"",
		"mtime": "2026-12-31T00:19:42.566Z",
		"size": 32272,
		"path": "../public/assets/montserrat-latin-ext-400-normal-B8bwfy6Y.woff2"
	},
	"/assets/montserrat-latin-ext-400-normal-BffdBkAA.woff": {
		"type": "font/woff",
		"etag": "\"9db0-YYQZiWs0IVmpOZtRXUQyAJz5qHw\"",
		"mtime": "2026-12-31T00:19:42.567Z",
		"size": 40368,
		"path": "../public/assets/montserrat-latin-ext-400-normal-BffdBkAA.woff"
	},
	"/assets/montserrat-latin-ext-500-normal-BKtbrd6n.woff2": {
		"type": "font/woff2",
		"etag": "\"7e24-+aenROc8tolF/9Adl5veC+30PtU\"",
		"mtime": "2026-12-31T00:19:42.567Z",
		"size": 32292,
		"path": "../public/assets/montserrat-latin-ext-500-normal-BKtbrd6n.woff2"
	},
	"/assets/montserrat-latin-ext-500-normal-DWPqqZgs.woff": {
		"type": "font/woff",
		"etag": "\"9dc8-50eLFvp/2VoCZU4I0+LJqIRZ2rQ\"",
		"mtime": "2026-12-31T00:19:42.568Z",
		"size": 40392,
		"path": "../public/assets/montserrat-latin-ext-500-normal-DWPqqZgs.woff"
	},
	"/assets/montserrat-latin-ext-600-normal-CSDhkhgS.woff": {
		"type": "font/woff",
		"etag": "\"a04c-IsrrKLlU9grx3BxFBVIcMRoBuj8\"",
		"mtime": "2026-12-31T00:19:42.569Z",
		"size": 41036,
		"path": "../public/assets/montserrat-latin-ext-600-normal-CSDhkhgS.woff"
	},
	"/assets/montserrat-latin-ext-600-normal-DSkTqI9L.woff2": {
		"type": "font/woff2",
		"etag": "\"81a8-h8khaqgR1tELXsgp2Jd8N31OpmI\"",
		"mtime": "2026-12-31T00:19:42.569Z",
		"size": 33192,
		"path": "../public/assets/montserrat-latin-ext-600-normal-DSkTqI9L.woff2"
	},
	"/assets/montserrat-latin-ext-700-normal-BOP2Nhf0.woff2": {
		"type": "font/woff2",
		"etag": "\"82fc-XDvrsjcht7SienQdg6KQtQ7MvtQ\"",
		"mtime": "2026-12-31T00:19:42.571Z",
		"size": 33532,
		"path": "../public/assets/montserrat-latin-ext-700-normal-BOP2Nhf0.woff2"
	},
	"/assets/montserrat-latin-ext-700-normal-DdDFr05Z.woff": {
		"type": "font/woff",
		"etag": "\"a180-4GCSOKJxAO807BD61P/CFS6eQ24\"",
		"mtime": "2026-12-31T00:19:42.571Z",
		"size": 41344,
		"path": "../public/assets/montserrat-latin-ext-700-normal-DdDFr05Z.woff"
	},
	"/assets/montserrat-latin-ext-800-normal-BBvmbyWk.woff2": {
		"type": "font/woff2",
		"etag": "\"8358-Dtm32m4H0rLs1yguaX8xBcmGBPY\"",
		"mtime": "2026-12-31T00:19:42.572Z",
		"size": 33624,
		"path": "../public/assets/montserrat-latin-ext-800-normal-BBvmbyWk.woff2"
	},
	"/assets/montserrat-latin-ext-800-normal-Wjq_OapB.woff": {
		"type": "font/woff",
		"etag": "\"a2d8-11gB1q/yepBXR1jVgyF9IRF28Ns\"",
		"mtime": "2026-12-31T00:19:42.574Z",
		"size": 41688,
		"path": "../public/assets/montserrat-latin-ext-800-normal-Wjq_OapB.woff"
	},
	"/assets/montserrat-vietnamese-400-normal-D4oHqQTd.woff2": {
		"type": "font/woff2",
		"etag": "\"1ed8-/6k5KsO2vKu/Gi3n605RziFEg/c\"",
		"mtime": "2026-12-31T00:19:42.595Z",
		"size": 7896,
		"path": "../public/assets/montserrat-vietnamese-400-normal-D4oHqQTd.woff2"
	},
	"/assets/montserrat-vietnamese-400-normal-BeEscFYY.woff": {
		"type": "font/woff",
		"etag": "\"1c64-+sedllZNX0cqVuahrDnrdA+h4yU\"",
		"mtime": "2026-12-31T00:19:42.577Z",
		"size": 7268,
		"path": "../public/assets/montserrat-vietnamese-400-normal-BeEscFYY.woff"
	},
	"/assets/montserrat-vietnamese-500-normal-DpeZlV_K.woff": {
		"type": "font/woff",
		"etag": "\"1c50-1AzSm/m8pywgIJN445wfJa9/ZAk\"",
		"mtime": "2026-12-31T00:19:42.615Z",
		"size": 7248,
		"path": "../public/assets/montserrat-vietnamese-500-normal-DpeZlV_K.woff"
	},
	"/assets/montserrat-vietnamese-500-normal-NT-t8RG1.woff2": {
		"type": "font/woff2",
		"etag": "\"1ec0-Y5d1Mc83yHFd51ljQKY+KMuS1lU\"",
		"mtime": "2026-12-31T00:19:42.617Z",
		"size": 7872,
		"path": "../public/assets/montserrat-vietnamese-500-normal-NT-t8RG1.woff2"
	},
	"/assets/montserrat-vietnamese-600-normal-DKe6qT_E.woff2": {
		"type": "font/woff2",
		"etag": "\"1ee0-Sds0N5g8wgAdC4lYpM/pd9Xxw2s\"",
		"mtime": "2026-12-31T00:19:42.632Z",
		"size": 7904,
		"path": "../public/assets/montserrat-vietnamese-600-normal-DKe6qT_E.woff2"
	},
	"/assets/montserrat-vietnamese-600-normal-SJ-HTWuM.woff": {
		"type": "font/woff",
		"etag": "\"1c88-V+Jv927Rl1BXcc307ZKNEkhp0qo\"",
		"mtime": "2026-12-31T00:19:42.645Z",
		"size": 7304,
		"path": "../public/assets/montserrat-vietnamese-600-normal-SJ-HTWuM.woff"
	},
	"/assets/montserrat-vietnamese-700-normal-C0x1De3p.woff2": {
		"type": "font/woff2",
		"etag": "\"1ee0-nU7lIy029+qoNeCLkmeF2zhr73o\"",
		"mtime": "2026-12-31T00:19:42.645Z",
		"size": 7904,
		"path": "../public/assets/montserrat-vietnamese-700-normal-C0x1De3p.woff2"
	},
	"/assets/montserrat-vietnamese-700-normal-DnwGT2D9.woff": {
		"type": "font/woff",
		"etag": "\"1c88-/VllKNORyBqOzJ6G6aqSr5GT408\"",
		"mtime": "2026-12-31T00:19:42.647Z",
		"size": 7304,
		"path": "../public/assets/montserrat-vietnamese-700-normal-DnwGT2D9.woff"
	},
	"/assets/montserrat-vietnamese-800-normal-BDwqwvSG.woff2": {
		"type": "font/woff2",
		"etag": "\"1edc-NFCuUvIZgmIJHL22pFeltLf3cBk\"",
		"mtime": "2026-12-31T00:19:42.648Z",
		"size": 7900,
		"path": "../public/assets/montserrat-vietnamese-800-normal-BDwqwvSG.woff2"
	},
	"/assets/montserrat-vietnamese-800-normal-Chy8GRiB.woff": {
		"type": "font/woff",
		"etag": "\"1ca0-/rzSPcHEx5w8ot5209DotUFz2Es\"",
		"mtime": "2026-12-31T00:19:42.650Z",
		"size": 7328,
		"path": "../public/assets/montserrat-vietnamese-800-normal-Chy8GRiB.woff"
	},
	"/assets/index-DtljLDQf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9d9ee-Tm4netDxaLR1FoXYjvH0LI7b1TI\"",
		"mtime": "2026-12-31T00:19:42.462Z",
		"size": 645614,
		"path": "../public/assets/index-DtljLDQf.js"
	},
	"/assets/neu-DABTs5p9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dd1-JGfLlyimNMiI9E+/pdpElMcmqaI\"",
		"mtime": "2026-12-31T00:19:42.526Z",
		"size": 3537,
		"path": "../public/assets/neu-DABTs5p9.js"
	},
	"/assets/package-DFN0-48S.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"169-wxF8u2mdzP9U9ip5On1IlwurFGs\"",
		"mtime": "2026-12-31T00:19:42.526Z",
		"size": 361,
		"path": "../public/assets/package-DFN0-48S.js"
	},
	"/assets/package-search-C215eg9f.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1da-BC3ZK/so7jwP71Uou/cYGhTMvaw\"",
		"mtime": "2026-12-31T00:19:42.527Z",
		"size": 474,
		"path": "../public/assets/package-search-C215eg9f.js"
	},
	"/assets/phone-d3WxqjF2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"137-wk+zENdUlC5NCuozagX40hvhPJo\"",
		"mtime": "2026-12-31T00:19:42.528Z",
		"size": 311,
		"path": "../public/assets/phone-d3WxqjF2.js"
	},
	"/assets/photo-store-N0YvDH7T.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c75-0+wXeIOcEfs13FeO/6cOReb3w40\"",
		"mtime": "2026-12-31T00:19:42.528Z",
		"size": 3189,
		"path": "../public/assets/photo-store-N0YvDH7T.js"
	},
	"/assets/plus-CykoiZiG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8e-5ecW5fMbWkwk1JBlav1h9kYrGfk\"",
		"mtime": "2026-12-31T00:19:42.529Z",
		"size": 142,
		"path": "../public/assets/plus-CykoiZiG.js"
	},
	"/assets/PositionenEditor-BfK_j6Vd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"787-JcnzOMiW93fZNolyIw2T02leaIU\"",
		"mtime": "2026-12-31T00:19:42.467Z",
		"size": 1927,
		"path": "../public/assets/PositionenEditor-BfK_j6Vd.js"
	},
	"/assets/profil-CJ0bElgY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d29-AN+2s3flcetLUsx5Pshyghuk680\"",
		"mtime": "2026-12-31T00:19:42.529Z",
		"size": 7465,
		"path": "../public/assets/profil-CJ0bElgY.js"
	},
	"/assets/qr-code-Bul46Cun.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"27f-xEaKsYoi9hWGoelU7TtjHntHOOs\"",
		"mtime": "2026-12-31T00:19:42.530Z",
		"size": 639,
		"path": "../public/assets/qr-code-Bul46Cun.js"
	},
	"/assets/receipt-6G50P7FQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"119-374eQu2Jo5soH3m8g+mPgKQmVsc\"",
		"mtime": "2026-12-31T00:19:42.531Z",
		"size": 281,
		"path": "../public/assets/receipt-6G50P7FQ.js"
	},
	"/assets/rollen-BAvqEqJG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10f-sCFqoOHwdFhV5bMJ3FabXDdiy+g\"",
		"mtime": "2026-12-31T00:19:42.531Z",
		"size": 271,
		"path": "../public/assets/rollen-BAvqEqJG.js"
	},
	"/assets/root-DLTE-HSj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20-vSYConOtSP6ciwr9zKsPixNwWmc\"",
		"mtime": "2026-12-31T00:19:42.532Z",
		"size": 32,
		"path": "../public/assets/root-DLTE-HSj.js"
	},
	"/assets/routes-BLsy-ta4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ec4-/JxpBkZ7ZJEmtcx41fQuAnD7b8k\"",
		"mtime": "2026-12-31T00:19:42.532Z",
		"size": 7876,
		"path": "../public/assets/routes-BLsy-ta4.js"
	},
	"/assets/search-CYNL2HKx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a3-7+xd8TuDMv2alJBBSfL4pdekwQE\"",
		"mtime": "2026-12-31T00:19:42.533Z",
		"size": 163,
		"path": "../public/assets/search-CYNL2HKx.js"
	},
	"/assets/send-B3ga4ROv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"117-nzwBKlYCiIG/oKH37AmQPhE6850\"",
		"mtime": "2026-12-31T00:19:42.534Z",
		"size": 279,
		"path": "../public/assets/send-B3ga4ROv.js"
	},
	"/assets/sparkles-T2ZYqLH5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e3-TC0ToYLuXFAhfvHOvM0Ow6vuWWE\"",
		"mtime": "2026-12-31T00:19:42.534Z",
		"size": 483,
		"path": "../public/assets/sparkles-T2ZYqLH5.js"
	},
	"/assets/stammdaten-R0G0jr-B.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1109-xLqpj0eWQpzTB0m9B9mxALzzEWY\"",
		"mtime": "2026-12-31T00:19:42.535Z",
		"size": 4361,
		"path": "../public/assets/stammdaten-R0G0jr-B.js"
	},
	"/assets/store-CgmOmoto.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"18b0-dIdoZW+BcEzw+2tsa+BEwzS8LOE\"",
		"mtime": "2026-12-31T00:19:42.535Z",
		"size": 6320,
		"path": "../public/assets/store-CgmOmoto.js"
	},
	"/assets/styles-CXQkG0nu.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"1a9c8-8w0KpmeYreskWFtbrc/bslLmags\"",
		"mtime": "2026-12-31T00:19:42.651Z",
		"size": 109e3,
		"path": "../public/assets/styles-CXQkG0nu.css"
	},
	"/assets/trash-2-11CMmG2M.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13d-Ns0PFPF6oTyeSI/gzfwCTLm4Njs\"",
		"mtime": "2026-12-31T00:19:42.537Z",
		"size": 317,
		"path": "../public/assets/trash-2-11CMmG2M.js"
	},
	"/assets/table-C2-HXTdu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"90a-uAcOMwC3UKNXeqh7J8d4mA3+1ek\"",
		"mtime": "2026-12-31T00:19:42.536Z",
		"size": 2314,
		"path": "../public/assets/table-C2-HXTdu.js"
	},
	"/assets/ui-kit-CzaCV3ux.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"625-kaonzMQYQ94ZUFKfpe2ZE71VmSM\"",
		"mtime": "2026-12-31T00:19:42.537Z",
		"size": 1573,
		"path": "../public/assets/ui-kit-CzaCV3ux.js"
	},
	"/assets/user-lA88e3Xe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b9-1ePnQLjsG7LLYBppWNkyBPSXH24\"",
		"mtime": "2026-12-31T00:19:42.538Z",
		"size": 185,
		"path": "../public/assets/user-lA88e3Xe.js"
	},
	"/assets/vis-bad-DTmnoXYB.jpg": {
		"type": "image/jpeg",
		"etag": "\"20498-siF0IxWp53zx4VG53d4/N0bluRU\"",
		"mtime": "2026-12-31T00:19:42.654Z",
		"size": 132248,
		"path": "../public/assets/vis-bad-DTmnoXYB.jpg"
	},
	"/assets/vis-terrasse-Duu2O4pK.jpg": {
		"type": "image/jpeg",
		"etag": "\"2a259-2F/AOEZRAVp7LbsV0dr2b62KlgE\"",
		"mtime": "2026-12-31T00:19:42.656Z",
		"size": 172633,
		"path": "../public/assets/vis-terrasse-Duu2O4pK.jpg"
	},
	"/assets/vis-kueche-iK8cmEC5.jpg": {
		"type": "image/jpeg",
		"etag": "\"1de48-Xt320zN6pyEl1aVZb5xYnEvYGXY\"",
		"mtime": "2026-12-31T00:19:42.655Z",
		"size": 122440,
		"path": "../public/assets/vis-kueche-iK8cmEC5.jpg"
	},
	"/assets/visualization-bDK8JHjv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d9-+inYoYawcaOsGRiH/vEdXA1FeEA\"",
		"mtime": "2026-12-31T00:19:42.539Z",
		"size": 473,
		"path": "../public/assets/visualization-bDK8JHjv.js"
	},
	"/assets/vis-vorher-Bl-Lv7Bo.jpg": {
		"type": "image/jpeg",
		"etag": "\"20e41-XqbDYwq5ORd1QxEhLs+2EHoB88w\"",
		"mtime": "2026-12-31T00:19:42.656Z",
		"size": 134721,
		"path": "../public/assets/vis-vorher-Bl-Lv7Bo.jpg"
	},
	"/assets/_customerId-4tN6yxqL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b95-a8EfZXNeCtZT0PB5LoJ2WfVMRfI\"",
		"mtime": "2026-12-31T00:19:42.468Z",
		"size": 2965,
		"path": "../public/assets/_customerId-4tN6yxqL.js"
	},
	"/assets/_orderId-ycEyi2yG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21c2-svq/EFNkxQMF4LQ6usfSN0otkOY\"",
		"mtime": "2026-12-31T00:19:42.468Z",
		"size": 8642,
		"path": "../public/assets/_orderId-ycEyi2yG.js"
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
