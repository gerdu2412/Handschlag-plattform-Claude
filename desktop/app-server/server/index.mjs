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
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"a0-CKGXSIe7TSsqDTmGm/nY1t/o5d0\"",
		"mtime": "2026-12-16T13:23:45.000Z",
		"size": 160,
		"path": "../public/robots.txt"
	},
	"/assets/app-shell-Cyopor_K.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1677-HXJbcRBoMWXQsUJDFb4plkvLOhs\"",
		"mtime": "2026-12-31T17:12:26.363Z",
		"size": 5751,
		"path": "../public/assets/app-shell-Cyopor_K.js"
	},
	"/assets/AppShell-C0KeJFLH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"109d-/9pgxdxgtfkVnCUJVNKHmdRrkpU\"",
		"mtime": "2026-12-31T17:12:26.358Z",
		"size": 4253,
		"path": "../public/assets/AppShell-C0KeJFLH.js"
	},
	"/assets/aufnahme-Cz64lGNt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3e39-MeW4cXEYbK+mL2Fa3clWNg+SNXk\"",
		"mtime": "2026-12-31T17:12:26.364Z",
		"size": 15929,
		"path": "../public/assets/aufnahme-Cz64lGNt.js"
	},
	"/assets/auftraege-CyBdv2oN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"152a-lDkYGe3crUUWBdedXVNk4ExQ4Hc\"",
		"mtime": "2026-12-31T17:12:26.364Z",
		"size": 5418,
		"path": "../public/assets/auftraege-CyBdv2oN.js"
	},
	"/assets/BeforeAfter-DIUrW8Tz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5be-8ipLUG1xLMwEMFZL8nVcHTyQknU\"",
		"mtime": "2026-12-31T17:12:26.359Z",
		"size": 1470,
		"path": "../public/assets/BeforeAfter-DIUrW8Tz.js"
	},
	"/assets/auftrag-typen-Cvm2mEZm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b4-a3yWPA+EPUHVN7FggnOSCq8bgtk\"",
		"mtime": "2026-12-31T17:12:26.365Z",
		"size": 436,
		"path": "../public/assets/auftrag-typen-Cvm2mEZm.js"
	},
	"/assets/beispieldaten-hinweis-Bev5I58m.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"374-T49wrYkN5BwdQQiaK5IR2iEW5Os\"",
		"mtime": "2026-12-31T17:12:26.366Z",
		"size": 884,
		"path": "../public/assets/beispieldaten-hinweis-Bev5I58m.js"
	},
	"/assets/bell-CI_-XkV5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"117-EfqrpmXTHniACoJnEFcqdTH+yfc\"",
		"mtime": "2026-12-31T17:12:26.366Z",
		"size": 279,
		"path": "../public/assets/bell-CI_-XkV5.js"
	},
	"/assets/bericht-M1NBBnOy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4f0-N4EuuiDeXeUGqSIVrC/t3Ni+HCw\"",
		"mtime": "2026-12-31T17:12:26.367Z",
		"size": 1264,
		"path": "../public/assets/bericht-M1NBBnOy.js"
	},
	"/assets/bericht._orderId-CKQRcUVE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20dc-eXLPBlWh0T/Be43Zh/pGEGojuj0\"",
		"mtime": "2026-12-31T17:12:26.368Z",
		"size": 8412,
		"path": "../public/assets/bericht._orderId-CKQRcUVE.js"
	},
	"/assets/booster-gP8OEVQf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13b-9W7b/mif8OQ3tkFDHm3efGK+JbA\"",
		"mtime": "2026-12-31T17:12:26.368Z",
		"size": 315,
		"path": "../public/assets/booster-gP8OEVQf.js"
	},
	"/assets/booster.angebote-BoGPmZ7J.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8d7-+2YJf6fGZEM5MsmmncTa4c4qmSY\"",
		"mtime": "2026-12-31T17:12:26.369Z",
		"size": 2263,
		"path": "../public/assets/booster.angebote-BoGPmZ7J.js"
	},
	"/assets/booster.auswertung-DePOs8iC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c59-ZS/i2D5OnBU702EHhDFfbK4JHCY\"",
		"mtime": "2026-12-31T17:12:26.369Z",
		"size": 3161,
		"path": "../public/assets/booster.auswertung-DePOs8iC.js"
	},
	"/assets/booster.index-B3RWmTdk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a32-yqVimN0HMdPxYlsn0vxPa5hYVWU\"",
		"mtime": "2026-12-31T17:12:26.372Z",
		"size": 6706,
		"path": "../public/assets/booster.index-B3RWmTdk.js"
	},
	"/assets/booster.einstellungen-D4nuP7Ue.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1203-eUG1GI/aqdb60ZDcwqfEamrrSnM\"",
		"mtime": "2026-12-31T17:12:26.370Z",
		"size": 4611,
		"path": "../public/assets/booster.einstellungen-D4nuP7Ue.js"
	},
	"/assets/booster.projekte.index-BEbo96BD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"79b-7Ovm/ESNF9DzAW1fFNIdEOU+PYo\"",
		"mtime": "2026-12-31T17:12:26.375Z",
		"size": 1947,
		"path": "../public/assets/booster.projekte.index-BEbo96BD.js"
	},
	"/assets/booster.ideen-DVVDyfi8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2f40-fGatgvmVaHV9Rz1V+bZiGtxsaro\"",
		"mtime": "2026-12-31T17:12:26.371Z",
		"size": 12096,
		"path": "../public/assets/booster.ideen-DVVDyfi8.js"
	},
	"/assets/booster.praesentation._id-rjQ38a4O.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9f5-vlw4FJjGlx/8I7a0bbHtzQrYuWs\"",
		"mtime": "2026-12-31T17:12:26.373Z",
		"size": 2549,
		"path": "../public/assets/booster.praesentation._id-rjQ38a4O.js"
	},
	"/assets/booster.kunden-B3z2ljYo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b59-hsG9ho5PuEaJTd9mFHbdXEFXn9o\"",
		"mtime": "2026-12-31T17:12:26.372Z",
		"size": 2905,
		"path": "../public/assets/booster.kunden-B3z2ljYo.js"
	},
	"/assets/booster.projekte.neu-DeNuVlJO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b66-srj/h6CGE6YOPMNw8LHrTvxA67E\"",
		"mtime": "2026-12-31T17:12:26.376Z",
		"size": 2918,
		"path": "../public/assets/booster.projekte.neu-DeNuVlJO.js"
	},
	"/assets/booster.projekte._id-CbIsi8kE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"31f0-3lj8OKwYmTvisjpjAXlLQZdZZPo\"",
		"mtime": "2026-12-31T17:12:26.374Z",
		"size": 12784,
		"path": "../public/assets/booster.projekte._id-CbIsi8kE.js"
	},
	"/assets/bot-BHFEx3CR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13d-bu1KfWc0cDKowArbrkVo5o55ncw\"",
		"mtime": "2026-12-31T17:12:26.377Z",
		"size": 317,
		"path": "../public/assets/bot-BHFEx3CR.js"
	},
	"/assets/booster.visualisierungen-CcKtPPF0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"430f-bFF7Cp51o0c4DBbkrVn0n72mp5w\"",
		"mtime": "2026-12-31T17:12:26.377Z",
		"size": 17167,
		"path": "../public/assets/booster.visualisierungen-CcKtPPF0.js"
	},
	"/assets/briefcase-business-p5Uz73ij.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13a-IWDoPhGcW8PVKBIyLbYhJ/H5314\"",
		"mtime": "2026-12-31T17:12:26.378Z",
		"size": 314,
		"path": "../public/assets/briefcase-business-p5Uz73ij.js"
	},
	"/assets/buero-aufgaben-Blc7IP1E.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"58-SkOtNqhWC6idg/KAYCDPxiy1XkQ\"",
		"mtime": "2026-12-31T17:12:26.379Z",
		"size": 88,
		"path": "../public/assets/buero-aufgaben-Blc7IP1E.js"
	},
	"/assets/buero-IQQBtQqI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16fa6-d/Abbj6rAYGqmUslVSCrDyOy/2Y\"",
		"mtime": "2026-12-31T17:12:26.378Z",
		"size": 94118,
		"path": "../public/assets/buero-IQQBtQqI.js"
	},
	"/assets/buero.anfragen-BLQ1DxkQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3dd0-PGTUJ0Z9QNBejlh5HDeJAHo9BzI\"",
		"mtime": "2026-12-31T17:12:26.380Z",
		"size": 15824,
		"path": "../public/assets/buero.anfragen-BLQ1DxkQ.js"
	},
	"/assets/buero.angebote-CIqEfihG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1879-9hnJ2sHcxP7NhPgO3Z3Nlf+VBww\"",
		"mtime": "2026-12-31T17:12:26.380Z",
		"size": 6265,
		"path": "../public/assets/buero.angebote-CIqEfihG.js"
	},
	"/assets/buero.auswertungen-CbdXDd8v.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5fd02-qtWJ994ImutTukj6feY9ACon7/Y\"",
		"mtime": "2026-12-31T17:12:26.381Z",
		"size": 392450,
		"path": "../public/assets/buero.auswertungen-CbdXDd8v.js"
	},
	"/assets/buero.dashboard-CqdSy-eG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b0a-H++P7aI2OHGMvNFq+SM52ljBmKM\"",
		"mtime": "2026-12-31T17:12:26.382Z",
		"size": 6922,
		"path": "../public/assets/buero.dashboard-CqdSy-eG.js"
	},
	"/assets/buero.einstellungen-DO23wYwA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"40a0-Ki+7RRezZkyR0T0Q9myS3+2qrbA\"",
		"mtime": "2026-12-31T17:12:26.382Z",
		"size": 16544,
		"path": "../public/assets/buero.einstellungen-DO23wYwA.js"
	},
	"/assets/buero.fahrzeuge-kXf2Z6Tr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e84-pT/1Wd0SkQfJu1WOxT/5p06J4wk\"",
		"mtime": "2026-12-31T17:12:26.383Z",
		"size": 3716,
		"path": "../public/assets/buero.fahrzeuge-kXf2Z6Tr.js"
	},
	"/assets/buero.kunden-DXxJzexR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c5a-7x8sF0FtkrcoOBsjwu5A6Cf0ZpI\"",
		"mtime": "2026-12-31T17:12:26.384Z",
		"size": 3162,
		"path": "../public/assets/buero.kunden-DXxJzexR.js"
	},
	"/assets/buero.material-DVdVeFds.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e6d-qEcjgHaCIP8HL/kAmhz8y1FvHMg\"",
		"mtime": "2026-12-31T17:12:26.384Z",
		"size": 3693,
		"path": "../public/assets/buero.material-DVdVeFds.js"
	},
	"/assets/buero.mitarbeiter-XR01rJpm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d85-SszlobqQjTX4u1MpOV7voJofovA\"",
		"mtime": "2026-12-31T17:12:26.385Z",
		"size": 3461,
		"path": "../public/assets/buero.mitarbeiter-XR01rJpm.js"
	},
	"/assets/buero.projekte-BXioj0yf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"25f1-LNfbDH4bd3JCuz96Yl1P7IyPHek\"",
		"mtime": "2026-12-31T17:12:26.385Z",
		"size": 9713,
		"path": "../public/assets/buero.projekte-BXioj0yf.js"
	},
	"/assets/buero.rechnungen-oQkHeJpS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2ca2-p953/tZsYiFQHHgOXytpjIU7J7I\"",
		"mtime": "2026-12-31T17:12:26.386Z",
		"size": 11426,
		"path": "../public/assets/buero.rechnungen-oQkHeJpS.js"
	},
	"/assets/buero.touren-BZ9Qkht-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1171-URFb0hmTd6XVfEHIMyuYpW0b2eY\"",
		"mtime": "2026-12-31T17:12:26.387Z",
		"size": 4465,
		"path": "../public/assets/buero.touren-BZ9Qkht-.js"
	},
	"/assets/buero.termine-CjEkesiW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2173-KOA+AJNnvbBTpau2I+idAh3FC6g\"",
		"mtime": "2026-12-31T17:12:26.387Z",
		"size": 8563,
		"path": "../public/assets/buero.termine-CjEkesiW.js"
	},
	"/assets/building-2-hrRLqo5i.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"174-Fc7JqZZe9iXU3jUzok7ck8j4LAs\"",
		"mtime": "2026-12-31T17:12:26.389Z",
		"size": 372,
		"path": "../public/assets/building-2-hrRLqo5i.js"
	},
	"/assets/button-6aSW2kf8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"124f-4z6z8GyUnCb4cLVw85BBbQMKPyQ\"",
		"mtime": "2026-12-31T17:12:26.392Z",
		"size": 4687,
		"path": "../public/assets/button-6aSW2kf8.js"
	},
	"/assets/camera-6rq4BKpt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"145-HWkTA2nWXAbGAPk51lu5NqOS2wE\"",
		"mtime": "2026-12-31T17:12:26.394Z",
		"size": 325,
		"path": "../public/assets/camera-6rq4BKpt.js"
	},
	"/assets/car-front-D7X_KbjF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"185-0JXeatZ2vL/U/XLVAeKDpqSgjgs\"",
		"mtime": "2026-12-31T17:12:26.394Z",
		"size": 389,
		"path": "../public/assets/car-front-D7X_KbjF.js"
	},
	"/assets/calendar-days-CAYuPZwW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e3-Va9EjY0iEfKmScG5DW6ikfzhhNA\"",
		"mtime": "2026-12-31T17:12:26.392Z",
		"size": 483,
		"path": "../public/assets/calendar-days-CAYuPZwW.js"
	},
	"/assets/card-CCd9X030.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4aa-cmKnhT0zpwLSeo+NYj8BAdGv0sU\"",
		"mtime": "2026-12-31T17:12:26.395Z",
		"size": 1194,
		"path": "../public/assets/card-CCd9X030.js"
	},
	"/assets/check-DmewlaU4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"71-lO3cdy3ABWXKAVzchqgZ8TFXHVY\"",
		"mtime": "2026-12-31T17:12:26.396Z",
		"size": 113,
		"path": "../public/assets/check-DmewlaU4.js"
	},
	"/assets/clipboard-list-CmV8C0Bk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"190-zO27THb74t+cjCTwHFSEHu9F+io\"",
		"mtime": "2026-12-31T17:12:26.398Z",
		"size": 400,
		"path": "../public/assets/clipboard-list-CmV8C0Bk.js"
	},
	"/assets/client-8ysMav--.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"36bf4-/kcaA7L5twDggmgTZl4bu4NPjko\"",
		"mtime": "2026-12-31T17:12:26.397Z",
		"size": 224244,
		"path": "../public/assets/client-8ysMav--.js"
	},
	"/assets/client-BLBWG_sm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"980-34ixL6KNKduOHNMMfQTr5ASesR0\"",
		"mtime": "2026-12-31T17:12:26.398Z",
		"size": 2432,
		"path": "../public/assets/client-BLBWG_sm.js"
	},
	"/assets/clock-BSa3lkRV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9e-fCpTlLvgDORPIPH+fvKMb+xB2Yg\"",
		"mtime": "2026-12-31T17:12:26.399Z",
		"size": 158,
		"path": "../public/assets/clock-BSa3lkRV.js"
	},
	"/assets/circle-check-CHxlF5og.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a7-VxjC52Qn7O0VA6ZEFhfP+/SsJpg\"",
		"mtime": "2026-12-31T17:12:26.396Z",
		"size": 167,
		"path": "../public/assets/circle-check-CHxlF5og.js"
	},
	"/assets/data-CpgmEGaA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10f7-Nzgr8ypX0fBjgR81PcYOFcwYbVs\"",
		"mtime": "2026-12-31T17:12:26.400Z",
		"size": 4343,
		"path": "../public/assets/data-CpgmEGaA.js"
	},
	"/assets/details-Cg4cdlmx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dc8-hTCvg9VXOt+xPb+XyZjKME7ZHqI\"",
		"mtime": "2026-12-31T17:12:26.400Z",
		"size": 3528,
		"path": "../public/assets/details-Cg4cdlmx.js"
	},
	"/assets/dist-uR2201cs.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6e1-sNGyIikoF7FsQXQbzz6p4XZ1XDE\"",
		"mtime": "2026-12-31T17:12:26.401Z",
		"size": 1761,
		"path": "../public/assets/dist-uR2201cs.js"
	},
	"/assets/einrichtung-BqyzKCoT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82d-SHc8tAtUiExCAjnu462gEB0tHTI\"",
		"mtime": "2026-12-31T17:12:26.403Z",
		"size": 2093,
		"path": "../public/assets/einrichtung-BqyzKCoT.js"
	},
	"/assets/dist-DYFTgIVr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2bc-jNiJtFyg5AZ70tr9/GbIkssQQjw\"",
		"mtime": "2026-12-31T17:12:26.401Z",
		"size": 700,
		"path": "../public/assets/dist-DYFTgIVr.js"
	},
	"/assets/erweiterungen-D_VgUbFH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6f7-owOKaNbOLb1h6klA7/3bFwDzlWc\"",
		"mtime": "2026-12-31T17:12:26.404Z",
		"size": 1783,
		"path": "../public/assets/erweiterungen-D_VgUbFH.js"
	},
	"/assets/file-text-BJBKiFeK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"176-Cn/CL+5fJ0AyWn3lFxge/onCYPA\"",
		"mtime": "2026-12-31T17:12:26.405Z",
		"size": 374,
		"path": "../public/assets/file-text-BJBKiFeK.js"
	},
	"/assets/index-AmVS4jqs.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"60426-m+H28FglK3lacOcNBNIiVeKkwY0\"",
		"mtime": "2026-12-31T17:12:26.358Z",
		"size": 394278,
		"path": "../public/assets/index-AmVS4jqs.js"
	},
	"/assets/file-down-URoX8VJd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"158-46BlA38g8P/UI6gqzSFs9by2CIc\"",
		"mtime": "2026-12-31T17:12:26.404Z",
		"size": 344,
		"path": "../public/assets/file-down-URoX8VJd.js"
	},
	"/assets/jsx-runtime-KJkY8l8U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2157-uh2PnvJKYWZAlieFni6eRY8YAVs\"",
		"mtime": "2026-12-31T17:12:26.408Z",
		"size": 8535,
		"path": "../public/assets/jsx-runtime-KJkY8l8U.js"
	},
	"/assets/input-BXGZaL0B.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"26d-U2BlqWrz8kPjqmtPh8XTGSsmc14\"",
		"mtime": "2026-12-31T17:12:26.407Z",
		"size": 621,
		"path": "../public/assets/input-BXGZaL0B.js"
	},
	"/assets/inbox-hR_Igyam.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"113-bmME5QSGaarZMlJFhdn6Iv4Q4/w\"",
		"mtime": "2026-12-31T17:12:26.406Z",
		"size": 275,
		"path": "../public/assets/inbox-hR_Igyam.js"
	},
	"/assets/ki-hT45snNe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ca1-BMwDfpFjXgWq9uJK/8d5mu+QJ14\"",
		"mtime": "2026-12-31T17:12:26.408Z",
		"size": 3233,
		"path": "../public/assets/ki-hT45snNe.js"
	},
	"/assets/foto-BeVu9WrR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e4a-wmALqWBn0Xz6POieucd0mo6AoSQ\"",
		"mtime": "2026-12-31T17:12:26.406Z",
		"size": 7754,
		"path": "../public/assets/foto-BeVu9WrR.js"
	},
	"/assets/login-Ch_YRQUX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d63-DQ0DOD3Mf/G+SDLF5hKZIxLETgo\"",
		"mtime": "2026-12-31T17:12:26.411Z",
		"size": 3427,
		"path": "../public/assets/login-Ch_YRQUX.js"
	},
	"/assets/map-pin-BBqxeQlA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f8-Jkfh29+kRECIJ8HoWI3fu3lMopc\"",
		"mtime": "2026-12-31T17:12:26.412Z",
		"size": 248,
		"path": "../public/assets/map-pin-BBqxeQlA.js"
	},
	"/assets/link-YOn1mvIc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2c2d-ZrJ0f5XlWYqXOgFtzX9FoC20zOE\"",
		"mtime": "2026-12-31T17:12:26.410Z",
		"size": 11309,
		"path": "../public/assets/link-YOn1mvIc.js"
	},
	"/assets/marke-DxPP4YDU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dde-YLHvn2oT6p4DmRZMdnzLHJ7Hjh8\"",
		"mtime": "2026-12-31T17:12:26.412Z",
		"size": 3550,
		"path": "../public/assets/marke-DxPP4YDU.js"
	},
	"/assets/kunden-C55nRRyO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d58-YIswwTJguBuxHeiCE5XecaMS4kU\"",
		"mtime": "2026-12-31T17:12:26.409Z",
		"size": 3416,
		"path": "../public/assets/kunden-C55nRRyO.js"
	},
	"/assets/mail-DZbZiUST.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ca-nzq7IJy1+DEm87jOdTy1NjrT93U\"",
		"mtime": "2026-12-31T17:12:26.411Z",
		"size": 202,
		"path": "../public/assets/mail-DZbZiUST.js"
	},
	"/assets/Match-QgLrKnS9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1192-GtDrYJE8k3oS4lo/M0868yrQskk\"",
		"mtime": "2026-12-31T17:12:26.360Z",
		"size": 4498,
		"path": "../public/assets/Match-QgLrKnS9.js"
	},
	"/assets/matchContext-3ve4yMhq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8e-/npp7idg8m4LNMP+Cilem+y+ZSI\"",
		"mtime": "2026-12-31T17:12:26.413Z",
		"size": 142,
		"path": "../public/assets/matchContext-3ve4yMhq.js"
	},
	"/assets/material-BOvxp7yg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"145c-M/xPmy1aiPq82bRsWVmP5op8cos\"",
		"mtime": "2026-12-31T17:12:26.414Z",
		"size": 5212,
		"path": "../public/assets/material-BOvxp7yg.js"
	},
	"/assets/material-catalog-DEzblNGx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"89f-lPSAebwrL+7DRBnaaKVYXywmuyQ\"",
		"mtime": "2026-12-31T17:12:26.415Z",
		"size": 2207,
		"path": "../public/assets/material-catalog-DEzblNGx.js"
	},
	"/assets/materialabfrage-DLcGKfy6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"178d-vFSApJNWMSuZ+anN1w/suiWqqYw\"",
		"mtime": "2026-12-31T17:12:26.415Z",
		"size": 6029,
		"path": "../public/assets/materialabfrage-DLcGKfy6.js"
	},
	"/assets/materialbedarf-BpUmow6b.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"de7-xLE31bwMhStJj5GtVEnbQk5+rQ8\"",
		"mtime": "2026-12-31T17:12:26.416Z",
		"size": 3559,
		"path": "../public/assets/materialbedarf-BpUmow6b.js"
	},
	"/assets/mock-C1Dhl-HC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"114f-PKZ6NF4Q8bDGvs1MqKH6I/EtGAs\"",
		"mtime": "2026-12-31T17:12:26.417Z",
		"size": 4431,
		"path": "../public/assets/mock-C1Dhl-HC.js"
	},
	"/assets/module-CY_ybSvO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e2-6A6M3DBjbjs6ZPkarUpa1/3TiTk\"",
		"mtime": "2026-12-31T17:12:26.418Z",
		"size": 226,
		"path": "../public/assets/module-CY_ybSvO.js"
	},
	"/assets/modul-gesperrt-6jyS3ygM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"723-J9hsBajIqHbd+o3kHQKYk481VuY\"",
		"mtime": "2026-12-31T17:12:26.417Z",
		"size": 1827,
		"path": "../public/assets/modul-gesperrt-6jyS3ygM.js"
	},
	"/assets/montserrat-cyrillic-400-normal-BPq32Q8K.woff2": {
		"type": "font/woff2",
		"etag": "\"2ae4-BAOUDCqvFuM47p0Uw8GWesFDo5g\"",
		"mtime": "2026-12-31T17:12:26.442Z",
		"size": 10980,
		"path": "../public/assets/montserrat-cyrillic-400-normal-BPq32Q8K.woff2"
	},
	"/assets/montserrat-cyrillic-400-normal-jEs4Tk-Z.woff": {
		"type": "font/woff",
		"etag": "\"2aa0-Z5Dd4CcdfweMa4/BshRRz7wl3kg\"",
		"mtime": "2026-12-31T17:12:26.443Z",
		"size": 10912,
		"path": "../public/assets/montserrat-cyrillic-400-normal-jEs4Tk-Z.woff"
	},
	"/assets/montserrat-cyrillic-500-normal-CyGtXmN9.woff": {
		"type": "font/woff",
		"etag": "\"2af0-k+dqLgaPs9+hQxDsXew1F8yLIBs\"",
		"mtime": "2026-12-31T17:12:26.444Z",
		"size": 10992,
		"path": "../public/assets/montserrat-cyrillic-500-normal-CyGtXmN9.woff"
	},
	"/assets/montserrat-cyrillic-500-normal-T0SG181k.woff2": {
		"type": "font/woff2",
		"etag": "\"2b78-qz8VZy8qXF/Z1WRzI/ZnkyhDTA4\"",
		"mtime": "2026-12-31T17:12:26.445Z",
		"size": 11128,
		"path": "../public/assets/montserrat-cyrillic-500-normal-T0SG181k.woff2"
	},
	"/assets/montserrat-cyrillic-600-normal-CQEPC0hM.woff2": {
		"type": "font/woff2",
		"etag": "\"2b70-SId8mdxdiQUnXly44kdhDbK6c+8\"",
		"mtime": "2026-12-31T17:12:26.446Z",
		"size": 11120,
		"path": "../public/assets/montserrat-cyrillic-600-normal-CQEPC0hM.woff2"
	},
	"/assets/montserrat-cyrillic-600-normal-DUglwBrH.woff": {
		"type": "font/woff",
		"etag": "\"2ae0-qQqMEDfeobRRd4dM9wbK4VL7w3Y\"",
		"mtime": "2026-12-31T17:12:26.447Z",
		"size": 10976,
		"path": "../public/assets/montserrat-cyrillic-600-normal-DUglwBrH.woff"
	},
	"/assets/montserrat-cyrillic-700-normal-BvLYcGP1.woff": {
		"type": "font/woff",
		"etag": "\"2ab0-nVoqBHXGPFIa5v3aixeV9DdG6KA\"",
		"mtime": "2026-12-31T17:12:26.447Z",
		"size": 10928,
		"path": "../public/assets/montserrat-cyrillic-700-normal-BvLYcGP1.woff"
	},
	"/assets/montserrat-cyrillic-700-normal-D-Pqjtdp.woff2": {
		"type": "font/woff2",
		"etag": "\"2b98-p7Wwl3faGZ2QXba+O5jbex2or6M\"",
		"mtime": "2026-12-31T17:12:26.448Z",
		"size": 11160,
		"path": "../public/assets/montserrat-cyrillic-700-normal-D-Pqjtdp.woff2"
	},
	"/assets/montserrat-cyrillic-800-normal-B_mUCQ9O.woff": {
		"type": "font/woff",
		"etag": "\"2aac-7s99+We+SAdq7pXdZdIHiicwNB0\"",
		"mtime": "2026-12-31T17:12:26.449Z",
		"size": 10924,
		"path": "../public/assets/montserrat-cyrillic-800-normal-B_mUCQ9O.woff"
	},
	"/assets/montserrat-cyrillic-800-normal-DDmpGQGC.woff2": {
		"type": "font/woff2",
		"etag": "\"2bac-aytWJrStZ8Ryj6aPSag18W+PhtI\"",
		"mtime": "2026-12-31T17:12:26.453Z",
		"size": 11180,
		"path": "../public/assets/montserrat-cyrillic-800-normal-DDmpGQGC.woff2"
	},
	"/assets/montserrat-cyrillic-ext-400-normal-DRPPeomZ.woff": {
		"type": "font/woff",
		"etag": "\"2f38-O6SkN8RSgqnwHWUPMg8Y7T+khto\"",
		"mtime": "2026-12-31T17:12:26.454Z",
		"size": 12088,
		"path": "../public/assets/montserrat-cyrillic-ext-400-normal-DRPPeomZ.woff"
	},
	"/assets/montserrat-cyrillic-ext-400-normal-Xqov12YL.woff2": {
		"type": "font/woff2",
		"etag": "\"2ea4-WlWiYHEMXHyDDquS78xsBx7D7WQ\"",
		"mtime": "2026-12-31T17:12:26.455Z",
		"size": 11940,
		"path": "../public/assets/montserrat-cyrillic-ext-400-normal-Xqov12YL.woff2"
	},
	"/assets/montserrat-cyrillic-ext-500-normal-11xBT7e1.woff2": {
		"type": "font/woff2",
		"etag": "\"2eb4-nMEdFo08Jd6+Kr2eyVzd+YPGEHM\"",
		"mtime": "2026-12-31T17:12:26.456Z",
		"size": 11956,
		"path": "../public/assets/montserrat-cyrillic-ext-500-normal-11xBT7e1.woff2"
	},
	"/assets/montserrat-cyrillic-ext-500-normal-DOzfAZ45.woff": {
		"type": "font/woff",
		"etag": "\"2f18-pA1naGUmU89UHCfYGGeYyYMUN6s\"",
		"mtime": "2026-12-31T17:12:26.457Z",
		"size": 12056,
		"path": "../public/assets/montserrat-cyrillic-ext-500-normal-DOzfAZ45.woff"
	},
	"/assets/montserrat-cyrillic-ext-600-normal-BtBW-rpm.woff2": {
		"type": "font/woff2",
		"etag": "\"2f1c-8klix5SRWaO+tPKB/v43s6udJvc\"",
		"mtime": "2026-12-31T17:12:26.457Z",
		"size": 12060,
		"path": "../public/assets/montserrat-cyrillic-ext-600-normal-BtBW-rpm.woff2"
	},
	"/assets/montserrat-cyrillic-ext-600-normal-wReYPmz2.woff": {
		"type": "font/woff",
		"etag": "\"2f34-PPGmoElPFNdJyRVuelykBT5kZLI\"",
		"mtime": "2026-12-31T17:12:26.458Z",
		"size": 12084,
		"path": "../public/assets/montserrat-cyrillic-ext-600-normal-wReYPmz2.woff"
	},
	"/assets/montserrat-cyrillic-ext-700-normal-D-Mk2xRJ.woff": {
		"type": "font/woff",
		"etag": "\"2f2c-fzxCojsVlnue/J8ctghrSN3rf6g\"",
		"mtime": "2026-12-31T17:12:26.459Z",
		"size": 12076,
		"path": "../public/assets/montserrat-cyrillic-ext-700-normal-D-Mk2xRJ.woff"
	},
	"/assets/montserrat-cyrillic-ext-700-normal-MyDreaeu.woff2": {
		"type": "font/woff2",
		"etag": "\"2f1c-DHRdoXReqprKnUPWqLAD1httwfY\"",
		"mtime": "2026-12-31T17:12:26.459Z",
		"size": 12060,
		"path": "../public/assets/montserrat-cyrillic-ext-700-normal-MyDreaeu.woff2"
	},
	"/assets/montserrat-cyrillic-ext-800-normal-GOAQXnVZ.woff2": {
		"type": "font/woff2",
		"etag": "\"2f70-ID/hnxaPdISmbUXfnmVGyxKpHD0\"",
		"mtime": "2026-12-31T17:12:26.461Z",
		"size": 12144,
		"path": "../public/assets/montserrat-cyrillic-ext-800-normal-GOAQXnVZ.woff2"
	},
	"/assets/montserrat-cyrillic-ext-800-normal-mB3PmEeV.woff": {
		"type": "font/woff",
		"etag": "\"2f04-xe+crpUVyzP7ZboqKuus9MZ81+w\"",
		"mtime": "2026-12-31T17:12:26.462Z",
		"size": 12036,
		"path": "../public/assets/montserrat-cyrillic-ext-800-normal-mB3PmEeV.woff"
	},
	"/assets/montserrat-latin-400-normal-BLhwKU8k.woff2": {
		"type": "font/woff2",
		"etag": "\"495c-biZYrXPdoYPU+il5gJpzoMKdIck\"",
		"mtime": "2026-12-31T17:12:26.463Z",
		"size": 18780,
		"path": "../public/assets/montserrat-latin-400-normal-BLhwKU8k.woff2"
	},
	"/assets/montserrat-latin-400-normal-xItZbAXg.woff": {
		"type": "font/woff",
		"etag": "\"50a8-4bK85GhNQnM5K12kKDNIgaj5/L8\"",
		"mtime": "2026-12-31T17:12:26.463Z",
		"size": 20648,
		"path": "../public/assets/montserrat-latin-400-normal-xItZbAXg.woff"
	},
	"/assets/montserrat-latin-500-normal-Dok2oTci.woff": {
		"type": "font/woff",
		"etag": "\"5080-+tRWsyrnbL9nm4qZf8QadJwzQoc\"",
		"mtime": "2026-12-31T17:12:26.465Z",
		"size": 20608,
		"path": "../public/assets/montserrat-latin-500-normal-Dok2oTci.woff"
	},
	"/assets/montserrat-latin-500-normal-DRFEGfly.woff2": {
		"type": "font/woff2",
		"etag": "\"493c-EqfYHZNuWKtddyiBAPpEfoEyEgE\"",
		"mtime": "2026-12-31T17:12:26.464Z",
		"size": 18748,
		"path": "../public/assets/montserrat-latin-500-normal-DRFEGfly.woff2"
	},
	"/assets/montserrat-latin-600-normal-CdhFl4lI.woff": {
		"type": "font/woff",
		"etag": "\"5044-WGMKb2HDOrtug05bR828KXBPdmk\"",
		"mtime": "2026-12-31T17:12:26.466Z",
		"size": 20548,
		"path": "../public/assets/montserrat-latin-600-normal-CdhFl4lI.woff"
	},
	"/assets/montserrat-latin-600-normal-UVxSCcoG.woff2": {
		"type": "font/woff2",
		"etag": "\"4900-pPZKuKD6IaC1RRHFZpX9X1KzhMA\"",
		"mtime": "2026-12-31T17:12:26.467Z",
		"size": 18688,
		"path": "../public/assets/montserrat-latin-600-normal-UVxSCcoG.woff2"
	},
	"/assets/montserrat-latin-700-normal-BWkrl476.woff": {
		"type": "font/woff",
		"etag": "\"50c0-DktVomtjpC2PDGnVYGRbb+EI2bE\"",
		"mtime": "2026-12-31T17:12:26.468Z",
		"size": 20672,
		"path": "../public/assets/montserrat-latin-700-normal-BWkrl476.woff"
	},
	"/assets/montserrat-latin-700-normal-BdjcYUrC.woff2": {
		"type": "font/woff2",
		"etag": "\"4988-rl2hXWaG6Hb2HUuUr3afIuZcBtU\"",
		"mtime": "2026-12-31T17:12:26.469Z",
		"size": 18824,
		"path": "../public/assets/montserrat-latin-700-normal-BdjcYUrC.woff2"
	},
	"/assets/montserrat-latin-800-normal-C3dfDxXV.woff": {
		"type": "font/woff",
		"etag": "\"50b4-uRo3NZ5JIaEhtYE4Yb5oy2BTW0U\"",
		"mtime": "2026-12-31T17:12:26.470Z",
		"size": 20660,
		"path": "../public/assets/montserrat-latin-800-normal-C3dfDxXV.woff"
	},
	"/assets/montserrat-latin-800-normal-axpkC1rd.woff2": {
		"type": "font/woff2",
		"etag": "\"4a44-ojeJahNRvgCRJeifjfE5CqSRI84\"",
		"mtime": "2026-12-31T17:12:26.471Z",
		"size": 19012,
		"path": "../public/assets/montserrat-latin-800-normal-axpkC1rd.woff2"
	},
	"/assets/montserrat-latin-ext-400-normal-BffdBkAA.woff": {
		"type": "font/woff",
		"etag": "\"9db0-YYQZiWs0IVmpOZtRXUQyAJz5qHw\"",
		"mtime": "2026-12-31T17:12:26.472Z",
		"size": 40368,
		"path": "../public/assets/montserrat-latin-ext-400-normal-BffdBkAA.woff"
	},
	"/assets/montserrat-latin-ext-400-normal-B8bwfy6Y.woff2": {
		"type": "font/woff2",
		"etag": "\"7e10-eO4GIuWdJO3Qzx83tdrueZyrsw0\"",
		"mtime": "2026-12-31T17:12:26.471Z",
		"size": 32272,
		"path": "../public/assets/montserrat-latin-ext-400-normal-B8bwfy6Y.woff2"
	},
	"/assets/montserrat-latin-ext-500-normal-BKtbrd6n.woff2": {
		"type": "font/woff2",
		"etag": "\"7e24-+aenROc8tolF/9Adl5veC+30PtU\"",
		"mtime": "2026-12-31T17:12:26.473Z",
		"size": 32292,
		"path": "../public/assets/montserrat-latin-ext-500-normal-BKtbrd6n.woff2"
	},
	"/assets/montserrat-latin-ext-500-normal-DWPqqZgs.woff": {
		"type": "font/woff",
		"etag": "\"9dc8-50eLFvp/2VoCZU4I0+LJqIRZ2rQ\"",
		"mtime": "2026-12-31T17:12:26.474Z",
		"size": 40392,
		"path": "../public/assets/montserrat-latin-ext-500-normal-DWPqqZgs.woff"
	},
	"/assets/montserrat-latin-ext-600-normal-CSDhkhgS.woff": {
		"type": "font/woff",
		"etag": "\"a04c-IsrrKLlU9grx3BxFBVIcMRoBuj8\"",
		"mtime": "2026-12-31T17:12:26.475Z",
		"size": 41036,
		"path": "../public/assets/montserrat-latin-ext-600-normal-CSDhkhgS.woff"
	},
	"/assets/montserrat-latin-ext-600-normal-DSkTqI9L.woff2": {
		"type": "font/woff2",
		"etag": "\"81a8-h8khaqgR1tELXsgp2Jd8N31OpmI\"",
		"mtime": "2026-12-31T17:12:26.476Z",
		"size": 33192,
		"path": "../public/assets/montserrat-latin-ext-600-normal-DSkTqI9L.woff2"
	},
	"/assets/montserrat-latin-ext-700-normal-BOP2Nhf0.woff2": {
		"type": "font/woff2",
		"etag": "\"82fc-XDvrsjcht7SienQdg6KQtQ7MvtQ\"",
		"mtime": "2026-12-31T17:12:26.476Z",
		"size": 33532,
		"path": "../public/assets/montserrat-latin-ext-700-normal-BOP2Nhf0.woff2"
	},
	"/assets/montserrat-latin-ext-700-normal-DdDFr05Z.woff": {
		"type": "font/woff",
		"etag": "\"a180-4GCSOKJxAO807BD61P/CFS6eQ24\"",
		"mtime": "2026-12-31T17:12:26.477Z",
		"size": 41344,
		"path": "../public/assets/montserrat-latin-ext-700-normal-DdDFr05Z.woff"
	},
	"/assets/montserrat-latin-ext-800-normal-BBvmbyWk.woff2": {
		"type": "font/woff2",
		"etag": "\"8358-Dtm32m4H0rLs1yguaX8xBcmGBPY\"",
		"mtime": "2026-12-31T17:12:26.478Z",
		"size": 33624,
		"path": "../public/assets/montserrat-latin-ext-800-normal-BBvmbyWk.woff2"
	},
	"/assets/montserrat-latin-ext-800-normal-Wjq_OapB.woff": {
		"type": "font/woff",
		"etag": "\"a2d8-11gB1q/yepBXR1jVgyF9IRF28Ns\"",
		"mtime": "2026-12-31T17:12:26.479Z",
		"size": 41688,
		"path": "../public/assets/montserrat-latin-ext-800-normal-Wjq_OapB.woff"
	},
	"/assets/montserrat-vietnamese-400-normal-BeEscFYY.woff": {
		"type": "font/woff",
		"etag": "\"1c64-+sedllZNX0cqVuahrDnrdA+h4yU\"",
		"mtime": "2026-12-31T17:12:26.479Z",
		"size": 7268,
		"path": "../public/assets/montserrat-vietnamese-400-normal-BeEscFYY.woff"
	},
	"/assets/montserrat-vietnamese-400-normal-D4oHqQTd.woff2": {
		"type": "font/woff2",
		"etag": "\"1ed8-/6k5KsO2vKu/Gi3n605RziFEg/c\"",
		"mtime": "2026-12-31T17:12:26.480Z",
		"size": 7896,
		"path": "../public/assets/montserrat-vietnamese-400-normal-D4oHqQTd.woff2"
	},
	"/assets/montserrat-vietnamese-500-normal-DpeZlV_K.woff": {
		"type": "font/woff",
		"etag": "\"1c50-1AzSm/m8pywgIJN445wfJa9/ZAk\"",
		"mtime": "2026-12-31T17:12:26.481Z",
		"size": 7248,
		"path": "../public/assets/montserrat-vietnamese-500-normal-DpeZlV_K.woff"
	},
	"/assets/montserrat-vietnamese-500-normal-NT-t8RG1.woff2": {
		"type": "font/woff2",
		"etag": "\"1ec0-Y5d1Mc83yHFd51ljQKY+KMuS1lU\"",
		"mtime": "2026-12-31T17:12:26.481Z",
		"size": 7872,
		"path": "../public/assets/montserrat-vietnamese-500-normal-NT-t8RG1.woff2"
	},
	"/assets/montserrat-vietnamese-600-normal-DKe6qT_E.woff2": {
		"type": "font/woff2",
		"etag": "\"1ee0-Sds0N5g8wgAdC4lYpM/pd9Xxw2s\"",
		"mtime": "2026-12-31T17:12:26.482Z",
		"size": 7904,
		"path": "../public/assets/montserrat-vietnamese-600-normal-DKe6qT_E.woff2"
	},
	"/assets/montserrat-vietnamese-600-normal-SJ-HTWuM.woff": {
		"type": "font/woff",
		"etag": "\"1c88-V+Jv927Rl1BXcc307ZKNEkhp0qo\"",
		"mtime": "2026-12-31T17:12:26.486Z",
		"size": 7304,
		"path": "../public/assets/montserrat-vietnamese-600-normal-SJ-HTWuM.woff"
	},
	"/assets/montserrat-vietnamese-700-normal-C0x1De3p.woff2": {
		"type": "font/woff2",
		"etag": "\"1ee0-nU7lIy029+qoNeCLkmeF2zhr73o\"",
		"mtime": "2026-12-31T17:12:26.488Z",
		"size": 7904,
		"path": "../public/assets/montserrat-vietnamese-700-normal-C0x1De3p.woff2"
	},
	"/assets/montserrat-vietnamese-700-normal-DnwGT2D9.woff": {
		"type": "font/woff",
		"etag": "\"1c88-/VllKNORyBqOzJ6G6aqSr5GT408\"",
		"mtime": "2026-12-31T17:12:26.488Z",
		"size": 7304,
		"path": "../public/assets/montserrat-vietnamese-700-normal-DnwGT2D9.woff"
	},
	"/assets/montserrat-vietnamese-800-normal-BDwqwvSG.woff2": {
		"type": "font/woff2",
		"etag": "\"1edc-NFCuUvIZgmIJHL22pFeltLf3cBk\"",
		"mtime": "2026-12-31T17:12:26.489Z",
		"size": 7900,
		"path": "../public/assets/montserrat-vietnamese-800-normal-BDwqwvSG.woff2"
	},
	"/assets/neu-BAl2an0k.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"eb1-Kq8TuzpjCIURGFv+MvSIdV2gGOk\"",
		"mtime": "2026-12-31T17:12:26.418Z",
		"size": 3761,
		"path": "../public/assets/neu-BAl2an0k.js"
	},
	"/assets/montserrat-vietnamese-800-normal-Chy8GRiB.woff": {
		"type": "font/woff",
		"etag": "\"1ca0-/rzSPcHEx5w8ot5209DotUFz2Es\"",
		"mtime": "2026-12-31T17:12:26.490Z",
		"size": 7328,
		"path": "../public/assets/montserrat-vietnamese-800-normal-Chy8GRiB.woff"
	},
	"/assets/package-search-Cybgysqe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1da-UKvJydoweTVf43RymM7BZNUCz/A\"",
		"mtime": "2026-12-31T17:12:26.423Z",
		"size": 474,
		"path": "../public/assets/package-search-Cybgysqe.js"
	},
	"/assets/package-ToCxzW6E.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"169-3sW4yhkpFvkMCV40fE6qyhM2oR8\"",
		"mtime": "2026-12-31T17:12:26.420Z",
		"size": 361,
		"path": "../public/assets/package-ToCxzW6E.js"
	},
	"/assets/phone-D5jLrvcH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"137-nxFhRicb5GKMVTko+qY2dLTRCBU\"",
		"mtime": "2026-12-31T17:12:26.423Z",
		"size": 311,
		"path": "../public/assets/phone-D5jLrvcH.js"
	},
	"/assets/photo-store-C0Tknnzt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c92-W4fcOf/CBgzNUImDjbFCukvRoY8\"",
		"mtime": "2026-12-31T17:12:26.424Z",
		"size": 3218,
		"path": "../public/assets/photo-store-C0Tknnzt.js"
	},
	"/assets/plus-DO7gzwB5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8e-fo9SoGrPP3KYkaY53w9PaNHusNo\"",
		"mtime": "2026-12-31T17:12:26.425Z",
		"size": 142,
		"path": "../public/assets/plus-DO7gzwB5.js"
	},
	"/assets/PositionenEditor-6q3VQi-l.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"787-xC8HmYjgwJp/3IyqTrFcbx7HOdM\"",
		"mtime": "2026-12-31T17:12:26.360Z",
		"size": 1927,
		"path": "../public/assets/PositionenEditor-6q3VQi-l.js"
	},
	"/assets/preload-helper-Czpn1I53.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4ac-sE+5KsaRXTMfwOfrOATQajMSGV4\"",
		"mtime": "2026-12-31T17:12:26.427Z",
		"size": 1196,
		"path": "../public/assets/preload-helper-Czpn1I53.js"
	},
	"/assets/profil-e3HmjUa_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d4a-XVRIYpUfIbNm8GjFUPfXA8cxL1Y\"",
		"mtime": "2026-12-31T17:12:26.428Z",
		"size": 7498,
		"path": "../public/assets/profil-e3HmjUa_.js"
	},
	"/assets/qr-code-R4ditG7W.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"27f-Mr6tjIoTKLcHAG8lle8cYFfYhm8\"",
		"mtime": "2026-12-31T17:12:26.428Z",
		"size": 639,
		"path": "../public/assets/qr-code-R4ditG7W.js"
	},
	"/assets/receipt-BCcnkYvR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"119-obxR10Md+mWGnTuhrbTe+s06c7g\"",
		"mtime": "2026-12-31T17:12:26.429Z",
		"size": 281,
		"path": "../public/assets/receipt-BCcnkYvR.js"
	},
	"/assets/rollen-BAvqEqJG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10f-sCFqoOHwdFhV5bMJ3FabXDdiy+g\"",
		"mtime": "2026-12-31T17:12:26.430Z",
		"size": 271,
		"path": "../public/assets/rollen-BAvqEqJG.js"
	},
	"/assets/root-DLTE-HSj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20-vSYConOtSP6ciwr9zKsPixNwWmc\"",
		"mtime": "2026-12-31T17:12:26.431Z",
		"size": 32,
		"path": "../public/assets/root-DLTE-HSj.js"
	},
	"/assets/routes-DQizWrWT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ee6-79Upany6fEVcNO6oWWB85IxqYOc\"",
		"mtime": "2026-12-31T17:12:26.431Z",
		"size": 7910,
		"path": "../public/assets/routes-DQizWrWT.js"
	},
	"/assets/send-BLA0uXSo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"117-gadRpEmQHirFWliMHOGTB9fiWtw\"",
		"mtime": "2026-12-31T17:12:26.433Z",
		"size": 279,
		"path": "../public/assets/send-BLA0uXSo.js"
	},
	"/assets/search-2oT6PxAV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a3-FwR3rJ8uF0MG2re0VyjlCfHtS80\"",
		"mtime": "2026-12-31T17:12:26.432Z",
		"size": 163,
		"path": "../public/assets/search-2oT6PxAV.js"
	},
	"/assets/sparkles-BM5Hq7Jr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e3-5Kr/bdW+FiVJSzyIFzQwHaSDuEU\"",
		"mtime": "2026-12-31T17:12:26.433Z",
		"size": 483,
		"path": "../public/assets/sparkles-BM5Hq7Jr.js"
	},
	"/assets/stammdaten-D_KVsVVD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1157-uy9P6jAYGqDscQo23ji0OHS+7rg\"",
		"mtime": "2026-12-31T17:12:26.435Z",
		"size": 4439,
		"path": "../public/assets/stammdaten-D_KVsVVD.js"
	},
	"/assets/store-DV34bf6Z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"19cc-QXVUf3tiDT3VRdGK/+sc+WNuRBY\"",
		"mtime": "2026-12-31T17:12:26.436Z",
		"size": 6604,
		"path": "../public/assets/store-DV34bf6Z.js"
	},
	"/assets/styles-aVBOydZu.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"1a9f3-aXSz8+dnl3csA/5NRkF4aMRog28\"",
		"mtime": "2026-12-31T17:12:26.490Z",
		"size": 109043,
		"path": "../public/assets/styles-aVBOydZu.css"
	},
	"/assets/table-DrLXq_LM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"92b-gST9vY7+OUQoKW3Z2SZaiXuabeM\"",
		"mtime": "2026-12-31T17:12:26.436Z",
		"size": 2347,
		"path": "../public/assets/table-DrLXq_LM.js"
	},
	"/assets/trash-2-BKt7T4fy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13d-OEAJiQvWA1+YgdL71RBbuXdAvQ8\"",
		"mtime": "2026-12-31T17:12:26.437Z",
		"size": 317,
		"path": "../public/assets/trash-2-BKt7T4fy.js"
	},
	"/assets/ui-kit-BviJR38p.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"625-NkcLcl58YOslNOuTLXlxJxmXZmw\"",
		"mtime": "2026-12-31T17:12:26.438Z",
		"size": 1573,
		"path": "../public/assets/ui-kit-BviJR38p.js"
	},
	"/assets/user-BZ96YOlP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b9-L2qHwnrjw1Pg1hq34x4PCIlWddY\"",
		"mtime": "2026-12-31T17:12:26.439Z",
		"size": 185,
		"path": "../public/assets/user-BZ96YOlP.js"
	},
	"/assets/users-CURBCcJp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"127-YQQOI00IoUGUJVSRHiyXtZMIfFg\"",
		"mtime": "2026-12-31T17:12:26.440Z",
		"size": 295,
		"path": "../public/assets/users-CURBCcJp.js"
	},
	"/assets/utils-BN01zi2J.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6ae4-8tT6z+FaxMmS2jItiYxLa2j8Sok\"",
		"mtime": "2026-12-31T17:12:26.441Z",
		"size": 27364,
		"path": "../public/assets/utils-BN01zi2J.js"
	},
	"/assets/vis-bad-DTmnoXYB.jpg": {
		"type": "image/jpeg",
		"etag": "\"20498-siF0IxWp53zx4VG53d4/N0bluRU\"",
		"mtime": "2026-12-31T17:12:26.491Z",
		"size": 132248,
		"path": "../public/assets/vis-bad-DTmnoXYB.jpg"
	},
	"/assets/vis-kueche-iK8cmEC5.jpg": {
		"type": "image/jpeg",
		"etag": "\"1de48-Xt320zN6pyEl1aVZb5xYnEvYGXY\"",
		"mtime": "2026-12-31T17:12:26.492Z",
		"size": 122440,
		"path": "../public/assets/vis-kueche-iK8cmEC5.jpg"
	},
	"/assets/vis-terrasse-Duu2O4pK.jpg": {
		"type": "image/jpeg",
		"etag": "\"2a259-2F/AOEZRAVp7LbsV0dr2b62KlgE\"",
		"mtime": "2026-12-31T17:12:26.492Z",
		"size": 172633,
		"path": "../public/assets/vis-terrasse-Duu2O4pK.jpg"
	},
	"/assets/vis-vorher-Bl-Lv7Bo.jpg": {
		"type": "image/jpeg",
		"etag": "\"20e41-XqbDYwq5ORd1QxEhLs+2EHoB88w\"",
		"mtime": "2026-12-31T17:12:26.494Z",
		"size": 134721,
		"path": "../public/assets/vis-vorher-Bl-Lv7Bo.jpg"
	},
	"/assets/visualization-bDK8JHjv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d9-+inYoYawcaOsGRiH/vEdXA1FeEA\"",
		"mtime": "2026-12-31T17:12:26.441Z",
		"size": 473,
		"path": "../public/assets/visualization-bDK8JHjv.js"
	},
	"/assets/_customerId-BaJff5qc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b95-ZutZAieqdQwonUquCIwZBl1HOtQ\"",
		"mtime": "2026-12-31T17:12:26.361Z",
		"size": 2965,
		"path": "../public/assets/_customerId-BaJff5qc.js"
	},
	"/assets/_orderId-SmA5PWva.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2204-hR4BgSsGFAs9NI5dd1sy3K6zbkk\"",
		"mtime": "2026-12-31T17:12:26.363Z",
		"size": 8708,
		"path": "../public/assets/_orderId-SmA5PWva.js"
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
