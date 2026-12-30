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
	"/assets/app-shell-C7UwXHhu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1726-0vWWMQwl4xUfdnPOrZdihiccJJs\"",
		"mtime": "2026-12-30T21:58:18.195Z",
		"size": 5926,
		"path": "../public/assets/app-shell-C7UwXHhu.js"
	},
	"/assets/aufnahme-DSZ0mfhR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3abd-c3ieHRRHYRL49oU/30G/D7Yyi6Q\"",
		"mtime": "2026-12-30T21:58:18.196Z",
		"size": 15037,
		"path": "../public/assets/aufnahme-DSZ0mfhR.js"
	},
	"/assets/AppShell-DLLB_xoH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"109d-Ja/yFMK54uuNif3ifIXCzGdwyaA\"",
		"mtime": "2026-12-30T21:58:18.190Z",
		"size": 4253,
		"path": "../public/assets/AppShell-DLLB_xoH.js"
	},
	"/assets/auftraege-BkeAS7i-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cb9-4DGi/IXCVyS5ZWvpw4+sYqNLVAs\"",
		"mtime": "2026-12-30T21:58:18.197Z",
		"size": 3257,
		"path": "../public/assets/auftraege-BkeAS7i-.js"
	},
	"/assets/auftrag-typen-Cvm2mEZm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b4-a3yWPA+EPUHVN7FggnOSCq8bgtk\"",
		"mtime": "2026-12-30T21:58:18.197Z",
		"size": 436,
		"path": "../public/assets/auftrag-typen-Cvm2mEZm.js"
	},
	"/assets/beispieldaten-hinweis-SSnLT9s9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"374-2dXEThIHKtY2413hZmZ0krJtMHo\"",
		"mtime": "2026-12-30T21:58:18.198Z",
		"size": 884,
		"path": "../public/assets/beispieldaten-hinweis-SSnLT9s9.js"
	},
	"/assets/BeforeAfter-DIUrW8Tz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5be-8ipLUG1xLMwEMFZL8nVcHTyQknU\"",
		"mtime": "2026-12-30T21:58:18.191Z",
		"size": 1470,
		"path": "../public/assets/BeforeAfter-DIUrW8Tz.js"
	},
	"/assets/bell-BFaOcA5G.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"117-vSyPirQRBc14Nib8Gbx7DLInvBg\"",
		"mtime": "2026-12-30T21:58:18.198Z",
		"size": 279,
		"path": "../public/assets/bell-BFaOcA5G.js"
	},
	"/assets/bericht-M1NBBnOy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4f0-N4EuuiDeXeUGqSIVrC/t3Ni+HCw\"",
		"mtime": "2026-12-30T21:58:18.199Z",
		"size": 1264,
		"path": "../public/assets/bericht-M1NBBnOy.js"
	},
	"/assets/bericht._orderId-BVQIKf8r.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20ba-LUaarPfraEWQfihlCDIvPgcpOfk\"",
		"mtime": "2026-12-30T21:58:18.200Z",
		"size": 8378,
		"path": "../public/assets/bericht._orderId-BVQIKf8r.js"
	},
	"/assets/booster-DkcGUSgY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13b-XV03QK9omui48f9E6+XC3FHYz3w\"",
		"mtime": "2026-12-30T21:58:18.200Z",
		"size": 315,
		"path": "../public/assets/booster-DkcGUSgY.js"
	},
	"/assets/booster.angebote-DkMkWGRU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8d7-jx7qyDZcNy0i1nEe7YsUxSiwZSs\"",
		"mtime": "2026-12-30T21:58:18.201Z",
		"size": 2263,
		"path": "../public/assets/booster.angebote-DkMkWGRU.js"
	},
	"/assets/booster.index-D_jm16hf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a32-n/0AK533LgVtlBWFFHl6GfvfDPI\"",
		"mtime": "2026-12-30T21:58:18.204Z",
		"size": 6706,
		"path": "../public/assets/booster.index-D_jm16hf.js"
	},
	"/assets/booster.auswertung-C6ysL1dE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c59-6auDrgrvSRrZgzA8OQPkUMo5y+c\"",
		"mtime": "2026-12-30T21:58:18.202Z",
		"size": 3161,
		"path": "../public/assets/booster.auswertung-C6ysL1dE.js"
	},
	"/assets/booster.ideen-DAyYrKRc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2f40-lj4M7JNRh93L0dgbyoz63Zvh7R8\"",
		"mtime": "2026-12-30T21:58:18.203Z",
		"size": 12096,
		"path": "../public/assets/booster.ideen-DAyYrKRc.js"
	},
	"/assets/booster.projekte.index-C6czdWfN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"79b-HECXVQ4ouQ/9E51ZzgXguGDAEBw\"",
		"mtime": "2026-12-30T21:58:18.207Z",
		"size": 1947,
		"path": "../public/assets/booster.projekte.index-C6czdWfN.js"
	},
	"/assets/booster.einstellungen-BKDFb2yW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1203-CLEHcQpiuc702yUe/sLltlsizKU\"",
		"mtime": "2026-12-30T21:58:18.203Z",
		"size": 4611,
		"path": "../public/assets/booster.einstellungen-BKDFb2yW.js"
	},
	"/assets/booster.kunden-CKHt7kE4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b59-pBnjQSIGNQ6eKHbc4C3gPoo+k4c\"",
		"mtime": "2026-12-30T21:58:18.205Z",
		"size": 2905,
		"path": "../public/assets/booster.kunden-CKHt7kE4.js"
	},
	"/assets/booster.praesentation._id-DOf2K-8k.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9f5-dvbvJMJZNkFpMwdLSn3Ugwd3BtA\"",
		"mtime": "2026-12-30T21:58:18.205Z",
		"size": 2549,
		"path": "../public/assets/booster.praesentation._id-DOf2K-8k.js"
	},
	"/assets/booster.projekte._id-D83XPQ2d.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"31f0-VS0Ddc7O8f0m5G0SaZtgKtTHJmU\"",
		"mtime": "2026-12-30T21:58:18.206Z",
		"size": 12784,
		"path": "../public/assets/booster.projekte._id-D83XPQ2d.js"
	},
	"/assets/booster.projekte.neu-7L3aOI5l.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b66-IluTjqoyxkg0TxFRE7tQ7o6n02M\"",
		"mtime": "2026-12-30T21:58:18.207Z",
		"size": 2918,
		"path": "../public/assets/booster.projekte.neu-7L3aOI5l.js"
	},
	"/assets/booster.visualisierungen-BmxukBtj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"430f-hzIBOhmgJFJqciJ327zUsoIEPzM\"",
		"mtime": "2026-12-30T21:58:18.208Z",
		"size": 17167,
		"path": "../public/assets/booster.visualisierungen-BmxukBtj.js"
	},
	"/assets/bot-Ba8z4jrh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13d-aqfZqLaeuQYjq8UxwuBYF5oNUAc\"",
		"mtime": "2026-12-30T21:58:18.209Z",
		"size": 317,
		"path": "../public/assets/bot-Ba8z4jrh.js"
	},
	"/assets/buero-aufgaben-Blc7IP1E.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"58-SkOtNqhWC6idg/KAYCDPxiy1XkQ\"",
		"mtime": "2026-12-30T21:58:18.211Z",
		"size": 88,
		"path": "../public/assets/buero-aufgaben-Blc7IP1E.js"
	},
	"/assets/buero-CGeI6Uz1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"981f-Y0wB1MBIZCJyBP+JUh2tLKywOYM\"",
		"mtime": "2026-12-30T21:58:18.210Z",
		"size": 38943,
		"path": "../public/assets/buero-CGeI6Uz1.js"
	},
	"/assets/buero.anfragen-BLM18MD-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3dc8-Zitps141TRZUWwIAjZnN+/hdSsU\"",
		"mtime": "2026-12-30T21:58:18.212Z",
		"size": 15816,
		"path": "../public/assets/buero.anfragen-BLM18MD-.js"
	},
	"/assets/buero.angebote-BXjl20vo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1879-YiGqQ8qJAIVmPahPWCj/TJ4CiVE\"",
		"mtime": "2026-12-30T21:58:18.213Z",
		"size": 6265,
		"path": "../public/assets/buero.angebote-BXjl20vo.js"
	},
	"/assets/buero.dashboard-D66AH_bE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ac9-8Vw4YDDHeQ03IU8bz3W5zcHnHDc\"",
		"mtime": "2026-12-30T21:58:18.215Z",
		"size": 6857,
		"path": "../public/assets/buero.dashboard-D66AH_bE.js"
	},
	"/assets/buero.einstellungen-BTh1f8oe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9cb3-q7G9nfYEy1YYvhnywF0adyia2kw\"",
		"mtime": "2026-12-30T21:58:18.217Z",
		"size": 40115,
		"path": "../public/assets/buero.einstellungen-BTh1f8oe.js"
	},
	"/assets/buero.auswertungen-maeIYlrT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5fd02-C2UpxgewpnHBXyDqnKlebLVY9JI\"",
		"mtime": "2026-12-30T21:58:18.214Z",
		"size": 392450,
		"path": "../public/assets/buero.auswertungen-maeIYlrT.js"
	},
	"/assets/buero.dokumente-AHAY6xHJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12f0-+j2LfRepNmzGL7RhU60jb3xkLQM\"",
		"mtime": "2026-12-30T21:58:18.216Z",
		"size": 4848,
		"path": "../public/assets/buero.dokumente-AHAY6xHJ.js"
	},
	"/assets/buero.termine-BugKUzrE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ec4-PGqp5OdLQbTPSAxFw8Xs1KNRfmU\"",
		"mtime": "2026-12-30T21:58:18.219Z",
		"size": 7876,
		"path": "../public/assets/buero.termine-BugKUzrE.js"
	},
	"/assets/building-2-B1xPDzbm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"174-f80qsIfj7XscVW+zHyMs5TUXpkE\"",
		"mtime": "2026-12-30T21:58:18.220Z",
		"size": 372,
		"path": "../public/assets/building-2-B1xPDzbm.js"
	},
	"/assets/buero.rechnungen-BsZx2mjo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2c77-JMjRU3PTdzO/s3Ain3EmEYQLvvo\"",
		"mtime": "2026-12-30T21:58:18.218Z",
		"size": 11383,
		"path": "../public/assets/buero.rechnungen-BsZx2mjo.js"
	},
	"/assets/button-yGHCBwST.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1254-3KvdjqigrZ4ukyuD2mcw7S2PdKM\"",
		"mtime": "2026-12-30T21:58:18.220Z",
		"size": 4692,
		"path": "../public/assets/button-yGHCBwST.js"
	},
	"/assets/calendar-days-BvqrUB7s.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e3-2/aNSUPN6m1zJf1Emskg7LbEu8U\"",
		"mtime": "2026-12-30T21:58:18.221Z",
		"size": 483,
		"path": "../public/assets/calendar-days-BvqrUB7s.js"
	},
	"/assets/camera-CBb0pGob.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"145-GGoHr6NAO82E9fVDpFt27nozqDk\"",
		"mtime": "2026-12-30T21:58:18.221Z",
		"size": 325,
		"path": "../public/assets/camera-CBb0pGob.js"
	},
	"/assets/card-BH-NXjMy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"489-bhkn9LMxrAIwxRclB1qgT3ojxaw\"",
		"mtime": "2026-12-30T21:58:18.222Z",
		"size": 1161,
		"path": "../public/assets/card-BH-NXjMy.js"
	},
	"/assets/check-Dz8_arlJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"71-m2yV7YQhoxMt36lI5NYLkW7MoJw\"",
		"mtime": "2026-12-30T21:58:18.223Z",
		"size": 113,
		"path": "../public/assets/check-Dz8_arlJ.js"
	},
	"/assets/chevron-right-CN5AgKP9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"77-spDlim4O8TAezg+R7DTZ9wn7bOo\"",
		"mtime": "2026-12-30T21:58:18.224Z",
		"size": 119,
		"path": "../public/assets/chevron-right-CN5AgKP9.js"
	},
	"/assets/circle-check-CsEcnRDZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a7-VBaEIwg6BvTREuroXERojroWuJw\"",
		"mtime": "2026-12-30T21:58:18.224Z",
		"size": 167,
		"path": "../public/assets/circle-check-CsEcnRDZ.js"
	},
	"/assets/client-DkZYdTx_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"95e-E9lwOXy1GOnqPtJVHKKz98EL9og\"",
		"mtime": "2026-12-30T21:58:18.227Z",
		"size": 2398,
		"path": "../public/assets/client-DkZYdTx_.js"
	},
	"/assets/clipboard-list-DOj7C5qf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"190-HPPoReARU/0/bx6qAddSR+ovVNU\"",
		"mtime": "2026-12-30T21:58:18.228Z",
		"size": 400,
		"path": "../public/assets/clipboard-list-DOj7C5qf.js"
	},
	"/assets/clock-DO22cwY-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9e-tztQH/0OiV4sggqvlcywbNvOgzs\"",
		"mtime": "2026-12-30T21:58:18.228Z",
		"size": 158,
		"path": "../public/assets/clock-DO22cwY-.js"
	},
	"/assets/Combination-DYYLTQ1T.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d2e9-0gNPUv52GWPGZ0SS6WGdhhIdrjo\"",
		"mtime": "2026-12-30T21:58:18.192Z",
		"size": 53993,
		"path": "../public/assets/Combination-DYYLTQ1T.js"
	},
	"/assets/data-CpgmEGaA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10f7-Nzgr8ypX0fBjgR81PcYOFcwYbVs\"",
		"mtime": "2026-12-30T21:58:18.229Z",
		"size": 4343,
		"path": "../public/assets/data-CpgmEGaA.js"
	},
	"/assets/details-Cg4cdlmx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dc8-hTCvg9VXOt+xPb+XyZjKME7ZHqI\"",
		"mtime": "2026-12-30T21:58:18.231Z",
		"size": 3528,
		"path": "../public/assets/details-Cg4cdlmx.js"
	},
	"/assets/dist-BVFiRtyE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"948-q/uLPon18G62HTxmBz6I7M+aSeI\"",
		"mtime": "2026-12-30T21:58:18.231Z",
		"size": 2376,
		"path": "../public/assets/dist-BVFiRtyE.js"
	},
	"/assets/einrichtung-CvYX8y2Y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"80b-uJk5eyp6pCOkvqMZMoEkqqR6hMc\"",
		"mtime": "2026-12-30T21:58:18.232Z",
		"size": 2059,
		"path": "../public/assets/einrichtung-CvYX8y2Y.js"
	},
	"/assets/external-link-DcPUl4gS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f0-QDoWn6JjBS2DRT1oJw9l9YowO/g\"",
		"mtime": "2026-12-30T21:58:18.233Z",
		"size": 240,
		"path": "../public/assets/external-link-DcPUl4gS.js"
	},
	"/assets/file-down-EZhnOc1D.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"158-G+E+o6e8QxW0rZn46H/IN7eA3FA\"",
		"mtime": "2026-12-30T21:58:18.234Z",
		"size": 344,
		"path": "../public/assets/file-down-EZhnOc1D.js"
	},
	"/assets/file-text-BB75rE9Q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"176-TqOVvBMhXLtrykz3wDmRlEv3HZ0\"",
		"mtime": "2026-12-30T21:58:18.234Z",
		"size": 374,
		"path": "../public/assets/file-text-BB75rE9Q.js"
	},
	"/assets/folder-open-CXRYJC2N.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"119-gfMy0p3kP+vQjvg0u9eTCQ32g24\"",
		"mtime": "2026-12-30T21:58:18.235Z",
		"size": 281,
		"path": "../public/assets/folder-open-CXRYJC2N.js"
	},
	"/assets/foto-DpOZDZBx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1845-G9c8kj4n/dHOKR8CsvMSGL0JlQs\"",
		"mtime": "2026-12-30T21:58:18.236Z",
		"size": 6213,
		"path": "../public/assets/foto-DpOZDZBx.js"
	},
	"/assets/inbox-DHaOudOl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"113-aKR2tnEAsg0UwOHqsbTOEA1F4w4\"",
		"mtime": "2026-12-30T21:58:18.236Z",
		"size": 275,
		"path": "../public/assets/inbox-DHaOudOl.js"
	},
	"/assets/jsx-runtime-KJkY8l8U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2157-uh2PnvJKYWZAlieFni6eRY8YAVs\"",
		"mtime": "2026-12-30T21:58:18.238Z",
		"size": 8535,
		"path": "../public/assets/jsx-runtime-KJkY8l8U.js"
	},
	"/assets/input-BLPeKUCa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"26d-K/QxWZaUws49OHKA5fUMgXrDV+I\"",
		"mtime": "2026-12-30T21:58:18.237Z",
		"size": 621,
		"path": "../public/assets/input-BLPeKUCa.js"
	},
	"/assets/ki-B2vunaZD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c80-8EehNmiuQWZqygb4+SRXp4zewKU\"",
		"mtime": "2026-12-30T21:58:18.239Z",
		"size": 3200,
		"path": "../public/assets/ki-B2vunaZD.js"
	},
	"/assets/kunden-BjfkMyay.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d58-xex0jKXPM+qwwhOd/3++UVP/zqc\"",
		"mtime": "2026-12-30T21:58:18.240Z",
		"size": 3416,
		"path": "../public/assets/kunden-BjfkMyay.js"
	},
	"/assets/link-YOn1mvIc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2c2d-ZrJ0f5XlWYqXOgFtzX9FoC20zOE\"",
		"mtime": "2026-12-30T21:58:18.241Z",
		"size": 11309,
		"path": "../public/assets/link-YOn1mvIc.js"
	},
	"/assets/login-B5Zg1Tx3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d41-oNH9+C7GfvNCzVRMH9Xs+qG44eI\"",
		"mtime": "2026-12-30T21:58:18.242Z",
		"size": 3393,
		"path": "../public/assets/login-B5Zg1Tx3.js"
	},
	"/assets/mail-DOX6VKiv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ca-A1sJq07e6pT/6nsQLwoLfINEU78\"",
		"mtime": "2026-12-30T21:58:18.242Z",
		"size": 202,
		"path": "../public/assets/mail-DOX6VKiv.js"
	},
	"/assets/map-pin-BFBk4ToH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f8-Az7hYmUAdTV6EWWj1KRYQ2YJErs\"",
		"mtime": "2026-12-30T21:58:18.243Z",
		"size": 248,
		"path": "../public/assets/map-pin-BFBk4ToH.js"
	},
	"/assets/marke--3IM3rQ7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dbd-zSBrn7Gp/eFLcEYvceSikBLYUMM\"",
		"mtime": "2026-12-30T21:58:18.244Z",
		"size": 3517,
		"path": "../public/assets/marke--3IM3rQ7.js"
	},
	"/assets/Match-QgLrKnS9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1192-GtDrYJE8k3oS4lo/M0868yrQskk\"",
		"mtime": "2026-12-30T21:58:18.192Z",
		"size": 4498,
		"path": "../public/assets/Match-QgLrKnS9.js"
	},
	"/assets/matchContext-3ve4yMhq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8e-/npp7idg8m4LNMP+Cilem+y+ZSI\"",
		"mtime": "2026-12-30T21:58:18.244Z",
		"size": 142,
		"path": "../public/assets/matchContext-3ve4yMhq.js"
	},
	"/assets/material-BvTPzoRd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"143b-i46NGYsmWtZfzCtNiqeou7W44TE\"",
		"mtime": "2026-12-30T21:58:18.245Z",
		"size": 5179,
		"path": "../public/assets/material-BvTPzoRd.js"
	},
	"/assets/material-catalog-DEzblNGx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"89f-lPSAebwrL+7DRBnaaKVYXywmuyQ\"",
		"mtime": "2026-12-30T21:58:18.246Z",
		"size": 2207,
		"path": "../public/assets/material-catalog-DEzblNGx.js"
	},
	"/assets/materialbedarf-D5sEwEe3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"de7-lLACRCCRxeUZl1oPf7XJM90wi5U\"",
		"mtime": "2026-12-30T21:58:18.247Z",
		"size": 3559,
		"path": "../public/assets/materialbedarf-D5sEwEe3.js"
	},
	"/assets/materialabfrage-CIUObAup.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1703-HMouKPYVqBoe6LKPGp3mGm7ebzY\"",
		"mtime": "2026-12-30T21:58:18.246Z",
		"size": 5891,
		"path": "../public/assets/materialabfrage-CIUObAup.js"
	},
	"/assets/mock-CoXL_5NA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1158-++mvRpFfd0nXK0Uky4nUDQnnd8o\"",
		"mtime": "2026-12-30T21:58:18.248Z",
		"size": 4440,
		"path": "../public/assets/mock-CoXL_5NA.js"
	},
	"/assets/modul-gesperrt-Cop-Bp-L.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"701-YlVBapTcDme/N0rzUhtPcvRVl60\"",
		"mtime": "2026-12-30T21:58:18.248Z",
		"size": 1793,
		"path": "../public/assets/modul-gesperrt-Cop-Bp-L.js"
	},
	"/assets/module-CY_ybSvO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e2-6A6M3DBjbjs6ZPkarUpa1/3TiTk\"",
		"mtime": "2026-12-30T21:58:18.252Z",
		"size": 226,
		"path": "../public/assets/module-CY_ybSvO.js"
	},
	"/assets/montserrat-cyrillic-400-normal-BPq32Q8K.woff2": {
		"type": "font/woff2",
		"etag": "\"2ae4-BAOUDCqvFuM47p0Uw8GWesFDo5g\"",
		"mtime": "2026-12-30T21:58:18.270Z",
		"size": 10980,
		"path": "../public/assets/montserrat-cyrillic-400-normal-BPq32Q8K.woff2"
	},
	"/assets/montserrat-cyrillic-400-normal-jEs4Tk-Z.woff": {
		"type": "font/woff",
		"etag": "\"2aa0-Z5Dd4CcdfweMa4/BshRRz7wl3kg\"",
		"mtime": "2026-12-30T21:58:18.270Z",
		"size": 10912,
		"path": "../public/assets/montserrat-cyrillic-400-normal-jEs4Tk-Z.woff"
	},
	"/assets/montserrat-cyrillic-500-normal-CyGtXmN9.woff": {
		"type": "font/woff",
		"etag": "\"2af0-k+dqLgaPs9+hQxDsXew1F8yLIBs\"",
		"mtime": "2026-12-30T21:58:18.271Z",
		"size": 10992,
		"path": "../public/assets/montserrat-cyrillic-500-normal-CyGtXmN9.woff"
	},
	"/assets/montserrat-cyrillic-600-normal-CQEPC0hM.woff2": {
		"type": "font/woff2",
		"etag": "\"2b70-SId8mdxdiQUnXly44kdhDbK6c+8\"",
		"mtime": "2026-12-30T21:58:18.274Z",
		"size": 11120,
		"path": "../public/assets/montserrat-cyrillic-600-normal-CQEPC0hM.woff2"
	},
	"/assets/montserrat-cyrillic-500-normal-T0SG181k.woff2": {
		"type": "font/woff2",
		"etag": "\"2b78-qz8VZy8qXF/Z1WRzI/ZnkyhDTA4\"",
		"mtime": "2026-12-30T21:58:18.272Z",
		"size": 11128,
		"path": "../public/assets/montserrat-cyrillic-500-normal-T0SG181k.woff2"
	},
	"/assets/montserrat-cyrillic-600-normal-DUglwBrH.woff": {
		"type": "font/woff",
		"etag": "\"2ae0-qQqMEDfeobRRd4dM9wbK4VL7w3Y\"",
		"mtime": "2026-12-30T21:58:18.275Z",
		"size": 10976,
		"path": "../public/assets/montserrat-cyrillic-600-normal-DUglwBrH.woff"
	},
	"/assets/montserrat-cyrillic-700-normal-BvLYcGP1.woff": {
		"type": "font/woff",
		"etag": "\"2ab0-nVoqBHXGPFIa5v3aixeV9DdG6KA\"",
		"mtime": "2026-12-30T21:58:18.276Z",
		"size": 10928,
		"path": "../public/assets/montserrat-cyrillic-700-normal-BvLYcGP1.woff"
	},
	"/assets/montserrat-cyrillic-700-normal-D-Pqjtdp.woff2": {
		"type": "font/woff2",
		"etag": "\"2b98-p7Wwl3faGZ2QXba+O5jbex2or6M\"",
		"mtime": "2026-12-30T21:58:18.277Z",
		"size": 11160,
		"path": "../public/assets/montserrat-cyrillic-700-normal-D-Pqjtdp.woff2"
	},
	"/assets/montserrat-cyrillic-800-normal-B_mUCQ9O.woff": {
		"type": "font/woff",
		"etag": "\"2aac-7s99+We+SAdq7pXdZdIHiicwNB0\"",
		"mtime": "2026-12-30T21:58:18.278Z",
		"size": 10924,
		"path": "../public/assets/montserrat-cyrillic-800-normal-B_mUCQ9O.woff"
	},
	"/assets/montserrat-cyrillic-800-normal-DDmpGQGC.woff2": {
		"type": "font/woff2",
		"etag": "\"2bac-aytWJrStZ8Ryj6aPSag18W+PhtI\"",
		"mtime": "2026-12-30T21:58:18.279Z",
		"size": 11180,
		"path": "../public/assets/montserrat-cyrillic-800-normal-DDmpGQGC.woff2"
	},
	"/assets/montserrat-cyrillic-ext-500-normal-11xBT7e1.woff2": {
		"type": "font/woff2",
		"etag": "\"2eb4-nMEdFo08Jd6+Kr2eyVzd+YPGEHM\"",
		"mtime": "2026-12-30T21:58:18.282Z",
		"size": 11956,
		"path": "../public/assets/montserrat-cyrillic-ext-500-normal-11xBT7e1.woff2"
	},
	"/assets/montserrat-cyrillic-ext-400-normal-DRPPeomZ.woff": {
		"type": "font/woff",
		"etag": "\"2f38-O6SkN8RSgqnwHWUPMg8Y7T+khto\"",
		"mtime": "2026-12-30T21:58:18.280Z",
		"size": 12088,
		"path": "../public/assets/montserrat-cyrillic-ext-400-normal-DRPPeomZ.woff"
	},
	"/assets/montserrat-cyrillic-ext-500-normal-DOzfAZ45.woff": {
		"type": "font/woff",
		"etag": "\"2f18-pA1naGUmU89UHCfYGGeYyYMUN6s\"",
		"mtime": "2026-12-30T21:58:18.283Z",
		"size": 12056,
		"path": "../public/assets/montserrat-cyrillic-ext-500-normal-DOzfAZ45.woff"
	},
	"/assets/montserrat-cyrillic-ext-600-normal-BtBW-rpm.woff2": {
		"type": "font/woff2",
		"etag": "\"2f1c-8klix5SRWaO+tPKB/v43s6udJvc\"",
		"mtime": "2026-12-30T21:58:18.284Z",
		"size": 12060,
		"path": "../public/assets/montserrat-cyrillic-ext-600-normal-BtBW-rpm.woff2"
	},
	"/assets/montserrat-cyrillic-ext-600-normal-wReYPmz2.woff": {
		"type": "font/woff",
		"etag": "\"2f34-PPGmoElPFNdJyRVuelykBT5kZLI\"",
		"mtime": "2026-12-30T21:58:18.284Z",
		"size": 12084,
		"path": "../public/assets/montserrat-cyrillic-ext-600-normal-wReYPmz2.woff"
	},
	"/assets/montserrat-cyrillic-ext-700-normal-D-Mk2xRJ.woff": {
		"type": "font/woff",
		"etag": "\"2f2c-fzxCojsVlnue/J8ctghrSN3rf6g\"",
		"mtime": "2026-12-30T21:58:18.285Z",
		"size": 12076,
		"path": "../public/assets/montserrat-cyrillic-ext-700-normal-D-Mk2xRJ.woff"
	},
	"/assets/montserrat-cyrillic-ext-700-normal-MyDreaeu.woff2": {
		"type": "font/woff2",
		"etag": "\"2f1c-DHRdoXReqprKnUPWqLAD1httwfY\"",
		"mtime": "2026-12-30T21:58:18.286Z",
		"size": 12060,
		"path": "../public/assets/montserrat-cyrillic-ext-700-normal-MyDreaeu.woff2"
	},
	"/assets/montserrat-cyrillic-ext-800-normal-GOAQXnVZ.woff2": {
		"type": "font/woff2",
		"etag": "\"2f70-ID/hnxaPdISmbUXfnmVGyxKpHD0\"",
		"mtime": "2026-12-30T21:58:18.287Z",
		"size": 12144,
		"path": "../public/assets/montserrat-cyrillic-ext-800-normal-GOAQXnVZ.woff2"
	},
	"/assets/montserrat-latin-400-normal-BLhwKU8k.woff2": {
		"type": "font/woff2",
		"etag": "\"495c-biZYrXPdoYPU+il5gJpzoMKdIck\"",
		"mtime": "2026-12-30T21:58:18.288Z",
		"size": 18780,
		"path": "../public/assets/montserrat-latin-400-normal-BLhwKU8k.woff2"
	},
	"/assets/montserrat-cyrillic-ext-800-normal-mB3PmEeV.woff": {
		"type": "font/woff",
		"etag": "\"2f04-xe+crpUVyzP7ZboqKuus9MZ81+w\"",
		"mtime": "2026-12-30T21:58:18.287Z",
		"size": 12036,
		"path": "../public/assets/montserrat-cyrillic-ext-800-normal-mB3PmEeV.woff"
	},
	"/assets/montserrat-latin-400-normal-xItZbAXg.woff": {
		"type": "font/woff",
		"etag": "\"50a8-4bK85GhNQnM5K12kKDNIgaj5/L8\"",
		"mtime": "2026-12-30T21:58:18.288Z",
		"size": 20648,
		"path": "../public/assets/montserrat-latin-400-normal-xItZbAXg.woff"
	},
	"/assets/montserrat-latin-500-normal-Dok2oTci.woff": {
		"type": "font/woff",
		"etag": "\"5080-+tRWsyrnbL9nm4qZf8QadJwzQoc\"",
		"mtime": "2026-12-30T21:58:18.292Z",
		"size": 20608,
		"path": "../public/assets/montserrat-latin-500-normal-Dok2oTci.woff"
	},
	"/assets/montserrat-cyrillic-ext-400-normal-Xqov12YL.woff2": {
		"type": "font/woff2",
		"etag": "\"2ea4-WlWiYHEMXHyDDquS78xsBx7D7WQ\"",
		"mtime": "2026-12-30T21:58:18.282Z",
		"size": 11940,
		"path": "../public/assets/montserrat-cyrillic-ext-400-normal-Xqov12YL.woff2"
	},
	"/assets/montserrat-latin-500-normal-DRFEGfly.woff2": {
		"type": "font/woff2",
		"etag": "\"493c-EqfYHZNuWKtddyiBAPpEfoEyEgE\"",
		"mtime": "2026-12-30T21:58:18.289Z",
		"size": 18748,
		"path": "../public/assets/montserrat-latin-500-normal-DRFEGfly.woff2"
	},
	"/assets/montserrat-latin-600-normal-CdhFl4lI.woff": {
		"type": "font/woff",
		"etag": "\"5044-WGMKb2HDOrtug05bR828KXBPdmk\"",
		"mtime": "2026-12-30T21:58:18.293Z",
		"size": 20548,
		"path": "../public/assets/montserrat-latin-600-normal-CdhFl4lI.woff"
	},
	"/assets/montserrat-latin-600-normal-UVxSCcoG.woff2": {
		"type": "font/woff2",
		"etag": "\"4900-pPZKuKD6IaC1RRHFZpX9X1KzhMA\"",
		"mtime": "2026-12-30T21:58:18.294Z",
		"size": 18688,
		"path": "../public/assets/montserrat-latin-600-normal-UVxSCcoG.woff2"
	},
	"/assets/montserrat-latin-700-normal-BdjcYUrC.woff2": {
		"type": "font/woff2",
		"etag": "\"4988-rl2hXWaG6Hb2HUuUr3afIuZcBtU\"",
		"mtime": "2026-12-30T21:58:18.295Z",
		"size": 18824,
		"path": "../public/assets/montserrat-latin-700-normal-BdjcYUrC.woff2"
	},
	"/assets/montserrat-latin-700-normal-BWkrl476.woff": {
		"type": "font/woff",
		"etag": "\"50c0-DktVomtjpC2PDGnVYGRbb+EI2bE\"",
		"mtime": "2026-12-30T21:58:18.294Z",
		"size": 20672,
		"path": "../public/assets/montserrat-latin-700-normal-BWkrl476.woff"
	},
	"/assets/montserrat-latin-800-normal-axpkC1rd.woff2": {
		"type": "font/woff2",
		"etag": "\"4a44-ojeJahNRvgCRJeifjfE5CqSRI84\"",
		"mtime": "2026-12-30T21:58:18.300Z",
		"size": 19012,
		"path": "../public/assets/montserrat-latin-800-normal-axpkC1rd.woff2"
	},
	"/assets/montserrat-latin-800-normal-C3dfDxXV.woff": {
		"type": "font/woff",
		"etag": "\"50b4-uRo3NZ5JIaEhtYE4Yb5oy2BTW0U\"",
		"mtime": "2026-12-30T21:58:18.296Z",
		"size": 20660,
		"path": "../public/assets/montserrat-latin-800-normal-C3dfDxXV.woff"
	},
	"/assets/montserrat-latin-ext-400-normal-B8bwfy6Y.woff2": {
		"type": "font/woff2",
		"etag": "\"7e10-eO4GIuWdJO3Qzx83tdrueZyrsw0\"",
		"mtime": "2026-12-30T21:58:18.300Z",
		"size": 32272,
		"path": "../public/assets/montserrat-latin-ext-400-normal-B8bwfy6Y.woff2"
	},
	"/assets/montserrat-latin-ext-400-normal-BffdBkAA.woff": {
		"type": "font/woff",
		"etag": "\"9db0-YYQZiWs0IVmpOZtRXUQyAJz5qHw\"",
		"mtime": "2026-12-30T21:58:18.301Z",
		"size": 40368,
		"path": "../public/assets/montserrat-latin-ext-400-normal-BffdBkAA.woff"
	},
	"/assets/montserrat-latin-ext-500-normal-BKtbrd6n.woff2": {
		"type": "font/woff2",
		"etag": "\"7e24-+aenROc8tolF/9Adl5veC+30PtU\"",
		"mtime": "2026-12-30T21:58:18.302Z",
		"size": 32292,
		"path": "../public/assets/montserrat-latin-ext-500-normal-BKtbrd6n.woff2"
	},
	"/assets/montserrat-latin-ext-500-normal-DWPqqZgs.woff": {
		"type": "font/woff",
		"etag": "\"9dc8-50eLFvp/2VoCZU4I0+LJqIRZ2rQ\"",
		"mtime": "2026-12-30T21:58:18.303Z",
		"size": 40392,
		"path": "../public/assets/montserrat-latin-ext-500-normal-DWPqqZgs.woff"
	},
	"/assets/montserrat-latin-ext-600-normal-CSDhkhgS.woff": {
		"type": "font/woff",
		"etag": "\"a04c-IsrrKLlU9grx3BxFBVIcMRoBuj8\"",
		"mtime": "2026-12-30T21:58:18.304Z",
		"size": 41036,
		"path": "../public/assets/montserrat-latin-ext-600-normal-CSDhkhgS.woff"
	},
	"/assets/montserrat-latin-ext-700-normal-BOP2Nhf0.woff2": {
		"type": "font/woff2",
		"etag": "\"82fc-XDvrsjcht7SienQdg6KQtQ7MvtQ\"",
		"mtime": "2026-12-30T21:58:18.306Z",
		"size": 33532,
		"path": "../public/assets/montserrat-latin-ext-700-normal-BOP2Nhf0.woff2"
	},
	"/assets/montserrat-latin-ext-600-normal-DSkTqI9L.woff2": {
		"type": "font/woff2",
		"etag": "\"81a8-h8khaqgR1tELXsgp2Jd8N31OpmI\"",
		"mtime": "2026-12-30T21:58:18.305Z",
		"size": 33192,
		"path": "../public/assets/montserrat-latin-ext-600-normal-DSkTqI9L.woff2"
	},
	"/assets/montserrat-latin-ext-700-normal-DdDFr05Z.woff": {
		"type": "font/woff",
		"etag": "\"a180-4GCSOKJxAO807BD61P/CFS6eQ24\"",
		"mtime": "2026-12-30T21:58:18.306Z",
		"size": 41344,
		"path": "../public/assets/montserrat-latin-ext-700-normal-DdDFr05Z.woff"
	},
	"/assets/montserrat-latin-ext-800-normal-BBvmbyWk.woff2": {
		"type": "font/woff2",
		"etag": "\"8358-Dtm32m4H0rLs1yguaX8xBcmGBPY\"",
		"mtime": "2026-12-30T21:58:18.307Z",
		"size": 33624,
		"path": "../public/assets/montserrat-latin-ext-800-normal-BBvmbyWk.woff2"
	},
	"/assets/montserrat-vietnamese-400-normal-D4oHqQTd.woff2": {
		"type": "font/woff2",
		"etag": "\"1ed8-/6k5KsO2vKu/Gi3n605RziFEg/c\"",
		"mtime": "2026-12-30T21:58:18.309Z",
		"size": 7896,
		"path": "../public/assets/montserrat-vietnamese-400-normal-D4oHqQTd.woff2"
	},
	"/assets/montserrat-latin-ext-800-normal-Wjq_OapB.woff": {
		"type": "font/woff",
		"etag": "\"a2d8-11gB1q/yepBXR1jVgyF9IRF28Ns\"",
		"mtime": "2026-12-30T21:58:18.308Z",
		"size": 41688,
		"path": "../public/assets/montserrat-latin-ext-800-normal-Wjq_OapB.woff"
	},
	"/assets/montserrat-vietnamese-400-normal-BeEscFYY.woff": {
		"type": "font/woff",
		"etag": "\"1c64-+sedllZNX0cqVuahrDnrdA+h4yU\"",
		"mtime": "2026-12-30T21:58:18.309Z",
		"size": 7268,
		"path": "../public/assets/montserrat-vietnamese-400-normal-BeEscFYY.woff"
	},
	"/assets/montserrat-vietnamese-500-normal-DpeZlV_K.woff": {
		"type": "font/woff",
		"etag": "\"1c50-1AzSm/m8pywgIJN445wfJa9/ZAk\"",
		"mtime": "2026-12-30T21:58:18.310Z",
		"size": 7248,
		"path": "../public/assets/montserrat-vietnamese-500-normal-DpeZlV_K.woff"
	},
	"/assets/montserrat-vietnamese-500-normal-NT-t8RG1.woff2": {
		"type": "font/woff2",
		"etag": "\"1ec0-Y5d1Mc83yHFd51ljQKY+KMuS1lU\"",
		"mtime": "2026-12-30T21:58:18.311Z",
		"size": 7872,
		"path": "../public/assets/montserrat-vietnamese-500-normal-NT-t8RG1.woff2"
	},
	"/assets/montserrat-vietnamese-600-normal-DKe6qT_E.woff2": {
		"type": "font/woff2",
		"etag": "\"1ee0-Sds0N5g8wgAdC4lYpM/pd9Xxw2s\"",
		"mtime": "2026-12-30T21:58:18.312Z",
		"size": 7904,
		"path": "../public/assets/montserrat-vietnamese-600-normal-DKe6qT_E.woff2"
	},
	"/assets/montserrat-vietnamese-600-normal-SJ-HTWuM.woff": {
		"type": "font/woff",
		"etag": "\"1c88-V+Jv927Rl1BXcc307ZKNEkhp0qo\"",
		"mtime": "2026-12-30T21:58:18.314Z",
		"size": 7304,
		"path": "../public/assets/montserrat-vietnamese-600-normal-SJ-HTWuM.woff"
	},
	"/assets/montserrat-vietnamese-700-normal-C0x1De3p.woff2": {
		"type": "font/woff2",
		"etag": "\"1ee0-nU7lIy029+qoNeCLkmeF2zhr73o\"",
		"mtime": "2026-12-30T21:58:18.315Z",
		"size": 7904,
		"path": "../public/assets/montserrat-vietnamese-700-normal-C0x1De3p.woff2"
	},
	"/assets/montserrat-vietnamese-800-normal-Chy8GRiB.woff": {
		"type": "font/woff",
		"etag": "\"1ca0-/rzSPcHEx5w8ot5209DotUFz2Es\"",
		"mtime": "2026-12-30T21:58:18.319Z",
		"size": 7328,
		"path": "../public/assets/montserrat-vietnamese-800-normal-Chy8GRiB.woff"
	},
	"/assets/montserrat-vietnamese-700-normal-DnwGT2D9.woff": {
		"type": "font/woff",
		"etag": "\"1c88-/VllKNORyBqOzJ6G6aqSr5GT408\"",
		"mtime": "2026-12-30T21:58:18.317Z",
		"size": 7304,
		"path": "../public/assets/montserrat-vietnamese-700-normal-DnwGT2D9.woff"
	},
	"/assets/neu-CiXWE9Br.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dd1-CPIn1DvFeWvMI4IoNuwJ+kPD2i0\"",
		"mtime": "2026-12-30T21:58:18.253Z",
		"size": 3537,
		"path": "../public/assets/neu-CiXWE9Br.js"
	},
	"/assets/index-SFmzwGXs.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9da17-y8tePVS+39O7ci8G/b5EgXZor5M\"",
		"mtime": "2026-12-30T21:58:18.190Z",
		"size": 645655,
		"path": "../public/assets/index-SFmzwGXs.js"
	},
	"/assets/montserrat-vietnamese-800-normal-BDwqwvSG.woff2": {
		"type": "font/woff2",
		"etag": "\"1edc-NFCuUvIZgmIJHL22pFeltLf3cBk\"",
		"mtime": "2026-12-30T21:58:18.318Z",
		"size": 7900,
		"path": "../public/assets/montserrat-vietnamese-800-normal-BDwqwvSG.woff2"
	},
	"/assets/package-CAVZ8TGQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"169-AibvzKIbJGVl/PDmWr1bVGWUiDc\"",
		"mtime": "2026-12-30T21:58:18.254Z",
		"size": 361,
		"path": "../public/assets/package-CAVZ8TGQ.js"
	},
	"/assets/phone-zyNojjbN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"137-zDC6crXJn2GKlTEz2mqd0EXsN/k\"",
		"mtime": "2026-12-30T21:58:18.255Z",
		"size": 311,
		"path": "../public/assets/phone-zyNojjbN.js"
	},
	"/assets/photo-store-DAw9Gzn8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c75-M/MZpgxHwrxsY4uhQRdMDXCPkKM\"",
		"mtime": "2026-12-30T21:58:18.256Z",
		"size": 3189,
		"path": "../public/assets/photo-store-DAw9Gzn8.js"
	},
	"/assets/package-search-D8q-HYBi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1da-flGQF4DO1azUaVhgGIB8RkFvJf0\"",
		"mtime": "2026-12-30T21:58:18.255Z",
		"size": 474,
		"path": "../public/assets/package-search-D8q-HYBi.js"
	},
	"/assets/plus-E7fibYVH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8e-6I6tIOh824xAON6Jab1wQHst0TM\"",
		"mtime": "2026-12-30T21:58:18.257Z",
		"size": 142,
		"path": "../public/assets/plus-E7fibYVH.js"
	},
	"/assets/PositionenEditor-B7HnkTGU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"787-Xro70JyYhxt9v+JQuE1JiGKiIFw\"",
		"mtime": "2026-12-30T21:58:18.193Z",
		"size": 1927,
		"path": "../public/assets/PositionenEditor-B7HnkTGU.js"
	},
	"/assets/profil-BezhDSCP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"162b-2V8C6A3T8kNaW4HWDCh8f7SeRn0\"",
		"mtime": "2026-12-30T21:58:18.257Z",
		"size": 5675,
		"path": "../public/assets/profil-BezhDSCP.js"
	},
	"/assets/qr-code-BrgqPtNh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"27f-AC8sDEwC+Wi48ZOs6XnQZx3xENE\"",
		"mtime": "2026-12-30T21:58:18.258Z",
		"size": 639,
		"path": "../public/assets/qr-code-BrgqPtNh.js"
	},
	"/assets/receipt-Dqv_2_NB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"119-TpQnIzMPQn5VdhN7oGfktgMRwpA\"",
		"mtime": "2026-12-30T21:58:18.258Z",
		"size": 281,
		"path": "../public/assets/receipt-Dqv_2_NB.js"
	},
	"/assets/rollen-BAvqEqJG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10f-sCFqoOHwdFhV5bMJ3FabXDdiy+g\"",
		"mtime": "2026-12-30T21:58:18.259Z",
		"size": 271,
		"path": "../public/assets/rollen-BAvqEqJG.js"
	},
	"/assets/root-DLTE-HSj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20-vSYConOtSP6ciwr9zKsPixNwWmc\"",
		"mtime": "2026-12-30T21:58:18.260Z",
		"size": 32,
		"path": "../public/assets/root-DLTE-HSj.js"
	},
	"/assets/routes-DOLqzh9J.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1eac-IVGHyfJwewaTQ01kZ38VoKI+DqA\"",
		"mtime": "2026-12-30T21:58:18.261Z",
		"size": 7852,
		"path": "../public/assets/routes-DOLqzh9J.js"
	},
	"/assets/search-B59bsqNf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a3-hSGQelqBDmqlDQJU1LVekD9UmFs\"",
		"mtime": "2026-12-30T21:58:18.262Z",
		"size": 163,
		"path": "../public/assets/search-B59bsqNf.js"
	},
	"/assets/send-Dixpjhnh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"117-n0MXnN/mjetziCvXKwFlNQdIFN0\"",
		"mtime": "2026-12-30T21:58:18.262Z",
		"size": 279,
		"path": "../public/assets/send-Dixpjhnh.js"
	},
	"/assets/sparkles-DPtsO_uR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e3-GtniUi0jxNreG8z0NxKmHpAxfcg\"",
		"mtime": "2026-12-30T21:58:18.264Z",
		"size": 483,
		"path": "../public/assets/sparkles-DPtsO_uR.js"
	},
	"/assets/stammdaten-D4X_fG9d.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1109-Cyru9nmHB9Z/MOPh99fvElyC4mI\"",
		"mtime": "2026-12-30T21:58:18.264Z",
		"size": 4361,
		"path": "../public/assets/stammdaten-D4X_fG9d.js"
	},
	"/assets/store-AYi60n8g.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"18b0-buLyMgfckHByXGTI297LyE9KFW4\"",
		"mtime": "2026-12-30T21:58:18.265Z",
		"size": 6320,
		"path": "../public/assets/store-AYi60n8g.js"
	},
	"/assets/styles-CQKPpxP9.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"1a65e-1+YLSWJaoYnmQ09HDEwp/wbOB84\"",
		"mtime": "2026-12-30T21:58:18.320Z",
		"size": 108126,
		"path": "../public/assets/styles-CQKPpxP9.css"
	},
	"/assets/table-DHNMOSQW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"90a-Edle+TtkwOS/Sq8dOiUPTet91vU\"",
		"mtime": "2026-12-30T21:58:18.266Z",
		"size": 2314,
		"path": "../public/assets/table-DHNMOSQW.js"
	},
	"/assets/trash-2-CrkZQjmm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13d-hwcVjNmCc3N3ZVdy7sIDvpo/KpM\"",
		"mtime": "2026-12-30T21:58:18.266Z",
		"size": 317,
		"path": "../public/assets/trash-2-CrkZQjmm.js"
	},
	"/assets/ui-kit-Bpq0XG_H.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"625-+dgUfwR+oj52Tc801ruZZB/qGUs\"",
		"mtime": "2026-12-30T21:58:18.267Z",
		"size": 1573,
		"path": "../public/assets/ui-kit-Bpq0XG_H.js"
	},
	"/assets/user-C9mjm4vS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b9-oFTXF4ry0YG+Kh+n1Pm5WJgW++g\"",
		"mtime": "2026-12-30T21:58:18.268Z",
		"size": 185,
		"path": "../public/assets/user-C9mjm4vS.js"
	},
	"/assets/vis-bad-DTmnoXYB.jpg": {
		"type": "image/jpeg",
		"etag": "\"20498-siF0IxWp53zx4VG53d4/N0bluRU\"",
		"mtime": "2026-12-30T21:58:18.320Z",
		"size": 132248,
		"path": "../public/assets/vis-bad-DTmnoXYB.jpg"
	},
	"/assets/vis-kueche-iK8cmEC5.jpg": {
		"type": "image/jpeg",
		"etag": "\"1de48-Xt320zN6pyEl1aVZb5xYnEvYGXY\"",
		"mtime": "2026-12-30T21:58:18.321Z",
		"size": 122440,
		"path": "../public/assets/vis-kueche-iK8cmEC5.jpg"
	},
	"/assets/vis-terrasse-Duu2O4pK.jpg": {
		"type": "image/jpeg",
		"etag": "\"2a259-2F/AOEZRAVp7LbsV0dr2b62KlgE\"",
		"mtime": "2026-12-30T21:58:18.322Z",
		"size": 172633,
		"path": "../public/assets/vis-terrasse-Duu2O4pK.jpg"
	},
	"/assets/vis-vorher-Bl-Lv7Bo.jpg": {
		"type": "image/jpeg",
		"etag": "\"20e41-XqbDYwq5ORd1QxEhLs+2EHoB88w\"",
		"mtime": "2026-12-30T21:58:18.324Z",
		"size": 134721,
		"path": "../public/assets/vis-vorher-Bl-Lv7Bo.jpg"
	},
	"/assets/visualization-bDK8JHjv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d9-+inYoYawcaOsGRiH/vEdXA1FeEA\"",
		"mtime": "2026-12-30T21:58:18.269Z",
		"size": 473,
		"path": "../public/assets/visualization-bDK8JHjv.js"
	},
	"/assets/_customerId-DdQ9tq7X.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b95-W3q6ueUT2RwptHUsmRobzNj18J4\"",
		"mtime": "2026-12-30T21:58:18.194Z",
		"size": 2965,
		"path": "../public/assets/_customerId-DdQ9tq7X.js"
	},
	"/assets/_orderId-DmWdQLBq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21c2-GIubuEN9JXM8PMsJbe3Zz8FMPyU\"",
		"mtime": "2026-12-30T21:58:18.194Z",
		"size": 8642,
		"path": "../public/assets/_orderId-DmWdQLBq.js"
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
