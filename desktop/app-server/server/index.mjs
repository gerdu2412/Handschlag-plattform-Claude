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
	"/assets/app-shell-CabtoYvN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1677-ASSOH8Rd52SWYEjllFGWZlZsJ0c\"",
		"mtime": "2026-12-31T16:53:50.298Z",
		"size": 5751,
		"path": "../public/assets/app-shell-CabtoYvN.js"
	},
	"/assets/aufnahme-18Zp7yC3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3e39-TXSW60R8PXNQQuusSuwRTiSYDd0\"",
		"mtime": "2026-12-31T16:53:50.298Z",
		"size": 15929,
		"path": "../public/assets/aufnahme-18Zp7yC3.js"
	},
	"/assets/AppShell-Dx6HjuPq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"109d-f5PE/4FuMqi+yEo1LqWvKdd+EMs\"",
		"mtime": "2026-12-31T16:53:50.292Z",
		"size": 4253,
		"path": "../public/assets/AppShell-Dx6HjuPq.js"
	},
	"/assets/auftraege-jLz0O9RV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"152a-rj5YplyJjF/mFalyQx2Nem+z5DU\"",
		"mtime": "2026-12-31T16:53:50.300Z",
		"size": 5418,
		"path": "../public/assets/auftraege-jLz0O9RV.js"
	},
	"/assets/auftrag-typen-Cvm2mEZm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b4-a3yWPA+EPUHVN7FggnOSCq8bgtk\"",
		"mtime": "2026-12-31T16:53:50.301Z",
		"size": 436,
		"path": "../public/assets/auftrag-typen-Cvm2mEZm.js"
	},
	"/assets/BeforeAfter-DIUrW8Tz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5be-8ipLUG1xLMwEMFZL8nVcHTyQknU\"",
		"mtime": "2026-12-31T16:53:50.292Z",
		"size": 1470,
		"path": "../public/assets/BeforeAfter-DIUrW8Tz.js"
	},
	"/assets/beispieldaten-hinweis-DxsScq3V.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"374-iDhUrfnYv9tSHIKB9CwwJwNBChk\"",
		"mtime": "2026-12-31T16:53:50.301Z",
		"size": 884,
		"path": "../public/assets/beispieldaten-hinweis-DxsScq3V.js"
	},
	"/assets/bell-B3lahZpE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"117-3ews1tthvW9bwzj6RRN6vawiPSI\"",
		"mtime": "2026-12-31T16:53:50.302Z",
		"size": 279,
		"path": "../public/assets/bell-B3lahZpE.js"
	},
	"/assets/bericht-M1NBBnOy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4f0-N4EuuiDeXeUGqSIVrC/t3Ni+HCw\"",
		"mtime": "2026-12-31T16:53:50.303Z",
		"size": 1264,
		"path": "../public/assets/bericht-M1NBBnOy.js"
	},
	"/assets/bericht._orderId-DaNedlP-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20dc-+5X7a8EIM/1Rsw2myT3iSYQhNRg\"",
		"mtime": "2026-12-31T16:53:50.303Z",
		"size": 8412,
		"path": "../public/assets/bericht._orderId-DaNedlP-.js"
	},
	"/assets/booster-CAlcE2uS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13b-VdbvbjUIwdtTVAw4Z5rYho9M3VI\"",
		"mtime": "2026-12-31T16:53:50.303Z",
		"size": 315,
		"path": "../public/assets/booster-CAlcE2uS.js"
	},
	"/assets/booster.angebote-ByH0y78e.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8d7-jubQV8m0697GC+H1r6O7e26eL9E\"",
		"mtime": "2026-12-31T16:53:50.304Z",
		"size": 2263,
		"path": "../public/assets/booster.angebote-ByH0y78e.js"
	},
	"/assets/booster.auswertung-CGUI4a8N.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c59-hD7ASjhrQQ7RLokXjXLvmFGlskQ\"",
		"mtime": "2026-12-31T16:53:50.305Z",
		"size": 3161,
		"path": "../public/assets/booster.auswertung-CGUI4a8N.js"
	},
	"/assets/booster.einstellungen-C2leoMw2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1203-6AjejiABlKPEzjYz76/b4F+50Uw\"",
		"mtime": "2026-12-31T16:53:50.305Z",
		"size": 4611,
		"path": "../public/assets/booster.einstellungen-C2leoMw2.js"
	},
	"/assets/booster.index-Bnj3D-d2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a32-13Az7ih9ITyT96zLkXndnpK/kNI\"",
		"mtime": "2026-12-31T16:53:50.306Z",
		"size": 6706,
		"path": "../public/assets/booster.index-Bnj3D-d2.js"
	},
	"/assets/booster.projekte.index-CSTOqYqM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"79b-rmgwp8nXaPbcCceiS7y2JPUaoG8\"",
		"mtime": "2026-12-31T16:53:50.308Z",
		"size": 1947,
		"path": "../public/assets/booster.projekte.index-CSTOqYqM.js"
	},
	"/assets/booster.ideen-Bfw3gXRa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2f40-IMLma9x3TvOldo49FpkMgPitab0\"",
		"mtime": "2026-12-31T16:53:50.306Z",
		"size": 12096,
		"path": "../public/assets/booster.ideen-Bfw3gXRa.js"
	},
	"/assets/booster.kunden-CZD-nzH7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b59-lFYwQ0R50IDwtfrLdrtHTsh7I3g\"",
		"mtime": "2026-12-31T16:53:50.307Z",
		"size": 2905,
		"path": "../public/assets/booster.kunden-CZD-nzH7.js"
	},
	"/assets/booster.praesentation._id-B78fwyKm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9f5-tDwAq+v5u59u+MOCdmEAIvlMpAM\"",
		"mtime": "2026-12-31T16:53:50.307Z",
		"size": 2549,
		"path": "../public/assets/booster.praesentation._id-B78fwyKm.js"
	},
	"/assets/booster.projekte.neu-B_UmBoHi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b66-MPMTt48vFFgGMoWffC/zimnGAk8\"",
		"mtime": "2026-12-31T16:53:50.309Z",
		"size": 2918,
		"path": "../public/assets/booster.projekte.neu-B_UmBoHi.js"
	},
	"/assets/booster.projekte._id-BHQRBCvx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"31f0-O3U7JAe5xwLVVFir5cLJNpFtjS8\"",
		"mtime": "2026-12-31T16:53:50.308Z",
		"size": 12784,
		"path": "../public/assets/booster.projekte._id-BHQRBCvx.js"
	},
	"/assets/booster.visualisierungen-CZKnhVot.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"430f-AsYUNRnQuj9mhe03Q37sz3iHmNc\"",
		"mtime": "2026-12-31T16:53:50.310Z",
		"size": 17167,
		"path": "../public/assets/booster.visualisierungen-CZKnhVot.js"
	},
	"/assets/bot-D-ll7vLa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13d-TKxxe7cl+22LXJDP7kAIgoh3Ly8\"",
		"mtime": "2026-12-31T16:53:50.311Z",
		"size": 317,
		"path": "../public/assets/bot-D-ll7vLa.js"
	},
	"/assets/briefcase-business-i9bxCg76.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13a-GCdchUkPJgbfC8/xWASeqBqOnxs\"",
		"mtime": "2026-12-31T16:53:50.312Z",
		"size": 314,
		"path": "../public/assets/briefcase-business-i9bxCg76.js"
	},
	"/assets/buero-aufgaben-Blc7IP1E.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"58-SkOtNqhWC6idg/KAYCDPxiy1XkQ\"",
		"mtime": "2026-12-31T16:53:50.314Z",
		"size": 88,
		"path": "../public/assets/buero-aufgaben-Blc7IP1E.js"
	},
	"/assets/buero.anfragen-ZnEn1h-S.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3dd0-N5eQRuss0x00xqlYyTS7FZ8oyhw\"",
		"mtime": "2026-12-31T16:53:50.314Z",
		"size": 15824,
		"path": "../public/assets/buero.anfragen-ZnEn1h-S.js"
	},
	"/assets/buero-_zKP64UK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9dbb-0jq/0KNnRcJ05q8T320+lTNlb/I\"",
		"mtime": "2026-12-31T16:53:50.313Z",
		"size": 40379,
		"path": "../public/assets/buero-_zKP64UK.js"
	},
	"/assets/buero.angebote-DA3HOJKW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1879-1p9qBoGlacFPm7v9D5c3kAi/wHA\"",
		"mtime": "2026-12-31T16:53:50.315Z",
		"size": 6265,
		"path": "../public/assets/buero.angebote-DA3HOJKW.js"
	},
	"/assets/buero.dashboard-Bp9dA4sF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1aea-wIQjnjnEM7HR3UGW2vpvRlq7hYo\"",
		"mtime": "2026-12-31T16:53:50.317Z",
		"size": 6890,
		"path": "../public/assets/buero.dashboard-Bp9dA4sF.js"
	},
	"/assets/buero.auswertungen-BG9gMn9I.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5fd02-IBYimy17DUuwWNXUeaN23VXWURQ\"",
		"mtime": "2026-12-31T16:53:50.317Z",
		"size": 392450,
		"path": "../public/assets/buero.auswertungen-BG9gMn9I.js"
	},
	"/assets/buero.einstellungen-ChZDduxP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9cd4-uba9gkBSP+3aG1XodeJn3ufnFAA\"",
		"mtime": "2026-12-31T16:53:50.318Z",
		"size": 40148,
		"path": "../public/assets/buero.einstellungen-ChZDduxP.js"
	},
	"/assets/buero.fahrzeuge-wH-h4hmK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e84-aHLoT6XDAdrDjMm0o3cgJ6ulSVg\"",
		"mtime": "2026-12-31T16:53:50.318Z",
		"size": 3716,
		"path": "../public/assets/buero.fahrzeuge-wH-h4hmK.js"
	},
	"/assets/buero.kunden-DkORDzRf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c5a-6/xBliTSdFl0ImmMkkhqs6sL47o\"",
		"mtime": "2026-12-31T16:53:50.319Z",
		"size": 3162,
		"path": "../public/assets/buero.kunden-DkORDzRf.js"
	},
	"/assets/buero.material-CPEtJluK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e6d-vIBur+bkbDP2j+sxhMMf2IaIo44\"",
		"mtime": "2026-12-31T16:53:50.320Z",
		"size": 3693,
		"path": "../public/assets/buero.material-CPEtJluK.js"
	},
	"/assets/buero.mitarbeiter-C3KlGHpY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d85-njih/66larmdUalKX5NkUViIWNI\"",
		"mtime": "2026-12-31T16:53:50.321Z",
		"size": 3461,
		"path": "../public/assets/buero.mitarbeiter-C3KlGHpY.js"
	},
	"/assets/buero.projekte-D_dbdMR3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"25f1-p45iposK61RRL/BeNkW8VmmvhGQ\"",
		"mtime": "2026-12-31T16:53:50.321Z",
		"size": 9713,
		"path": "../public/assets/buero.projekte-D_dbdMR3.js"
	},
	"/assets/buero.rechnungen-DISlkZQh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2ca2-W4+lp079teD38qXMlcOsXlM8bT4\"",
		"mtime": "2026-12-31T16:53:50.323Z",
		"size": 11426,
		"path": "../public/assets/buero.rechnungen-DISlkZQh.js"
	},
	"/assets/buero.termine-D9sL6thR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2173-7RhHU/zo9qmSl7gTmM2la/sETPQ\"",
		"mtime": "2026-12-31T16:53:50.323Z",
		"size": 8563,
		"path": "../public/assets/buero.termine-D9sL6thR.js"
	},
	"/assets/buero.touren-Df9miUIz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1171-eVDfllJBUZm7V9Qdb+CddXcrwVk\"",
		"mtime": "2026-12-31T16:53:50.325Z",
		"size": 4465,
		"path": "../public/assets/buero.touren-Df9miUIz.js"
	},
	"/assets/button-6aSW2kf8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"124f-4z6z8GyUnCb4cLVw85BBbQMKPyQ\"",
		"mtime": "2026-12-31T16:53:50.326Z",
		"size": 4687,
		"path": "../public/assets/button-6aSW2kf8.js"
	},
	"/assets/building-2-CAs2aRcK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"174-4HP9cEkS99jwCegpnq1915pv+AM\"",
		"mtime": "2026-12-31T16:53:50.325Z",
		"size": 372,
		"path": "../public/assets/building-2-CAs2aRcK.js"
	},
	"/assets/calendar-days-DEHimIO6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e3-Urz9S+pmHWV203dzJUhXPkcSSpI\"",
		"mtime": "2026-12-31T16:53:50.326Z",
		"size": 483,
		"path": "../public/assets/calendar-days-DEHimIO6.js"
	},
	"/assets/car-front-brIG1w6w.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"185-bXMshnim8qUTJQRpyAdHUJCDUA8\"",
		"mtime": "2026-12-31T16:53:50.329Z",
		"size": 389,
		"path": "../public/assets/car-front-brIG1w6w.js"
	},
	"/assets/check-A5AePBAe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"71-LGYiHrU8+15eAdHqhKi0icKXx/8\"",
		"mtime": "2026-12-31T16:53:50.332Z",
		"size": 113,
		"path": "../public/assets/check-A5AePBAe.js"
	},
	"/assets/circle-check-D0WQ3wmr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a7-CNUtwP1eVNAxwGHC1hJ0HevdTpQ\"",
		"mtime": "2026-12-31T16:53:50.333Z",
		"size": 167,
		"path": "../public/assets/circle-check-D0WQ3wmr.js"
	},
	"/assets/camera-B12TeiMZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"145-mhUCuegCIYK3METdFY6y+wF6PLA\"",
		"mtime": "2026-12-31T16:53:50.328Z",
		"size": 325,
		"path": "../public/assets/camera-B12TeiMZ.js"
	},
	"/assets/client-8ysMav--.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"36bf4-/kcaA7L5twDggmgTZl4bu4NPjko\"",
		"mtime": "2026-12-31T16:53:50.335Z",
		"size": 224244,
		"path": "../public/assets/client-8ysMav--.js"
	},
	"/assets/card-BzXw3QSj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4aa-YcC76Xo2qf5SmOx+eCS/Rz7TI6U\"",
		"mtime": "2026-12-31T16:53:50.330Z",
		"size": 1194,
		"path": "../public/assets/card-BzXw3QSj.js"
	},
	"/assets/client-BRvvipoJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"980-y99E7anV+5RCWBpD3uAUto504tE\"",
		"mtime": "2026-12-31T16:53:50.342Z",
		"size": 2432,
		"path": "../public/assets/client-BRvvipoJ.js"
	},
	"/assets/clipboard-list-y5FnoN8T.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"190-6fY80LMUh1AxmSS8ODz4S0sGGt4\"",
		"mtime": "2026-12-31T16:53:50.347Z",
		"size": 400,
		"path": "../public/assets/clipboard-list-y5FnoN8T.js"
	},
	"/assets/clock-CkUvTzCQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9e-fpEijIqo7z2ULjQP7P/BnEuDhrg\"",
		"mtime": "2026-12-31T16:53:50.348Z",
		"size": 158,
		"path": "../public/assets/clock-CkUvTzCQ.js"
	},
	"/assets/Combination-DOXsI-XA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d30b-7tcnd51u0CtYRBEVNhpcYOUY9r8\"",
		"mtime": "2026-12-31T16:53:50.293Z",
		"size": 54027,
		"path": "../public/assets/Combination-DOXsI-XA.js"
	},
	"/assets/data-CpgmEGaA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10f7-Nzgr8ypX0fBjgR81PcYOFcwYbVs\"",
		"mtime": "2026-12-31T16:53:50.349Z",
		"size": 4343,
		"path": "../public/assets/data-CpgmEGaA.js"
	},
	"/assets/details-Cg4cdlmx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dc8-hTCvg9VXOt+xPb+XyZjKME7ZHqI\"",
		"mtime": "2026-12-31T16:53:50.350Z",
		"size": 3528,
		"path": "../public/assets/details-Cg4cdlmx.js"
	},
	"/assets/dist-Cdej89S0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"948-Fa9MmW4y5RL0J+hL1WYRHqKgjbU\"",
		"mtime": "2026-12-31T16:53:50.350Z",
		"size": 2376,
		"path": "../public/assets/dist-Cdej89S0.js"
	},
	"/assets/einrichtung-b0v9V6Cs.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82d-BN8em85Zeur//BfBWXo5whOfoKU\"",
		"mtime": "2026-12-31T16:53:50.351Z",
		"size": 2093,
		"path": "../public/assets/einrichtung-b0v9V6Cs.js"
	},
	"/assets/erweiterungen-D_VgUbFH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6f7-owOKaNbOLb1h6klA7/3bFwDzlWc\"",
		"mtime": "2026-12-31T16:53:50.354Z",
		"size": 1783,
		"path": "../public/assets/erweiterungen-D_VgUbFH.js"
	},
	"/assets/file-down-nIyrtuQM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"158-d+2Ac3P2ZLde3qf00MflD7KGq3I\"",
		"mtime": "2026-12-31T16:53:50.356Z",
		"size": 344,
		"path": "../public/assets/file-down-nIyrtuQM.js"
	},
	"/assets/file-text-C-SGM0h3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"176-uZfpCkmzHWC8xS4MinGM2OILvBU\"",
		"mtime": "2026-12-31T16:53:50.357Z",
		"size": 374,
		"path": "../public/assets/file-text-C-SGM0h3.js"
	},
	"/assets/foto-CG_YZDAZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e4a-bb9mluYYCUbS0FaoXViLpR8WMH0\"",
		"mtime": "2026-12-31T16:53:50.357Z",
		"size": 7754,
		"path": "../public/assets/foto-CG_YZDAZ.js"
	},
	"/assets/inbox-ImNeNr0L.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"113-1xHox7OhHROi+Rq32etjqLJRum4\"",
		"mtime": "2026-12-31T16:53:50.358Z",
		"size": 275,
		"path": "../public/assets/inbox-ImNeNr0L.js"
	},
	"/assets/index-C7ruuzVY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6042d-vIWNTZD8Ab1GwO5bES0aqzzV7A0\"",
		"mtime": "2026-12-31T16:53:50.291Z",
		"size": 394285,
		"path": "../public/assets/index-C7ruuzVY.js"
	},
	"/assets/jsx-runtime-KJkY8l8U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2157-uh2PnvJKYWZAlieFni6eRY8YAVs\"",
		"mtime": "2026-12-31T16:53:50.359Z",
		"size": 8535,
		"path": "../public/assets/jsx-runtime-KJkY8l8U.js"
	},
	"/assets/input-BXGZaL0B.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"26d-U2BlqWrz8kPjqmtPh8XTGSsmc14\"",
		"mtime": "2026-12-31T16:53:50.358Z",
		"size": 621,
		"path": "../public/assets/input-BXGZaL0B.js"
	},
	"/assets/ki-DA9O-ObY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ca1-amXmsgLxXDsSYlUDw828SP0y6dM\"",
		"mtime": "2026-12-31T16:53:50.360Z",
		"size": 3233,
		"path": "../public/assets/ki-DA9O-ObY.js"
	},
	"/assets/link-YOn1mvIc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2c2d-ZrJ0f5XlWYqXOgFtzX9FoC20zOE\"",
		"mtime": "2026-12-31T16:53:50.365Z",
		"size": 11309,
		"path": "../public/assets/link-YOn1mvIc.js"
	},
	"/assets/kunden-CZa3OAva.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d58-J6Fh/QFYLNt5s1IpM/iLYyYyKAw\"",
		"mtime": "2026-12-31T16:53:50.364Z",
		"size": 3416,
		"path": "../public/assets/kunden-CZa3OAva.js"
	},
	"/assets/login-BhtoxLrM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d63-YV1F6ctsvBOjH/Zyc9tUqq78loM\"",
		"mtime": "2026-12-31T16:53:50.365Z",
		"size": 3427,
		"path": "../public/assets/login-BhtoxLrM.js"
	},
	"/assets/mail-DuLgOB7j.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ca-rnW1oaRDE73A+l7u/+sA1x9BaRc\"",
		"mtime": "2026-12-31T16:53:50.366Z",
		"size": 202,
		"path": "../public/assets/mail-DuLgOB7j.js"
	},
	"/assets/map-pin-DFAcxxqe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f8-kAD49PuDEA8Y+zh+L9DkTHuYKho\"",
		"mtime": "2026-12-31T16:53:50.366Z",
		"size": 248,
		"path": "../public/assets/map-pin-DFAcxxqe.js"
	},
	"/assets/marke-DhkX7jg4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dde-6bUeovIRbKZM/k/blRBmQIWV66o\"",
		"mtime": "2026-12-31T16:53:50.367Z",
		"size": 3550,
		"path": "../public/assets/marke-DhkX7jg4.js"
	},
	"/assets/Match-QgLrKnS9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1192-GtDrYJE8k3oS4lo/M0868yrQskk\"",
		"mtime": "2026-12-31T16:53:50.294Z",
		"size": 4498,
		"path": "../public/assets/Match-QgLrKnS9.js"
	},
	"/assets/matchContext-3ve4yMhq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8e-/npp7idg8m4LNMP+Cilem+y+ZSI\"",
		"mtime": "2026-12-31T16:53:50.368Z",
		"size": 142,
		"path": "../public/assets/matchContext-3ve4yMhq.js"
	},
	"/assets/material-BYYB21vK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"145c-waAcvyOLE+ISHsoJRNVPr3b8w0E\"",
		"mtime": "2026-12-31T16:53:50.369Z",
		"size": 5212,
		"path": "../public/assets/material-BYYB21vK.js"
	},
	"/assets/material-catalog-DEzblNGx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"89f-lPSAebwrL+7DRBnaaKVYXywmuyQ\"",
		"mtime": "2026-12-31T16:53:50.372Z",
		"size": 2207,
		"path": "../public/assets/material-catalog-DEzblNGx.js"
	},
	"/assets/materialabfrage-BixcuBWG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"178d-L4qRCCCns13i7zv4TnWIw5tSFho\"",
		"mtime": "2026-12-31T16:53:50.373Z",
		"size": 6029,
		"path": "../public/assets/materialabfrage-BixcuBWG.js"
	},
	"/assets/materialbedarf-CsHQem95.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"de7-XMMRXbrgjxb/W9R7uDw8mbFDNe4\"",
		"mtime": "2026-12-31T16:53:50.373Z",
		"size": 3559,
		"path": "../public/assets/materialbedarf-CsHQem95.js"
	},
	"/assets/mock-C1Dhl-HC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"114f-PKZ6NF4Q8bDGvs1MqKH6I/EtGAs\"",
		"mtime": "2026-12-31T16:53:50.374Z",
		"size": 4431,
		"path": "../public/assets/mock-C1Dhl-HC.js"
	},
	"/assets/modul-gesperrt-BEjvNjLf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"723-W4M1FpbYyQ7/ZIJVwOcrwzxu854\"",
		"mtime": "2026-12-31T16:53:50.374Z",
		"size": 1827,
		"path": "../public/assets/modul-gesperrt-BEjvNjLf.js"
	},
	"/assets/montserrat-cyrillic-400-normal-jEs4Tk-Z.woff": {
		"type": "font/woff",
		"etag": "\"2aa0-Z5Dd4CcdfweMa4/BshRRz7wl3kg\"",
		"mtime": "2026-12-31T16:53:50.394Z",
		"size": 10912,
		"path": "../public/assets/montserrat-cyrillic-400-normal-jEs4Tk-Z.woff"
	},
	"/assets/montserrat-cyrillic-500-normal-CyGtXmN9.woff": {
		"type": "font/woff",
		"etag": "\"2af0-k+dqLgaPs9+hQxDsXew1F8yLIBs\"",
		"mtime": "2026-12-31T16:53:50.395Z",
		"size": 10992,
		"path": "../public/assets/montserrat-cyrillic-500-normal-CyGtXmN9.woff"
	},
	"/assets/montserrat-cyrillic-500-normal-T0SG181k.woff2": {
		"type": "font/woff2",
		"etag": "\"2b78-qz8VZy8qXF/Z1WRzI/ZnkyhDTA4\"",
		"mtime": "2026-12-31T16:53:50.396Z",
		"size": 11128,
		"path": "../public/assets/montserrat-cyrillic-500-normal-T0SG181k.woff2"
	},
	"/assets/montserrat-cyrillic-600-normal-CQEPC0hM.woff2": {
		"type": "font/woff2",
		"etag": "\"2b70-SId8mdxdiQUnXly44kdhDbK6c+8\"",
		"mtime": "2026-12-31T16:53:50.397Z",
		"size": 11120,
		"path": "../public/assets/montserrat-cyrillic-600-normal-CQEPC0hM.woff2"
	},
	"/assets/montserrat-cyrillic-600-normal-DUglwBrH.woff": {
		"type": "font/woff",
		"etag": "\"2ae0-qQqMEDfeobRRd4dM9wbK4VL7w3Y\"",
		"mtime": "2026-12-31T16:53:50.397Z",
		"size": 10976,
		"path": "../public/assets/montserrat-cyrillic-600-normal-DUglwBrH.woff"
	},
	"/assets/montserrat-cyrillic-700-normal-BvLYcGP1.woff": {
		"type": "font/woff",
		"etag": "\"2ab0-nVoqBHXGPFIa5v3aixeV9DdG6KA\"",
		"mtime": "2026-12-31T16:53:50.399Z",
		"size": 10928,
		"path": "../public/assets/montserrat-cyrillic-700-normal-BvLYcGP1.woff"
	},
	"/assets/montserrat-cyrillic-400-normal-BPq32Q8K.woff2": {
		"type": "font/woff2",
		"etag": "\"2ae4-BAOUDCqvFuM47p0Uw8GWesFDo5g\"",
		"mtime": "2026-12-31T16:53:50.391Z",
		"size": 10980,
		"path": "../public/assets/montserrat-cyrillic-400-normal-BPq32Q8K.woff2"
	},
	"/assets/module-CY_ybSvO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e2-6A6M3DBjbjs6ZPkarUpa1/3TiTk\"",
		"mtime": "2026-12-31T16:53:50.375Z",
		"size": 226,
		"path": "../public/assets/module-CY_ybSvO.js"
	},
	"/assets/montserrat-cyrillic-700-normal-D-Pqjtdp.woff2": {
		"type": "font/woff2",
		"etag": "\"2b98-p7Wwl3faGZ2QXba+O5jbex2or6M\"",
		"mtime": "2026-12-31T16:53:50.404Z",
		"size": 11160,
		"path": "../public/assets/montserrat-cyrillic-700-normal-D-Pqjtdp.woff2"
	},
	"/assets/montserrat-cyrillic-800-normal-DDmpGQGC.woff2": {
		"type": "font/woff2",
		"etag": "\"2bac-aytWJrStZ8Ryj6aPSag18W+PhtI\"",
		"mtime": "2026-12-31T16:53:50.408Z",
		"size": 11180,
		"path": "../public/assets/montserrat-cyrillic-800-normal-DDmpGQGC.woff2"
	},
	"/assets/montserrat-cyrillic-ext-400-normal-DRPPeomZ.woff": {
		"type": "font/woff",
		"etag": "\"2f38-O6SkN8RSgqnwHWUPMg8Y7T+khto\"",
		"mtime": "2026-12-31T16:53:50.408Z",
		"size": 12088,
		"path": "../public/assets/montserrat-cyrillic-ext-400-normal-DRPPeomZ.woff"
	},
	"/assets/montserrat-cyrillic-ext-400-normal-Xqov12YL.woff2": {
		"type": "font/woff2",
		"etag": "\"2ea4-WlWiYHEMXHyDDquS78xsBx7D7WQ\"",
		"mtime": "2026-12-31T16:53:50.409Z",
		"size": 11940,
		"path": "../public/assets/montserrat-cyrillic-ext-400-normal-Xqov12YL.woff2"
	},
	"/assets/montserrat-cyrillic-800-normal-B_mUCQ9O.woff": {
		"type": "font/woff",
		"etag": "\"2aac-7s99+We+SAdq7pXdZdIHiicwNB0\"",
		"mtime": "2026-12-31T16:53:50.405Z",
		"size": 10924,
		"path": "../public/assets/montserrat-cyrillic-800-normal-B_mUCQ9O.woff"
	},
	"/assets/montserrat-cyrillic-ext-500-normal-11xBT7e1.woff2": {
		"type": "font/woff2",
		"etag": "\"2eb4-nMEdFo08Jd6+Kr2eyVzd+YPGEHM\"",
		"mtime": "2026-12-31T16:53:50.416Z",
		"size": 11956,
		"path": "../public/assets/montserrat-cyrillic-ext-500-normal-11xBT7e1.woff2"
	},
	"/assets/montserrat-cyrillic-ext-600-normal-BtBW-rpm.woff2": {
		"type": "font/woff2",
		"etag": "\"2f1c-8klix5SRWaO+tPKB/v43s6udJvc\"",
		"mtime": "2026-12-31T16:53:50.417Z",
		"size": 12060,
		"path": "../public/assets/montserrat-cyrillic-ext-600-normal-BtBW-rpm.woff2"
	},
	"/assets/montserrat-cyrillic-ext-500-normal-DOzfAZ45.woff": {
		"type": "font/woff",
		"etag": "\"2f18-pA1naGUmU89UHCfYGGeYyYMUN6s\"",
		"mtime": "2026-12-31T16:53:50.417Z",
		"size": 12056,
		"path": "../public/assets/montserrat-cyrillic-ext-500-normal-DOzfAZ45.woff"
	},
	"/assets/montserrat-cyrillic-ext-700-normal-D-Mk2xRJ.woff": {
		"type": "font/woff",
		"etag": "\"2f2c-fzxCojsVlnue/J8ctghrSN3rf6g\"",
		"mtime": "2026-12-31T16:53:50.418Z",
		"size": 12076,
		"path": "../public/assets/montserrat-cyrillic-ext-700-normal-D-Mk2xRJ.woff"
	},
	"/assets/montserrat-cyrillic-ext-600-normal-wReYPmz2.woff": {
		"type": "font/woff",
		"etag": "\"2f34-PPGmoElPFNdJyRVuelykBT5kZLI\"",
		"mtime": "2026-12-31T16:53:50.418Z",
		"size": 12084,
		"path": "../public/assets/montserrat-cyrillic-ext-600-normal-wReYPmz2.woff"
	},
	"/assets/montserrat-cyrillic-ext-700-normal-MyDreaeu.woff2": {
		"type": "font/woff2",
		"etag": "\"2f1c-DHRdoXReqprKnUPWqLAD1httwfY\"",
		"mtime": "2026-12-31T16:53:50.419Z",
		"size": 12060,
		"path": "../public/assets/montserrat-cyrillic-ext-700-normal-MyDreaeu.woff2"
	},
	"/assets/montserrat-cyrillic-ext-800-normal-GOAQXnVZ.woff2": {
		"type": "font/woff2",
		"etag": "\"2f70-ID/hnxaPdISmbUXfnmVGyxKpHD0\"",
		"mtime": "2026-12-31T16:53:50.420Z",
		"size": 12144,
		"path": "../public/assets/montserrat-cyrillic-ext-800-normal-GOAQXnVZ.woff2"
	},
	"/assets/montserrat-cyrillic-ext-800-normal-mB3PmEeV.woff": {
		"type": "font/woff",
		"etag": "\"2f04-xe+crpUVyzP7ZboqKuus9MZ81+w\"",
		"mtime": "2026-12-31T16:53:50.420Z",
		"size": 12036,
		"path": "../public/assets/montserrat-cyrillic-ext-800-normal-mB3PmEeV.woff"
	},
	"/assets/montserrat-latin-400-normal-BLhwKU8k.woff2": {
		"type": "font/woff2",
		"etag": "\"495c-biZYrXPdoYPU+il5gJpzoMKdIck\"",
		"mtime": "2026-12-31T16:53:50.421Z",
		"size": 18780,
		"path": "../public/assets/montserrat-latin-400-normal-BLhwKU8k.woff2"
	},
	"/assets/montserrat-latin-400-normal-xItZbAXg.woff": {
		"type": "font/woff",
		"etag": "\"50a8-4bK85GhNQnM5K12kKDNIgaj5/L8\"",
		"mtime": "2026-12-31T16:53:50.421Z",
		"size": 20648,
		"path": "../public/assets/montserrat-latin-400-normal-xItZbAXg.woff"
	},
	"/assets/montserrat-latin-500-normal-Dok2oTci.woff": {
		"type": "font/woff",
		"etag": "\"5080-+tRWsyrnbL9nm4qZf8QadJwzQoc\"",
		"mtime": "2026-12-31T16:53:50.424Z",
		"size": 20608,
		"path": "../public/assets/montserrat-latin-500-normal-Dok2oTci.woff"
	},
	"/assets/montserrat-latin-500-normal-DRFEGfly.woff2": {
		"type": "font/woff2",
		"etag": "\"493c-EqfYHZNuWKtddyiBAPpEfoEyEgE\"",
		"mtime": "2026-12-31T16:53:50.423Z",
		"size": 18748,
		"path": "../public/assets/montserrat-latin-500-normal-DRFEGfly.woff2"
	},
	"/assets/montserrat-latin-600-normal-CdhFl4lI.woff": {
		"type": "font/woff",
		"etag": "\"5044-WGMKb2HDOrtug05bR828KXBPdmk\"",
		"mtime": "2026-12-31T16:53:50.424Z",
		"size": 20548,
		"path": "../public/assets/montserrat-latin-600-normal-CdhFl4lI.woff"
	},
	"/assets/montserrat-latin-600-normal-UVxSCcoG.woff2": {
		"type": "font/woff2",
		"etag": "\"4900-pPZKuKD6IaC1RRHFZpX9X1KzhMA\"",
		"mtime": "2026-12-31T16:53:50.426Z",
		"size": 18688,
		"path": "../public/assets/montserrat-latin-600-normal-UVxSCcoG.woff2"
	},
	"/assets/montserrat-latin-700-normal-BdjcYUrC.woff2": {
		"type": "font/woff2",
		"etag": "\"4988-rl2hXWaG6Hb2HUuUr3afIuZcBtU\"",
		"mtime": "2026-12-31T16:53:50.427Z",
		"size": 18824,
		"path": "../public/assets/montserrat-latin-700-normal-BdjcYUrC.woff2"
	},
	"/assets/montserrat-latin-700-normal-BWkrl476.woff": {
		"type": "font/woff",
		"etag": "\"50c0-DktVomtjpC2PDGnVYGRbb+EI2bE\"",
		"mtime": "2026-12-31T16:53:50.427Z",
		"size": 20672,
		"path": "../public/assets/montserrat-latin-700-normal-BWkrl476.woff"
	},
	"/assets/montserrat-latin-800-normal-axpkC1rd.woff2": {
		"type": "font/woff2",
		"etag": "\"4a44-ojeJahNRvgCRJeifjfE5CqSRI84\"",
		"mtime": "2026-12-31T16:53:50.433Z",
		"size": 19012,
		"path": "../public/assets/montserrat-latin-800-normal-axpkC1rd.woff2"
	},
	"/assets/montserrat-latin-800-normal-C3dfDxXV.woff": {
		"type": "font/woff",
		"etag": "\"50b4-uRo3NZ5JIaEhtYE4Yb5oy2BTW0U\"",
		"mtime": "2026-12-31T16:53:50.432Z",
		"size": 20660,
		"path": "../public/assets/montserrat-latin-800-normal-C3dfDxXV.woff"
	},
	"/assets/montserrat-latin-ext-400-normal-B8bwfy6Y.woff2": {
		"type": "font/woff2",
		"etag": "\"7e10-eO4GIuWdJO3Qzx83tdrueZyrsw0\"",
		"mtime": "2026-12-31T16:53:50.435Z",
		"size": 32272,
		"path": "../public/assets/montserrat-latin-ext-400-normal-B8bwfy6Y.woff2"
	},
	"/assets/montserrat-latin-ext-400-normal-BffdBkAA.woff": {
		"type": "font/woff",
		"etag": "\"9db0-YYQZiWs0IVmpOZtRXUQyAJz5qHw\"",
		"mtime": "2026-12-31T16:53:50.437Z",
		"size": 40368,
		"path": "../public/assets/montserrat-latin-ext-400-normal-BffdBkAA.woff"
	},
	"/assets/montserrat-latin-ext-500-normal-BKtbrd6n.woff2": {
		"type": "font/woff2",
		"etag": "\"7e24-+aenROc8tolF/9Adl5veC+30PtU\"",
		"mtime": "2026-12-31T16:53:50.438Z",
		"size": 32292,
		"path": "../public/assets/montserrat-latin-ext-500-normal-BKtbrd6n.woff2"
	},
	"/assets/montserrat-latin-ext-500-normal-DWPqqZgs.woff": {
		"type": "font/woff",
		"etag": "\"9dc8-50eLFvp/2VoCZU4I0+LJqIRZ2rQ\"",
		"mtime": "2026-12-31T16:53:50.439Z",
		"size": 40392,
		"path": "../public/assets/montserrat-latin-ext-500-normal-DWPqqZgs.woff"
	},
	"/assets/montserrat-latin-ext-600-normal-CSDhkhgS.woff": {
		"type": "font/woff",
		"etag": "\"a04c-IsrrKLlU9grx3BxFBVIcMRoBuj8\"",
		"mtime": "2026-12-31T16:53:50.439Z",
		"size": 41036,
		"path": "../public/assets/montserrat-latin-ext-600-normal-CSDhkhgS.woff"
	},
	"/assets/montserrat-latin-ext-600-normal-DSkTqI9L.woff2": {
		"type": "font/woff2",
		"etag": "\"81a8-h8khaqgR1tELXsgp2Jd8N31OpmI\"",
		"mtime": "2026-12-31T16:53:50.440Z",
		"size": 33192,
		"path": "../public/assets/montserrat-latin-ext-600-normal-DSkTqI9L.woff2"
	},
	"/assets/montserrat-latin-ext-700-normal-BOP2Nhf0.woff2": {
		"type": "font/woff2",
		"etag": "\"82fc-XDvrsjcht7SienQdg6KQtQ7MvtQ\"",
		"mtime": "2026-12-31T16:53:50.441Z",
		"size": 33532,
		"path": "../public/assets/montserrat-latin-ext-700-normal-BOP2Nhf0.woff2"
	},
	"/assets/montserrat-latin-ext-700-normal-DdDFr05Z.woff": {
		"type": "font/woff",
		"etag": "\"a180-4GCSOKJxAO807BD61P/CFS6eQ24\"",
		"mtime": "2026-12-31T16:53:50.442Z",
		"size": 41344,
		"path": "../public/assets/montserrat-latin-ext-700-normal-DdDFr05Z.woff"
	},
	"/assets/montserrat-latin-ext-800-normal-BBvmbyWk.woff2": {
		"type": "font/woff2",
		"etag": "\"8358-Dtm32m4H0rLs1yguaX8xBcmGBPY\"",
		"mtime": "2026-12-31T16:53:50.442Z",
		"size": 33624,
		"path": "../public/assets/montserrat-latin-ext-800-normal-BBvmbyWk.woff2"
	},
	"/assets/montserrat-latin-ext-800-normal-Wjq_OapB.woff": {
		"type": "font/woff",
		"etag": "\"a2d8-11gB1q/yepBXR1jVgyF9IRF28Ns\"",
		"mtime": "2026-12-31T16:53:50.443Z",
		"size": 41688,
		"path": "../public/assets/montserrat-latin-ext-800-normal-Wjq_OapB.woff"
	},
	"/assets/montserrat-vietnamese-400-normal-BeEscFYY.woff": {
		"type": "font/woff",
		"etag": "\"1c64-+sedllZNX0cqVuahrDnrdA+h4yU\"",
		"mtime": "2026-12-31T16:53:50.444Z",
		"size": 7268,
		"path": "../public/assets/montserrat-vietnamese-400-normal-BeEscFYY.woff"
	},
	"/assets/montserrat-vietnamese-400-normal-D4oHqQTd.woff2": {
		"type": "font/woff2",
		"etag": "\"1ed8-/6k5KsO2vKu/Gi3n605RziFEg/c\"",
		"mtime": "2026-12-31T16:53:50.444Z",
		"size": 7896,
		"path": "../public/assets/montserrat-vietnamese-400-normal-D4oHqQTd.woff2"
	},
	"/assets/montserrat-vietnamese-500-normal-DpeZlV_K.woff": {
		"type": "font/woff",
		"etag": "\"1c50-1AzSm/m8pywgIJN445wfJa9/ZAk\"",
		"mtime": "2026-12-31T16:53:50.445Z",
		"size": 7248,
		"path": "../public/assets/montserrat-vietnamese-500-normal-DpeZlV_K.woff"
	},
	"/assets/montserrat-vietnamese-500-normal-NT-t8RG1.woff2": {
		"type": "font/woff2",
		"etag": "\"1ec0-Y5d1Mc83yHFd51ljQKY+KMuS1lU\"",
		"mtime": "2026-12-31T16:53:50.446Z",
		"size": 7872,
		"path": "../public/assets/montserrat-vietnamese-500-normal-NT-t8RG1.woff2"
	},
	"/assets/montserrat-vietnamese-600-normal-DKe6qT_E.woff2": {
		"type": "font/woff2",
		"etag": "\"1ee0-Sds0N5g8wgAdC4lYpM/pd9Xxw2s\"",
		"mtime": "2026-12-31T16:53:50.450Z",
		"size": 7904,
		"path": "../public/assets/montserrat-vietnamese-600-normal-DKe6qT_E.woff2"
	},
	"/assets/montserrat-vietnamese-600-normal-SJ-HTWuM.woff": {
		"type": "font/woff",
		"etag": "\"1c88-V+Jv927Rl1BXcc307ZKNEkhp0qo\"",
		"mtime": "2026-12-31T16:53:50.453Z",
		"size": 7304,
		"path": "../public/assets/montserrat-vietnamese-600-normal-SJ-HTWuM.woff"
	},
	"/assets/montserrat-vietnamese-800-normal-BDwqwvSG.woff2": {
		"type": "font/woff2",
		"etag": "\"1edc-NFCuUvIZgmIJHL22pFeltLf3cBk\"",
		"mtime": "2026-12-31T16:53:50.456Z",
		"size": 7900,
		"path": "../public/assets/montserrat-vietnamese-800-normal-BDwqwvSG.woff2"
	},
	"/assets/montserrat-vietnamese-700-normal-C0x1De3p.woff2": {
		"type": "font/woff2",
		"etag": "\"1ee0-nU7lIy029+qoNeCLkmeF2zhr73o\"",
		"mtime": "2026-12-31T16:53:50.453Z",
		"size": 7904,
		"path": "../public/assets/montserrat-vietnamese-700-normal-C0x1De3p.woff2"
	},
	"/assets/montserrat-vietnamese-700-normal-DnwGT2D9.woff": {
		"type": "font/woff",
		"etag": "\"1c88-/VllKNORyBqOzJ6G6aqSr5GT408\"",
		"mtime": "2026-12-31T16:53:50.455Z",
		"size": 7304,
		"path": "../public/assets/montserrat-vietnamese-700-normal-DnwGT2D9.woff"
	},
	"/assets/montserrat-vietnamese-800-normal-Chy8GRiB.woff": {
		"type": "font/woff",
		"etag": "\"1ca0-/rzSPcHEx5w8ot5209DotUFz2Es\"",
		"mtime": "2026-12-31T16:53:50.456Z",
		"size": 7328,
		"path": "../public/assets/montserrat-vietnamese-800-normal-Chy8GRiB.woff"
	},
	"/assets/neu-Uah2hmIm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"eb1-tp0/9Ve5qi4/R/mWNcklyPlUyiM\"",
		"mtime": "2026-12-31T16:53:50.376Z",
		"size": 3761,
		"path": "../public/assets/neu-Uah2hmIm.js"
	},
	"/assets/package-C6qD__8B.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"169-PlU/9AiwKftTB/67B+dFr8xyTHI\"",
		"mtime": "2026-12-31T16:53:50.376Z",
		"size": 361,
		"path": "../public/assets/package-C6qD__8B.js"
	},
	"/assets/package-search-BsOOhIUI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1da-ev6dAO/O49TIx+BQVRj/Wjk3JJI\"",
		"mtime": "2026-12-31T16:53:50.377Z",
		"size": 474,
		"path": "../public/assets/package-search-BsOOhIUI.js"
	},
	"/assets/phone-DW5K6RAW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"137-rYhxAKQz+/Y98DCJX4l2r5MX67s\"",
		"mtime": "2026-12-31T16:53:50.378Z",
		"size": 311,
		"path": "../public/assets/phone-DW5K6RAW.js"
	},
	"/assets/photo-store-C0Tknnzt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c92-W4fcOf/CBgzNUImDjbFCukvRoY8\"",
		"mtime": "2026-12-31T16:53:50.379Z",
		"size": 3218,
		"path": "../public/assets/photo-store-C0Tknnzt.js"
	},
	"/assets/plus-B-9KYl_F.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8e-WYgI6JjFz6kr4m9BpuMSfOzVaCs\"",
		"mtime": "2026-12-31T16:53:50.380Z",
		"size": 142,
		"path": "../public/assets/plus-B-9KYl_F.js"
	},
	"/assets/PositionenEditor-BmEydSOI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"787-iIptdBQ8/LK9tx7pCP0S6nxDVho\"",
		"mtime": "2026-12-31T16:53:50.295Z",
		"size": 1927,
		"path": "../public/assets/PositionenEditor-BmEydSOI.js"
	},
	"/assets/preload-helper-Czpn1I53.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4ac-sE+5KsaRXTMfwOfrOATQajMSGV4\"",
		"mtime": "2026-12-31T16:53:50.380Z",
		"size": 1196,
		"path": "../public/assets/preload-helper-Czpn1I53.js"
	},
	"/assets/profil-D9EGsvFT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d4a-GdMgBS3zCg7s05Z87KDIUoDsEpM\"",
		"mtime": "2026-12-31T16:53:50.381Z",
		"size": 7498,
		"path": "../public/assets/profil-D9EGsvFT.js"
	},
	"/assets/qr-code-dJq4qMpX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"27f-4yBZQPCsR1N/3g6IwQAQepL6QgY\"",
		"mtime": "2026-12-31T16:53:50.381Z",
		"size": 639,
		"path": "../public/assets/qr-code-dJq4qMpX.js"
	},
	"/assets/receipt-C-Zl_U3I.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"119-s6T8Ut3Gk3rpQy/vIB2Qv/hTOe8\"",
		"mtime": "2026-12-31T16:53:50.382Z",
		"size": 281,
		"path": "../public/assets/receipt-C-Zl_U3I.js"
	},
	"/assets/rollen-BAvqEqJG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10f-sCFqoOHwdFhV5bMJ3FabXDdiy+g\"",
		"mtime": "2026-12-31T16:53:50.383Z",
		"size": 271,
		"path": "../public/assets/rollen-BAvqEqJG.js"
	},
	"/assets/root-DLTE-HSj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20-vSYConOtSP6ciwr9zKsPixNwWmc\"",
		"mtime": "2026-12-31T16:53:50.383Z",
		"size": 32,
		"path": "../public/assets/root-DLTE-HSj.js"
	},
	"/assets/routes-TulRJs6a.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ee6-pZ+0eyg8yljS4nSh2nEb9Qs4aOg\"",
		"mtime": "2026-12-31T16:53:50.384Z",
		"size": 7910,
		"path": "../public/assets/routes-TulRJs6a.js"
	},
	"/assets/search-X5xp508U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a3-U5HZ7VUNKxqq49e5pnxpAR2q/wY\"",
		"mtime": "2026-12-31T16:53:50.384Z",
		"size": 163,
		"path": "../public/assets/search-X5xp508U.js"
	},
	"/assets/send-CGhsHXEk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"117-71XCNKDdWUomn7yrTqGZRJj9jTk\"",
		"mtime": "2026-12-31T16:53:50.385Z",
		"size": 279,
		"path": "../public/assets/send-CGhsHXEk.js"
	},
	"/assets/sparkles-D7kLfpBd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e3-EIE0HUHD2laP97sFwfPG/LL9KS0\"",
		"mtime": "2026-12-31T16:53:50.385Z",
		"size": 483,
		"path": "../public/assets/sparkles-D7kLfpBd.js"
	},
	"/assets/stammdaten-D_KVsVVD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1157-uy9P6jAYGqDscQo23ji0OHS+7rg\"",
		"mtime": "2026-12-31T16:53:50.386Z",
		"size": 4439,
		"path": "../public/assets/stammdaten-D_KVsVVD.js"
	},
	"/assets/store-DV34bf6Z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"19cc-QXVUf3tiDT3VRdGK/+sc+WNuRBY\"",
		"mtime": "2026-12-31T16:53:50.386Z",
		"size": 6604,
		"path": "../public/assets/store-DV34bf6Z.js"
	},
	"/assets/table-EGiTPgo9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"92b-dfCb9GDrXZT7UwiEBCpmQxA0vhQ\"",
		"mtime": "2026-12-31T16:53:50.387Z",
		"size": 2347,
		"path": "../public/assets/table-EGiTPgo9.js"
	},
	"/assets/ui-kit-Bxv3Mlbe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"625-EZ7bQCVBGdEUyBnuTmIf0e7LiAc\"",
		"mtime": "2026-12-31T16:53:50.388Z",
		"size": 1573,
		"path": "../public/assets/ui-kit-Bxv3Mlbe.js"
	},
	"/assets/styles-aVBOydZu.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"1a9f3-aXSz8+dnl3csA/5NRkF4aMRog28\"",
		"mtime": "2026-12-31T16:53:50.457Z",
		"size": 109043,
		"path": "../public/assets/styles-aVBOydZu.css"
	},
	"/assets/trash-2-gjZBgdqa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13d-dTfBsJxENw21faYbTPfiM5X/duU\"",
		"mtime": "2026-12-31T16:53:50.388Z",
		"size": 317,
		"path": "../public/assets/trash-2-gjZBgdqa.js"
	},
	"/assets/utils-BN01zi2J.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6ae4-8tT6z+FaxMmS2jItiYxLa2j8Sok\"",
		"mtime": "2026-12-31T16:53:50.390Z",
		"size": 27364,
		"path": "../public/assets/utils-BN01zi2J.js"
	},
	"/assets/users-CegLlc59.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"127-i0sUh1xfkYTYxoT4ER4tOocCo3E\"",
		"mtime": "2026-12-31T16:53:50.389Z",
		"size": 295,
		"path": "../public/assets/users-CegLlc59.js"
	},
	"/assets/user-CAVYxq_2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b9-Sl/ucUln6fwlseovOFLaWKnUb+8\"",
		"mtime": "2026-12-31T16:53:50.388Z",
		"size": 185,
		"path": "../public/assets/user-CAVYxq_2.js"
	},
	"/assets/vis-terrasse-Duu2O4pK.jpg": {
		"type": "image/jpeg",
		"etag": "\"2a259-2F/AOEZRAVp7LbsV0dr2b62KlgE\"",
		"mtime": "2026-12-31T16:53:50.460Z",
		"size": 172633,
		"path": "../public/assets/vis-terrasse-Duu2O4pK.jpg"
	},
	"/assets/vis-bad-DTmnoXYB.jpg": {
		"type": "image/jpeg",
		"etag": "\"20498-siF0IxWp53zx4VG53d4/N0bluRU\"",
		"mtime": "2026-12-31T16:53:50.458Z",
		"size": 132248,
		"path": "../public/assets/vis-bad-DTmnoXYB.jpg"
	},
	"/assets/vis-kueche-iK8cmEC5.jpg": {
		"type": "image/jpeg",
		"etag": "\"1de48-Xt320zN6pyEl1aVZb5xYnEvYGXY\"",
		"mtime": "2026-12-31T16:53:50.459Z",
		"size": 122440,
		"path": "../public/assets/vis-kueche-iK8cmEC5.jpg"
	},
	"/assets/vis-vorher-Bl-Lv7Bo.jpg": {
		"type": "image/jpeg",
		"etag": "\"20e41-XqbDYwq5ORd1QxEhLs+2EHoB88w\"",
		"mtime": "2026-12-31T16:53:50.460Z",
		"size": 134721,
		"path": "../public/assets/vis-vorher-Bl-Lv7Bo.jpg"
	},
	"/assets/visualization-bDK8JHjv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d9-+inYoYawcaOsGRiH/vEdXA1FeEA\"",
		"mtime": "2026-12-31T16:53:50.390Z",
		"size": 473,
		"path": "../public/assets/visualization-bDK8JHjv.js"
	},
	"/assets/_customerId-DaxOg3J-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b95-Km+6ANjJ58mRrWAXaSfIgmobFMk\"",
		"mtime": "2026-12-31T16:53:50.297Z",
		"size": 2965,
		"path": "../public/assets/_customerId-DaxOg3J-.js"
	},
	"/assets/_orderId-o-_8JUmb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2204-zEQOHQjpFe2NnlqVJqyY66OoL8E\"",
		"mtime": "2026-12-31T16:53:50.297Z",
		"size": 8708,
		"path": "../public/assets/_orderId-o-_8JUmb.js"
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
