import { a as __toCommonJS, n as __esmMin, o as __toESM, r as __exportAll, t as __commonJSMin } from "../_runtime.mjs";
import { n as libmime } from "./imapflow+[...].mjs";
import { n as require_flowed_decoder, t as require_mailsplit } from "./@zone-eu/mailsplit+[...].mjs";
import { t as require_he } from "./he.mjs";
import { n as REBuilder, t as LinkifyIt } from "./linkify-it+uc.micro.mjs";
import { Transform } from "node:stream";
import crypto from "node:crypto";
import path from "node:path";
//#region node_modules/nodemailer/dist/esm/base64/index.js
var import_flowed_decoder = /* @__PURE__ */ __toESM(require_flowed_decoder(), 1);
var import_mailsplit = /* @__PURE__ */ __toESM(require_mailsplit(), 1);
var import_he = /* @__PURE__ */ __toESM(require_he(), 1);
/**
* Encodes a Buffer into a base64 encoded string
*
* @param buffer Buffer to convert
* @returns base64 encoded string
*/
function encode$2(buffer) {
	if (typeof buffer === "string") buffer = Buffer.from(buffer, "utf-8");
	return buffer.toString("base64");
}
/**
* Turns a line length option into a whole number of characters, the default for anything unusable
*/
function normalizeLineLength(lineLength) {
	const length = Math.floor(Number(lineLength));
	return Number.isFinite(length) && length >= 1 ? length : 76;
}
/**
* Splits the bytes of `src` into lines of `lineLength` bytes, each followed by a line break. With
* `final` set the last line, which may be shorter, gets no line break; otherwise only complete
* lines are taken and the rest is left for the caller
*
* @param src Bytes to wrap
* @param lineLength Line length
* @param final Whether `src` ends the output
* @returns The wrapped bytes and the number of trailing bytes not taken
*/
function wrapBuffer(src, lineLength, final) {
	const lines = Math.ceil(src.length / lineLength);
	const complete = Math.max(lines - 1, 0);
	let rest = src.length - complete * lineLength;
	const output = Buffer.allocUnsafe(complete * (lineLength + 2) + (final ? rest : 0));
	let to = 0;
	for (let from = 0; from < complete * lineLength; from += lineLength) {
		src.copy(output, to, from, from + lineLength);
		to += lineLength;
		output[to++] = 13;
		output[to++] = 10;
	}
	if (final) {
		to += src.copy(output, to, complete * lineLength);
		rest = 0;
	}
	if (to !== output.length) throw new Error("Unexpected wrapped length");
	return {
		output,
		rest
	};
}
/**
* Creates a transform stream for encoding data to base64 encoding
*
* The output is the same as `wrap(encode(input), lineLength)` no matter how the input is split
* into chunks: every line but the last one ends with a line break, the last one does not
*
* @constructor
* @param options Stream options
* @param [options.lineLength=76] Maximum length for lines, set to false to disable wrapping
*/
var Encoder$1 = class extends Transform {
	constructor(options) {
		super();
		this.options = options || {};
		if (this.options.lineLength !== false) this.options.lineLength = normalizeLineLength(this.options.lineLength);
		this._curLine = "";
		this._remainingBytes = false;
		this.inputBytes = 0;
		this.outputBytes = 0;
	}
	/**
	* Emits the encoded characters `b64` that follow the current line, keeping what can not be
	* emitted yet as the new current line
	*
	* @internal
	*/
	_emit(b64, final) {
		const src = Buffer.from(this._curLine + b64, "latin1");
		if (!src.length) return;
		let output = src;
		if (this.options.lineLength) {
			const wrapped = wrapBuffer(src, this.options.lineLength, final);
			output = wrapped.output;
			this._curLine = wrapped.rest ? src.toString("latin1", src.length - wrapped.rest) : "";
		} else this._curLine = "";
		if (output.length) {
			this.outputBytes += output.length;
			this.push(output);
		}
	}
	/** @internal */
	_transform(chunk, encoding, done) {
		let buf = encoding !== "buffer" ? Buffer.from(chunk, encoding) : chunk;
		if (!buf || !buf.length) return done();
		this.inputBytes += buf.length;
		if (this._remainingBytes) {
			buf = Buffer.concat([this._remainingBytes, buf], this._remainingBytes.length + buf.length);
			this._remainingBytes = false;
		}
		const extra = buf.length % 3;
		if (extra) {
			this._remainingBytes = buf.subarray(buf.length - extra);
			buf = buf.subarray(0, buf.length - extra);
		}
		this._emit(encode$2(buf), false);
		done();
	}
	/** @internal */
	_flush(done) {
		this._emit(this._remainingBytes ? encode$2(this._remainingBytes) : "", true);
		this._remainingBytes = false;
		done();
	}
};
//#endregion
//#region node_modules/nodemailer/dist/esm/qp/index.js
/**
* Encodes a Buffer into a Quoted-Printable encoded string
*
* @param buffer Buffer to convert
* @returns Quoted-Printable encoded string
*/
var MIN_LINE_LENGTH = 4;
var QP_RANGES = [
	[9],
	[10],
	[13],
	[32, 60],
	[62, 126]
];
var QP_LITERAL = /* @__PURE__ */ new Uint8Array(256);
for (let i = 0; i < 256; i++) QP_LITERAL[i] = checkRanges(i, QP_RANGES) ? 1 : 0;
var HEX_DIGITS = Buffer.from("0123456789ABCDEF", "latin1");
var isWhitespace = (c) => c === 32 || c === 9;
function encode$1(buffer) {
	return encodeBytes(typeof buffer === "string" ? Buffer.from(buffer, "utf-8") : buffer);
}
/**
* Encodes bytes that may be followed by more input
*
* @param buffer Bytes to encode
* @param [next] The byte that follows the buffer, whitespace before it is kept literal unless it
*        is a line break. Without it the buffer ends the input and its trailing whitespace is encoded
* @param [binary] Keep only CRLF pairs literal. A lone CR or LF is data, not a line break, and
*        anything that rewrites line endings on the way would change it
* @param [previous] The byte before the buffer, for a buffer that starts with LF
* @returns Quoted-Printable encoded string
*/
function encodeBytes(buffer, next, binary, previous) {
	const len = buffer.length;
	const output = Buffer.allocUnsafe(len * 3);
	let pos = 0;
	for (let i = 0; i < len; i++) {
		const ord = buffer[i];
		const following = i + 1 < len ? buffer[i + 1] : next;
		const lineBreakByte = binary && (ord === 13 || ord === 10) ? ord === 13 ? following === 10 : (i > 0 ? buffer[i - 1] : previous) === 13 : true;
		if (QP_LITERAL[ord] && lineBreakByte && !(isWhitespace(ord) && (following === void 0 || following === 10 || following === 13))) {
			output[pos++] = ord;
			continue;
		}
		output[pos++] = 61;
		output[pos++] = HEX_DIGITS[Math.floor(ord / 16)];
		output[pos++] = HEX_DIGITS[ord % 16];
	}
	return output.toString("latin1", 0, pos);
}
/**
* Adds soft line breaks to a Quoted-Printable string
*
* @param str Quoted-Printable encoded string that might need line wrapping
* @param [lineLength=76] Maximum allowed length for a line
* @returns Soft-wrapped Quoted-Printable encoded string
*/
function wrap(str, lineLength) {
	str = (str || "").toString();
	lineLength = Math.max(Number(lineLength) || 76, MIN_LINE_LENGTH);
	if (str.length <= lineLength) return str;
	let pos = 0;
	const len = str.length;
	let match, code, line;
	const lineMargin = Math.floor(lineLength / 3);
	let result = "";
	while (pos < len) {
		line = str.substr(pos, lineLength);
		if (match = line.match(/\r\n/)) {
			line = line.substr(0, match.index + match[0].length);
			result += line;
			pos += line.length;
			continue;
		}
		if (line.substr(-1) === "\n") {
			result += line;
			pos += line.length;
			continue;
		}
		if (match = line.substr(-lineMargin).match(/\n.*?$/)) {
			line = line.substr(0, line.length - (match[0].length - 1));
			result += line;
			pos += line.length;
			continue;
		}
		if (line.length > lineLength - lineMargin && (match = line.substr(-lineMargin).match(/[ \t.,!?][^ \t.,!?]*$/))) line = line.substr(0, line.length - (match[0].length - 1));
		else if (line.match(/[=][\da-f]{0,2}$/i)) {
			if (match = line.match(/[=][\da-f]{0,1}$/i)) line = line.substr(0, line.length - match[0].length);
			while (line.length > 3 && line.length < len - pos && !line.match(/^(?:=[\da-f]{2}){1,4}$/i) && (match = line.match(/[=][\da-f]{2}$/gi))) {
				code = parseInt(match[0].substr(1, 2), 16);
				if (code < 128) break;
				line = line.substr(0, line.length - 3);
				if (code >= 192) break;
			}
		}
		if (!line.length) line = str.substr(pos, lineLength);
		if (pos + line.length < len && line.substr(-1) !== "\n") {
			if (line.length === lineLength && line.match(/[=][\da-f]{2}$/i)) line = line.substr(0, line.length - 3);
			else if (line.length === lineLength) line = line.substr(0, line.length - 1);
			pos += line.length;
			line += "=\r\n";
		} else pos += line.length;
		result += line;
	}
	return result;
}
/**
* Helper function to check if a number is inside provided ranges
*
* @param nr Number to check for
* @param ranges An Array of allowed values
* @returns True if the value was found inside allowed ranges, false otherwise
*/
function checkRanges(nr, ranges) {
	for (let i = ranges.length - 1; i >= 0; i--) {
		const range = ranges[i];
		if (!range.length) continue;
		if (range.length === 1 && nr === range[0]) return true;
		if (range.length === 2 && nr >= range[0] && nr <= range[1]) return true;
	}
	return false;
}
var ENCODE_SLICE_SIZE = 64 * 1024;
/**
* Creates a transform stream for encoding data to Quoted-Printable encoding
*
* @constructor
* @param options Stream options
* @param [options.lineLength=76] Maximum length for lines, set to false to disable wrapping
*/
var Encoder = class extends Transform {
	constructor(options) {
		super();
		this.options = options || {};
		if (this.options.lineLength !== false) this.options.lineLength = this.options.lineLength || 76;
		this._curLine = "";
		this._remainingBytes = false;
		this._lastByte = void 0;
		this.inputBytes = 0;
		this.outputBytes = 0;
	}
	/** @internal */
	_transform(chunk, encoding, done) {
		let buf = encoding !== "buffer" ? Buffer.from(chunk, encoding) : chunk;
		if (!buf || !buf.length) return done();
		this.inputBytes += buf.length;
		if (this._remainingBytes) {
			buf = Buffer.concat([this._remainingBytes, buf], this._remainingBytes.length + buf.length);
			this._remainingBytes = false;
		}
		let end = buf.length;
		while (end > 0 && (isWhitespace(buf[end - 1]) || this.options.binary && buf[end - 1] === 13)) end--;
		if (buf.length - end <= ENCODE_SLICE_SIZE) {
			this._remainingBytes = end < buf.length ? Buffer.from(buf.subarray(end)) : false;
			buf = buf.subarray(0, end);
		}
		this._encodeSlices(buf);
		done();
	}
	/** @internal */
	_flush(done) {
		if (this._remainingBytes) {
			this._encodeSlices(this._remainingBytes);
			this._remainingBytes = false;
		}
		if (this._curLine) {
			this.outputBytes += this._curLine.length;
			this.push(this._curLine, "ascii");
			this._curLine = "";
		}
		done();
	}
	/**
	* Encodes the input in slices of ENCODE_SLICE_SIZE bytes. Each slice is told the byte that
	* follows it, so a slice that ends in whitespace is encoded as if it was not split
	*
	* @internal
	*/
	_encodeSlices(buf) {
		for (let start = 0; start < buf.length; start += ENCODE_SLICE_SIZE) {
			const end = Math.min(start + ENCODE_SLICE_SIZE, buf.length);
			this._encodeSlice(buf.subarray(start, end), end < buf.length ? buf[end] : void 0);
			this._lastByte = buf[end - 1];
		}
	}
	/** @internal */
	_encodeSlice(buf, next) {
		let qp;
		if (this.options.lineLength) {
			qp = wrap(this._curLine + encodeBytes(buf, next, this.options.binary, this._lastByte), this.options.lineLength);
			const lastLF = qp.lastIndexOf("\n");
			this._curLine = qp.substring(lastLF + 1);
			qp = qp.substring(0, lastLF + 1);
			if (qp) {
				this.outputBytes += qp.length;
				this.push(qp, "ascii");
			}
		} else {
			qp = encodeBytes(buf, next, this.options.binary, this._lastByte);
			this.outputBytes += qp.length;
			this.push(qp, "ascii");
		}
	}
};
//#endregion
//#region node_modules/nodemailer/dist/esm/mime-funcs/mime-types.js
var defaultMimeType = "application/octet-stream";
var defaultExtension = "bin";
var mimeTypes = /* @__PURE__ */ new Map([
	["application/acad", "dwg"],
	["application/applixware", "aw"],
	["application/arj", "arj"],
	["application/atom+xml", "xml"],
	["application/atomcat+xml", "atomcat"],
	["application/atomsvc+xml", "atomsvc"],
	["application/base64", ["mm", "mme"]],
	["application/binhex", "hqx"],
	["application/binhex4", "hqx"],
	["application/book", ["book", "boo"]],
	["application/ccxml+xml,", "ccxml"],
	["application/cdf", "cdf"],
	["application/cdmi-capability", "cdmia"],
	["application/cdmi-container", "cdmic"],
	["application/cdmi-domain", "cdmid"],
	["application/cdmi-object", "cdmio"],
	["application/cdmi-queue", "cdmiq"],
	["application/clariscad", "ccad"],
	["application/commonground", "dp"],
	["application/cu-seeme", "cu"],
	["application/davmount+xml", "davmount"],
	["application/drafting", "drw"],
	["application/dsptype", "tsp"],
	["application/dssc+der", "dssc"],
	["application/dssc+xml", "xdssc"],
	["application/dxf", "dxf"],
	["application/ecmascript", ["js", "es"]],
	["application/emma+xml", "emma"],
	["application/envoy", "evy"],
	["application/epub+zip", "epub"],
	["application/excel", [
		"xls",
		"xl",
		"xla",
		"xlb",
		"xlc",
		"xld",
		"xlk",
		"xll",
		"xlm",
		"xlt",
		"xlv",
		"xlw"
	]],
	["application/exi", "exi"],
	["application/font-tdpfr", "pfr"],
	["application/fractals", "fif"],
	["application/freeloader", "frl"],
	["application/futuresplash", "spl"],
	["application/geo+json", "geojson"],
	["application/gnutar", "tgz"],
	["application/groupwise", "vew"],
	["application/hlp", "hlp"],
	["application/hta", "hta"],
	["application/hyperstudio", "stk"],
	["application/i-deas", "unv"],
	["application/iges", ["iges", "igs"]],
	["application/inf", "inf"],
	["application/internet-property-stream", "acx"],
	["application/ipfix", "ipfix"],
	["application/java", "class"],
	["application/java-archive", "jar"],
	["application/java-byte-code", "class"],
	["application/java-serialized-object", "ser"],
	["application/java-vm", "class"],
	["application/javascript", "js"],
	["application/json", "json"],
	["application/lha", "lha"],
	["application/lzx", "lzx"],
	["application/mac-binary", "bin"],
	["application/mac-binhex", "hqx"],
	["application/mac-binhex40", "hqx"],
	["application/mac-compactpro", "cpt"],
	["application/macbinary", "bin"],
	["application/mads+xml", "mads"],
	["application/marc", "mrc"],
	["application/marcxml+xml", "mrcx"],
	["application/mathematica", "ma"],
	["application/mathml+xml", "mathml"],
	["application/mbedlet", "mbd"],
	["application/mbox", "mbox"],
	["application/mcad", "mcd"],
	["application/mediaservercontrol+xml", "mscml"],
	["application/metalink4+xml", "meta4"],
	["application/mets+xml", "mets"],
	["application/mime", "aps"],
	["application/mods+xml", "mods"],
	["application/mp21", "m21"],
	["application/mp4", "mp4"],
	["application/mspowerpoint", [
		"ppt",
		"pot",
		"pps",
		"ppz"
	]],
	["application/msword", [
		"doc",
		"dot",
		"w6w",
		"wiz",
		"word"
	]],
	["application/mswrite", "wri"],
	["application/mxf", "mxf"],
	["application/netmc", "mcp"],
	["application/octet-stream", "bin"],
	["application/oda", "oda"],
	["application/oebps-package+xml", "opf"],
	["application/ogg", "ogx"],
	["application/olescript", "axs"],
	["application/onenote", "onetoc"],
	["application/patch-ops-error+xml", "xer"],
	["application/pdf", "pdf"],
	["application/pgp-encrypted", "asc"],
	["application/pgp-signature", "pgp"],
	["application/pics-rules", "prf"],
	["application/pkcs-12", "p12"],
	["application/pkcs-crl", "crl"],
	["application/pkcs10", "p10"],
	["application/pkcs7-mime", ["p7c", "p7m"]],
	["application/pkcs7-signature", "p7s"],
	["application/pkcs8", "p8"],
	["application/pkix-attr-cert", "ac"],
	["application/pkix-cert", ["cer", "crt"]],
	["application/pkix-crl", "crl"],
	["application/pkix-pkipath", "pkipath"],
	["application/pkixcmp", "pki"],
	["application/plain", "text"],
	["application/pls+xml", "pls"],
	["application/postscript", [
		"ps",
		"ai",
		"eps"
	]],
	["application/powerpoint", "ppt"],
	["application/pro_eng", ["part", "prt"]],
	["application/prs.cww", "cww"],
	["application/pskc+xml", "pskcxml"],
	["application/rdf+xml", "rdf"],
	["application/reginfo+xml", "rif"],
	["application/relax-ng-compact-syntax", "rnc"],
	["application/resource-lists+xml", "rl"],
	["application/resource-lists-diff+xml", "rld"],
	["application/ringing-tones", "rng"],
	["application/rls-services+xml", "rs"],
	["application/rsd+xml", "rsd"],
	["application/rss+xml", "xml"],
	["application/rtf", ["rtf", "rtx"]],
	["application/sbml+xml", "sbml"],
	["application/scvp-cv-request", "scq"],
	["application/scvp-cv-response", "scs"],
	["application/scvp-vp-request", "spq"],
	["application/scvp-vp-response", "spp"],
	["application/sdp", "sdp"],
	["application/sea", "sea"],
	["application/set", "set"],
	["application/set-payment-initiation", "setpay"],
	["application/set-registration-initiation", "setreg"],
	["application/shf+xml", "shf"],
	["application/sla", "stl"],
	["application/smil", ["smi", "smil"]],
	["application/smil+xml", "smi"],
	["application/solids", "sol"],
	["application/sounder", "sdr"],
	["application/sparql-query", "rq"],
	["application/sparql-results+xml", "srx"],
	["application/srgs", "gram"],
	["application/srgs+xml", "grxml"],
	["application/sru+xml", "sru"],
	["application/ssml+xml", "ssml"],
	["application/step", ["step", "stp"]],
	["application/streamingmedia", "ssm"],
	["application/tei+xml", "tei"],
	["application/thraud+xml", "tfi"],
	["application/timestamped-data", "tsd"],
	["application/toolbook", "tbk"],
	["application/vda", "vda"],
	["application/vnd.3gpp.pic-bw-large", "plb"],
	["application/vnd.3gpp.pic-bw-small", "psb"],
	["application/vnd.3gpp.pic-bw-var", "pvb"],
	["application/vnd.3gpp2.tcap", "tcap"],
	["application/vnd.3m.post-it-notes", "pwn"],
	["application/vnd.accpac.simply.aso", "aso"],
	["application/vnd.accpac.simply.imp", "imp"],
	["application/vnd.acucobol", "acu"],
	["application/vnd.acucorp", "atc"],
	["application/vnd.adobe.air-application-installer-package+zip", "air"],
	["application/vnd.adobe.fxp", "fxp"],
	["application/vnd.adobe.xdp+xml", "xdp"],
	["application/vnd.adobe.xfdf", "xfdf"],
	["application/vnd.ahead.space", "ahead"],
	["application/vnd.airzip.filesecure.azf", "azf"],
	["application/vnd.airzip.filesecure.azs", "azs"],
	["application/vnd.amazon.ebook", "azw"],
	["application/vnd.americandynamics.acc", "acc"],
	["application/vnd.amiga.ami", "ami"],
	["application/vnd.android.package-archive", "apk"],
	["application/vnd.anser-web-certificate-issue-initiation", "cii"],
	["application/vnd.anser-web-funds-transfer-initiation", "fti"],
	["application/vnd.antix.game-component", "atx"],
	["application/vnd.apple.installer+xml", "mpkg"],
	["application/vnd.apple.mpegurl", "m3u8"],
	["application/vnd.aristanetworks.swi", "swi"],
	["application/vnd.audiograph", "aep"],
	["application/vnd.blueice.multipass", "mpm"],
	["application/vnd.bmi", "bmi"],
	["application/vnd.businessobjects", "rep"],
	["application/vnd.chemdraw+xml", "cdxml"],
	["application/vnd.chipnuts.karaoke-mmd", "mmd"],
	["application/vnd.cinderella", "cdy"],
	["application/vnd.claymore", "cla"],
	["application/vnd.cloanto.rp9", "rp9"],
	["application/vnd.clonk.c4group", "c4g"],
	["application/vnd.cluetrust.cartomobile-config", "c11amc"],
	["application/vnd.cluetrust.cartomobile-config-pkg", "c11amz"],
	["application/vnd.commonspace", "csp"],
	["application/vnd.contact.cmsg", "cdbcmsg"],
	["application/vnd.cosmocaller", "cmc"],
	["application/vnd.crick.clicker", "clkx"],
	["application/vnd.crick.clicker.keyboard", "clkk"],
	["application/vnd.crick.clicker.palette", "clkp"],
	["application/vnd.crick.clicker.template", "clkt"],
	["application/vnd.crick.clicker.wordbank", "clkw"],
	["application/vnd.criticaltools.wbs+xml", "wbs"],
	["application/vnd.ctc-posml", "pml"],
	["application/vnd.cups-ppd", "ppd"],
	["application/vnd.curl.car", "car"],
	["application/vnd.curl.pcurl", "pcurl"],
	["application/vnd.data-vision.rdz", "rdz"],
	["application/vnd.denovo.fcselayout-link", "fe_launch"],
	["application/vnd.dna", "dna"],
	["application/vnd.dolby.mlp", "mlp"],
	["application/vnd.dpgraph", "dpg"],
	["application/vnd.dreamfactory", "dfac"],
	["application/vnd.dvb.ait", "ait"],
	["application/vnd.dvb.service", "svc"],
	["application/vnd.dynageo", "geo"],
	["application/vnd.ecowin.chart", "mag"],
	["application/vnd.enliven", "nml"],
	["application/vnd.epson.esf", "esf"],
	["application/vnd.epson.msf", "msf"],
	["application/vnd.epson.quickanime", "qam"],
	["application/vnd.epson.salt", "slt"],
	["application/vnd.epson.ssf", "ssf"],
	["application/vnd.eszigno3+xml", "es3"],
	["application/vnd.ezpix-album", "ez2"],
	["application/vnd.ezpix-package", "ez3"],
	["application/vnd.fdf", "fdf"],
	["application/vnd.fdsn.seed", "seed"],
	["application/vnd.flographit", "gph"],
	["application/vnd.fluxtime.clip", "ftc"],
	["application/vnd.framemaker", "fm"],
	["application/vnd.frogans.fnc", "fnc"],
	["application/vnd.frogans.ltf", "ltf"],
	["application/vnd.fsc.weblaunch", "fsc"],
	["application/vnd.fujitsu.oasys", "oas"],
	["application/vnd.fujitsu.oasys2", "oa2"],
	["application/vnd.fujitsu.oasys3", "oa3"],
	["application/vnd.fujitsu.oasysgp", "fg5"],
	["application/vnd.fujitsu.oasysprs", "bh2"],
	["application/vnd.fujixerox.ddd", "ddd"],
	["application/vnd.fujixerox.docuworks", "xdw"],
	["application/vnd.fujixerox.docuworks.binder", "xbd"],
	["application/vnd.fuzzysheet", "fzs"],
	["application/vnd.genomatix.tuxedo", "txd"],
	["application/vnd.geogebra.file", "ggb"],
	["application/vnd.geogebra.tool", "ggt"],
	["application/vnd.geometry-explorer", "gex"],
	["application/vnd.geonext", "gxt"],
	["application/vnd.geoplan", "g2w"],
	["application/vnd.geospace", "g3w"],
	["application/vnd.gmx", "gmx"],
	["application/vnd.google-earth.kml+xml", "kml"],
	["application/vnd.google-earth.kmz", "kmz"],
	["application/vnd.grafeq", "gqf"],
	["application/vnd.groove-account", "gac"],
	["application/vnd.groove-help", "ghf"],
	["application/vnd.groove-identity-message", "gim"],
	["application/vnd.groove-injector", "grv"],
	["application/vnd.groove-tool-message", "gtm"],
	["application/vnd.groove-tool-template", "tpl"],
	["application/vnd.groove-vcard", "vcg"],
	["application/vnd.hal+xml", "hal"],
	["application/vnd.handheld-entertainment+xml", "zmm"],
	["application/vnd.hbci", "hbci"],
	["application/vnd.hhe.lesson-player", "les"],
	["application/vnd.hp-hpgl", [
		"hgl",
		"hpg",
		"hpgl"
	]],
	["application/vnd.hp-hpid", "hpid"],
	["application/vnd.hp-hps", "hps"],
	["application/vnd.hp-jlyt", "jlt"],
	["application/vnd.hp-pcl", "pcl"],
	["application/vnd.hp-pclxl", "pclxl"],
	["application/vnd.hydrostatix.sof-data", "sfd-hdstx"],
	["application/vnd.hzn-3d-crossword", "x3d"],
	["application/vnd.ibm.minipay", "mpy"],
	["application/vnd.ibm.modcap", "afp"],
	["application/vnd.ibm.rights-management", "irm"],
	["application/vnd.ibm.secure-container", "sc"],
	["application/vnd.iccprofile", "icc"],
	["application/vnd.igloader", "igl"],
	["application/vnd.immervision-ivp", "ivp"],
	["application/vnd.immervision-ivu", "ivu"],
	["application/vnd.insors.igm", "igm"],
	["application/vnd.intercon.formnet", "xpw"],
	["application/vnd.intergeo", "i2g"],
	["application/vnd.intu.qbo", "qbo"],
	["application/vnd.intu.qfx", "qfx"],
	["application/vnd.ipunplugged.rcprofile", "rcprofile"],
	["application/vnd.irepository.package+xml", "irp"],
	["application/vnd.is-xpr", "xpr"],
	["application/vnd.isac.fcs", "fcs"],
	["application/vnd.jam", "jam"],
	["application/vnd.jcp.javame.midlet-rms", "rms"],
	["application/vnd.jisp", "jisp"],
	["application/vnd.joost.joda-archive", "joda"],
	["application/vnd.kahootz", "ktz"],
	["application/vnd.kde.karbon", "karbon"],
	["application/vnd.kde.kchart", "chrt"],
	["application/vnd.kde.kformula", "kfo"],
	["application/vnd.kde.kivio", "flw"],
	["application/vnd.kde.kontour", "kon"],
	["application/vnd.kde.kpresenter", "kpr"],
	["application/vnd.kde.kspread", "ksp"],
	["application/vnd.kde.kword", "kwd"],
	["application/vnd.kenameaapp", "htke"],
	["application/vnd.kidspiration", "kia"],
	["application/vnd.kinar", "kne"],
	["application/vnd.koan", "skp"],
	["application/vnd.kodak-descriptor", "sse"],
	["application/vnd.las.las+xml", "lasxml"],
	["application/vnd.llamagraphics.life-balance.desktop", "lbd"],
	["application/vnd.llamagraphics.life-balance.exchange+xml", "lbe"],
	["application/vnd.lotus-1-2-3", "123"],
	["application/vnd.lotus-approach", "apr"],
	["application/vnd.lotus-freelance", "pre"],
	["application/vnd.lotus-notes", "nsf"],
	["application/vnd.lotus-organizer", "org"],
	["application/vnd.lotus-screencam", "scm"],
	["application/vnd.lotus-wordpro", "lwp"],
	["application/vnd.macports.portpkg", "portpkg"],
	["application/vnd.mcd", "mcd"],
	["application/vnd.medcalcdata", "mc1"],
	["application/vnd.mediastation.cdkey", "cdkey"],
	["application/vnd.mfer", "mwf"],
	["application/vnd.mfmp", "mfm"],
	["application/vnd.micrografx.flo", "flo"],
	["application/vnd.micrografx.igx", "igx"],
	["application/vnd.mif", "mif"],
	["application/vnd.mobius.daf", "daf"],
	["application/vnd.mobius.dis", "dis"],
	["application/vnd.mobius.mbk", "mbk"],
	["application/vnd.mobius.mqy", "mqy"],
	["application/vnd.mobius.msl", "msl"],
	["application/vnd.mobius.plc", "plc"],
	["application/vnd.mobius.txf", "txf"],
	["application/vnd.mophun.application", "mpn"],
	["application/vnd.mophun.certificate", "mpc"],
	["application/vnd.mozilla.xul+xml", "xul"],
	["application/vnd.ms-artgalry", "cil"],
	["application/vnd.ms-cab-compressed", "cab"],
	["application/vnd.ms-excel", [
		"xls",
		"xla",
		"xlc",
		"xlm",
		"xlt",
		"xlw",
		"xlb",
		"xll"
	]],
	["application/vnd.ms-excel.addin.macroenabled.12", "xlam"],
	["application/vnd.ms-excel.sheet.binary.macroenabled.12", "xlsb"],
	["application/vnd.ms-excel.sheet.macroenabled.12", "xlsm"],
	["application/vnd.ms-excel.template.macroenabled.12", "xltm"],
	["application/vnd.ms-fontobject", "eot"],
	["application/vnd.ms-htmlhelp", "chm"],
	["application/vnd.ms-ims", "ims"],
	["application/vnd.ms-lrm", "lrm"],
	["application/vnd.ms-officetheme", "thmx"],
	["application/vnd.ms-outlook", "msg"],
	["application/vnd.ms-pki.certstore", "sst"],
	["application/vnd.ms-pki.pko", "pko"],
	["application/vnd.ms-pki.seccat", "cat"],
	["application/vnd.ms-pki.stl", "stl"],
	["application/vnd.ms-pkicertstore", "sst"],
	["application/vnd.ms-pkiseccat", "cat"],
	["application/vnd.ms-pkistl", "stl"],
	["application/vnd.ms-powerpoint", [
		"ppt",
		"pot",
		"pps",
		"ppa",
		"pwz"
	]],
	["application/vnd.ms-powerpoint.addin.macroenabled.12", "ppam"],
	["application/vnd.ms-powerpoint.presentation.macroenabled.12", "pptm"],
	["application/vnd.ms-powerpoint.slide.macroenabled.12", "sldm"],
	["application/vnd.ms-powerpoint.slideshow.macroenabled.12", "ppsm"],
	["application/vnd.ms-powerpoint.template.macroenabled.12", "potm"],
	["application/vnd.ms-project", "mpp"],
	["application/vnd.ms-word.document.macroenabled.12", "docm"],
	["application/vnd.ms-word.template.macroenabled.12", "dotm"],
	["application/vnd.ms-works", [
		"wks",
		"wcm",
		"wdb",
		"wps"
	]],
	["application/vnd.ms-wpl", "wpl"],
	["application/vnd.ms-xpsdocument", "xps"],
	["application/vnd.mseq", "mseq"],
	["application/vnd.musician", "mus"],
	["application/vnd.muvee.style", "msty"],
	["application/vnd.neurolanguage.nlu", "nlu"],
	["application/vnd.noblenet-directory", "nnd"],
	["application/vnd.noblenet-sealer", "nns"],
	["application/vnd.noblenet-web", "nnw"],
	["application/vnd.nokia.configuration-message", "ncm"],
	["application/vnd.nokia.n-gage.data", "ngdat"],
	["application/vnd.nokia.n-gage.symbian.install", "n-gage"],
	["application/vnd.nokia.radio-preset", "rpst"],
	["application/vnd.nokia.radio-presets", "rpss"],
	["application/vnd.nokia.ringing-tone", "rng"],
	["application/vnd.novadigm.edm", "edm"],
	["application/vnd.novadigm.edx", "edx"],
	["application/vnd.novadigm.ext", "ext"],
	["application/vnd.oasis.opendocument.chart", "odc"],
	["application/vnd.oasis.opendocument.chart-template", "otc"],
	["application/vnd.oasis.opendocument.database", "odb"],
	["application/vnd.oasis.opendocument.formula", "odf"],
	["application/vnd.oasis.opendocument.formula-template", "odft"],
	["application/vnd.oasis.opendocument.graphics", "odg"],
	["application/vnd.oasis.opendocument.graphics-template", "otg"],
	["application/vnd.oasis.opendocument.image", "odi"],
	["application/vnd.oasis.opendocument.image-template", "oti"],
	["application/vnd.oasis.opendocument.presentation", "odp"],
	["application/vnd.oasis.opendocument.presentation-template", "otp"],
	["application/vnd.oasis.opendocument.spreadsheet", "ods"],
	["application/vnd.oasis.opendocument.spreadsheet-template", "ots"],
	["application/vnd.oasis.opendocument.text", "odt"],
	["application/vnd.oasis.opendocument.text-master", "odm"],
	["application/vnd.oasis.opendocument.text-template", "ott"],
	["application/vnd.oasis.opendocument.text-web", "oth"],
	["application/vnd.olpc-sugar", "xo"],
	["application/vnd.oma.dd2+xml", "dd2"],
	["application/vnd.openofficeorg.extension", "oxt"],
	["application/vnd.openxmlformats-officedocument.presentationml.presentation", "pptx"],
	["application/vnd.openxmlformats-officedocument.presentationml.slide", "sldx"],
	["application/vnd.openxmlformats-officedocument.presentationml.slideshow", "ppsx"],
	["application/vnd.openxmlformats-officedocument.presentationml.template", "potx"],
	["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "xlsx"],
	["application/vnd.openxmlformats-officedocument.spreadsheetml.template", "xltx"],
	["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "docx"],
	["application/vnd.openxmlformats-officedocument.wordprocessingml.template", "dotx"],
	["application/vnd.osgeo.mapguide.package", "mgp"],
	["application/vnd.osgi.dp", "dp"],
	["application/vnd.palm", "pdb"],
	["application/vnd.pawaafile", "paw"],
	["application/vnd.pg.format", "str"],
	["application/vnd.pg.osasli", "ei6"],
	["application/vnd.picsel", "efif"],
	["application/vnd.pmi.widget", "wg"],
	["application/vnd.pocketlearn", "plf"],
	["application/vnd.powerbuilder6", "pbd"],
	["application/vnd.previewsystems.box", "box"],
	["application/vnd.proteus.magazine", "mgz"],
	["application/vnd.publishare-delta-tree", "qps"],
	["application/vnd.pvi.ptid1", "ptid"],
	["application/vnd.quark.quarkxpress", "qxd"],
	["application/vnd.realvnc.bed", "bed"],
	["application/vnd.recordare.musicxml", "mxl"],
	["application/vnd.recordare.musicxml+xml", "musicxml"],
	["application/vnd.rig.cryptonote", "cryptonote"],
	["application/vnd.rim.cod", "cod"],
	["application/vnd.rn-realmedia", "rm"],
	["application/vnd.rn-realplayer", "rnx"],
	["application/vnd.route66.link66+xml", "link66"],
	["application/vnd.sailingtracker.track", "st"],
	["application/vnd.seemail", "see"],
	["application/vnd.sema", "sema"],
	["application/vnd.semd", "semd"],
	["application/vnd.semf", "semf"],
	["application/vnd.shana.informed.formdata", "ifm"],
	["application/vnd.shana.informed.formtemplate", "itp"],
	["application/vnd.shana.informed.interchange", "iif"],
	["application/vnd.shana.informed.package", "ipk"],
	["application/vnd.simtech-mindmapper", "twd"],
	["application/vnd.smaf", "mmf"],
	["application/vnd.smart.teacher", "teacher"],
	["application/vnd.solent.sdkm+xml", "sdkm"],
	["application/vnd.spotfire.dxp", "dxp"],
	["application/vnd.spotfire.sfs", "sfs"],
	["application/vnd.stardivision.calc", "sdc"],
	["application/vnd.stardivision.draw", "sda"],
	["application/vnd.stardivision.impress", "sdd"],
	["application/vnd.stardivision.math", "smf"],
	["application/vnd.stardivision.writer", "sdw"],
	["application/vnd.stardivision.writer-global", "sgl"],
	["application/vnd.stepmania.stepchart", "sm"],
	["application/vnd.sun.xml.calc", "sxc"],
	["application/vnd.sun.xml.calc.template", "stc"],
	["application/vnd.sun.xml.draw", "sxd"],
	["application/vnd.sun.xml.draw.template", "std"],
	["application/vnd.sun.xml.impress", "sxi"],
	["application/vnd.sun.xml.impress.template", "sti"],
	["application/vnd.sun.xml.math", "sxm"],
	["application/vnd.sun.xml.writer", "sxw"],
	["application/vnd.sun.xml.writer.global", "sxg"],
	["application/vnd.sun.xml.writer.template", "stw"],
	["application/vnd.sus-calendar", "sus"],
	["application/vnd.svd", "svd"],
	["application/vnd.symbian.install", "sis"],
	["application/vnd.syncml+xml", "xsm"],
	["application/vnd.syncml.dm+wbxml", "bdm"],
	["application/vnd.syncml.dm+xml", "xdm"],
	["application/vnd.tao.intent-module-archive", "tao"],
	["application/vnd.tmobile-livetv", "tmo"],
	["application/vnd.trid.tpt", "tpt"],
	["application/vnd.triscape.mxs", "mxs"],
	["application/vnd.trueapp", "tra"],
	["application/vnd.ufdl", "ufd"],
	["application/vnd.uiq.theme", "utz"],
	["application/vnd.umajin", "umj"],
	["application/vnd.unity", "unityweb"],
	["application/vnd.uoml+xml", "uoml"],
	["application/vnd.vcx", "vcx"],
	["application/vnd.visio", "vsd"],
	["application/vnd.visionary", "vis"],
	["application/vnd.vsf", "vsf"],
	["application/vnd.wap.wbxml", "wbxml"],
	["application/vnd.wap.wmlc", "wmlc"],
	["application/vnd.wap.wmlscriptc", "wmlsc"],
	["application/vnd.webturbo", "wtb"],
	["application/vnd.wolfram.player", "nbp"],
	["application/vnd.wordperfect", "wpd"],
	["application/vnd.wqd", "wqd"],
	["application/vnd.wt.stf", "stf"],
	["application/vnd.xara", ["web", "xar"]],
	["application/vnd.xfdl", "xfdl"],
	["application/vnd.yamaha.hv-dic", "hvd"],
	["application/vnd.yamaha.hv-script", "hvs"],
	["application/vnd.yamaha.hv-voice", "hvp"],
	["application/vnd.yamaha.openscoreformat", "osf"],
	["application/vnd.yamaha.openscoreformat.osfpvg+xml", "osfpvg"],
	["application/vnd.yamaha.smaf-audio", "saf"],
	["application/vnd.yamaha.smaf-phrase", "spf"],
	["application/vnd.yellowriver-custom-menu", "cmp"],
	["application/vnd.zul", "zir"],
	["application/vnd.zzazz.deck+xml", "zaz"],
	["application/vocaltec-media-desc", "vmd"],
	["application/vocaltec-media-file", "vmf"],
	["application/voicexml+xml", "vxml"],
	["application/widget", "wgt"],
	["application/winhlp", "hlp"],
	["application/wordperfect", [
		"wp",
		"wp5",
		"wp6",
		"wpd"
	]],
	["application/wordperfect6.0", ["w60", "wp5"]],
	["application/wordperfect6.1", "w61"],
	["application/wsdl+xml", "wsdl"],
	["application/wspolicy+xml", "wspolicy"],
	["application/x-123", "wk1"],
	["application/x-7z-compressed", "7z"],
	["application/x-abiword", "abw"],
	["application/x-ace-compressed", "ace"],
	["application/x-aim", "aim"],
	["application/x-authorware-bin", "aab"],
	["application/x-authorware-map", "aam"],
	["application/x-authorware-seg", "aas"],
	["application/x-bcpio", "bcpio"],
	["application/x-binary", "bin"],
	["application/x-binhex40", "hqx"],
	["application/x-bittorrent", "torrent"],
	["application/x-bsh", [
		"bsh",
		"sh",
		"shar"
	]],
	["application/x-bytecode.elisp", "elc"],
	["application/x-bytecode.python", "pyc"],
	["application/x-bzip", "bz"],
	["application/x-bzip2", ["boz", "bz2"]],
	["application/x-cdf", "cdf"],
	["application/x-cdlink", "vcd"],
	["application/x-chat", ["cha", "chat"]],
	["application/x-chess-pgn", "pgn"],
	["application/x-cmu-raster", "ras"],
	["application/x-cocoa", "cco"],
	["application/x-compactpro", "cpt"],
	["application/x-compress", "z"],
	["application/x-compressed", [
		"tgz",
		"gz",
		"z",
		"zip"
	]],
	["application/x-conference", "nsc"],
	["application/x-cpio", "cpio"],
	["application/x-cpt", "cpt"],
	["application/x-csh", "csh"],
	["application/x-debian-package", "deb"],
	["application/x-deepv", "deepv"],
	["application/x-director", [
		"dir",
		"dcr",
		"dxr"
	]],
	["application/x-doom", "wad"],
	["application/x-dtbncx+xml", "ncx"],
	["application/x-dtbook+xml", "dtb"],
	["application/x-dtbresource+xml", "res"],
	["application/x-dvi", "dvi"],
	["application/x-elc", "elc"],
	["application/x-envoy", ["env", "evy"]],
	["application/x-esrehber", "es"],
	["application/x-excel", [
		"xls",
		"xla",
		"xlb",
		"xlc",
		"xld",
		"xlk",
		"xll",
		"xlm",
		"xlt",
		"xlv",
		"xlw"
	]],
	["application/x-font-bdf", "bdf"],
	["application/x-font-ghostscript", "gsf"],
	["application/x-font-linux-psf", "psf"],
	["application/x-font-otf", "otf"],
	["application/x-font-pcf", "pcf"],
	["application/x-font-snf", "snf"],
	["application/x-font-ttf", "ttf"],
	["application/x-font-type1", "pfa"],
	["application/x-font-woff", "woff"],
	["application/x-frame", "mif"],
	["application/x-freelance", "pre"],
	["application/x-futuresplash", "spl"],
	["application/x-gnumeric", "gnumeric"],
	["application/x-gsp", "gsp"],
	["application/x-gss", "gss"],
	["application/x-gtar", "gtar"],
	["application/x-gzip", ["gz", "gzip"]],
	["application/x-hdf", "hdf"],
	["application/x-helpfile", ["help", "hlp"]],
	["application/x-httpd-imap", "imap"],
	["application/x-ima", "ima"],
	["application/x-internet-signup", ["ins", "isp"]],
	["application/x-internett-signup", "ins"],
	["application/x-inventor", "iv"],
	["application/x-ip2", "ip"],
	["application/x-iphone", "iii"],
	["application/x-java-class", "class"],
	["application/x-java-commerce", "jcm"],
	["application/x-java-jnlp-file", "jnlp"],
	["application/x-javascript", "js"],
	["application/x-koan", [
		"skd",
		"skm",
		"skp",
		"skt"
	]],
	["application/x-ksh", "ksh"],
	["application/x-latex", ["latex", "ltx"]],
	["application/x-lha", "lha"],
	["application/x-lisp", "lsp"],
	["application/x-livescreen", "ivy"],
	["application/x-lotus", "wq1"],
	["application/x-lotusscreencam", "scm"],
	["application/x-lzh", "lzh"],
	["application/x-lzx", "lzx"],
	["application/x-mac-binhex40", "hqx"],
	["application/x-macbinary", "bin"],
	["application/x-magic-cap-package-1.0", "mc$"],
	["application/x-mathcad", "mcd"],
	["application/x-meme", "mm"],
	["application/x-midi", ["mid", "midi"]],
	["application/x-mif", "mif"],
	["application/x-mix-transfer", "nix"],
	["application/x-mobipocket-ebook", "prc"],
	["application/x-mplayer2", "asx"],
	["application/x-ms-application", "application"],
	["application/x-ms-wmd", "wmd"],
	["application/x-ms-wmz", "wmz"],
	["application/x-ms-xbap", "xbap"],
	["application/x-msaccess", "mdb"],
	["application/x-msbinder", "obd"],
	["application/x-mscardfile", "crd"],
	["application/x-msclip", "clp"],
	["application/x-msdownload", ["exe", "dll"]],
	["application/x-msexcel", [
		"xls",
		"xla",
		"xlw"
	]],
	["application/x-msmediaview", [
		"mvb",
		"m13",
		"m14"
	]],
	["application/x-msmetafile", "wmf"],
	["application/x-msmoney", "mny"],
	["application/x-mspowerpoint", "ppt"],
	["application/x-mspublisher", "pub"],
	["application/x-msschedule", "scd"],
	["application/x-msterminal", "trm"],
	["application/x-mswrite", "wri"],
	["application/x-navi-animation", "ani"],
	["application/x-navidoc", "nvd"],
	["application/x-navimap", "map"],
	["application/x-navistyle", "stl"],
	["application/x-netcdf", ["cdf", "nc"]],
	["application/x-newton-compatible-pkg", "pkg"],
	["application/x-nokia-9000-communicator-add-on-software", "aos"],
	["application/x-omc", "omc"],
	["application/x-omcdatamaker", "omcd"],
	["application/x-omcregerator", "omcr"],
	["application/x-pagemaker", ["pm4", "pm5"]],
	["application/x-pcl", "pcl"],
	["application/x-perfmon", [
		"pma",
		"pmc",
		"pml",
		"pmr",
		"pmw"
	]],
	["application/x-pixclscript", "plx"],
	["application/x-pkcs10", "p10"],
	["application/x-pkcs12", ["p12", "pfx"]],
	["application/x-pkcs7-certificates", ["p7b", "spc"]],
	["application/x-pkcs7-certreqresp", "p7r"],
	["application/x-pkcs7-mime", ["p7m", "p7c"]],
	["application/x-pkcs7-signature", ["p7s", "p7a"]],
	["application/x-pointplus", "css"],
	["application/x-portable-anymap", "pnm"],
	["application/x-project", [
		"mpc",
		"mpt",
		"mpv",
		"mpx"
	]],
	["application/x-qpro", "wb1"],
	["application/x-rar-compressed", "rar"],
	["application/x-rtf", "rtf"],
	["application/x-sdp", "sdp"],
	["application/x-sea", "sea"],
	["application/x-seelogo", "sl"],
	["application/x-sh", "sh"],
	["application/x-shar", ["shar", "sh"]],
	["application/x-shockwave-flash", "swf"],
	["application/x-silverlight-app", "xap"],
	["application/x-sit", "sit"],
	["application/x-sprite", ["spr", "sprite"]],
	["application/x-stuffit", "sit"],
	["application/x-stuffitx", "sitx"],
	["application/x-sv4cpio", "sv4cpio"],
	["application/x-sv4crc", "sv4crc"],
	["application/x-tar", "tar"],
	["application/x-tbook", ["sbk", "tbk"]],
	["application/x-tcl", "tcl"],
	["application/x-tex", "tex"],
	["application/x-tex-tfm", "tfm"],
	["application/x-texinfo", ["texi", "texinfo"]],
	["application/x-troff", [
		"roff",
		"t",
		"tr"
	]],
	["application/x-troff-man", "man"],
	["application/x-troff-me", "me"],
	["application/x-troff-ms", "ms"],
	["application/x-troff-msvideo", "avi"],
	["application/x-ustar", "ustar"],
	["application/x-visio", [
		"vsd",
		"vst",
		"vsw"
	]],
	["application/x-vnd.audioexplosion.mzz", "mzz"],
	["application/x-vnd.ls-xpix", "xpix"],
	["application/x-vrml", "vrml"],
	["application/x-wais-source", ["src", "wsrc"]],
	["application/x-winhelp", "hlp"],
	["application/x-wintalk", "wtk"],
	["application/x-world", ["wrl", "svr"]],
	["application/x-wpwin", "wpd"],
	["application/x-wri", "wri"],
	["application/x-x509-ca-cert", [
		"cer",
		"crt",
		"der"
	]],
	["application/x-x509-user-cert", "crt"],
	["application/x-xfig", "fig"],
	["application/x-xpinstall", "xpi"],
	["application/x-zip-compressed", "zip"],
	["application/xcap-diff+xml", "xdf"],
	["application/xenc+xml", "xenc"],
	["application/xhtml+xml", "xhtml"],
	["application/xml", "xml"],
	["application/xml-dtd", "dtd"],
	["application/xop+xml", "xop"],
	["application/xslt+xml", "xslt"],
	["application/xspf+xml", "xspf"],
	["application/xv+xml", "mxml"],
	["application/yang", "yang"],
	["application/yin+xml", "yin"],
	["application/ynd.ms-pkipko", "pko"],
	["application/zip", "zip"],
	["audio/adpcm", "adp"],
	["audio/aiff", [
		"aiff",
		"aif",
		"aifc"
	]],
	["audio/basic", ["snd", "au"]],
	["audio/it", "it"],
	["audio/make", [
		"funk",
		"my",
		"pfunk"
	]],
	["audio/make.my.funk", "pfunk"],
	["audio/mid", ["mid", "rmi"]],
	["audio/midi", [
		"midi",
		"kar",
		"mid"
	]],
	["audio/mod", "mod"],
	["audio/mp4", "mp4a"],
	["audio/mpeg", [
		"mpga",
		"mp3",
		"m2a",
		"mp2",
		"mpa",
		"mpg"
	]],
	["audio/mpeg3", "mp3"],
	["audio/nspaudio", ["la", "lma"]],
	["audio/ogg", "oga"],
	["audio/s3m", "s3m"],
	["audio/tsp-audio", "tsi"],
	["audio/tsplayer", "tsp"],
	["audio/vnd.dece.audio", "uva"],
	["audio/vnd.digital-winds", "eol"],
	["audio/vnd.dra", "dra"],
	["audio/vnd.dts", "dts"],
	["audio/vnd.dts.hd", "dtshd"],
	["audio/vnd.lucent.voice", "lvp"],
	["audio/vnd.ms-playready.media.pya", "pya"],
	["audio/vnd.nuera.ecelp4800", "ecelp4800"],
	["audio/vnd.nuera.ecelp7470", "ecelp7470"],
	["audio/vnd.nuera.ecelp9600", "ecelp9600"],
	["audio/vnd.qcelp", "qcp"],
	["audio/vnd.rip", "rip"],
	["audio/voc", "voc"],
	["audio/voxware", "vox"],
	["audio/wav", "wav"],
	["audio/webm", "weba"],
	["audio/x-aac", "aac"],
	["audio/x-adpcm", "snd"],
	["audio/x-aiff", [
		"aiff",
		"aif",
		"aifc"
	]],
	["audio/x-au", "au"],
	["audio/x-gsm", ["gsd", "gsm"]],
	["audio/x-jam", "jam"],
	["audio/x-liveaudio", "lam"],
	["audio/x-mid", ["mid", "midi"]],
	["audio/x-midi", ["midi", "mid"]],
	["audio/x-mod", "mod"],
	["audio/x-mpeg", "mp2"],
	["audio/x-mpeg-3", "mp3"],
	["audio/x-mpegurl", "m3u"],
	["audio/x-mpequrl", "m3u"],
	["audio/x-ms-wax", "wax"],
	["audio/x-ms-wma", "wma"],
	["audio/x-nspaudio", ["la", "lma"]],
	["audio/x-pn-realaudio", [
		"ra",
		"ram",
		"rm",
		"rmm",
		"rmp"
	]],
	["audio/x-pn-realaudio-plugin", [
		"ra",
		"rmp",
		"rpm"
	]],
	["audio/x-psid", "sid"],
	["audio/x-realaudio", "ra"],
	["audio/x-twinvq", "vqf"],
	["audio/x-twinvq-plugin", ["vqe", "vql"]],
	["audio/x-vnd.audioexplosion.mjuicemediafile", "mjf"],
	["audio/x-voc", "voc"],
	["audio/x-wav", "wav"],
	["audio/xm", "xm"],
	["chemical/x-cdx", "cdx"],
	["chemical/x-cif", "cif"],
	["chemical/x-cmdf", "cmdf"],
	["chemical/x-cml", "cml"],
	["chemical/x-csml", "csml"],
	["chemical/x-pdb", ["pdb", "xyz"]],
	["chemical/x-xyz", "xyz"],
	["drawing/x-dwf", "dwf"],
	["i-world/i-vrml", "ivr"],
	["image/bmp", ["bmp", "bm"]],
	["image/cgm", "cgm"],
	["image/cis-cod", "cod"],
	["image/cmu-raster", ["ras", "rast"]],
	["image/fif", "fif"],
	["image/florian", ["flo", "turbot"]],
	["image/g3fax", "g3"],
	["image/gif", "gif"],
	["image/ief", ["ief", "iefs"]],
	["image/jpeg", [
		"jpeg",
		"jpe",
		"jpg",
		"jfif",
		"jfif-tbnl"
	]],
	["image/jutvision", "jut"],
	["image/ktx", "ktx"],
	["image/naplps", ["nap", "naplps"]],
	["image/pict", ["pic", "pict"]],
	["image/pipeg", "jfif"],
	["image/pjpeg", [
		"jfif",
		"jpe",
		"jpeg",
		"jpg"
	]],
	["image/png", ["png", "x-png"]],
	["image/prs.btif", "btif"],
	["image/svg+xml", "svg"],
	["image/tiff", ["tif", "tiff"]],
	["image/vasa", "mcf"],
	["image/vnd.adobe.photoshop", "psd"],
	["image/vnd.dece.graphic", "uvi"],
	["image/vnd.djvu", "djvu"],
	["image/vnd.dvb.subtitle", "sub"],
	["image/vnd.dwg", [
		"dwg",
		"dxf",
		"svf"
	]],
	["image/vnd.dxf", "dxf"],
	["image/vnd.fastbidsheet", "fbs"],
	["image/vnd.fpx", "fpx"],
	["image/vnd.fst", "fst"],
	["image/vnd.fujixerox.edmics-mmr", "mmr"],
	["image/vnd.fujixerox.edmics-rlc", "rlc"],
	["image/vnd.ms-modi", "mdi"],
	["image/vnd.net-fpx", ["fpx", "npx"]],
	["image/vnd.rn-realflash", "rf"],
	["image/vnd.rn-realpix", "rp"],
	["image/vnd.wap.wbmp", "wbmp"],
	["image/vnd.xiff", "xif"],
	["image/webp", "webp"],
	["image/x-cmu-raster", "ras"],
	["image/x-cmx", "cmx"],
	["image/x-dwg", [
		"dwg",
		"dxf",
		"svf"
	]],
	["image/x-freehand", "fh"],
	["image/x-icon", "ico"],
	["image/x-jg", "art"],
	["image/x-jps", "jps"],
	["image/x-niff", ["niff", "nif"]],
	["image/x-pcx", "pcx"],
	["image/x-pict", ["pct", "pic"]],
	["image/x-portable-anymap", "pnm"],
	["image/x-portable-bitmap", "pbm"],
	["image/x-portable-graymap", "pgm"],
	["image/x-portable-greymap", "pgm"],
	["image/x-portable-pixmap", "ppm"],
	["image/x-quicktime", [
		"qif",
		"qti",
		"qtif"
	]],
	["image/x-rgb", "rgb"],
	["image/x-tiff", ["tif", "tiff"]],
	["image/x-windows-bmp", "bmp"],
	["image/x-xbitmap", "xbm"],
	["image/x-xbm", "xbm"],
	["image/x-xpixmap", ["xpm", "pm"]],
	["image/x-xwd", "xwd"],
	["image/x-xwindowdump", "xwd"],
	["image/xbm", "xbm"],
	["image/xpm", "xpm"],
	["message/rfc822", [
		"eml",
		"mht",
		"mhtml",
		"nws",
		"mime"
	]],
	["model/iges", ["iges", "igs"]],
	["model/mesh", "msh"],
	["model/vnd.collada+xml", "dae"],
	["model/vnd.dwf", "dwf"],
	["model/vnd.gdl", "gdl"],
	["model/vnd.gtw", "gtw"],
	["model/vnd.mts", "mts"],
	["model/vnd.vtu", "vtu"],
	["model/vrml", [
		"vrml",
		"wrl",
		"wrz"
	]],
	["model/x-pov", "pov"],
	["multipart/x-gzip", "gzip"],
	["multipart/x-ustar", "ustar"],
	["multipart/x-zip", "zip"],
	["music/crescendo", ["mid", "midi"]],
	["music/x-karaoke", "kar"],
	["paleovu/x-pv", "pvu"],
	["text/asp", "asp"],
	["text/calendar", "ics"],
	["text/css", "css"],
	["text/csv", "csv"],
	["text/ecmascript", "js"],
	["text/h323", "323"],
	["text/html", [
		"html",
		"htm",
		"stm",
		"acgi",
		"htmls",
		"htx",
		"shtml"
	]],
	["text/iuls", "uls"],
	["text/javascript", "js"],
	["text/mcf", "mcf"],
	["text/n3", "n3"],
	["text/pascal", "pas"],
	["text/plain", [
		"txt",
		"bas",
		"c",
		"h",
		"c++",
		"cc",
		"com",
		"conf",
		"cxx",
		"def",
		"f",
		"f90",
		"for",
		"g",
		"hh",
		"idc",
		"jav",
		"java",
		"list",
		"log",
		"lst",
		"m",
		"mar",
		"pl",
		"sdml",
		"text"
	]],
	["text/plain-bas", "par"],
	["text/prs.lines.tag", "dsc"],
	["text/richtext", [
		"rtx",
		"rt",
		"rtf"
	]],
	["text/scriplet", "wsc"],
	["text/scriptlet", "sct"],
	["text/sgml", ["sgm", "sgml"]],
	["text/tab-separated-values", "tsv"],
	["text/troff", "t"],
	["text/turtle", "ttl"],
	["text/uri-list", [
		"uni",
		"unis",
		"uri",
		"uris"
	]],
	["text/vnd.abc", "abc"],
	["text/vnd.curl", "curl"],
	["text/vnd.curl.dcurl", "dcurl"],
	["text/vnd.curl.mcurl", "mcurl"],
	["text/vnd.curl.scurl", "scurl"],
	["text/vnd.fly", "fly"],
	["text/vnd.fmi.flexstor", "flx"],
	["text/vnd.graphviz", "gv"],
	["text/vnd.in3d.3dml", "3dml"],
	["text/vnd.in3d.spot", "spot"],
	["text/vnd.rn-realtext", "rt"],
	["text/vnd.sun.j2me.app-descriptor", "jad"],
	["text/vnd.wap.wml", "wml"],
	["text/vnd.wap.wmlscript", "wmls"],
	["text/webviewhtml", "htt"],
	["text/x-asm", ["asm", "s"]],
	["text/x-audiosoft-intra", "aip"],
	["text/x-c", [
		"c",
		"cc",
		"cpp"
	]],
	["text/x-component", "htc"],
	["text/x-fortran", [
		"for",
		"f",
		"f77",
		"f90"
	]],
	["text/x-h", ["h", "hh"]],
	["text/x-java-source", ["java", "jav"]],
	["text/x-java-source,java", "java"],
	["text/x-la-asf", "lsx"],
	["text/x-m", "m"],
	["text/x-pascal", "p"],
	["text/x-script", "hlb"],
	["text/x-script.csh", "csh"],
	["text/x-script.elisp", "el"],
	["text/x-script.guile", "scm"],
	["text/x-script.ksh", "ksh"],
	["text/x-script.lisp", "lsp"],
	["text/x-script.perl", "pl"],
	["text/x-script.perl-module", "pm"],
	["text/x-script.phyton", "py"],
	["text/x-script.rexx", "rexx"],
	["text/x-script.scheme", "scm"],
	["text/x-script.sh", "sh"],
	["text/x-script.tcl", "tcl"],
	["text/x-script.tcsh", "tcsh"],
	["text/x-script.zsh", "zsh"],
	["text/x-server-parsed-html", ["shtml", "ssi"]],
	["text/x-setext", "etx"],
	["text/x-sgml", ["sgm", "sgml"]],
	["text/x-speech", ["spc", "talk"]],
	["text/x-uil", "uil"],
	["text/x-uuencode", ["uu", "uue"]],
	["text/x-vcalendar", "vcs"],
	["text/x-vcard", "vcf"],
	["text/xml", "xml"],
	["video/3gpp", "3gp"],
	["video/3gpp2", "3g2"],
	["video/animaflex", "afl"],
	["video/avi", "avi"],
	["video/avs-video", "avs"],
	["video/dl", "dl"],
	["video/fli", "fli"],
	["video/gl", "gl"],
	["video/h261", "h261"],
	["video/h263", "h263"],
	["video/h264", "h264"],
	["video/jpeg", "jpgv"],
	["video/jpm", "jpm"],
	["video/mj2", "mj2"],
	["video/mp4", "mp4"],
	["video/mpeg", [
		"mpeg",
		"mp2",
		"mpa",
		"mpe",
		"mpg",
		"mpv2",
		"m1v",
		"m2v",
		"mp3"
	]],
	["video/msvideo", "avi"],
	["video/ogg", "ogv"],
	["video/quicktime", [
		"mov",
		"qt",
		"moov"
	]],
	["video/vdo", "vdo"],
	["video/vivo", ["viv", "vivo"]],
	["video/vnd.dece.hd", "uvh"],
	["video/vnd.dece.mobile", "uvm"],
	["video/vnd.dece.pd", "uvp"],
	["video/vnd.dece.sd", "uvs"],
	["video/vnd.dece.video", "uvv"],
	["video/vnd.fvt", "fvt"],
	["video/vnd.mpegurl", "mxu"],
	["video/vnd.ms-playready.media.pyv", "pyv"],
	["video/vnd.rn-realvideo", "rv"],
	["video/vnd.uvvu.mp4", "uvu"],
	["video/vnd.vivo", ["viv", "vivo"]],
	["video/vosaic", "vos"],
	["video/webm", "webm"],
	["video/x-amt-demorun", "xdr"],
	["video/x-amt-showrun", "xsr"],
	["video/x-atomic3d-feature", "fmf"],
	["video/x-dl", "dl"],
	["video/x-dv", ["dif", "dv"]],
	["video/x-f4v", "f4v"],
	["video/x-fli", "fli"],
	["video/x-flv", "flv"],
	["video/x-gl", "gl"],
	["video/x-isvideo", "isu"],
	["video/x-la-asf", ["lsf", "lsx"]],
	["video/x-m4v", "m4v"],
	["video/x-motion-jpeg", "mjpg"],
	["video/x-mpeg", ["mp3", "mp2"]],
	["video/x-mpeq2a", "mp2"],
	["video/x-ms-asf", [
		"asf",
		"asr",
		"asx"
	]],
	["video/x-ms-asf-plugin", "asx"],
	["video/x-ms-wm", "wm"],
	["video/x-ms-wmv", "wmv"],
	["video/x-ms-wmx", "wmx"],
	["video/x-ms-wvx", "wvx"],
	["video/x-msvideo", "avi"],
	["video/x-qtc", "qtc"],
	["video/x-scm", "scm"],
	["video/x-sgi-movie", ["movie", "mv"]],
	["windows/metafile", "wmf"],
	["www/mime", "mime"],
	["x-conference/x-cooltalk", "ice"],
	["x-music/x-midi", ["mid", "midi"]],
	["x-world/x-3dmf", [
		"3dm",
		"3dmf",
		"qd3",
		"qd3d"
	]],
	["x-world/x-svr", "svr"],
	["x-world/x-vrml", [
		"flr",
		"vrml",
		"wrl",
		"wrz",
		"xaf",
		"xof"
	]],
	["x-world/x-vrt", "vrt"],
	["xgl/drawing", "xgz"],
	["xgl/movie", "xmz"]
]);
var extensions = /* @__PURE__ */ new Map([
	["123", "application/vnd.lotus-1-2-3"],
	["323", "text/h323"],
	["*", "application/octet-stream"],
	["3dm", "x-world/x-3dmf"],
	["3dmf", "x-world/x-3dmf"],
	["3dml", "text/vnd.in3d.3dml"],
	["3g2", "video/3gpp2"],
	["3gp", "video/3gpp"],
	["7z", "application/x-7z-compressed"],
	["a", "application/octet-stream"],
	["aab", "application/x-authorware-bin"],
	["aac", "audio/x-aac"],
	["aam", "application/x-authorware-map"],
	["aas", "application/x-authorware-seg"],
	["abc", "text/vnd.abc"],
	["abw", "application/x-abiword"],
	["ac", "application/pkix-attr-cert"],
	["acc", "application/vnd.americandynamics.acc"],
	["ace", "application/x-ace-compressed"],
	["acgi", "text/html"],
	["acu", "application/vnd.acucobol"],
	["acx", "application/internet-property-stream"],
	["adp", "audio/adpcm"],
	["aep", "application/vnd.audiograph"],
	["afl", "video/animaflex"],
	["afp", "application/vnd.ibm.modcap"],
	["ahead", "application/vnd.ahead.space"],
	["ai", "application/postscript"],
	["aif", ["audio/aiff", "audio/x-aiff"]],
	["aifc", ["audio/aiff", "audio/x-aiff"]],
	["aiff", ["audio/aiff", "audio/x-aiff"]],
	["aim", "application/x-aim"],
	["aip", "text/x-audiosoft-intra"],
	["air", "application/vnd.adobe.air-application-installer-package+zip"],
	["ait", "application/vnd.dvb.ait"],
	["ami", "application/vnd.amiga.ami"],
	["ani", "application/x-navi-animation"],
	["aos", "application/x-nokia-9000-communicator-add-on-software"],
	["apk", "application/vnd.android.package-archive"],
	["application", "application/x-ms-application"],
	["apr", "application/vnd.lotus-approach"],
	["aps", "application/mime"],
	["arc", "application/octet-stream"],
	["arj", ["application/arj", "application/octet-stream"]],
	["art", "image/x-jg"],
	["asf", "video/x-ms-asf"],
	["asm", "text/x-asm"],
	["aso", "application/vnd.accpac.simply.aso"],
	["asp", "text/asp"],
	["asr", "video/x-ms-asf"],
	["asx", [
		"video/x-ms-asf",
		"application/x-mplayer2",
		"video/x-ms-asf-plugin"
	]],
	["atc", "application/vnd.acucorp"],
	["atomcat", "application/atomcat+xml"],
	["atomsvc", "application/atomsvc+xml"],
	["atx", "application/vnd.antix.game-component"],
	["au", ["audio/basic", "audio/x-au"]],
	["avi", [
		"video/avi",
		"video/msvideo",
		"application/x-troff-msvideo",
		"video/x-msvideo"
	]],
	["avs", "video/avs-video"],
	["aw", "application/applixware"],
	["axs", "application/olescript"],
	["azf", "application/vnd.airzip.filesecure.azf"],
	["azs", "application/vnd.airzip.filesecure.azs"],
	["azw", "application/vnd.amazon.ebook"],
	["bas", "text/plain"],
	["bcpio", "application/x-bcpio"],
	["bdf", "application/x-font-bdf"],
	["bdm", "application/vnd.syncml.dm+wbxml"],
	["bed", "application/vnd.realvnc.bed"],
	["bh2", "application/vnd.fujitsu.oasysprs"],
	["bin", [
		"application/octet-stream",
		"application/mac-binary",
		"application/macbinary",
		"application/x-macbinary",
		"application/x-binary"
	]],
	["bm", "image/bmp"],
	["bmi", "application/vnd.bmi"],
	["bmp", ["image/bmp", "image/x-windows-bmp"]],
	["boo", "application/book"],
	["book", "application/book"],
	["box", "application/vnd.previewsystems.box"],
	["boz", "application/x-bzip2"],
	["bsh", "application/x-bsh"],
	["btif", "image/prs.btif"],
	["bz", "application/x-bzip"],
	["bz2", "application/x-bzip2"],
	["c", ["text/plain", "text/x-c"]],
	["c++", "text/plain"],
	["c11amc", "application/vnd.cluetrust.cartomobile-config"],
	["c11amz", "application/vnd.cluetrust.cartomobile-config-pkg"],
	["c4g", "application/vnd.clonk.c4group"],
	["cab", "application/vnd.ms-cab-compressed"],
	["car", "application/vnd.curl.car"],
	["cat", ["application/vnd.ms-pkiseccat", "application/vnd.ms-pki.seccat"]],
	["cc", ["text/plain", "text/x-c"]],
	["ccad", "application/clariscad"],
	["cco", "application/x-cocoa"],
	["ccxml", "application/ccxml+xml,"],
	["cdbcmsg", "application/vnd.contact.cmsg"],
	["cdf", [
		"application/cdf",
		"application/x-cdf",
		"application/x-netcdf"
	]],
	["cdkey", "application/vnd.mediastation.cdkey"],
	["cdmia", "application/cdmi-capability"],
	["cdmic", "application/cdmi-container"],
	["cdmid", "application/cdmi-domain"],
	["cdmio", "application/cdmi-object"],
	["cdmiq", "application/cdmi-queue"],
	["cdx", "chemical/x-cdx"],
	["cdxml", "application/vnd.chemdraw+xml"],
	["cdy", "application/vnd.cinderella"],
	["cer", ["application/pkix-cert", "application/x-x509-ca-cert"]],
	["cgm", "image/cgm"],
	["cha", "application/x-chat"],
	["chat", "application/x-chat"],
	["chm", "application/vnd.ms-htmlhelp"],
	["chrt", "application/vnd.kde.kchart"],
	["cif", "chemical/x-cif"],
	["cii", "application/vnd.anser-web-certificate-issue-initiation"],
	["cil", "application/vnd.ms-artgalry"],
	["cla", "application/vnd.claymore"],
	["class", [
		"application/octet-stream",
		"application/java",
		"application/java-byte-code",
		"application/java-vm",
		"application/x-java-class"
	]],
	["clkk", "application/vnd.crick.clicker.keyboard"],
	["clkp", "application/vnd.crick.clicker.palette"],
	["clkt", "application/vnd.crick.clicker.template"],
	["clkw", "application/vnd.crick.clicker.wordbank"],
	["clkx", "application/vnd.crick.clicker"],
	["clp", "application/x-msclip"],
	["cmc", "application/vnd.cosmocaller"],
	["cmdf", "chemical/x-cmdf"],
	["cml", "chemical/x-cml"],
	["cmp", "application/vnd.yellowriver-custom-menu"],
	["cmx", "image/x-cmx"],
	["cod", ["image/cis-cod", "application/vnd.rim.cod"]],
	["com", ["application/octet-stream", "text/plain"]],
	["conf", "text/plain"],
	["cpio", "application/x-cpio"],
	["cpp", "text/x-c"],
	["cpt", [
		"application/mac-compactpro",
		"application/x-compactpro",
		"application/x-cpt"
	]],
	["crd", "application/x-mscardfile"],
	["crl", ["application/pkix-crl", "application/pkcs-crl"]],
	["crt", [
		"application/pkix-cert",
		"application/x-x509-user-cert",
		"application/x-x509-ca-cert"
	]],
	["cryptonote", "application/vnd.rig.cryptonote"],
	["csh", ["text/x-script.csh", "application/x-csh"]],
	["csml", "chemical/x-csml"],
	["csp", "application/vnd.commonspace"],
	["css", ["text/css", "application/x-pointplus"]],
	["csv", "text/csv"],
	["cu", "application/cu-seeme"],
	["curl", "text/vnd.curl"],
	["cww", "application/prs.cww"],
	["cxx", "text/plain"],
	["dae", "model/vnd.collada+xml"],
	["daf", "application/vnd.mobius.daf"],
	["davmount", "application/davmount+xml"],
	["dcr", "application/x-director"],
	["dcurl", "text/vnd.curl.dcurl"],
	["dd2", "application/vnd.oma.dd2+xml"],
	["ddd", "application/vnd.fujixerox.ddd"],
	["deb", "application/x-debian-package"],
	["deepv", "application/x-deepv"],
	["def", "text/plain"],
	["der", "application/x-x509-ca-cert"],
	["dfac", "application/vnd.dreamfactory"],
	["dif", "video/x-dv"],
	["dir", "application/x-director"],
	["dis", "application/vnd.mobius.dis"],
	["djvu", "image/vnd.djvu"],
	["dl", ["video/dl", "video/x-dl"]],
	["dll", "application/x-msdownload"],
	["dms", "application/octet-stream"],
	["dna", "application/vnd.dna"],
	["doc", "application/msword"],
	["docm", "application/vnd.ms-word.document.macroenabled.12"],
	["docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
	["dot", "application/msword"],
	["dotm", "application/vnd.ms-word.template.macroenabled.12"],
	["dotx", "application/vnd.openxmlformats-officedocument.wordprocessingml.template"],
	["dp", ["application/commonground", "application/vnd.osgi.dp"]],
	["dpg", "application/vnd.dpgraph"],
	["dra", "audio/vnd.dra"],
	["drw", "application/drafting"],
	["dsc", "text/prs.lines.tag"],
	["dssc", "application/dssc+der"],
	["dtb", "application/x-dtbook+xml"],
	["dtd", "application/xml-dtd"],
	["dts", "audio/vnd.dts"],
	["dtshd", "audio/vnd.dts.hd"],
	["dump", "application/octet-stream"],
	["dv", "video/x-dv"],
	["dvi", "application/x-dvi"],
	["dwf", ["model/vnd.dwf", "drawing/x-dwf"]],
	["dwg", [
		"application/acad",
		"image/vnd.dwg",
		"image/x-dwg"
	]],
	["dxf", [
		"application/dxf",
		"image/vnd.dwg",
		"image/vnd.dxf",
		"image/x-dwg"
	]],
	["dxp", "application/vnd.spotfire.dxp"],
	["dxr", "application/x-director"],
	["ecelp4800", "audio/vnd.nuera.ecelp4800"],
	["ecelp7470", "audio/vnd.nuera.ecelp7470"],
	["ecelp9600", "audio/vnd.nuera.ecelp9600"],
	["edm", "application/vnd.novadigm.edm"],
	["edx", "application/vnd.novadigm.edx"],
	["efif", "application/vnd.picsel"],
	["ei6", "application/vnd.pg.osasli"],
	["el", "text/x-script.elisp"],
	["elc", ["application/x-elc", "application/x-bytecode.elisp"]],
	["eml", "message/rfc822"],
	["emma", "application/emma+xml"],
	["env", "application/x-envoy"],
	["eol", "audio/vnd.digital-winds"],
	["eot", "application/vnd.ms-fontobject"],
	["eps", "application/postscript"],
	["epub", "application/epub+zip"],
	["es", ["application/ecmascript", "application/x-esrehber"]],
	["es3", "application/vnd.eszigno3+xml"],
	["esf", "application/vnd.epson.esf"],
	["etx", "text/x-setext"],
	["evy", ["application/envoy", "application/x-envoy"]],
	["exe", ["application/octet-stream", "application/x-msdownload"]],
	["exi", "application/exi"],
	["ext", "application/vnd.novadigm.ext"],
	["ez2", "application/vnd.ezpix-album"],
	["ez3", "application/vnd.ezpix-package"],
	["f", ["text/plain", "text/x-fortran"]],
	["f4v", "video/x-f4v"],
	["f77", "text/x-fortran"],
	["f90", ["text/plain", "text/x-fortran"]],
	["fbs", "image/vnd.fastbidsheet"],
	["fcs", "application/vnd.isac.fcs"],
	["fdf", "application/vnd.fdf"],
	["fe_launch", "application/vnd.denovo.fcselayout-link"],
	["fg5", "application/vnd.fujitsu.oasysgp"],
	["fh", "image/x-freehand"],
	["fif", ["application/fractals", "image/fif"]],
	["fig", "application/x-xfig"],
	["fli", ["video/fli", "video/x-fli"]],
	["flo", ["image/florian", "application/vnd.micrografx.flo"]],
	["flr", "x-world/x-vrml"],
	["flv", "video/x-flv"],
	["flw", "application/vnd.kde.kivio"],
	["flx", "text/vnd.fmi.flexstor"],
	["fly", "text/vnd.fly"],
	["fm", "application/vnd.framemaker"],
	["fmf", "video/x-atomic3d-feature"],
	["fnc", "application/vnd.frogans.fnc"],
	["for", ["text/plain", "text/x-fortran"]],
	["fpx", ["image/vnd.fpx", "image/vnd.net-fpx"]],
	["frl", "application/freeloader"],
	["fsc", "application/vnd.fsc.weblaunch"],
	["fst", "image/vnd.fst"],
	["ftc", "application/vnd.fluxtime.clip"],
	["fti", "application/vnd.anser-web-funds-transfer-initiation"],
	["funk", "audio/make"],
	["fvt", "video/vnd.fvt"],
	["fxp", "application/vnd.adobe.fxp"],
	["fzs", "application/vnd.fuzzysheet"],
	["g", "text/plain"],
	["g2w", "application/vnd.geoplan"],
	["g3", "image/g3fax"],
	["g3w", "application/vnd.geospace"],
	["gac", "application/vnd.groove-account"],
	["gdl", "model/vnd.gdl"],
	["geo", "application/vnd.dynageo"],
	["geojson", "application/geo+json"],
	["gex", "application/vnd.geometry-explorer"],
	["ggb", "application/vnd.geogebra.file"],
	["ggt", "application/vnd.geogebra.tool"],
	["ghf", "application/vnd.groove-help"],
	["gif", "image/gif"],
	["gim", "application/vnd.groove-identity-message"],
	["gl", ["video/gl", "video/x-gl"]],
	["gmx", "application/vnd.gmx"],
	["gnumeric", "application/x-gnumeric"],
	["gph", "application/vnd.flographit"],
	["gqf", "application/vnd.grafeq"],
	["gram", "application/srgs"],
	["grv", "application/vnd.groove-injector"],
	["grxml", "application/srgs+xml"],
	["gsd", "audio/x-gsm"],
	["gsf", "application/x-font-ghostscript"],
	["gsm", "audio/x-gsm"],
	["gsp", "application/x-gsp"],
	["gss", "application/x-gss"],
	["gtar", "application/x-gtar"],
	["gtm", "application/vnd.groove-tool-message"],
	["gtw", "model/vnd.gtw"],
	["gv", "text/vnd.graphviz"],
	["gxt", "application/vnd.geonext"],
	["gz", ["application/x-gzip", "application/x-compressed"]],
	["gzip", ["multipart/x-gzip", "application/x-gzip"]],
	["h", ["text/plain", "text/x-h"]],
	["h261", "video/h261"],
	["h263", "video/h263"],
	["h264", "video/h264"],
	["hal", "application/vnd.hal+xml"],
	["hbci", "application/vnd.hbci"],
	["hdf", "application/x-hdf"],
	["help", "application/x-helpfile"],
	["hgl", "application/vnd.hp-hpgl"],
	["hh", ["text/plain", "text/x-h"]],
	["hlb", "text/x-script"],
	["hlp", [
		"application/winhlp",
		"application/hlp",
		"application/x-helpfile",
		"application/x-winhelp"
	]],
	["hpg", "application/vnd.hp-hpgl"],
	["hpgl", "application/vnd.hp-hpgl"],
	["hpid", "application/vnd.hp-hpid"],
	["hps", "application/vnd.hp-hps"],
	["hqx", [
		"application/mac-binhex40",
		"application/binhex",
		"application/binhex4",
		"application/mac-binhex",
		"application/x-binhex40",
		"application/x-mac-binhex40"
	]],
	["hta", "application/hta"],
	["htc", "text/x-component"],
	["htke", "application/vnd.kenameaapp"],
	["htm", "text/html"],
	["html", "text/html"],
	["htmls", "text/html"],
	["htt", "text/webviewhtml"],
	["htx", "text/html"],
	["hvd", "application/vnd.yamaha.hv-dic"],
	["hvp", "application/vnd.yamaha.hv-voice"],
	["hvs", "application/vnd.yamaha.hv-script"],
	["i2g", "application/vnd.intergeo"],
	["icc", "application/vnd.iccprofile"],
	["ice", "x-conference/x-cooltalk"],
	["ico", "image/x-icon"],
	["ics", "text/calendar"],
	["idc", "text/plain"],
	["ief", "image/ief"],
	["iefs", "image/ief"],
	["ifm", "application/vnd.shana.informed.formdata"],
	["iges", ["application/iges", "model/iges"]],
	["igl", "application/vnd.igloader"],
	["igm", "application/vnd.insors.igm"],
	["igs", ["application/iges", "model/iges"]],
	["igx", "application/vnd.micrografx.igx"],
	["iif", "application/vnd.shana.informed.interchange"],
	["iii", "application/x-iphone"],
	["ima", "application/x-ima"],
	["imap", "application/x-httpd-imap"],
	["imp", "application/vnd.accpac.simply.imp"],
	["ims", "application/vnd.ms-ims"],
	["inf", "application/inf"],
	["ins", ["application/x-internet-signup", "application/x-internett-signup"]],
	["ip", "application/x-ip2"],
	["ipfix", "application/ipfix"],
	["ipk", "application/vnd.shana.informed.package"],
	["irm", "application/vnd.ibm.rights-management"],
	["irp", "application/vnd.irepository.package+xml"],
	["isp", "application/x-internet-signup"],
	["isu", "video/x-isvideo"],
	["it", "audio/it"],
	["itp", "application/vnd.shana.informed.formtemplate"],
	["iv", "application/x-inventor"],
	["ivp", "application/vnd.immervision-ivp"],
	["ivr", "i-world/i-vrml"],
	["ivu", "application/vnd.immervision-ivu"],
	["ivy", "application/x-livescreen"],
	["jad", "text/vnd.sun.j2me.app-descriptor"],
	["jam", ["application/vnd.jam", "audio/x-jam"]],
	["jar", "application/java-archive"],
	["jav", ["text/plain", "text/x-java-source"]],
	["java", [
		"text/plain",
		"text/x-java-source,java",
		"text/x-java-source"
	]],
	["jcm", "application/x-java-commerce"],
	["jfif", [
		"image/pipeg",
		"image/jpeg",
		"image/pjpeg"
	]],
	["jfif-tbnl", "image/jpeg"],
	["jisp", "application/vnd.jisp"],
	["jlt", "application/vnd.hp-jlyt"],
	["jnlp", "application/x-java-jnlp-file"],
	["joda", "application/vnd.joost.joda-archive"],
	["jpe", ["image/jpeg", "image/pjpeg"]],
	["jpeg", ["image/jpeg", "image/pjpeg"]],
	["jpg", ["image/jpeg", "image/pjpeg"]],
	["jpgv", "video/jpeg"],
	["jpm", "video/jpm"],
	["jps", "image/x-jps"],
	["js", [
		"application/javascript",
		"application/ecmascript",
		"text/javascript",
		"text/ecmascript",
		"application/x-javascript"
	]],
	["json", "application/json"],
	["jut", "image/jutvision"],
	["kar", ["audio/midi", "music/x-karaoke"]],
	["karbon", "application/vnd.kde.karbon"],
	["kfo", "application/vnd.kde.kformula"],
	["kia", "application/vnd.kidspiration"],
	["kml", "application/vnd.google-earth.kml+xml"],
	["kmz", "application/vnd.google-earth.kmz"],
	["kne", "application/vnd.kinar"],
	["kon", "application/vnd.kde.kontour"],
	["kpr", "application/vnd.kde.kpresenter"],
	["ksh", ["application/x-ksh", "text/x-script.ksh"]],
	["ksp", "application/vnd.kde.kspread"],
	["ktx", "image/ktx"],
	["ktz", "application/vnd.kahootz"],
	["kwd", "application/vnd.kde.kword"],
	["la", ["audio/nspaudio", "audio/x-nspaudio"]],
	["lam", "audio/x-liveaudio"],
	["lasxml", "application/vnd.las.las+xml"],
	["latex", "application/x-latex"],
	["lbd", "application/vnd.llamagraphics.life-balance.desktop"],
	["lbe", "application/vnd.llamagraphics.life-balance.exchange+xml"],
	["les", "application/vnd.hhe.lesson-player"],
	["lha", [
		"application/octet-stream",
		"application/lha",
		"application/x-lha"
	]],
	["lhx", "application/octet-stream"],
	["link66", "application/vnd.route66.link66+xml"],
	["list", "text/plain"],
	["lma", ["audio/nspaudio", "audio/x-nspaudio"]],
	["log", "text/plain"],
	["lrm", "application/vnd.ms-lrm"],
	["lsf", "video/x-la-asf"],
	["lsp", ["application/x-lisp", "text/x-script.lisp"]],
	["lst", "text/plain"],
	["lsx", ["video/x-la-asf", "text/x-la-asf"]],
	["ltf", "application/vnd.frogans.ltf"],
	["ltx", "application/x-latex"],
	["lvp", "audio/vnd.lucent.voice"],
	["lwp", "application/vnd.lotus-wordpro"],
	["lzh", ["application/octet-stream", "application/x-lzh"]],
	["lzx", [
		"application/lzx",
		"application/octet-stream",
		"application/x-lzx"
	]],
	["m", ["text/plain", "text/x-m"]],
	["m13", "application/x-msmediaview"],
	["m14", "application/x-msmediaview"],
	["m1v", "video/mpeg"],
	["m21", "application/mp21"],
	["m2a", "audio/mpeg"],
	["m2v", "video/mpeg"],
	["m3u", ["audio/x-mpegurl", "audio/x-mpequrl"]],
	["m3u8", "application/vnd.apple.mpegurl"],
	["m4v", "video/x-m4v"],
	["ma", "application/mathematica"],
	["mads", "application/mads+xml"],
	["mag", "application/vnd.ecowin.chart"],
	["man", "application/x-troff-man"],
	["map", "application/x-navimap"],
	["mar", "text/plain"],
	["mathml", "application/mathml+xml"],
	["mbd", "application/mbedlet"],
	["mbk", "application/vnd.mobius.mbk"],
	["mbox", "application/mbox"],
	["mc$", "application/x-magic-cap-package-1.0"],
	["mc1", "application/vnd.medcalcdata"],
	["mcd", [
		"application/mcad",
		"application/vnd.mcd",
		"application/x-mathcad"
	]],
	["mcf", ["image/vasa", "text/mcf"]],
	["mcp", "application/netmc"],
	["mcurl", "text/vnd.curl.mcurl"],
	["mdb", "application/x-msaccess"],
	["mdi", "image/vnd.ms-modi"],
	["me", "application/x-troff-me"],
	["meta4", "application/metalink4+xml"],
	["mets", "application/mets+xml"],
	["mfm", "application/vnd.mfmp"],
	["mgp", "application/vnd.osgeo.mapguide.package"],
	["mgz", "application/vnd.proteus.magazine"],
	["mht", "message/rfc822"],
	["mhtml", "message/rfc822"],
	["mid", [
		"audio/mid",
		"audio/midi",
		"music/crescendo",
		"x-music/x-midi",
		"audio/x-midi",
		"application/x-midi",
		"audio/x-mid"
	]],
	["midi", [
		"audio/midi",
		"music/crescendo",
		"x-music/x-midi",
		"audio/x-midi",
		"application/x-midi",
		"audio/x-mid"
	]],
	["mif", [
		"application/vnd.mif",
		"application/x-mif",
		"application/x-frame"
	]],
	["mime", ["message/rfc822", "www/mime"]],
	["mj2", "video/mj2"],
	["mjf", "audio/x-vnd.audioexplosion.mjuicemediafile"],
	["mjpg", "video/x-motion-jpeg"],
	["mlp", "application/vnd.dolby.mlp"],
	["mm", ["application/base64", "application/x-meme"]],
	["mmd", "application/vnd.chipnuts.karaoke-mmd"],
	["mme", "application/base64"],
	["mmf", "application/vnd.smaf"],
	["mmr", "image/vnd.fujixerox.edmics-mmr"],
	["mny", "application/x-msmoney"],
	["mod", ["audio/mod", "audio/x-mod"]],
	["mods", "application/mods+xml"],
	["moov", "video/quicktime"],
	["mov", "video/quicktime"],
	["movie", "video/x-sgi-movie"],
	["mp2", [
		"video/mpeg",
		"audio/mpeg",
		"video/x-mpeg",
		"audio/x-mpeg",
		"video/x-mpeq2a"
	]],
	["mp3", [
		"audio/mpeg",
		"audio/mpeg3",
		"video/mpeg",
		"audio/x-mpeg-3",
		"video/x-mpeg"
	]],
	["mp4", ["video/mp4", "application/mp4"]],
	["mp4a", "audio/mp4"],
	["mpa", ["video/mpeg", "audio/mpeg"]],
	["mpc", ["application/vnd.mophun.certificate", "application/x-project"]],
	["mpe", "video/mpeg"],
	["mpeg", "video/mpeg"],
	["mpg", ["video/mpeg", "audio/mpeg"]],
	["mpga", "audio/mpeg"],
	["mpkg", "application/vnd.apple.installer+xml"],
	["mpm", "application/vnd.blueice.multipass"],
	["mpn", "application/vnd.mophun.application"],
	["mpp", "application/vnd.ms-project"],
	["mpt", "application/x-project"],
	["mpv", "application/x-project"],
	["mpv2", "video/mpeg"],
	["mpx", "application/x-project"],
	["mpy", "application/vnd.ibm.minipay"],
	["mqy", "application/vnd.mobius.mqy"],
	["mrc", "application/marc"],
	["mrcx", "application/marcxml+xml"],
	["ms", "application/x-troff-ms"],
	["mscml", "application/mediaservercontrol+xml"],
	["mseq", "application/vnd.mseq"],
	["msf", "application/vnd.epson.msf"],
	["msg", "application/vnd.ms-outlook"],
	["msh", "model/mesh"],
	["msl", "application/vnd.mobius.msl"],
	["msty", "application/vnd.muvee.style"],
	["mts", "model/vnd.mts"],
	["mus", "application/vnd.musician"],
	["musicxml", "application/vnd.recordare.musicxml+xml"],
	["mv", "video/x-sgi-movie"],
	["mvb", "application/x-msmediaview"],
	["mwf", "application/vnd.mfer"],
	["mxf", "application/mxf"],
	["mxl", "application/vnd.recordare.musicxml"],
	["mxml", "application/xv+xml"],
	["mxs", "application/vnd.triscape.mxs"],
	["mxu", "video/vnd.mpegurl"],
	["my", "audio/make"],
	["mzz", "application/x-vnd.audioexplosion.mzz"],
	["n-gage", "application/vnd.nokia.n-gage.symbian.install"],
	["n3", "text/n3"],
	["nap", "image/naplps"],
	["naplps", "image/naplps"],
	["nbp", "application/vnd.wolfram.player"],
	["nc", "application/x-netcdf"],
	["ncm", "application/vnd.nokia.configuration-message"],
	["ncx", "application/x-dtbncx+xml"],
	["ngdat", "application/vnd.nokia.n-gage.data"],
	["nif", "image/x-niff"],
	["niff", "image/x-niff"],
	["nix", "application/x-mix-transfer"],
	["nlu", "application/vnd.neurolanguage.nlu"],
	["nml", "application/vnd.enliven"],
	["nnd", "application/vnd.noblenet-directory"],
	["nns", "application/vnd.noblenet-sealer"],
	["nnw", "application/vnd.noblenet-web"],
	["npx", "image/vnd.net-fpx"],
	["nsc", "application/x-conference"],
	["nsf", "application/vnd.lotus-notes"],
	["nvd", "application/x-navidoc"],
	["nws", "message/rfc822"],
	["o", "application/octet-stream"],
	["oa2", "application/vnd.fujitsu.oasys2"],
	["oa3", "application/vnd.fujitsu.oasys3"],
	["oas", "application/vnd.fujitsu.oasys"],
	["obd", "application/x-msbinder"],
	["oda", "application/oda"],
	["odb", "application/vnd.oasis.opendocument.database"],
	["odc", "application/vnd.oasis.opendocument.chart"],
	["odf", "application/vnd.oasis.opendocument.formula"],
	["odft", "application/vnd.oasis.opendocument.formula-template"],
	["odg", "application/vnd.oasis.opendocument.graphics"],
	["odi", "application/vnd.oasis.opendocument.image"],
	["odm", "application/vnd.oasis.opendocument.text-master"],
	["odp", "application/vnd.oasis.opendocument.presentation"],
	["ods", "application/vnd.oasis.opendocument.spreadsheet"],
	["odt", "application/vnd.oasis.opendocument.text"],
	["oga", "audio/ogg"],
	["ogv", "video/ogg"],
	["ogx", "application/ogg"],
	["omc", "application/x-omc"],
	["omcd", "application/x-omcdatamaker"],
	["omcr", "application/x-omcregerator"],
	["onetoc", "application/onenote"],
	["opf", "application/oebps-package+xml"],
	["org", "application/vnd.lotus-organizer"],
	["osf", "application/vnd.yamaha.openscoreformat"],
	["osfpvg", "application/vnd.yamaha.openscoreformat.osfpvg+xml"],
	["otc", "application/vnd.oasis.opendocument.chart-template"],
	["otf", "application/x-font-otf"],
	["otg", "application/vnd.oasis.opendocument.graphics-template"],
	["oth", "application/vnd.oasis.opendocument.text-web"],
	["oti", "application/vnd.oasis.opendocument.image-template"],
	["otp", "application/vnd.oasis.opendocument.presentation-template"],
	["ots", "application/vnd.oasis.opendocument.spreadsheet-template"],
	["ott", "application/vnd.oasis.opendocument.text-template"],
	["oxt", "application/vnd.openofficeorg.extension"],
	["p", "text/x-pascal"],
	["p10", ["application/pkcs10", "application/x-pkcs10"]],
	["p12", ["application/pkcs-12", "application/x-pkcs12"]],
	["p7a", "application/x-pkcs7-signature"],
	["p7b", "application/x-pkcs7-certificates"],
	["p7c", ["application/pkcs7-mime", "application/x-pkcs7-mime"]],
	["p7m", ["application/pkcs7-mime", "application/x-pkcs7-mime"]],
	["p7r", "application/x-pkcs7-certreqresp"],
	["p7s", ["application/pkcs7-signature", "application/x-pkcs7-signature"]],
	["p8", "application/pkcs8"],
	["par", "text/plain-bas"],
	["part", "application/pro_eng"],
	["pas", "text/pascal"],
	["paw", "application/vnd.pawaafile"],
	["pbd", "application/vnd.powerbuilder6"],
	["pbm", "image/x-portable-bitmap"],
	["pcf", "application/x-font-pcf"],
	["pcl", ["application/vnd.hp-pcl", "application/x-pcl"]],
	["pclxl", "application/vnd.hp-pclxl"],
	["pct", "image/x-pict"],
	["pcurl", "application/vnd.curl.pcurl"],
	["pcx", "image/x-pcx"],
	["pdb", ["application/vnd.palm", "chemical/x-pdb"]],
	["pdf", "application/pdf"],
	["pfa", "application/x-font-type1"],
	["pfr", "application/font-tdpfr"],
	["pfunk", ["audio/make", "audio/make.my.funk"]],
	["pfx", "application/x-pkcs12"],
	["pgm", ["image/x-portable-graymap", "image/x-portable-greymap"]],
	["pgn", "application/x-chess-pgn"],
	["pgp", "application/pgp-signature"],
	["pic", ["image/pict", "image/x-pict"]],
	["pict", "image/pict"],
	["pkg", "application/x-newton-compatible-pkg"],
	["pki", "application/pkixcmp"],
	["pkipath", "application/pkix-pkipath"],
	["pko", ["application/ynd.ms-pkipko", "application/vnd.ms-pki.pko"]],
	["pl", ["text/plain", "text/x-script.perl"]],
	["plb", "application/vnd.3gpp.pic-bw-large"],
	["plc", "application/vnd.mobius.plc"],
	["plf", "application/vnd.pocketlearn"],
	["pls", "application/pls+xml"],
	["plx", "application/x-pixclscript"],
	["pm", ["text/x-script.perl-module", "image/x-xpixmap"]],
	["pm4", "application/x-pagemaker"],
	["pm5", "application/x-pagemaker"],
	["pma", "application/x-perfmon"],
	["pmc", "application/x-perfmon"],
	["pml", ["application/vnd.ctc-posml", "application/x-perfmon"]],
	["pmr", "application/x-perfmon"],
	["pmw", "application/x-perfmon"],
	["png", "image/png"],
	["pnm", ["application/x-portable-anymap", "image/x-portable-anymap"]],
	["portpkg", "application/vnd.macports.portpkg"],
	["pot", ["application/vnd.ms-powerpoint", "application/mspowerpoint"]],
	["potm", "application/vnd.ms-powerpoint.template.macroenabled.12"],
	["potx", "application/vnd.openxmlformats-officedocument.presentationml.template"],
	["pov", "model/x-pov"],
	["ppa", "application/vnd.ms-powerpoint"],
	["ppam", "application/vnd.ms-powerpoint.addin.macroenabled.12"],
	["ppd", "application/vnd.cups-ppd"],
	["ppm", "image/x-portable-pixmap"],
	["pps", ["application/vnd.ms-powerpoint", "application/mspowerpoint"]],
	["ppsm", "application/vnd.ms-powerpoint.slideshow.macroenabled.12"],
	["ppsx", "application/vnd.openxmlformats-officedocument.presentationml.slideshow"],
	["ppt", [
		"application/vnd.ms-powerpoint",
		"application/mspowerpoint",
		"application/powerpoint",
		"application/x-mspowerpoint"
	]],
	["pptm", "application/vnd.ms-powerpoint.presentation.macroenabled.12"],
	["pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation"],
	["ppz", "application/mspowerpoint"],
	["prc", "application/x-mobipocket-ebook"],
	["pre", ["application/vnd.lotus-freelance", "application/x-freelance"]],
	["prf", "application/pics-rules"],
	["prt", "application/pro_eng"],
	["ps", "application/postscript"],
	["psb", "application/vnd.3gpp.pic-bw-small"],
	["psd", ["application/octet-stream", "image/vnd.adobe.photoshop"]],
	["psf", "application/x-font-linux-psf"],
	["pskcxml", "application/pskc+xml"],
	["ptid", "application/vnd.pvi.ptid1"],
	["pub", "application/x-mspublisher"],
	["pvb", "application/vnd.3gpp.pic-bw-var"],
	["pvu", "paleovu/x-pv"],
	["pwn", "application/vnd.3m.post-it-notes"],
	["pwz", "application/vnd.ms-powerpoint"],
	["py", "text/x-script.phyton"],
	["pya", "audio/vnd.ms-playready.media.pya"],
	["pyc", "application/x-bytecode.python"],
	["pyv", "video/vnd.ms-playready.media.pyv"],
	["qam", "application/vnd.epson.quickanime"],
	["qbo", "application/vnd.intu.qbo"],
	["qcp", "audio/vnd.qcelp"],
	["qd3", "x-world/x-3dmf"],
	["qd3d", "x-world/x-3dmf"],
	["qfx", "application/vnd.intu.qfx"],
	["qif", "image/x-quicktime"],
	["qps", "application/vnd.publishare-delta-tree"],
	["qt", "video/quicktime"],
	["qtc", "video/x-qtc"],
	["qti", "image/x-quicktime"],
	["qtif", "image/x-quicktime"],
	["qxd", "application/vnd.quark.quarkxpress"],
	["ra", [
		"audio/x-realaudio",
		"audio/x-pn-realaudio",
		"audio/x-pn-realaudio-plugin"
	]],
	["ram", "audio/x-pn-realaudio"],
	["rar", "application/x-rar-compressed"],
	["ras", [
		"image/cmu-raster",
		"application/x-cmu-raster",
		"image/x-cmu-raster"
	]],
	["rast", "image/cmu-raster"],
	["rcprofile", "application/vnd.ipunplugged.rcprofile"],
	["rdf", "application/rdf+xml"],
	["rdz", "application/vnd.data-vision.rdz"],
	["rep", "application/vnd.businessobjects"],
	["res", "application/x-dtbresource+xml"],
	["rexx", "text/x-script.rexx"],
	["rf", "image/vnd.rn-realflash"],
	["rgb", "image/x-rgb"],
	["rif", "application/reginfo+xml"],
	["rip", "audio/vnd.rip"],
	["rl", "application/resource-lists+xml"],
	["rlc", "image/vnd.fujixerox.edmics-rlc"],
	["rld", "application/resource-lists-diff+xml"],
	["rm", ["application/vnd.rn-realmedia", "audio/x-pn-realaudio"]],
	["rmi", "audio/mid"],
	["rmm", "audio/x-pn-realaudio"],
	["rmp", ["audio/x-pn-realaudio-plugin", "audio/x-pn-realaudio"]],
	["rms", "application/vnd.jcp.javame.midlet-rms"],
	["rnc", "application/relax-ng-compact-syntax"],
	["rng", ["application/ringing-tones", "application/vnd.nokia.ringing-tone"]],
	["rnx", "application/vnd.rn-realplayer"],
	["roff", "application/x-troff"],
	["rp", "image/vnd.rn-realpix"],
	["rp9", "application/vnd.cloanto.rp9"],
	["rpm", "audio/x-pn-realaudio-plugin"],
	["rpss", "application/vnd.nokia.radio-presets"],
	["rpst", "application/vnd.nokia.radio-preset"],
	["rq", "application/sparql-query"],
	["rs", "application/rls-services+xml"],
	["rsd", "application/rsd+xml"],
	["rt", ["text/richtext", "text/vnd.rn-realtext"]],
	["rtf", [
		"application/rtf",
		"text/richtext",
		"application/x-rtf"
	]],
	["rtx", ["text/richtext", "application/rtf"]],
	["rv", "video/vnd.rn-realvideo"],
	["s", "text/x-asm"],
	["s3m", "audio/s3m"],
	["saf", "application/vnd.yamaha.smaf-audio"],
	["saveme", "application/octet-stream"],
	["sbk", "application/x-tbook"],
	["sbml", "application/sbml+xml"],
	["sc", "application/vnd.ibm.secure-container"],
	["scd", "application/x-msschedule"],
	["scm", [
		"application/vnd.lotus-screencam",
		"video/x-scm",
		"text/x-script.guile",
		"application/x-lotusscreencam",
		"text/x-script.scheme"
	]],
	["scq", "application/scvp-cv-request"],
	["scs", "application/scvp-cv-response"],
	["sct", "text/scriptlet"],
	["scurl", "text/vnd.curl.scurl"],
	["sda", "application/vnd.stardivision.draw"],
	["sdc", "application/vnd.stardivision.calc"],
	["sdd", "application/vnd.stardivision.impress"],
	["sdkm", "application/vnd.solent.sdkm+xml"],
	["sdml", "text/plain"],
	["sdp", ["application/sdp", "application/x-sdp"]],
	["sdr", "application/sounder"],
	["sdw", "application/vnd.stardivision.writer"],
	["sea", ["application/sea", "application/x-sea"]],
	["see", "application/vnd.seemail"],
	["seed", "application/vnd.fdsn.seed"],
	["sema", "application/vnd.sema"],
	["semd", "application/vnd.semd"],
	["semf", "application/vnd.semf"],
	["ser", "application/java-serialized-object"],
	["set", "application/set"],
	["setpay", "application/set-payment-initiation"],
	["setreg", "application/set-registration-initiation"],
	["sfd-hdstx", "application/vnd.hydrostatix.sof-data"],
	["sfs", "application/vnd.spotfire.sfs"],
	["sgl", "application/vnd.stardivision.writer-global"],
	["sgm", ["text/sgml", "text/x-sgml"]],
	["sgml", ["text/sgml", "text/x-sgml"]],
	["sh", [
		"application/x-shar",
		"application/x-bsh",
		"application/x-sh",
		"text/x-script.sh"
	]],
	["shar", ["application/x-bsh", "application/x-shar"]],
	["shf", "application/shf+xml"],
	["shtml", ["text/html", "text/x-server-parsed-html"]],
	["sid", "audio/x-psid"],
	["sis", "application/vnd.symbian.install"],
	["sit", ["application/x-stuffit", "application/x-sit"]],
	["sitx", "application/x-stuffitx"],
	["skd", "application/x-koan"],
	["skm", "application/x-koan"],
	["skp", ["application/vnd.koan", "application/x-koan"]],
	["skt", "application/x-koan"],
	["sl", "application/x-seelogo"],
	["sldm", "application/vnd.ms-powerpoint.slide.macroenabled.12"],
	["sldx", "application/vnd.openxmlformats-officedocument.presentationml.slide"],
	["slt", "application/vnd.epson.salt"],
	["sm", "application/vnd.stepmania.stepchart"],
	["smf", "application/vnd.stardivision.math"],
	["smi", ["application/smil", "application/smil+xml"]],
	["smil", "application/smil"],
	["snd", ["audio/basic", "audio/x-adpcm"]],
	["snf", "application/x-font-snf"],
	["sol", "application/solids"],
	["spc", ["text/x-speech", "application/x-pkcs7-certificates"]],
	["spf", "application/vnd.yamaha.smaf-phrase"],
	["spl", ["application/futuresplash", "application/x-futuresplash"]],
	["spot", "text/vnd.in3d.spot"],
	["spp", "application/scvp-vp-response"],
	["spq", "application/scvp-vp-request"],
	["spr", "application/x-sprite"],
	["sprite", "application/x-sprite"],
	["src", "application/x-wais-source"],
	["sru", "application/sru+xml"],
	["srx", "application/sparql-results+xml"],
	["sse", "application/vnd.kodak-descriptor"],
	["ssf", "application/vnd.epson.ssf"],
	["ssi", "text/x-server-parsed-html"],
	["ssm", "application/streamingmedia"],
	["ssml", "application/ssml+xml"],
	["sst", ["application/vnd.ms-pkicertstore", "application/vnd.ms-pki.certstore"]],
	["st", "application/vnd.sailingtracker.track"],
	["stc", "application/vnd.sun.xml.calc.template"],
	["std", "application/vnd.sun.xml.draw.template"],
	["step", "application/step"],
	["stf", "application/vnd.wt.stf"],
	["sti", "application/vnd.sun.xml.impress.template"],
	["stk", "application/hyperstudio"],
	["stl", [
		"application/vnd.ms-pkistl",
		"application/sla",
		"application/vnd.ms-pki.stl",
		"application/x-navistyle"
	]],
	["stm", "text/html"],
	["stp", "application/step"],
	["str", "application/vnd.pg.format"],
	["stw", "application/vnd.sun.xml.writer.template"],
	["sub", "image/vnd.dvb.subtitle"],
	["sus", "application/vnd.sus-calendar"],
	["sv4cpio", "application/x-sv4cpio"],
	["sv4crc", "application/x-sv4crc"],
	["svc", "application/vnd.dvb.service"],
	["svd", "application/vnd.svd"],
	["svf", ["image/vnd.dwg", "image/x-dwg"]],
	["svg", "image/svg+xml"],
	["svr", ["x-world/x-svr", "application/x-world"]],
	["swf", "application/x-shockwave-flash"],
	["swi", "application/vnd.aristanetworks.swi"],
	["sxc", "application/vnd.sun.xml.calc"],
	["sxd", "application/vnd.sun.xml.draw"],
	["sxg", "application/vnd.sun.xml.writer.global"],
	["sxi", "application/vnd.sun.xml.impress"],
	["sxm", "application/vnd.sun.xml.math"],
	["sxw", "application/vnd.sun.xml.writer"],
	["t", ["text/troff", "application/x-troff"]],
	["talk", "text/x-speech"],
	["tao", "application/vnd.tao.intent-module-archive"],
	["tar", "application/x-tar"],
	["tbk", ["application/toolbook", "application/x-tbook"]],
	["tcap", "application/vnd.3gpp2.tcap"],
	["tcl", ["text/x-script.tcl", "application/x-tcl"]],
	["tcsh", "text/x-script.tcsh"],
	["teacher", "application/vnd.smart.teacher"],
	["tei", "application/tei+xml"],
	["tex", "application/x-tex"],
	["texi", "application/x-texinfo"],
	["texinfo", "application/x-texinfo"],
	["text", ["application/plain", "text/plain"]],
	["tfi", "application/thraud+xml"],
	["tfm", "application/x-tex-tfm"],
	["tgz", ["application/gnutar", "application/x-compressed"]],
	["thmx", "application/vnd.ms-officetheme"],
	["tif", ["image/tiff", "image/x-tiff"]],
	["tiff", ["image/tiff", "image/x-tiff"]],
	["tmo", "application/vnd.tmobile-livetv"],
	["torrent", "application/x-bittorrent"],
	["tpl", "application/vnd.groove-tool-template"],
	["tpt", "application/vnd.trid.tpt"],
	["tr", "application/x-troff"],
	["tra", "application/vnd.trueapp"],
	["trm", "application/x-msterminal"],
	["tsd", "application/timestamped-data"],
	["tsi", "audio/tsp-audio"],
	["tsp", ["application/dsptype", "audio/tsplayer"]],
	["tsv", "text/tab-separated-values"],
	["ttf", "application/x-font-ttf"],
	["ttl", "text/turtle"],
	["turbot", "image/florian"],
	["twd", "application/vnd.simtech-mindmapper"],
	["txd", "application/vnd.genomatix.tuxedo"],
	["txf", "application/vnd.mobius.txf"],
	["txt", "text/plain"],
	["ufd", "application/vnd.ufdl"],
	["uil", "text/x-uil"],
	["uls", "text/iuls"],
	["umj", "application/vnd.umajin"],
	["uni", "text/uri-list"],
	["unis", "text/uri-list"],
	["unityweb", "application/vnd.unity"],
	["unv", "application/i-deas"],
	["uoml", "application/vnd.uoml+xml"],
	["uri", "text/uri-list"],
	["uris", "text/uri-list"],
	["ustar", ["application/x-ustar", "multipart/x-ustar"]],
	["utz", "application/vnd.uiq.theme"],
	["uu", ["application/octet-stream", "text/x-uuencode"]],
	["uue", "text/x-uuencode"],
	["uva", "audio/vnd.dece.audio"],
	["uvh", "video/vnd.dece.hd"],
	["uvi", "image/vnd.dece.graphic"],
	["uvm", "video/vnd.dece.mobile"],
	["uvp", "video/vnd.dece.pd"],
	["uvs", "video/vnd.dece.sd"],
	["uvu", "video/vnd.uvvu.mp4"],
	["uvv", "video/vnd.dece.video"],
	["vcd", "application/x-cdlink"],
	["vcf", "text/x-vcard"],
	["vcg", "application/vnd.groove-vcard"],
	["vcs", "text/x-vcalendar"],
	["vcx", "application/vnd.vcx"],
	["vda", "application/vda"],
	["vdo", "video/vdo"],
	["vew", "application/groupwise"],
	["vis", "application/vnd.visionary"],
	["viv", ["video/vivo", "video/vnd.vivo"]],
	["vivo", ["video/vivo", "video/vnd.vivo"]],
	["vmd", "application/vocaltec-media-desc"],
	["vmf", "application/vocaltec-media-file"],
	["voc", ["audio/voc", "audio/x-voc"]],
	["vos", "video/vosaic"],
	["vox", "audio/voxware"],
	["vqe", "audio/x-twinvq-plugin"],
	["vqf", "audio/x-twinvq"],
	["vql", "audio/x-twinvq-plugin"],
	["vrml", [
		"model/vrml",
		"x-world/x-vrml",
		"application/x-vrml"
	]],
	["vrt", "x-world/x-vrt"],
	["vsd", ["application/vnd.visio", "application/x-visio"]],
	["vsf", "application/vnd.vsf"],
	["vst", "application/x-visio"],
	["vsw", "application/x-visio"],
	["vtu", "model/vnd.vtu"],
	["vxml", "application/voicexml+xml"],
	["w60", "application/wordperfect6.0"],
	["w61", "application/wordperfect6.1"],
	["w6w", "application/msword"],
	["wad", "application/x-doom"],
	["wav", ["audio/wav", "audio/x-wav"]],
	["wax", "audio/x-ms-wax"],
	["wb1", "application/x-qpro"],
	["wbmp", "image/vnd.wap.wbmp"],
	["wbs", "application/vnd.criticaltools.wbs+xml"],
	["wbxml", "application/vnd.wap.wbxml"],
	["wcm", "application/vnd.ms-works"],
	["wdb", "application/vnd.ms-works"],
	["web", "application/vnd.xara"],
	["weba", "audio/webm"],
	["webm", "video/webm"],
	["webp", "image/webp"],
	["wg", "application/vnd.pmi.widget"],
	["wgt", "application/widget"],
	["wiz", "application/msword"],
	["wk1", "application/x-123"],
	["wks", "application/vnd.ms-works"],
	["wm", "video/x-ms-wm"],
	["wma", "audio/x-ms-wma"],
	["wmd", "application/x-ms-wmd"],
	["wmf", ["windows/metafile", "application/x-msmetafile"]],
	["wml", "text/vnd.wap.wml"],
	["wmlc", "application/vnd.wap.wmlc"],
	["wmls", "text/vnd.wap.wmlscript"],
	["wmlsc", "application/vnd.wap.wmlscriptc"],
	["wmv", "video/x-ms-wmv"],
	["wmx", "video/x-ms-wmx"],
	["wmz", "application/x-ms-wmz"],
	["woff", "application/x-font-woff"],
	["word", "application/msword"],
	["wp", "application/wordperfect"],
	["wp5", ["application/wordperfect", "application/wordperfect6.0"]],
	["wp6", "application/wordperfect"],
	["wpd", [
		"application/wordperfect",
		"application/vnd.wordperfect",
		"application/x-wpwin"
	]],
	["wpl", "application/vnd.ms-wpl"],
	["wps", "application/vnd.ms-works"],
	["wq1", "application/x-lotus"],
	["wqd", "application/vnd.wqd"],
	["wri", [
		"application/mswrite",
		"application/x-wri",
		"application/x-mswrite"
	]],
	["wrl", [
		"model/vrml",
		"x-world/x-vrml",
		"application/x-world"
	]],
	["wrz", ["model/vrml", "x-world/x-vrml"]],
	["wsc", "text/scriplet"],
	["wsdl", "application/wsdl+xml"],
	["wspolicy", "application/wspolicy+xml"],
	["wsrc", "application/x-wais-source"],
	["wtb", "application/vnd.webturbo"],
	["wtk", "application/x-wintalk"],
	["wvx", "video/x-ms-wvx"],
	["x-png", "image/png"],
	["x3d", "application/vnd.hzn-3d-crossword"],
	["xaf", "x-world/x-vrml"],
	["xap", "application/x-silverlight-app"],
	["xar", "application/vnd.xara"],
	["xbap", "application/x-ms-xbap"],
	["xbd", "application/vnd.fujixerox.docuworks.binder"],
	["xbm", [
		"image/xbm",
		"image/x-xbm",
		"image/x-xbitmap"
	]],
	["xdf", "application/xcap-diff+xml"],
	["xdm", "application/vnd.syncml.dm+xml"],
	["xdp", "application/vnd.adobe.xdp+xml"],
	["xdr", "video/x-amt-demorun"],
	["xdssc", "application/dssc+xml"],
	["xdw", "application/vnd.fujixerox.docuworks"],
	["xenc", "application/xenc+xml"],
	["xer", "application/patch-ops-error+xml"],
	["xfdf", "application/vnd.adobe.xfdf"],
	["xfdl", "application/vnd.xfdl"],
	["xgz", "xgl/drawing"],
	["xhtml", "application/xhtml+xml"],
	["xif", "image/vnd.xiff"],
	["xl", "application/excel"],
	["xla", [
		"application/vnd.ms-excel",
		"application/excel",
		"application/x-msexcel",
		"application/x-excel"
	]],
	["xlam", "application/vnd.ms-excel.addin.macroenabled.12"],
	["xlb", [
		"application/excel",
		"application/vnd.ms-excel",
		"application/x-excel"
	]],
	["xlc", [
		"application/vnd.ms-excel",
		"application/excel",
		"application/x-excel"
	]],
	["xld", ["application/excel", "application/x-excel"]],
	["xlk", ["application/excel", "application/x-excel"]],
	["xll", [
		"application/excel",
		"application/vnd.ms-excel",
		"application/x-excel"
	]],
	["xlm", [
		"application/vnd.ms-excel",
		"application/excel",
		"application/x-excel"
	]],
	["xls", [
		"application/vnd.ms-excel",
		"application/excel",
		"application/x-msexcel",
		"application/x-excel"
	]],
	["xlsb", "application/vnd.ms-excel.sheet.binary.macroenabled.12"],
	["xlsm", "application/vnd.ms-excel.sheet.macroenabled.12"],
	["xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
	["xlt", [
		"application/vnd.ms-excel",
		"application/excel",
		"application/x-excel"
	]],
	["xltm", "application/vnd.ms-excel.template.macroenabled.12"],
	["xltx", "application/vnd.openxmlformats-officedocument.spreadsheetml.template"],
	["xlv", ["application/excel", "application/x-excel"]],
	["xlw", [
		"application/vnd.ms-excel",
		"application/excel",
		"application/x-msexcel",
		"application/x-excel"
	]],
	["xm", "audio/xm"],
	["xml", [
		"application/xml",
		"text/xml",
		"application/atom+xml",
		"application/rss+xml"
	]],
	["xmz", "xgl/movie"],
	["xo", "application/vnd.olpc-sugar"],
	["xof", "x-world/x-vrml"],
	["xop", "application/xop+xml"],
	["xpi", "application/x-xpinstall"],
	["xpix", "application/x-vnd.ls-xpix"],
	["xpm", ["image/xpm", "image/x-xpixmap"]],
	["xpr", "application/vnd.is-xpr"],
	["xps", "application/vnd.ms-xpsdocument"],
	["xpw", "application/vnd.intercon.formnet"],
	["xslt", "application/xslt+xml"],
	["xsm", "application/vnd.syncml+xml"],
	["xspf", "application/xspf+xml"],
	["xsr", "video/x-amt-showrun"],
	["xul", "application/vnd.mozilla.xul+xml"],
	["xwd", ["image/x-xwd", "image/x-xwindowdump"]],
	["xyz", ["chemical/x-xyz", "chemical/x-pdb"]],
	["yang", "application/yang"],
	["yin", "application/yin+xml"],
	["z", ["application/x-compressed", "application/x-compress"]],
	["zaz", "application/vnd.zzazz.deck+xml"],
	["zip", [
		"application/zip",
		"multipart/x-zip",
		"application/x-zip-compressed",
		"application/x-compressed"
	]],
	["zir", "application/vnd.zul"],
	["zmm", "application/vnd.handheld-entertainment+xml"],
	["zoo", "application/octet-stream"],
	["zsh", "text/x-script.zsh"]
]);
function detectMimeType$1(filename) {
	if (!filename) return defaultMimeType;
	const parsed = path.parse(filename);
	const extension = (parsed.ext.substr(1) || parsed.name || "").split("?").shift().trim().toLowerCase();
	const value = extensions.has(extension) ? extensions.get(extension) : defaultMimeType;
	if (Array.isArray(value)) return value[0];
	return value;
}
function detectExtension$1(mimeType) {
	if (!mimeType) return defaultExtension;
	const parts = mimeType.split(";")[0].toLowerCase().trim().split("/");
	const rootType = parts.shift().trim();
	const subType = parts.join("/").trim();
	if (mimeTypes.has(rootType + "/" + subType)) {
		const value = mimeTypes.get(rootType + "/" + subType);
		if (Array.isArray(value)) return value[0];
		return value;
	}
	switch (rootType) {
		case "text": return "txt";
		default: return "bin";
	}
}
//#endregion
//#region node_modules/nodemailer/dist/esm/shared/objects.js
/**
* Detects a key that can not be copied onto a plain object with `target[key] = value`.
*
* "__proto__" is the only one: assigning it runs the inherited setter and replaces the
* prototype of the target instead of adding a property to it, so a caller can smuggle
* values past validation that only inspects own keys. JSON.parse produces such a key
* where an object literal can not. "constructor" and "prototype" have no such setter and
* become ordinary own properties, so dropping them would only discard legitimate values.
*
* @param key Key to check
* @returns true if the key must not be copied
*/
var isProtoKey = (key) => key === "__proto__";
/**
* Copies own enumerable keys from a source object to a target object. Every copy that
* walks the keys of user supplied data goes through here, see isProtoKey.
*
* @param target Object to copy the keys to
* @param source Object to copy the keys from
* @param [skip] Optional predicate, return true to leave a key out
* @returns The target object
*/
var copyOwnKeys = (target, source, skip) => {
	Object.keys(source || {}).forEach((key) => {
		if (isProtoKey(key) || skip && skip(key)) return;
		target[key] = source[key];
	});
	return target;
};
//#endregion
//#region node_modules/nodemailer/dist/esm/mime-funcs/index.js
/**
* Checks if a value is plaintext string (uses only printable 7bit chars)
*
* When isParam is set the value is destined for a header parameter, so HT, CR and LF
* are not plaintext either: a header parameter has no way to carry them. HT is a valid
* fold point, so folding and unfolding a header would rewrite it as a space, and CR/LF
* cannot appear in a header value at all. DEL is neither a token character nor qtext,
* so it can not be carried bare or quoted. Such values have to go through the rfc2231
* parameter continuation encoding instead, the same way a quote already does.
*
* @param value String to be tested
* @param [isParam] Set to true if the value is a header parameter value
* @returns true if it is a plaintext string
*/
function isPlainText(value, isParam) {
	return typeof value === "string" && !(isParam ? /[\x00-\x1f\x7f"\u0080-\uFFFF]/ : /[\x00-\x08\x0b\x0c\x0e-\x1f\u0080-\uFFFF]/).test(value);
}
function isPlainParamValue(value) {
	return isPlainText(value, true) && !value.includes("=?");
}
/**
* Wraps a value into a quoted-string. Inside one a quote would end the string early
* and a backslash would escape whatever follows it, so both go out as quoted-pairs.
*
* @param value String to be quoted
* @returns The value as a quoted-string, quotes included
*/
function quoteString(value) {
	return "\"" + (value || "").toString().replace(/["\\]/g, "\\$&") + "\"";
}
/**
* Checks if a multi line string containes lines longer than the selected value.
*
* Useful when detecting if a mail message needs any processing at all:
* if only plaintext characters are used and lines are short, then there is
* no need to encode the values in any way. If the value is plaintext but has
* longer lines then allowed, then use format=flowed
*
* @param str Multi line string to check
* @param lineLength Max line length to check for
* @returns Returns true if there is at least one line longer than lineLength chars
*/
function hasLongerLines(str, lineLength) {
	if (str.length > 128 * 1024) return true;
	return new RegExp("^.{" + (lineLength + 1) + ",}", "m").test(str);
}
/**
* Encodes a string or an Buffer to an UTF-8 MIME Word (rfc2047)
*
* @param data String to be encoded
* @param mimeWordEncoding='Q' Encoding for the mime word, either Q or B
* @param [maxLength=0] If set, split mime words into several chunks if needed
* @return Single or several mime words joined together
*/
function encodeWord(data, mimeWordEncoding, maxLength) {
	mimeWordEncoding = (mimeWordEncoding || "Q").toString().toUpperCase().trim().charAt(0);
	maxLength = maxLength || 0;
	let encodedStr;
	if (maxLength && maxLength > 12) maxLength -= 12;
	if (mimeWordEncoding === "Q") encodedStr = encode$1(data).replace(/[^a-z0-9!*+\-/=]/gi, (chr) => {
		const ord = chr.charCodeAt(0).toString(16).toUpperCase();
		if (chr === " ") return "_";
		return "=" + (ord.length === 1 ? "0" + ord : ord);
	});
	else if (mimeWordEncoding === "B") {
		encodedStr = typeof data === "string" ? data : data.toString("utf-8");
		maxLength = maxLength ? Math.max(3, (maxLength - maxLength % 4) / 4 * 3) : 0;
	}
	if (maxLength && (mimeWordEncoding !== "B" ? encodedStr : encode$2(data)).length > maxLength) if (mimeWordEncoding === "Q") encodedStr = splitMimeEncodedString(encodedStr, maxLength).join("?= =?UTF-8?" + mimeWordEncoding + "?");
	else {
		const parts = [];
		let lpart = "";
		for (let i = 0, len = encodedStr.length; i < len; i++) {
			let chr = encodedStr.charAt(i);
			if (/[\ud800-\udbff]/.test(chr) && /[\udc00-\udfff]/.test(encodedStr.charAt(i + 1))) chr += encodedStr.charAt(++i);
			if (Buffer.byteLength(lpart + chr) <= maxLength || i === 0) lpart += chr;
			else {
				parts.push(encode$2(lpart));
				lpart = chr;
			}
		}
		if (lpart) parts.push(encode$2(lpart));
		if (parts.length > 1) encodedStr = parts.join("?= =?UTF-8?" + mimeWordEncoding + "?");
		else encodedStr = parts.join("");
	}
	else if (mimeWordEncoding === "B") encodedStr = encode$2(data);
	return "=?UTF-8?" + mimeWordEncoding + "?" + encodedStr + (encodedStr.substr(-2) === "?=" ? "" : "?=");
}
var VALID_ENCODED_WORD = /^=\?[^\s()<>@,;:"/[\]?.=]+\?[BbQq]\?[^?\s]+\?=$/;
var LENIENT_ENCODED_WORD = /[=]\?[^?]*\?[BbQq]\?[^?]*\?=/y;
/**
* Marks the text a receiver would read as an encoded-word when it is not one valid encoded-word
* on its own. RFC 2047 section 7 requires that a word beginning with '=?' and ending with '?='
* is a valid encoded-word, and decoders also decode a look-alike that spans whitespace, so
* '=?utf-8?X?x?=' and 'see =?utf-8?Q?a b?= here' read differently on every receiver. A valid
* encoded-word is left alone, which is what lets a caller pass a value that is already encoded,
* as most other mail libraries do.
*
* The bounds of the word around each '=?' are found once per word and reused, walking back to
* the start of a long word from every '=?' it holds would be quadratic.
*
* @param value String to look in
* @param range The first and the last offset that needs encoding so far, -1 for none
* @return The range, widened to cover the words of every invalid look-alike
*/
function _markInvalidEncodedWords(value, range) {
	const len = value.length;
	const isSpace = (pos) => /\s/.test(value.charAt(pos));
	let wordStart = 0;
	let wordEnd = -1;
	const wordAt = (pos) => {
		if (pos < wordEnd) return;
		wordStart = pos;
		while (wordStart > 0 && !isSpace(wordStart - 1)) wordStart--;
		wordEnd = pos;
		while (wordEnd < len && !isSpace(wordEnd)) wordEnd++;
	};
	let pos = value.indexOf("=?");
	while (pos >= 0) {
		wordAt(pos);
		const start = wordStart;
		LENIENT_ENCODED_WORD.lastIndex = pos;
		const match = LENIENT_ENCODED_WORD.exec(value);
		const end = match ? pos + match[0].length : wordEnd;
		if (match && end > wordEnd) wordAt(end - 1);
		const word = value.substring(start, wordEnd);
		const looksLike = match ? true : start === pos && word.length >= 4 && word.endsWith("?=");
		const valid = start === pos && wordEnd === end && word.length <= 75 && VALID_ENCODED_WORD.test(word);
		if (looksLike && !valid) {
			range[0] = range[0] < 0 ? start : Math.min(range[0], start);
			range[1] = Math.max(range[1], wordEnd - 1);
		}
		pos = value.indexOf("=?", match ? end : pos + 2);
	}
	return range;
}
/**
* Finds word sequences with non ascii text, and words that look like an invalid encoded-word,
* and converts these to mime words. A valid encoded-word is passed through as it is.
*
* @param value String to be encoded
* @param mimeWordEncoding='Q' Encoding for the mime word, either Q or B
* @param [maxLength=0] If set, split mime words into several chunks if needed
* @param [encodeAll=false] If true and the value needs encoding then encodes entire string, not just the smallest match
* @return String with possible mime words
*/
function encodeWords(value, mimeWordEncoding, maxLength, encodeAll) {
	maxLength = maxLength || 0;
	let firstSpecial = -1;
	let lastSpecial = -1;
	for (let i = 0; i < value.length; i++) {
		const code = value.charCodeAt(i);
		if (code === 34 || code >= 128) {
			if (firstSpecial < 0) firstSpecial = i;
			lastSpecial = i;
		}
	}
	if (value.indexOf("=?") >= 0) [firstSpecial, lastSpecial] = _markInvalidEncodedWords(value, [firstSpecial, lastSpecial]);
	if (firstSpecial < 0) return value;
	if (encodeAll) return encodeWord(value, mimeWordEncoding, maxLength);
	let startIndex = firstSpecial;
	while (startIndex > 0 && !/\s/.test(value.charAt(startIndex - 1))) startIndex--;
	let endIndex = lastSpecial + 1;
	while (endIndex < value.length && !/\s/.test(value.charAt(endIndex))) endIndex++;
	return (startIndex ? value.substr(0, startIndex) : "") + encodeWord(value.substring(startIndex, endIndex), mimeWordEncoding || "Q", maxLength) + (endIndex < value.length ? value.substr(endIndex) : "");
}
/**
* Joins parsed header value together as 'value; param1=value1; param2=value2'
* PS: We are following RFC 822 for the list of special characters that we need to keep in quotes.
*      Refer: https://www.w3.org/Protocols/rfc1341/4_Content-Type.html
* @param structured Parsed header value
* @return joined header value
*/
function buildHeaderValue(structured) {
	const paramsArray = [];
	Object.keys(structured.params || {}).forEach((key) => {
		const value = structured.params[key];
		const param = key.replace(/[\x00-\x1f\x7f]/g, "");
		if (!isPlainParamValue(value) || value.length >= 75) buildHeaderParam(param, value, 50).forEach((encodedParam) => {
			if (!/[\s"\\;:/=(),<>@[\]?]|^[-']|'$/.test(encodedParam.value) || encodedParam.key.substr(-1) === "*") paramsArray.push(encodedParam.key + "=" + encodedParam.value);
			else paramsArray.push(encodedParam.key + "=" + JSON.stringify(encodedParam.value));
		});
		else if (!value.length || /[\s'"\\;:/=(),<>@[\]?]|^-/.test(value)) paramsArray.push(param + "=" + JSON.stringify(value));
		else paramsArray.push(param + "=" + value);
	});
	return (typeof structured.value === "string" ? structured.value.replace(/[\x00-\x1f\x7f]/g, "") : structured.value) + (paramsArray.length ? "; " + paramsArray.join("; ") : "");
}
/**
* Encodes a string or an Buffer to an UTF-8 Parameter Value Continuation encoding (rfc2231)
* Useful for splitting long parameter values.
*
* For example
*      title="unicode string"
* becomes
*     title*0*=utf-8''unicode
*     title*1*=%20string
*
* @param key Parameter name the generated keys are built from, for example title
* @param data String to be encoded
* @param [maxLength=50] Max length for generated chunks
* @return A list of encoded keys and headers
*/
function buildHeaderParam(key, data, maxLength) {
	const list = [];
	let encodedStr = typeof data === "string" ? data : (data || "").toString();
	let chr;
	let line;
	let startPos = 0;
	let i, len;
	maxLength = maxLength || 50;
	if (isPlainParamValue(data)) {
		if (encodedStr.length <= maxLength) return [{
			key,
			value: encodedStr
		}];
		encodedStr = encodedStr.replace(new RegExp(".{" + maxLength + "}", "g"), (str) => {
			list.push({ line: str });
			return "";
		});
		if (encodedStr) list.push({ line: encodedStr });
	} else {
		if (/[\uD800-\uDBFF]/.test(encodedStr)) {
			const encodedStrArr = [];
			for (i = 0, len = encodedStr.length; i < len; i++) {
				chr = encodedStr.charAt(i);
				if (/[\ud800-\udbff]/.test(chr) && /[\udc00-\udfff]/.test(encodedStr.charAt(i + 1))) {
					chr += encodedStr.charAt(i + 1);
					encodedStrArr.push(chr);
					i++;
				} else encodedStrArr.push(chr);
			}
			encodedStr = encodedStrArr;
		}
		line = "utf-8''";
		let encoded = true;
		startPos = 0;
		for (i = 0, len = encodedStr.length; i < len; i++) {
			chr = encodedStr[i];
			if (encoded) chr = safeEncodeURIComponent(chr);
			else {
				chr = chr === " " ? chr : safeEncodeURIComponent(chr);
				if (chr !== encodedStr[i]) if ((safeEncodeURIComponent(line) + chr).length >= maxLength) {
					list.push({
						line,
						encoded
					});
					line = "";
					encoded = true;
				} else {
					encoded = true;
					i = startPos;
					line = "";
					continue;
				}
			}
			if ((line + chr).length >= maxLength) {
				list.push({
					line,
					encoded
				});
				line = chr = encodedStr[i] === " " ? " " : safeEncodeURIComponent(encodedStr[i]);
				if (chr === encodedStr[i]) {
					encoded = false;
					startPos = i - 1;
				} else encoded = true;
			} else line += chr;
		}
		if (line) list.push({
			line,
			encoded
		});
	}
	return list.map((item, i) => ({
		key: key + "*" + i + (item.encoded ? "*" : ""),
		value: item.line
	}));
}
/**
* An RFC 2045 token: printable ASCII without SPACE, the control characters, DEL and the
* tspecials. A charset name is one, and the name a continuation carries is written into
* the encoded word the parameter value becomes, so it is checked against this before it
* goes in. Whitespace used to come off it only because the value was trimmed first.
*/
var TOKEN$1 = /^[^\x00-\x20\x7f()<>@,;:\\"/[\]?=]+$/;
/**
* Offset of the ')' that closes the RFC 822 comment opening at `start`, or -1 when the
* comment never closes. Comments nest, and a backslash escapes the character after it
*/
function _findCommentEnd(str, start) {
	let depth = 0;
	for (let i = start, len = str.length; i < len; i++) {
		const c = str.charAt(i);
		if (c === "\\") i++;
		else if (c === "(") depth++;
		else if (c === ")" && --depth === 0) return i;
	}
	return -1;
}
/**
* Whether a string can be a header parameter name.
*
* A parameter name is a token, so it is never empty. A "__proto__" name would target the
* prototype chain of the params object instead of an own property of it and read back as
* Object.prototype, so it is no name either.
*
* @param name Candidate parameter name, already lowercased
* @return true when the name can be used
*/
function _isParamName(name) {
	return !!name && !isProtoKey(name);
}
/**
* Parses a header value with key=value arguments into a structured
* object.
*
*   parseHeaderValue('content-type: text/plain; CHARSET='UTF-8'') ->
*   {
*     'value': 'text/plain',
*     'params': {
*       'charset': 'UTF-8'
*     }
*   }
*
* @param str Header value
* @param options Options, see ParseHeaderValueOptions
* @return Header value as a parsed structure
*/
function parseHeaderValue(str, options) {
	const response = {
		value: "",
		params: {}
	};
	let stripComments = !!options?.stripComments;
	const setParam = (name, value) => {
		name = name.toLowerCase();
		if (_isParamName(name) && !Object.prototype.hasOwnProperty.call(response.params, name)) response.params[name] = value;
	};
	let key = false;
	let value = "";
	let stage = "value";
	let quote = false;
	let escaped = false;
	let chr;
	let pendingSpace = "";
	let quoteClosed = false;
	const flushSpace = () => {
		if (value.length) value += pendingSpace;
		pendingSpace = "";
	};
	const addChr = (c) => {
		flushSpace();
		value += c;
	};
	const takeValue = () => {
		const taken = value;
		value = "";
		pendingSpace = "";
		quoteClosed = false;
		return taken;
	};
	const storeValue = () => {
		const taken = takeValue();
		if (key === false) response.value = taken;
		else setParam(key, taken);
	};
	const storeEmptyKey = () => {
		setParam(takeValue().trim(), "");
	};
	for (let i = 0, len = str.length; i < len; i++) {
		chr = str.charAt(i);
		if (stripComments && chr === "(" && !quote && !quoteClosed && !(stage === "value" && key !== false && !pendingSpace)) {
			let end = _findCommentEnd(str, i);
			if (end < 0 && str.indexOf(";", i) < 0) end = len - 1;
			if (end >= 0) {
				i = end;
				continue;
			}
			stripComments = false;
		}
		if (stage === "key") {
			if (chr === "=") {
				key = takeValue().trim();
				stage = "value";
				continue;
			}
			if (chr === ";") {
				storeEmptyKey();
				continue;
			}
			value += chr;
		} else {
			if (quoteClosed && chr !== ";") {
				escaped = false;
				continue;
			}
			if (escaped) addChr(chr);
			else if (quote && chr === "\\") {
				escaped = true;
				continue;
			} else if (quote && chr === quote) {
				quote = false;
				quoteClosed = true;
			} else if (!quote && chr === "\"") {
				quote = chr;
				flushSpace();
			} else if (!quote && chr === ";") {
				storeValue();
				stage = "key";
			} else if (!quote && (chr === " " || chr === "	")) pendingSpace += chr;
			else addChr(chr);
			escaped = false;
		}
	}
	if (stage === "value") storeValue();
	else storeEmptyKey();
	const continuations = /* @__PURE__ */ new Map();
	Object.keys(response.params).forEach((key) => {
		const match = key.match(/(\*(\d+)|\*(\d+)\*|\*)$/);
		if (!match) return;
		const actualKey = key.substr(0, match.index);
		const nr = Number(match[2] || match[3]) || 0;
		const encoded = match[0].substr(-1) === "*";
		let value = response.params[key];
		delete response.params[key];
		if (!_isParamName(actualKey)) return;
		let continuation = continuations.get(actualKey);
		if (!continuation) {
			continuation = {
				charset: false,
				sections: []
			};
			continuations.set(actualKey, continuation);
		}
		const charsetMatch = nr === 0 && encoded ? value.match(/^([^']*)'[^']*'(.*)$/) : null;
		if (charsetMatch) {
			continuation.charset = TOKEN$1.test(charsetMatch[1]) ? charsetMatch[1] : "iso-8859-1";
			value = charsetMatch[2];
		}
		continuation.sections.push({
			nr,
			value,
			encoded
		});
	});
	continuations.forEach((continuation, key) => {
		if (Object.prototype.hasOwnProperty.call(response.params, key)) return;
		continuation.sections.sort((a, b) => a.nr - b.nr);
		if (!continuation.charset) {
			response.params[key] = continuation.sections.map((section) => section.value).join("");
			return;
		}
		response.params[key] = "=?" + continuation.charset + "?Q?" + continuation.sections.map(_encodeContinuationSection).join("") + "?=";
	});
	return response;
}
/**
* Renders one parameter value continuation section as the payload of a Q encoded word.
*
* A section whose name ends in '*' is percent encoded and its escapes carry the bytes of
* the value, so they only have to be rewritten into the "=AB" spelling a Q encoded word
* uses. A section without the '*' is literal text (RFC 2231 section 4.1), so its '%' is a
* '%' and is escaped along with the characters a Q encoded word can not carry bare.
* Decoding a literal section invents bytes that never appeared on the wire: it is how the
* value 'filename*0*=utf-8''safe; filename*1=%2F..%2F..%2Fetc%2Fpasswd' was emitted as a
* filename every receiving client reads back as 'safe/../../etc/passwd'.
*
* @param section One collected continuation section
* @return The section as Q encoded word payload
*/
function _encodeContinuationSection(section) {
	const specials = section.encoded ? /[=?_\s]/g : /[=?_\s%]/g;
	return section.value.replace(specials, (s) => {
		const c = s.charCodeAt(0).toString(16);
		if (s === " ") return "_";
		return "%" + (c.length < 2 ? "0" : "") + c;
	}).replace(/%/g, "=");
}
/**
* Returns file extension for a content type string. If no suitable extensions
* are found, 'bin' is used as the default extension
*
* @param mimeType Content type to be checked for
* @return File extension
*/
function detectExtension(mimeType) {
	return detectExtension$1(mimeType);
}
/**
* Returns content type for a file extension. If no suitable content types
* are found, 'application/octet-stream' is used as the default content type
*
* @param extension Extension to be checked for
* @return File extension
*/
function detectMimeType(extension) {
	return detectMimeType$1(extension);
}
/**
* Folds long lines, useful for folding header lines (afterSpace=false) and
* flowed text (afterSpace=true)
*
* @param str String to be folded
* @param [lineLength=76] Maximum length of a line
* @param afterSpace If true, leave a space in th end of a line
* @return String with folded lines
*/
function foldLines(str, lineLength, afterSpace) {
	str = (str || "").toString();
	lineLength = lineLength || 76;
	let pos = 0;
	const len = str.length;
	let result = "";
	let line, match;
	while (pos < len) {
		line = str.substr(pos, lineLength);
		if (line.length < lineLength) {
			result += line;
			break;
		}
		if (!afterSpace && /^[ \t]+$/.test(line)) line = str.substr(pos).match(/^[ \t]*\S*/)[0];
		else if (match = line.match(/^[^\n\r]*(\r?\n|\r)/)) {
			line = match[0];
			result += line;
			pos += line.length;
			continue;
		} else if ((match = line.match(/(\s+)[^\s]*$/)) && match[0].length - (afterSpace ? (match[1] || "").length : 0) < line.length) line = line.substr(0, line.length - (match[0].length - (afterSpace ? (match[1] || "").length : 0)));
		else if (match = str.substr(pos + line.length).match(/^[^\s]+(\s*)/)) line = line + match[0].substr(0, match[0].length - (!afterSpace ? (match[1] || "").length : 0));
		result += line;
		pos += line.length;
		if (!afterSpace && /^[ \t]+$/.test(str.substr(pos))) {
			result += str.substr(pos);
			break;
		}
		if (pos < len) result += "\r\n";
	}
	return result;
}
/**
* Splits a mime encoded string. Needed for dividing mime words into smaller chunks
*
* @param str Mime encoded string to be split up
* @param maxlen Maximum length of characters for one part (minimum 12)
* @return Split string
*/
function splitMimeEncodedString(str, maxlen) {
	const lines = [];
	let curLine, fallbackLine, match, chr, done;
	maxlen = Math.max(maxlen || 0, 12);
	while (str.length) {
		curLine = str.substr(0, maxlen);
		if (match = curLine.match(/[=][0-9A-F]?$/i)) curLine = curLine.substr(0, match.index);
		fallbackLine = curLine.length ? curLine : str.substr(0, maxlen);
		done = false;
		while (!done && curLine.length) {
			done = true;
			if (match = str.substr(curLine.length).match(/^[=]([0-9A-F]{2})/i)) {
				chr = parseInt(match[1], 16);
				if (chr < 194 && chr > 127) {
					curLine = curLine.substr(0, curLine.length - 3);
					done = false;
				}
			}
		}
		if (!curLine.length) curLine = fallbackLine;
		lines.push(curLine);
		str = str.substr(curLine.length);
	}
	return lines;
}
function encodeURICharComponent(chr) {
	let res = "";
	let ord = chr.charCodeAt(0).toString(16).toUpperCase();
	if (ord.length % 2) ord = "0" + ord;
	if (ord.length > 2) for (let i = 0, len = ord.length / 2; i < len; i++) res += "%" + ord.substr(i, 2);
	else res += "%" + ord;
	return res;
}
function safeEncodeURIComponent(str) {
	str = (str || "").toString();
	try {
		str = encodeURIComponent(str);
	} catch (_E) {
		str = encodeURIComponent(Buffer.from(str, "utf-8").toString("utf-8"));
	}
	return str.replace(/[\x00-\x1F *'()<>@,;:\\"[\]?=\u007F-\uFFFF]/g, (chr) => encodeURICharComponent(chr));
}
//#endregion
//#region node_modules/nodemailer/dist/esm/addressparser/parser.js
var ATOM = 1;
var QUOTED = 2;
var LITERAL = 3;
/** Unicode whitespace, invisible and bidi characters: atext per RFC 6532, read differently everywhere */
var ODD = 4;
/** An unterminated quoted string or comment, always runs to the end of the field */
var BAD = 5;
var GAP_WSP = 1;
var GAP_COMMENT = 2;
/** A control character, or a line break that is no fold */
var GAP_HARD = 4;
var AT = 64;
var DOT = 46;
var LT = 60;
var GT = 62;
var COMMA = 44;
var COLON = 58;
var SEMICOLON = 59;
var SPECIALS = "()<>[]:;@\\,.\"";
/** See ODD */
var ODD_CHAR = /[\s\u0080-\u009f\u200b\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/;
/** The literals SMTP can use: IPv4, IPv6 and "tag:content" (RFC 5321 4.1.3), dtext narrowed to what those need */
var LITERAL_CHAR = /[A-Za-z0-9.:-]/;
var DOT_ATOM = /^[^\s"(),.:;<>@[\\\]\x00-\x1f\x7f]+(?:\.[^\s"(),.:;<>@[\\\]\x00-\x1f\x7f]+)*$/;
/** Whether a local part can go without quotes and still read back as the same address */
function isDotAtom(text) {
	return DOT_ATOM.test(text) && !ODD_CHAR.test(text);
}
/** The tokens of a field, kept as offsets into it so that a list of many short entries stays cheap */
var Tokens = class {
	constructor(str) {
		this.count = 0;
		/** kind, start, end, gap in front */
		this.slots = /* @__PURE__ */ new Int32Array(32);
		/** token index the comment sits in front of, start, end */
		this.comments = [];
		this.str = str;
	}
	push(kind, start, end, gap) {
		const at = this.count * 4;
		if (at + 4 > this.slots.length) {
			const grown = new Int32Array(this.slots.length * 2);
			grown.set(this.slots);
			this.slots = grown;
		}
		this.slots[at] = kind;
		this.slots[at + 1] = start;
		this.slots[at + 2] = end;
		this.slots[at + 3] = gap;
		this.count++;
	}
	kind(i) {
		return i < this.count ? this.slots[i * 4] : 0;
	}
	start(i) {
		return this.slots[i * 4 + 1];
	}
	end(i) {
		return this.slots[i * 4 + 2];
	}
	gap(i) {
		return this.slots[i * 4 + 3];
	}
	text(i) {
		return this.str.slice(this.start(i), this.end(i));
	}
};
/** Length of the line break at an offset when it is a fold, CRLF or a bare LF with WSP behind it (RFC 5322 3.2.2), 0 otherwise */
function foldLength(str, i) {
	if (str.charCodeAt(i) === 13 && str.charCodeAt(i + 1) !== 10) return 0;
	const next = str.charCodeAt(i) === 13 ? i + 2 : i + 1;
	const code = str.charCodeAt(next);
	return code === 32 || code === 9 ? next - i : 0;
}
/** Offset just past the closer of a quoted string or a comment, -1 when it is never closed */
function skipDelimited(str, i) {
	const quoted = str.charCodeAt(i) === 34;
	let depth = 1;
	for (i++; i < str.length; i++) {
		const code = str.charCodeAt(i);
		if (code === 92) i++;
		else if (quoted ? code === 34 : code === 41) {
			if (!--depth) return i + 1;
		} else if (!quoted && code === 40) depth++;
	}
	return -1;
}
/** Offset just past the ']' of an address literal, -1 when it is none that SMTP can use */
function skipLiteral(str, i) {
	const inner = (at) => {
		while (str[at] === " " || str[at] === "	") at++;
		return at;
	};
	const from = inner(i + 1);
	let to = from;
	while (to < str.length && LITERAL_CHAR.test(str[to])) to++;
	const close = inner(to);
	return to > from && str[close] === "]" ? close + 1 : -1;
}
/** Whether a stretch holds a control character or a line break that is no fold */
function hasHardBreak(str, from, to) {
	for (let i = from; i < to; i++) {
		const code = str.charCodeAt(i);
		if (code === 13 || code === 10) {
			const fold = foldLength(str, i);
			if (!fold) return true;
			i += fold - 1;
		} else if (code < 32 && code !== 9 || code === 127) return true;
	}
	return false;
}
/** The only place that looks at characters. Every rule about quoting and nesting lives here, once. */
function tokenize(str) {
	const tokens = new Tokens(str);
	const len = str.length;
	let gap = 0;
	let i = 0;
	const push = (kind, end) => {
		tokens.push(kind, i, end, gap);
		gap = 0;
		i = end;
	};
	while (i < len) {
		const code = str.charCodeAt(i);
		if (code === 32 || code === 9) {
			gap |= GAP_WSP;
			i++;
		} else if (code === 13 || code === 10) {
			const fold = foldLength(str, i);
			gap |= fold ? GAP_WSP : 5;
			i += fold || 1;
		} else if (code < 32 || code === 127) {
			gap |= GAP_HARD;
			i++;
		} else if (code === 40) {
			const end = skipDelimited(str, i);
			if (end < 0) push(BAD, len);
			else {
				tokens.comments.push(tokens.count, i, end);
				gap |= hasHardBreak(str, i, end) ? 6 : GAP_COMMENT;
				i = end;
			}
		} else if (code === 34) {
			const end = skipDelimited(str, i);
			push(end < 0 ? BAD : QUOTED, end < 0 ? len : end);
		} else if (code === 91 && tokens.count && tokens.kind(tokens.count - 1) === AT) {
			const end = skipLiteral(str, i);
			push(end < 0 ? code : LITERAL, end < 0 ? i + 1 : end);
		} else if (SPECIALS.includes(str[i])) push(code, i + 1);
		else {
			const odd = code >= 128 && ODD_CHAR.test(str[i]);
			let end = i + 1;
			while (end < len) {
				const next = str.charCodeAt(end);
				if (next <= 32 || next === 127 || SPECIALS.includes(str[end]) || (next >= 128 && ODD_CHAR.test(str[end])) !== odd) break;
				end++;
			}
			push(odd ? ODD : ATOM, end);
		}
	}
	return tokens;
}
/** Value of a quoted string or a comment: the delimiters, escapes and control characters are no part of it */
function unquote(text) {
	return text.slice(1, -1).replace(/\\([\s\S])/g, "$1").replace(/\r?\n(?=[ \t])/g, "").replace(/[\r\n]+/g, " ").replace(/[\x00-\x08\x0b-\x1f\x7f]+/g, "");
}
function collapse(text) {
	return text.replace(/[\x00-\x08\x0e-\x1f\x7f]+/g, "").replace(/\s+/g, " ").trim();
}
/**
* Whether an address reads differently once compatibility mapping is applied to it, which is
* what happens to a domain on its way to DNS (UTS #46): U+FF20 becomes an '@', and U+3002 a
* dot, while U+00AD is dropped, and both may leave an empty label behind.
*
* Mapped one character at a time: normalize() sorts a run of combining marks in quadratic time,
* so a single long address could block the process. A delimiter or a dot always comes from one
* character. A mark behind it can only hide it, U+FF1C U+0338 composes to U+226E.
*/
function changesWhenMapped(spec) {
	if (!/[^\x00-\x7f]/.test(spec.local + spec.domain)) return false;
	const map = (text) => text.replace(/[^\x00-\x7f]/gu, (char) => char.normalize("NFKC"));
	const delimiters = map((spec.local + spec.domain).replace(/[\x00-\x7f]+/g, ""));
	const domain = map(spec.domain).replace(/\p{Default_Ignorable_Code_Point}+/gu, "").replace(/\u3002/g, ".");
	return /[\s"(),:;<>@[\\\]]/.test(delimiters) || /^\.|\.\.|\.$/.test(domain);
}
var Parser = class {
	constructor(str) {
		/** Cursor of comments() */
		this.commentAt = 0;
		this.tokens = tokenize(str);
	}
	/** Gap in front of a token of a range, there is none past the end of it */
	gapWithin(i, to) {
		return i < to ? this.tokens.gap(i) : 0;
	}
	/** local-part = word *("." word), up to and with the '@'. Doubled and trailing dots are read over when all words are atoms */
	localPart(i, to) {
		const t = this.tokens;
		const words = [];
		let gaps = 0;
		let quoted = false;
		let doubledDots = false;
		for (;;) {
			const kind = i < to ? t.kind(i) : 0;
			if (kind === ATOM || kind === QUOTED) {
				if (kind === QUOTED && hasHardBreak(t.str, t.start(i), t.end(i))) return null;
				quoted = quoted || kind === QUOTED;
				words.push(kind === QUOTED ? unquote(t.text(i)) : t.text(i));
				gaps |= this.gapWithin(++i, to);
			} else if (words.length && (kind === DOT || kind === AT)) {
				words.push("");
				doubledDots = true;
			} else return null;
			const separator = i < to ? t.kind(i) : 0;
			if (separator !== DOT && separator !== AT || doubledDots && quoted) return null;
			gaps |= this.gapWithin(++i, to);
			if (separator === AT) {
				const local = words.join(".");
				return {
					next: i,
					text: doubledDots || isDotAtom(local) ? local : quoteString(local),
					gaps,
					tolerated: doubledDots
				};
			}
		}
	}
	/** domain = domain-literal / atom *("." atom). A dot at the very end of the range is read over */
	domain(i, to) {
		const t = this.tokens;
		if (i < to && t.kind(i) === LITERAL) return {
			next: i + 1,
			text: t.text(i).replace(/[ \t]+/g, ""),
			gaps: 0,
			tolerated: false
		};
		let text = "";
		let gaps = 0;
		while (i < to && t.kind(i) === ATOM) {
			text += t.text(i++);
			if (i >= to || t.kind(i) !== DOT) return {
				next: i,
				text,
				gaps,
				tolerated: false
			};
			gaps |= t.gap(i);
			if (i + 1 === to && !t.gap(i)) return {
				next: to,
				text,
				gaps,
				tolerated: true
			};
			text += ".";
			gaps |= this.gapWithin(++i, to);
		}
		return null;
	}
	/**
	* addr-spec = local-part "@" domain (RFC 5322 3.4.1), obs-local-part and obs-domain included.
	* The one definition of an address: every form goes through here. null when it does not match.
	*/
	addrSpec(from, to) {
		const local = this.localPart(from, to);
		const domain = local && this.domain(local.next, to);
		if (!local || !domain) return null;
		const gaps = local.gaps | domain.gaps;
		const tolerated = local.tolerated || domain.tolerated;
		if (gaps & GAP_HARD || tolerated && (gaps || local.text.startsWith("\""))) return null;
		return {
			next: domain.next,
			local: local.text,
			domain: domain.text,
			compact: !gaps,
			tolerated
		};
	}
	/** Narrows a range to what is left once the invisible characters at its edges are taken off */
	trim(from, to) {
		const t = this.tokens;
		while (from < to && t.kind(from) === ODD) from++;
		while (to > from && t.kind(to - 1) === ODD) to--;
		return [from, to];
	}
	/** The addr-spec that takes up all of a range, null when there is none */
	whole(from, to) {
		const spec = this.addrSpec(from, to);
		return spec && spec.next === to && !changesWhenMapped(spec) ? spec : null;
	}
	/**
	* Start of the last '@' of a range together with what is written up against the front of it,
	* -1 unless whitespace parts it from a word in front
	*/
	lastWordWithAt(from, to) {
		const t = this.tokens;
		let start = to - 1;
		while (start >= from && t.kind(start) !== AT) start--;
		while (start > from && !t.gap(start) && [
			ATOM,
			QUOTED,
			DOT
		].includes(t.kind(start - 1))) start--;
		return start > from && t.gap(start) & GAP_WSP && !(t.gap(start) & GAP_HARD) && [
			ATOM,
			QUOTED,
			LITERAL
		].includes(t.kind(start - 1)) ? start : -1;
	}
	/**
	* Reads a range that has to be an address as a whole, loose words in front of it aside
	*
	* @return The address with the range of the words in front of it, null when there is none
	*/
	content(first, end) {
		const [from, to] = this.trim(first, end);
		const spec = this.whole(from, to);
		if (spec) return {
			address: `${spec.local}@${spec.domain}`,
			leadFrom: from,
			leadTo: from
		};
		const start = this.lastWordWithAt(from, to);
		const last = start > from ? this.whole(start, to) : null;
		if (!last || !last.compact || last.tolerated) return null;
		const address = `${last.local}@${last.domain}`;
		if (!this.namesDomain(from, start)) return {
			address,
			leadFrom: from,
			leadTo: start
		};
		return this.onlyRepeats(from, start, last) ? {
			address,
			leadFrom: start,
			leadTo: start
		} : null;
	}
	/** Whether unquoted text holds an '@' with something behind it a reader could take for a domain */
	namesDomain(from, to) {
		const t = this.tokens;
		for (let i = from; i < to; i++) if (t.kind(i) === AT && i + 1 < to) return true;
		return false;
	}
	/** Whether a range holds nothing but '>' */
	onlyClosers(from, to) {
		while (from < to && this.tokens.kind(from) === GT) from++;
		return from === to;
	}
	/** Whether a range only spells an address again, any number of times */
	onlyRepeats(from, to, spec) {
		while (from < to) {
			const again = this.addrSpec(from, to);
			if (!again || !again.compact || again.local !== spec.local || again.domain !== spec.domain) return false;
			from = again.next;
		}
		return true;
	}
	/** obs-route = *(CFWS / ",") "@" domain *("," [CFWS] ["@" domain]) ":" (RFC 5322 4.4). Offset past the ':', or i when there is none */
	route(i) {
		const t = this.tokens;
		let at = i;
		let seen = false;
		for (;;) if (t.kind(at) === COMMA) at++;
		else if (t.kind(at) === AT) {
			seen = true;
			at++;
			if (t.kind(at) === LITERAL) at++;
			else while (t.kind(at) === ATOM) {
				at++;
				if (t.kind(at) !== DOT) break;
				at++;
			}
		} else return seen && t.kind(at) === COLON ? at + 1 : i;
	}
	/** Display text of a range: words as they stand, quotes and comments taken out */
	name(from, to, brackets = true) {
		const t = this.tokens;
		const parts = [];
		for (let i = from; i < to; i++) {
			if (i > from && t.gap(i) & 3) parts.push(" ");
			if (brackets || t.kind(i) !== LT && t.kind(i) !== GT) parts.push(t.kind(i) === QUOTED ? unquote(t.text(i)) : t.text(i).replace(/\s+/g, " "));
		}
		return parts.join("").trim();
	}
	/** Comments of the entry that ends at token `to`. The cursor only moves forward */
	comments(to) {
		const list = this.tokens.comments;
		const found = [];
		while (this.commentAt < list.length && list[this.commentAt] <= to) {
			found.push(collapse(unquote(this.tokens.str.slice(list[this.commentAt + 1], list[this.commentAt + 2]))));
			this.commentAt += 3;
		}
		return found.filter((text) => text).join(" ");
	}
	/** The field as written between two separators */
	source(from, to) {
		const t = this.tokens;
		return t.str.slice(from ? t.end(from - 1) : 0, to < t.count ? t.start(to) : t.str.length);
	}
	/** An entry that names no mailbox, its text is kept as the name */
	refuse(from, to, comment) {
		const raw = this.source(from, to);
		if (from < to && raw.includes("@")) return {
			address: "",
			name: collapse(raw)
		};
		return {
			address: "",
			name: this.name(from, to, false) || comment
		};
	}
	/** Finds the last '<' of an entry and what belongs to it, null when the entry has no '<' */
	brackets(from, to) {
		const t = this.tokens;
		let open = to - 1;
		while (open >= from && t.kind(open) !== LT) open--;
		if (open < from) return null;
		let nameTo = open;
		while (nameTo > from && t.kind(nameTo - 1) === LT) nameTo--;
		const start = this.route(open + 1);
		let close = start;
		while (close < to && t.kind(close) !== GT) close++;
		let next = close;
		while (next < to && (t.kind(next) === GT || t.kind(next) === ODD)) next++;
		return {
			nameTo,
			start,
			close,
			next
		};
	}
	/** The mailbox of an entry with angle brackets, null when it names none */
	bracketed({ nameTo, start, close, next }, from, to) {
		if (next < to || close === to && to !== this.tokens.count) return null;
		const read = this.content(start, close);
		if (!read || !this.namesDomain(from, nameTo)) return read;
		const named = this.content(from, nameTo)?.address;
		return named === read.address || named === `'${read.address}'` ? read : null;
	}
	entry(from, to, comment) {
		if (from < to && this.tokens.kind(to - 1) === BAD) return this.refuse(from, to, comment);
		const brackets = this.brackets(from, to);
		const read = brackets ? this.bracketed(brackets, from, to) : this.content(from, to);
		if (!read) return this.refuse(from, to, comment);
		const name = [brackets ? this.name(from, brackets.nameTo) : "", this.name(read.leadFrom, read.leadTo)].filter((text) => text).join(" ") || comment;
		return {
			address: read.address,
			name: name === read.address ? "" : name
		};
	}
	/** address-list, obs-addr-list, group, and ';' as a separator outside of groups */
	list() {
		const t = this.tokens;
		const result = [];
		let group = null;
		let from = 0;
		/** Nothing but words so far, which is what a group name is made of (display-name in RFC 5322 3.4) */
		let phrase = true;
		let afterGroup = false;
		/** Plain name-only entries waiting for the mailbox they are a piece of the name of: Joe Foo, PhD <joe@example.com> */
		let fragments = [];
		for (let i = 0; i <= t.count; i++) {
			const kind = t.kind(i);
			if (i < t.count) {
				if (kind === LT) {
					phrase = false;
					i = this.route(i + 1) - 1;
					continue;
				} else if (kind !== COMMA && kind !== SEMICOLON && (kind !== COLON || !phrase)) {
					phrase = phrase && kind !== AT;
					continue;
				}
			}
			const comment = this.comments(i);
			const target = group ? group.group : result;
			if (kind === COLON) {
				fragments = [];
				if (!group) {
					group = {
						name: this.name(from, i) || comment,
						group: []
					};
					result.push(group);
				}
				afterGroup = false;
			} else if (i > from && result.length && this.onlyClosers(from, i)) fragments = [];
			else if (i > from || comment && !afterGroup) {
				const entry = this.entry(from, i, comment);
				if (entry.address && entry.name && fragments.length && t.kind(from) !== LT) {
					entry.name = fragments.map((fragment) => fragment.name).concat(entry.name).join(", ");
					target.length -= fragments.length;
				}
				if (entry.address || !entry.name || this.source(from, i).includes("@")) fragments = [];
				else fragments.push(entry);
				target.push(entry);
				afterGroup = false;
			}
			if (kind === SEMICOLON && group) {
				group = null;
				fragments = [];
				afterGroup = true;
			}
			from = i + 1;
			phrase = true;
		}
		return result;
	}
};
/**
* Parses an address field
*
* @param str Address field
* @return Mailboxes and groups in the order they are listed
*/
function parseAddressList(str) {
	return new Parser(str).list();
}
var SIMPLE_ADDRESS = /^([A-Za-z0-9!#$%&'*+\-/=?^_`{|}~]+(?:\.[A-Za-z0-9!#$%&'*+\-/=?^_`{|}~]+)*)@([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*)$/;
/**
* Reads a value that is an address and nothing else, the way an entry of a list is read. A
* pair of angle brackets around it is allowed, a name is not.
*
* A quoted local part that holds an angle bracket is valid, and refused all the same: the
* bracket would end the path of an SMTP command.
*
* @param str Address
* @return The parts of the address, null when the value is no address
*/
function parseAddress(str) {
	const simple = SIMPLE_ADDRESS.exec(str);
	if (simple) return {
		local: simple[1],
		domain: simple[2]
	};
	const parser = new Parser(str);
	const t = parser.tokens;
	const bracketed = t.count > 2 && t.kind(0) === LT && t.kind(t.count - 1) === GT;
	const [from, to] = parser.trim(bracketed ? 1 : 0, bracketed ? t.count - 1 : t.count);
	const spec = parser.whole(from, to);
	if (spec) {
		const local = spec.local.startsWith("\"") || isDotAtom(spec.local) ? spec.local : quoteString(spec.local);
		return /[<>]/.test(local) ? null : {
			local,
			domain: spec.domain
		};
	}
	const bare = from < to ? str.slice(t.start(from), t.end(to - 1)) : "";
	return isDotAtom(bare) && !changesWhenMapped({
		local: bare,
		domain: ""
	}) ? {
		local: bare,
		domain: null
	} : null;
}
//#endregion
//#region node_modules/nodemailer/dist/esm/addressparser/index.js
function addressparser(str, options) {
	const parsedAddresses = parseAddressList((str || "").toString());
	if (options?.flatten) return parsedAddresses.flatMap((entry) => entry.group ? entry.group : [entry]);
	return parsedAddresses;
}
//#endregion
//#region node_modules/mailparser/dist/esm/list-header.js
/**
* Parses the value of a `List-*` header: URLs in angle brackets (RFC 2369), or an identifier in
* angle brackets with a phrase in front of it (RFC 2919). None of these is an address, so the
* address parser does not apply. A value without the brackets is read as well. When there are
* several of a kind the last one is kept.
*
* @internal
*/
function parseListValue(value) {
	const response = {};
	const add = (text, bracketed) => {
		if (/^https?:/i.test(text)) response.url = text;
		else if (/^mailto:/i.test(text)) response.mail = text.slice(7);
		else if (/^[^\s@]+@[^\s@]+$/.test(text)) response.mail = text;
		else if (text) response[bracketed ? "id" : "name"] = text;
	};
	const outside = value.replace(/<([^<>]*)>?/g, (match, text) => {
		add(text.replace(/\s+/g, ""), true);
		return ",";
	});
	for (const [, quoted, plain] of outside.matchAll(/"((?:[^"\\]|\\.?)*)(?:"|$)|((?:[^",(<>]|\((?![^()]*\)))+)|\([^()]*\)/gs)) add((quoted === void 0 ? plain || "" : quoted.replace(/\\(.)/gs, "$1")).replace(/\s+/g, " ").trim(), false);
	return response;
}
//#endregion
//#region node_modules/mailparser/dist/vendor/html.cjs
var require_html$1 = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var __defProp = Object.defineProperty;
	var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
	var __getOwnPropNames = Object.getOwnPropertyNames;
	var __hasOwnProp = Object.prototype.hasOwnProperty;
	var __esm = (fn, res, err) => function() {
		if (err) throw err[0];
		try {
			return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
		} catch (e) {
			throw err = [e], e;
		}
	};
	var __commonJS = (cb, mod) => function() {
		try {
			return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
		} catch (e) {
			throw mod = 0, e;
		}
	};
	var __export = (target, all) => {
		for (var name in all) __defProp(target, name, {
			get: all[name],
			enumerable: !0
		});
	};
	var __copyProps = (to, from, except, desc) => {
		if (from && typeof from == "object" || typeof from == "function") for (let key of __getOwnPropNames(from)) !__hasOwnProp.call(to, key) && key !== except && __defProp(to, key, {
			get: () => from[key],
			enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
		});
		return to;
	};
	var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: !0 }), mod);
	var require_lib = __commonJS({ "node_modules/domelementtype/lib/index.js"(exports2) {
		"use strict";
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.Doctype = exports2.CDATA = exports2.Tag = exports2.Style = exports2.Script = exports2.Comment = exports2.Directive = exports2.Text = exports2.Root = exports2.isTag = exports2.ElementType = void 0;
		var ElementType2;
		(function(ElementType3) {
			ElementType3.Root = "root", ElementType3.Text = "text", ElementType3.Directive = "directive", ElementType3.Comment = "comment", ElementType3.Script = "script", ElementType3.Style = "style", ElementType3.Tag = "tag", ElementType3.CDATA = "cdata", ElementType3.Doctype = "doctype";
		})(ElementType2 = exports2.ElementType || (exports2.ElementType = {}));
		function isTag3(elem) {
			return elem.type === ElementType2.Tag || elem.type === ElementType2.Script || elem.type === ElementType2.Style;
		}
		exports2.isTag = isTag3;
		exports2.Root = ElementType2.Root;
		exports2.Text = ElementType2.Text;
		exports2.Directive = ElementType2.Directive;
		exports2.Comment = ElementType2.Comment;
		exports2.Script = ElementType2.Script;
		exports2.Style = ElementType2.Style;
		exports2.Tag = ElementType2.Tag;
		exports2.CDATA = ElementType2.CDATA;
		exports2.Doctype = ElementType2.Doctype;
	} });
	var require_node = __commonJS({ "node_modules/domhandler/lib/node.js"(exports2) {
		"use strict";
		var __extends = exports2 && exports2.__extends || (function() {
			var extendStatics = function(d, b) {
				return extendStatics = Object.setPrototypeOf || { __proto__: [] } instanceof Array && function(d2, b2) {
					d2.__proto__ = b2;
				} || function(d2, b2) {
					for (var p in b2) Object.prototype.hasOwnProperty.call(b2, p) && (d2[p] = b2[p]);
				}, extendStatics(d, b);
			};
			return function(d, b) {
				if (typeof b != "function" && b !== null) throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
				extendStatics(d, b);
				function __() {
					this.constructor = d;
				}
				d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
			};
		})(), __assign = exports2 && exports2.__assign || function() {
			return __assign = Object.assign || function(t) {
				for (var s, i = 1, n = arguments.length; i < n; i++) {
					s = arguments[i];
					for (var p in s) Object.prototype.hasOwnProperty.call(s, p) && (t[p] = s[p]);
				}
				return t;
			}, __assign.apply(this, arguments);
		};
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.cloneNode = exports2.hasChildren = exports2.isDocument = exports2.isDirective = exports2.isComment = exports2.isText = exports2.isCDATA = exports2.isTag = exports2.Element = exports2.Document = exports2.CDATA = exports2.NodeWithChildren = exports2.ProcessingInstruction = exports2.Comment = exports2.Text = exports2.DataNode = exports2.Node = void 0;
		var domelementtype_1 = require_lib(), Node = (function() {
			function Node2() {
				this.parent = null, this.prev = null, this.next = null, this.startIndex = null, this.endIndex = null;
			}
			return Object.defineProperty(Node2.prototype, "parentNode", {
				get: function() {
					return this.parent;
				},
				set: function(parent) {
					this.parent = parent;
				},
				enumerable: !1,
				configurable: !0
			}), Object.defineProperty(Node2.prototype, "previousSibling", {
				get: function() {
					return this.prev;
				},
				set: function(prev) {
					this.prev = prev;
				},
				enumerable: !1,
				configurable: !0
			}), Object.defineProperty(Node2.prototype, "nextSibling", {
				get: function() {
					return this.next;
				},
				set: function(next) {
					this.next = next;
				},
				enumerable: !1,
				configurable: !0
			}), Node2.prototype.cloneNode = function(recursive) {
				return recursive === void 0 && (recursive = !1), cloneNode(this, recursive);
			}, Node2;
		})();
		exports2.Node = Node;
		var DataNode = (function(_super) {
			__extends(DataNode2, _super);
			function DataNode2(data) {
				var _this = _super.call(this) || this;
				return _this.data = data, _this;
			}
			return Object.defineProperty(DataNode2.prototype, "nodeValue", {
				get: function() {
					return this.data;
				},
				set: function(data) {
					this.data = data;
				},
				enumerable: !1,
				configurable: !0
			}), DataNode2;
		})(Node);
		exports2.DataNode = DataNode;
		var Text2 = (function(_super) {
			__extends(Text3, _super);
			function Text3() {
				var _this = _super !== null && _super.apply(this, arguments) || this;
				return _this.type = domelementtype_1.ElementType.Text, _this;
			}
			return Object.defineProperty(Text3.prototype, "nodeType", {
				get: function() {
					return 3;
				},
				enumerable: !1,
				configurable: !0
			}), Text3;
		})(DataNode);
		exports2.Text = Text2;
		var Comment2 = (function(_super) {
			__extends(Comment3, _super);
			function Comment3() {
				var _this = _super !== null && _super.apply(this, arguments) || this;
				return _this.type = domelementtype_1.ElementType.Comment, _this;
			}
			return Object.defineProperty(Comment3.prototype, "nodeType", {
				get: function() {
					return 8;
				},
				enumerable: !1,
				configurable: !0
			}), Comment3;
		})(DataNode);
		exports2.Comment = Comment2;
		var ProcessingInstruction = (function(_super) {
			__extends(ProcessingInstruction2, _super);
			function ProcessingInstruction2(name, data) {
				var _this = _super.call(this, data) || this;
				return _this.name = name, _this.type = domelementtype_1.ElementType.Directive, _this;
			}
			return Object.defineProperty(ProcessingInstruction2.prototype, "nodeType", {
				get: function() {
					return 1;
				},
				enumerable: !1,
				configurable: !0
			}), ProcessingInstruction2;
		})(DataNode);
		exports2.ProcessingInstruction = ProcessingInstruction;
		var NodeWithChildren = (function(_super) {
			__extends(NodeWithChildren2, _super);
			function NodeWithChildren2(children) {
				var _this = _super.call(this) || this;
				return _this.children = children, _this;
			}
			return Object.defineProperty(NodeWithChildren2.prototype, "firstChild", {
				get: function() {
					var _a;
					return (_a = this.children[0]) !== null && _a !== void 0 ? _a : null;
				},
				enumerable: !1,
				configurable: !0
			}), Object.defineProperty(NodeWithChildren2.prototype, "lastChild", {
				get: function() {
					return this.children.length > 0 ? this.children[this.children.length - 1] : null;
				},
				enumerable: !1,
				configurable: !0
			}), Object.defineProperty(NodeWithChildren2.prototype, "childNodes", {
				get: function() {
					return this.children;
				},
				set: function(children) {
					this.children = children;
				},
				enumerable: !1,
				configurable: !0
			}), NodeWithChildren2;
		})(Node);
		exports2.NodeWithChildren = NodeWithChildren;
		var CDATA2 = (function(_super) {
			__extends(CDATA3, _super);
			function CDATA3() {
				var _this = _super !== null && _super.apply(this, arguments) || this;
				return _this.type = domelementtype_1.ElementType.CDATA, _this;
			}
			return Object.defineProperty(CDATA3.prototype, "nodeType", {
				get: function() {
					return 4;
				},
				enumerable: !1,
				configurable: !0
			}), CDATA3;
		})(NodeWithChildren);
		exports2.CDATA = CDATA2;
		var Document = (function(_super) {
			__extends(Document2, _super);
			function Document2() {
				var _this = _super !== null && _super.apply(this, arguments) || this;
				return _this.type = domelementtype_1.ElementType.Root, _this;
			}
			return Object.defineProperty(Document2.prototype, "nodeType", {
				get: function() {
					return 9;
				},
				enumerable: !1,
				configurable: !0
			}), Document2;
		})(NodeWithChildren);
		exports2.Document = Document;
		var Element = (function(_super) {
			__extends(Element2, _super);
			function Element2(name, attribs, children, type) {
				children === void 0 && (children = []), type === void 0 && (type = name === "script" ? domelementtype_1.ElementType.Script : name === "style" ? domelementtype_1.ElementType.Style : domelementtype_1.ElementType.Tag);
				var _this = _super.call(this, children) || this;
				return _this.name = name, _this.attribs = attribs, _this.type = type, _this;
			}
			return Object.defineProperty(Element2.prototype, "nodeType", {
				get: function() {
					return 1;
				},
				enumerable: !1,
				configurable: !0
			}), Object.defineProperty(Element2.prototype, "tagName", {
				get: function() {
					return this.name;
				},
				set: function(name) {
					this.name = name;
				},
				enumerable: !1,
				configurable: !0
			}), Object.defineProperty(Element2.prototype, "attributes", {
				get: function() {
					var _this = this;
					return Object.keys(this.attribs).map(function(name) {
						var _a, _b;
						return {
							name,
							value: _this.attribs[name],
							namespace: (_a = _this["x-attribsNamespace"]) === null || _a === void 0 ? void 0 : _a[name],
							prefix: (_b = _this["x-attribsPrefix"]) === null || _b === void 0 ? void 0 : _b[name]
						};
					});
				},
				enumerable: !1,
				configurable: !0
			}), Element2;
		})(NodeWithChildren);
		exports2.Element = Element;
		function isTag3(node) {
			return (0, domelementtype_1.isTag)(node);
		}
		exports2.isTag = isTag3;
		function isCDATA2(node) {
			return node.type === domelementtype_1.ElementType.CDATA;
		}
		exports2.isCDATA = isCDATA2;
		function isText2(node) {
			return node.type === domelementtype_1.ElementType.Text;
		}
		exports2.isText = isText2;
		function isComment2(node) {
			return node.type === domelementtype_1.ElementType.Comment;
		}
		exports2.isComment = isComment2;
		function isDirective(node) {
			return node.type === domelementtype_1.ElementType.Directive;
		}
		exports2.isDirective = isDirective;
		function isDocument(node) {
			return node.type === domelementtype_1.ElementType.Root;
		}
		exports2.isDocument = isDocument;
		function hasChildren2(node) {
			return Object.prototype.hasOwnProperty.call(node, "children");
		}
		exports2.hasChildren = hasChildren2;
		function cloneNode(node, recursive) {
			recursive === void 0 && (recursive = !1);
			var result;
			if (isText2(node)) result = new Text2(node.data);
			else if (isComment2(node)) result = new Comment2(node.data);
			else if (isTag3(node)) {
				var children = recursive ? cloneChildren(node.children) : [], clone_1 = new Element(node.name, __assign({}, node.attribs), children);
				children.forEach(function(child) {
					return child.parent = clone_1;
				}), node.namespace != null && (clone_1.namespace = node.namespace), node["x-attribsNamespace"] && (clone_1["x-attribsNamespace"] = __assign({}, node["x-attribsNamespace"])), node["x-attribsPrefix"] && (clone_1["x-attribsPrefix"] = __assign({}, node["x-attribsPrefix"])), result = clone_1;
			} else if (isCDATA2(node)) {
				var children = recursive ? cloneChildren(node.children) : [], clone_2 = new CDATA2(children);
				children.forEach(function(child) {
					return child.parent = clone_2;
				}), result = clone_2;
			} else if (isDocument(node)) {
				var children = recursive ? cloneChildren(node.children) : [], clone_3 = new Document(children);
				children.forEach(function(child) {
					return child.parent = clone_3;
				}), node["x-mode"] && (clone_3["x-mode"] = node["x-mode"]), result = clone_3;
			} else if (isDirective(node)) {
				var instruction = new ProcessingInstruction(node.name, node.data);
				node["x-name"] != null && (instruction["x-name"] = node["x-name"], instruction["x-publicId"] = node["x-publicId"], instruction["x-systemId"] = node["x-systemId"]), result = instruction;
			} else throw new Error("Not implemented yet: ".concat(node.type));
			return result.startIndex = node.startIndex, result.endIndex = node.endIndex, node.sourceCodeLocation != null && (result.sourceCodeLocation = node.sourceCodeLocation), result;
		}
		exports2.cloneNode = cloneNode;
		function cloneChildren(childs) {
			for (var children = childs.map(function(child) {
				return cloneNode(child, !0);
			}), i = 1; i < children.length; i++) children[i].prev = children[i - 1], children[i - 1].next = children[i];
			return children;
		}
	} });
	var require_lib2 = __commonJS({ "node_modules/domhandler/lib/index.js"(exports2) {
		"use strict";
		var __createBinding = exports2 && exports2.__createBinding || (Object.create ? (function(o, m, k, k2) {
			k2 === void 0 && (k2 = k);
			var desc = Object.getOwnPropertyDescriptor(m, k);
			(!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) && (desc = {
				enumerable: !0,
				get: function() {
					return m[k];
				}
			}), Object.defineProperty(o, k2, desc);
		}) : (function(o, m, k, k2) {
			k2 === void 0 && (k2 = k), o[k2] = m[k];
		})), __exportStar = exports2 && exports2.__exportStar || function(m, exports3) {
			for (var p in m) p !== "default" && !Object.prototype.hasOwnProperty.call(exports3, p) && __createBinding(exports3, m, p);
		};
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.DomHandler = void 0;
		var domelementtype_1 = require_lib(), node_js_1 = require_node();
		__exportStar(require_node(), exports2);
		var defaultOpts = {
			withStartIndices: !1,
			withEndIndices: !1,
			xmlMode: !1
		}, DomHandler = (function() {
			function DomHandler2(callback, options, elementCB) {
				this.dom = [], this.root = new node_js_1.Document(this.dom), this.done = !1, this.tagStack = [this.root], this.lastNode = null, this.parser = null, typeof options == "function" && (elementCB = options, options = defaultOpts), typeof callback == "object" && (options = callback, callback = void 0), this.callback = callback ?? null, this.options = options ?? defaultOpts, this.elementCB = elementCB ?? null;
			}
			return DomHandler2.prototype.onparserinit = function(parser) {
				this.parser = parser;
			}, DomHandler2.prototype.onreset = function() {
				this.dom = [], this.root = new node_js_1.Document(this.dom), this.done = !1, this.tagStack = [this.root], this.lastNode = null, this.parser = null;
			}, DomHandler2.prototype.onend = function() {
				this.done || (this.done = !0, this.parser = null, this.handleCallback(null));
			}, DomHandler2.prototype.onerror = function(error) {
				this.handleCallback(error);
			}, DomHandler2.prototype.onclosetag = function() {
				this.lastNode = null;
				var elem = this.tagStack.pop();
				this.options.withEndIndices && (elem.endIndex = this.parser.endIndex), this.elementCB && this.elementCB(elem);
			}, DomHandler2.prototype.onopentag = function(name, attribs) {
				var type = this.options.xmlMode ? domelementtype_1.ElementType.Tag : void 0, element = new node_js_1.Element(name, attribs, void 0, type);
				this.addNode(element), this.tagStack.push(element);
			}, DomHandler2.prototype.ontext = function(data) {
				var lastNode = this.lastNode;
				if (lastNode && lastNode.type === domelementtype_1.ElementType.Text) lastNode.data += data, this.options.withEndIndices && (lastNode.endIndex = this.parser.endIndex);
				else {
					var node = new node_js_1.Text(data);
					this.addNode(node), this.lastNode = node;
				}
			}, DomHandler2.prototype.oncomment = function(data) {
				if (this.lastNode && this.lastNode.type === domelementtype_1.ElementType.Comment) {
					this.lastNode.data += data;
					return;
				}
				var node = new node_js_1.Comment(data);
				this.addNode(node), this.lastNode = node;
			}, DomHandler2.prototype.oncommentend = function() {
				this.lastNode = null;
			}, DomHandler2.prototype.oncdatastart = function() {
				var text = new node_js_1.Text(""), node = new node_js_1.CDATA([text]);
				this.addNode(node), text.parent = node, this.lastNode = text;
			}, DomHandler2.prototype.oncdataend = function() {
				this.lastNode = null;
			}, DomHandler2.prototype.onprocessinginstruction = function(name, data) {
				var node = new node_js_1.ProcessingInstruction(name, data);
				this.addNode(node);
			}, DomHandler2.prototype.handleCallback = function(error) {
				if (typeof this.callback == "function") this.callback(error, this.dom);
				else if (error) throw error;
			}, DomHandler2.prototype.addNode = function(node) {
				var parent = this.tagStack[this.tagStack.length - 1], previousSibling = parent.children[parent.children.length - 1];
				this.options.withStartIndices && (node.startIndex = this.parser.startIndex), this.options.withEndIndices && (node.endIndex = this.parser.endIndex), parent.children.push(node), previousSibling && (node.prev = previousSibling, previousSibling.next = node), node.parent = parent, this.lastNode = null;
			}, DomHandler2;
		})();
		exports2.DomHandler = DomHandler;
		exports2.default = DomHandler;
	} });
	var require_leac = __commonJS({ "node_modules/leac/lib/leac.cjs"(exports2) {
		"use strict";
		var linebreaksRe = /\n/g;
		function createPositionQuery(str) {
			let offsets = [...str.matchAll(linebreaksRe)].map((m) => m.index || 0);
			offsets.unshift(-1);
			let lineIndex = 1;
			return (offset) => {
				for (; lineIndex > 1 && offset < offsets[lineIndex - 1];) lineIndex--;
				for (; lineIndex < offsets.length && offset > offsets[lineIndex];) lineIndex++;
				return {
					line: lineIndex,
					column: offset - offsets[lineIndex - 1]
				};
			};
		}
		function toUnifiedRule(r, i) {
			return {
				name: r.name,
				discard: r.discard,
				push: r.push,
				pop: r.pop,
				regex: toRegExp(r, i),
				replacer: isReplacementRule(r) ? toReplacer(r.regex, r.replace) : void 0
			};
		}
		function isStringRule(r) {
			return Object.prototype.hasOwnProperty.call(r, "str");
		}
		function isRegexRule(r) {
			return Object.prototype.hasOwnProperty.call(r, "regex");
		}
		function isReplacementRule(r) {
			return Object.prototype.hasOwnProperty.call(r, "replace");
		}
		function toReplacer(re, replace) {
			let replaceSearch = toNonSticky(re);
			return (match) => match.replace(replaceSearch, replace);
		}
		function toRegExp(r, i) {
			if (r.name.length === 0) throw new Error(`Rule #${i} has empty name, which is not allowed.`);
			if (isRegexRule(r)) return toSticky(r.regex);
			if (isStringRule(r)) {
				if (r.str.length === 0) throw new Error(`Rule #${i} ("${r.name}") has empty "str" property, which is not allowed.`);
				return new RegExp(escapeRegExp(r.str), "y");
			}
			return new RegExp(escapeRegExp(r.name), "y");
		}
		function escapeRegExp(str) {
			return str.replace(/[-[\]{}()*+!<=:?./\\^$|#\s,]/g, "\\$&");
		}
		function toSticky(re) {
			if (re.global) throw new Error(`Regular expression /${re.source}/${re.flags} contains the global flag, which is not allowed.`);
			return re.sticky ? re : new RegExp(re.source, re.flags + "y");
		}
		function toNonSticky(re) {
			return re.sticky ? new RegExp(re.source, re.flags.replace("y", "")) : re;
		}
		function createLexer(rules, state = "", options = {}) {
			let options1 = typeof state != "string" ? state : options, state1 = typeof state == "string" ? state : "", unifiedRules = rules.map(toUnifiedRule), isLineNumbers = !!options1.lineNumbers;
			return function(str, offset = 0) {
				let positionQuery = isLineNumbers ? createPositionQuery(str) : void 0, position = {
					line: 0,
					column: 0
				}, currentIndex = offset, tokens = [];
				loopStr: for (; currentIndex < str.length;) {
					let anyMatch = !1;
					for (let rule of unifiedRules) {
						rule.regex.lastIndex = currentIndex;
						let match = rule.regex.exec(str);
						if (match && match[0].length > 0) {
							if (rule.discard || (positionQuery && (position = positionQuery(currentIndex)), tokens.push({
								state: state1,
								name: rule.name,
								text: rule.replacer ? rule.replacer(match[0]) : match[0],
								offset: currentIndex,
								len: match[0].length,
								line: position.line,
								column: position.column
							})), currentIndex = rule.regex.lastIndex, anyMatch = !0, rule.push) {
								let r = rule.push(str, currentIndex);
								tokens.push(...r.tokens), currentIndex = r.offset;
							}
							if (rule.pop) break loopStr;
							break;
						}
					}
					if (!anyMatch) break;
				}
				return {
					tokens,
					offset: currentIndex,
					complete: str.length <= currentIndex
				};
			};
		}
		exports2.createLexer = createLexer;
	} });
	var require_util = __commonJS({ "node_modules/peberminta/lib/util/util.cjs"(exports2) {
		"use strict";
		function clamp(left, x, right) {
			return Math.max(left, Math.min(x, right));
		}
		function escapeWhitespace(str) {
			return str.replace(/(\t)|(\r)|(\n)/g, (m, t, r) => t ? "\\t" : r ? "\\r" : "\\n");
		}
		exports2.clamp = clamp;
		exports2.escapeWhitespace = escapeWhitespace;
	} });
	var require_core = __commonJS({ "node_modules/peberminta/lib/core.cjs"(exports2) {
		"use strict";
		var util_ts = require_util();
		function mapInner(r, f) {
			return r.matched ? {
				matched: !0,
				position: r.position,
				value: f(r.value, r.position)
			} : r;
		}
		function mapOuter(r, f) {
			return r.matched ? f(r) : r;
		}
		function ab(pa, pb, join) {
			return (data, i) => mapOuter(pa(data, i), (ma) => mapInner(pb(data, ma.position), (vb, j) => join(ma.value, vb, data, i, j)));
		}
		function abc(pa, pb, pc, join) {
			return (data, i) => mapOuter(pa(data, i), (ma) => mapOuter(pb(data, ma.position), (mb) => mapInner(pc(data, mb.position), (vc, j) => join(ma.value, mb.value, vc, data, i, j))));
		}
		function action(f) {
			return (data, i) => (f(data, i), {
				matched: !0,
				position: i,
				value: null
			});
		}
		function ahead(p) {
			return (data, i) => mapOuter(p(data, i), (m1) => ({
				matched: !0,
				position: i,
				value: m1.value
			}));
		}
		function all(...ps) {
			return (data, i) => {
				let result = [], position = i;
				for (let p of ps) {
					let r1 = p(data, position);
					if (r1.matched) result.push(r1.value), position = r1.position;
					else return { matched: !1 };
				}
				return {
					matched: !0,
					position,
					value: result
				};
			};
		}
		function any(data, i) {
			return i < data.tokens.length ? {
				matched: !0,
				position: i + 1,
				value: data.tokens[i]
			} : { matched: !1 };
		}
		function chain(p, f) {
			return (data, i) => mapOuter(p(data, i), (m1) => f(m1.value, data, i, m1.position)(data, m1.position));
		}
		function chainReduce(acc, f) {
			return (data, i) => {
				let loop = !0, acc1 = acc, pos = i;
				do {
					let r = f(acc1, data, pos)(data, pos);
					r.matched ? (acc1 = r.value, pos = r.position) : loop = !1;
				} while (loop);
				return {
					matched: !0,
					position: pos,
					value: acc1
				};
			};
		}
		function condition(cond, pTrue, pFalse) {
			return (data, i) => cond(data, i) ? pTrue(data, i) : pFalse(data, i);
		}
		function decide(p) {
			return (data, i) => mapOuter(p(data, i), (m1) => m1.value(data, m1.position));
		}
		function eitherOr(pa, pb) {
			return (data, i) => {
				let r1 = pa(data, i);
				return r1.matched ? r1 : pb(data, i);
			};
		}
		function emit(value) {
			return (data, i) => ({
				matched: !0,
				position: i,
				value
			});
		}
		function end(data, i) {
			return i < data.tokens.length ? { matched: !1 } : {
				matched: !0,
				position: i,
				value: !0
			};
		}
		function error(message) {
			return (data, i) => {
				throw new Error(message instanceof Function ? message(data, i) : message);
			};
		}
		function fail(data, i) {
			return { matched: !1 };
		}
		function first(...ps) {
			return (data, i) => {
				for (let p of ps) {
					let result = p(data, i);
					if (result.matched) return result;
				}
				return { matched: !1 };
			};
		}
		function map(p, mapper) {
			return (data, i) => mapInner(p(data, i), (v, j) => mapper(v, data, i, j));
		}
		function flatten1(p) {
			return map(p, (vs) => vs.flatMap((v) => v));
		}
		function flatten(...ps) {
			return flatten1(all(...ps));
		}
		function last(...ps) {
			return (data, i) => {
				for (let j = ps.length - 1; j >= 0; j--) {
					let result = ps[j](data, i);
					if (result.matched) return result;
				}
				return { matched: !1 };
			};
		}
		function left(pa, pb) {
			return ab(pa, pb, (va) => va);
		}
		function reduceLeft(acc, p, reducer) {
			return chainReduce(acc, (acc2) => map(p, (v, data, i, j) => reducer(acc2, v, data, i, j)));
		}
		function leftAssoc1(pLeft, pOper) {
			return chain(pLeft, (v0) => reduceLeft(v0, pOper, (acc, f) => f(acc)));
		}
		function leftAssoc2(pLeft, pOper, pRight) {
			return chain(pLeft, (v0) => reduceLeft(v0, ab(pOper, pRight, (f, y) => [f, y]), (acc, [f, y]) => f(acc, y)));
		}
		function longest(...ps) {
			return (data, i) => {
				let match2;
				for (let p of ps) {
					let result = p(data, i);
					result.matched && (!match2 || match2.position < result.position) && (match2 = result);
				}
				return match2 || { matched: !1 };
			};
		}
		function make(f) {
			return (data, i) => ({
				matched: !0,
				position: i,
				value: f(data, i)
			});
		}
		function takeWhile(p, test) {
			return (data, i) => {
				let values = [], success = !0;
				do {
					let r = p(data, i);
					r.matched && test(r.value, values.length + 1, data, i, r.position) ? (values.push(r.value), i = r.position) : success = !1;
				} while (success);
				return {
					matched: !0,
					position: i,
					value: values
				};
			};
		}
		function many(p) {
			return takeWhile(p, () => !0);
		}
		function many1(p) {
			return ab(p, many(p), (head, tail) => [head, ...tail]);
		}
		function mapR(p, mapper) {
			return (data, i) => mapOuter(p(data, i), (m) => mapper(m, data, i));
		}
		function middle(pa, pb, pc) {
			return abc(pa, pb, pc, (ra, rb) => rb);
		}
		function not(p) {
			return (data, i) => p(data, i).matched ? { matched: !1 } : {
				matched: !0,
				position: i,
				value: !0
			};
		}
		function option(p, def) {
			return (data, i) => {
				let r = p(data, i);
				return r.matched ? r : {
					matched: !0,
					position: i,
					value: def
				};
			};
		}
		function peek(p, f) {
			return (data, i) => {
				let r = p(data, i);
				return f(r, data, i), r;
			};
		}
		function recursive(f) {
			return function(data, i) {
				return f()(data, i);
			};
		}
		function reduceRight(p, acc, reducer) {
			return map(many(p), (vs, data, i, j) => vs.reduceRight((acc2, v) => reducer(v, acc2, data, i, j), acc));
		}
		function right(pa, pb) {
			return ab(pa, pb, (va, vb) => vb);
		}
		function rightAssoc1(pOper, pRight) {
			return ab(reduceRight(pOper, (y) => y, (f, acc) => (y) => f(acc(y))), pRight, (f, v) => f(v));
		}
		function rightAssoc2(pLeft, pOper, pRight) {
			return ab(reduceRight(ab(pLeft, pOper, (x, f) => [x, f]), (y) => y, ([x, f], acc) => (y) => f(x, acc(y))), pRight, (f, v) => f(v));
		}
		function satisfy(test) {
			return (data, i) => i < data.tokens.length && test(data.tokens[i], data, i) ? {
				matched: !0,
				position: i + 1,
				value: data.tokens[i]
			} : { matched: !1 };
		}
		function sepBy1(pValue, pSep) {
			return ab(pValue, many(right(pSep, pValue)), (head, tail) => [head, ...tail]);
		}
		function sepBy(pValue, pSep) {
			return eitherOr(sepBy1(pValue, pSep), emit([]));
		}
		function skip(...ps) {
			return map(all(...ps), () => null);
		}
		function start(data, i) {
			return i !== 0 ? { matched: !1 } : {
				matched: !0,
				position: i,
				value: !0
			};
		}
		function takeMinMax(p, min, max) {
			return (data, i) => {
				let values = [], j = i;
				for (let k = 0; k < (max ?? Infinity); k++) {
					let r = p(data, j);
					if (r.matched) values.push(r.value), j = r.position;
					else break;
				}
				return min !== void 0 && values.length < min ? { matched: !1 } : {
					matched: !0,
					position: j,
					value: values
				};
			};
		}
		function takeN(p, n) {
			return (data, i) => {
				let values = [], j = i;
				for (let k = 0; k < n; k++) {
					let r = p(data, j);
					if (r.matched) values.push(r.value), j = r.position;
					else return { matched: !1 };
				}
				return {
					matched: !0,
					position: j,
					value: values
				};
			};
		}
		function takeUntil(p, test) {
			return takeWhile(p, (value, n, data, i, j) => !test(value, n, data, i, j));
		}
		function takeUntilP(pValue, pTest) {
			return takeWhile(pValue, (value, n, data, i) => !pTest(data, i).matched);
		}
		function takeWhileP(pValue, pTest) {
			return takeWhile(pValue, (value, n, data, i) => pTest(data, i).matched);
		}
		function token(onToken, onEnd) {
			return (data, i) => {
				let position = i, value;
				return i < data.tokens.length ? (value = onToken(data.tokens[i], data, i), value !== void 0 && position++) : onEnd?.(data, i), value === void 0 ? { matched: !1 } : {
					matched: !0,
					position,
					value
				};
			};
		}
		function filter2(p, test) {
			return (data, i) => mapOuter(p(data, i), (m) => test(m.value, data, i, m.position) ? m : { matched: !1 });
		}
		function remainingTokensNumber(data, i) {
			return data.tokens.length - i;
		}
		function parserPosition(data, i, formatToken, contextTokens = 3) {
			let len = data.tokens.length, lowIndex = util_ts.clamp(0, i - contextTokens, len - contextTokens), highIndex = util_ts.clamp(contextTokens, i + 1 + contextTokens, len), tokensSlice = data.tokens.slice(lowIndex, highIndex), lines = [], indexWidth = String(highIndex - 1).length + 1;
			i < 0 && lines.push(`${String(i).padStart(indexWidth)} >>`), 0 < lowIndex && lines.push("...".padStart(indexWidth + 6));
			for (let j = 0; j < tokensSlice.length; j++) {
				let index = lowIndex + j;
				lines.push(`${String(index).padStart(indexWidth)} ${index === i ? ">" : " "} ${util_ts.escapeWhitespace(formatToken(tokensSlice[j]))}`);
			}
			return highIndex < len && lines.push("...".padStart(indexWidth + 6)), len <= i && lines.push(`${String(i).padStart(indexWidth)} >>`), lines.join(`
`);
		}
		function parse(parser, tokens, options, formatToken = JSON.stringify) {
			let data = {
				tokens,
				options
			}, result = parser(data, 0);
			if (!result.matched) throw new Error("No match");
			if (result.position < data.tokens.length) throw new Error(`Partial match. Parsing stopped at:
${parserPosition(data, result.position, formatToken)}`);
			return result.value;
		}
		function tryParse(parser, tokens, options) {
			let result = parser({
				tokens,
				options
			}, 0);
			return result.matched ? result.value : void 0;
		}
		function match(matcher, tokens, options) {
			return matcher({
				tokens,
				options
			}, 0).value;
		}
		exports2.ab = ab;
		exports2.abc = abc;
		exports2.action = action;
		exports2.ahead = ahead;
		exports2.all = all;
		exports2.and = all;
		exports2.any = any;
		exports2.between = middle;
		exports2.chain = chain;
		exports2.chainReduce = chainReduce;
		exports2.choice = first;
		exports2.condition = condition;
		exports2.decide = decide;
		exports2.discard = skip;
		exports2.eitherOr = eitherOr;
		exports2.emit = emit;
		exports2.end = end;
		exports2.eof = end;
		exports2.error = error;
		exports2.fail = fail;
		exports2.filter = filter2;
		exports2.first = first;
		exports2.flatten = flatten;
		exports2.flatten1 = flatten1;
		exports2.guard = filter2;
		exports2.last = last;
		exports2.left = left;
		exports2.leftAssoc1 = leftAssoc1;
		exports2.leftAssoc2 = leftAssoc2;
		exports2.longest = longest;
		exports2.lookAhead = ahead;
		exports2.make = make;
		exports2.many = many;
		exports2.many1 = many1;
		exports2.map = map;
		exports2.map1 = mapR;
		exports2.mapR = mapR;
		exports2.match = match;
		exports2.middle = middle;
		exports2.not = not;
		exports2.of = emit;
		exports2.option = option;
		exports2.or = first;
		exports2.otherwise = eitherOr;
		exports2.parse = parse;
		exports2.parserPosition = parserPosition;
		exports2.peek = peek;
		exports2.recursive = recursive;
		exports2.reduceLeft = reduceLeft;
		exports2.reduceRight = reduceRight;
		exports2.refine = filter2;
		exports2.remainingTokensNumber = remainingTokensNumber;
		exports2.right = right;
		exports2.rightAssoc1 = rightAssoc1;
		exports2.rightAssoc2 = rightAssoc2;
		exports2.satisfy = satisfy;
		exports2.sepBy = sepBy;
		exports2.sepBy1 = sepBy1;
		exports2.skip = skip;
		exports2.some = many1;
		exports2.start = start;
		exports2.takeMinMax = takeMinMax;
		exports2.takeN = takeN;
		exports2.takeUntil = takeUntil;
		exports2.takeUntilP = takeUntilP;
		exports2.takeWhile = takeWhile;
		exports2.takeWhileP = takeWhileP;
		exports2.token = token;
		exports2.tryParse = tryParse;
	} });
	var require_parseley = __commonJS({ "node_modules/parseley/lib/parseley.cjs"(exports2) {
		"use strict";
		var leac = require_leac(), p = require_core();
		function _interopNamespaceDefault(e) {
			var n = Object.create(null);
			return e && Object.keys(e).forEach(function(k) {
				if (k !== "default") {
					var d = Object.getOwnPropertyDescriptor(e, k);
					Object.defineProperty(n, k, d.get ? d : {
						enumerable: !0,
						get: function() {
							return e[k];
						}
					});
				}
			}), n.default = e, Object.freeze(n);
		}
		var p__namespace = _interopNamespaceDefault(p), ws = "(?:[ \\t\\r\\n\\f]*)", nl = "(?:\\n|\\r\\n|\\r|\\f)", nonascii = "[^\\x00-\\x7F]", unicode = "(?:\\\\[0-9a-f]{1,6}(?:\\r\\n|[ \\n\\r\\t\\f])?)", escape2 = "(?:\\\\[^\\n\\r\\f0-9a-f])", nmstart = `(?:[_a-z]|${nonascii}|${unicode}|${escape2})`, nmchar = `(?:[_a-z0-9-]|${nonascii}|${unicode}|${escape2})`, name = `(?:${nmchar}+)`, ident = `(?:[-]?${nmstart}${nmchar}*)`, string1 = `'([^\\n\\r\\f\\\\']|\\\\${nl}|${nonascii}|${unicode}|${escape2})*'`, string2 = `"([^\\n\\r\\f\\\\"]|\\\\${nl}|${nonascii}|${unicode}|${escape2})*"`, lexSelector = leac.createLexer([
			{
				name: "ws",
				regex: new RegExp(ws)
			},
			{
				name: "hash",
				regex: new RegExp(`#${name}`, "i")
			},
			{
				name: "ident",
				regex: new RegExp(ident, "i")
			},
			{
				name: "str1",
				regex: new RegExp(string1, "i")
			},
			{
				name: "str2",
				regex: new RegExp(string2, "i")
			},
			{ name: "*" },
			{ name: "." },
			{ name: "," },
			{ name: "[" },
			{ name: "]" },
			{ name: "=" },
			{ name: ">" },
			{ name: "|" },
			{ name: "+" },
			{ name: "~" },
			{ name: "^" },
			{ name: "$" },
			{ name: ":" },
			{ name: "(" },
			{ name: ")" }
		]), lexEscapedString = leac.createLexer([
			{
				name: "unicode",
				regex: new RegExp(unicode, "i")
			},
			{
				name: "escape",
				regex: new RegExp(escape2, "i")
			},
			{
				name: "any",
				regex: /* @__PURE__ */ new RegExp("[\\s\\S]", "i")
			}
		]);
		function sumSpec([a0, a1, a2], [b0, b1, b2]) {
			return [
				a0 + b0,
				a1 + b1,
				a2 + b2
			];
		}
		function sumAllSpec(ss) {
			return ss.reduce(sumSpec, [
				0,
				0,
				0
			]);
		}
		function maxSpec([a0, a1, a2], [b0, b1, b2]) {
			return a0 > b0 || a0 === b0 && (a1 > b1 || a1 === b1 && a2 >= b2) ? [
				a0,
				a1,
				a2
			] : [
				b0,
				b1,
				b2
			];
		}
		function maxAllSpec(ss) {
			return ss.reduce(maxSpec, [
				0,
				0,
				0
			]);
		}
		var unicodeEscapedSequence_ = p__namespace.token((t) => t.name === "unicode" ? String.fromCodePoint(parseInt(t.text.slice(1), 16)) : void 0), escapedSequence_ = p__namespace.token((t) => t.name === "escape" ? t.text.slice(1) : void 0), anyChar_ = p__namespace.token((t) => t.name === "any" ? t.text : void 0), escapedString_ = p__namespace.map(p__namespace.many(p__namespace.or(unicodeEscapedSequence_, escapedSequence_, anyChar_)), (cs) => cs.join(""));
		function unescape(escapedString) {
			return escapedString_({
				tokens: lexEscapedString(escapedString).tokens,
				options: void 0
			}, 0).value;
		}
		function literal(name2) {
			return p__namespace.token((t) => t.name === name2 ? !0 : void 0);
		}
		var whitespace_ = p__namespace.token((t) => t.name === "ws" ? null : void 0), optionalWhitespace_ = p__namespace.option(whitespace_, null);
		function optionallySpaced(parser) {
			return p__namespace.middle(optionalWhitespace_, parser, optionalWhitespace_);
		}
		var identifier_ = p__namespace.token((t) => t.name === "ident" ? unescape(t.text) : void 0), hashId_ = p__namespace.token((t) => t.name === "hash" ? unescape(t.text.slice(1)) : void 0), string_ = p__namespace.token((t) => t.name.startsWith("str") ? unescape(t.text.slice(1, -1)) : void 0), namespace_ = p__namespace.left(p__namespace.option(identifier_, ""), literal("|")), qualifiedName_ = p__namespace.eitherOr(p__namespace.ab(namespace_, identifier_, (ns, name2) => ({
			name: name2,
			namespace: ns
		})), p__namespace.map(identifier_, (name2) => ({
			name: name2,
			namespace: null
		}))), uniSelector_ = p__namespace.eitherOr(p__namespace.ab(namespace_, literal("*"), (ns) => ({
			type: "universal",
			namespace: ns,
			specificity: [
				0,
				0,
				0
			]
		})), p__namespace.map(literal("*"), () => ({
			type: "universal",
			namespace: null,
			specificity: [
				0,
				0,
				0
			]
		}))), tagSelector_ = p__namespace.map(qualifiedName_, ({ name: name2, namespace }) => ({
			type: "tag",
			name: name2,
			namespace,
			specificity: [
				0,
				0,
				1
			]
		})), classSelector_ = p__namespace.ab(literal("."), identifier_, (_fullstop, name2) => ({
			type: "class",
			name: name2,
			specificity: [
				0,
				1,
				0
			]
		})), idSelector_ = p__namespace.map(hashId_, (name2) => ({
			type: "id",
			name: name2,
			specificity: [
				1,
				0,
				0
			]
		})), attrModifier_ = p__namespace.token((t) => {
			if (t.name === "ident") {
				if (t.text === "i" || t.text === "I") return "i";
				if (t.text === "s" || t.text === "S") return "s";
			}
		}), attrValue_ = p__namespace.eitherOr(p__namespace.ab(string_, p__namespace.option(p__namespace.right(optionalWhitespace_, attrModifier_), null), (v, mod) => ({
			value: v,
			modifier: mod
		})), p__namespace.ab(identifier_, p__namespace.option(p__namespace.right(whitespace_, attrModifier_), null), (v, mod) => ({
			value: v,
			modifier: mod
		}))), attrMatcher_ = p__namespace.choice(p__namespace.map(literal("="), () => "="), p__namespace.ab(literal("~"), literal("="), () => "~="), p__namespace.ab(literal("|"), literal("="), () => "|="), p__namespace.ab(literal("^"), literal("="), () => "^="), p__namespace.ab(literal("$"), literal("="), () => "$="), p__namespace.ab(literal("*"), literal("="), () => "*=")), attrPresenceSelector_ = p__namespace.abc(literal("["), optionallySpaced(qualifiedName_), literal("]"), (_lbr, { name: name2, namespace }) => ({
			type: "attrPresence",
			name: name2,
			namespace,
			specificity: [
				0,
				1,
				0
			]
		})), attrValueSelector_ = p__namespace.middle(literal("["), p__namespace.abc(optionallySpaced(qualifiedName_), attrMatcher_, optionallySpaced(attrValue_), ({ name: name2, namespace }, matcher, { value, modifier }) => ({
			type: "attrValue",
			name: name2,
			namespace,
			matcher,
			value,
			modifier,
			specificity: [
				0,
				1,
				0
			]
		})), literal("]")), pseudoClassSelector_ = p__namespace.abc(literal(":"), identifier_, p__namespace.not(p__namespace.ahead(literal("("))), (_fullstop, name2) => ({
			type: "pc",
			name: name2,
			specificity: [
				0,
				1,
				0
			]
		}));
		function pcLiteral(name2) {
			return p__namespace.filter(identifier_, (id) => id.toLowerCase() === name2.toLowerCase());
		}
		function fpcBase(name2, contentParser, contentDesc) {
			return p__namespace.abc(p__namespace.middle(literal(":"), pcLiteral(name2), p__namespace.eitherOr(literal("("), p__namespace.error(`Expected opening parenthesis in :${name2}()`))), p__namespace.eitherOr(optionallySpaced(contentParser), p__namespace.error(`Expected ${contentDesc} in :${name2}()`)), p__namespace.eitherOr(literal(")"), p__namespace.error(`Expected closing parenthesis in :${name2}()`)), (name3, content) => ({
				name: name3,
				content
			}));
		}
		var isSelector_ = p__namespace.map(fpcBase("is", p__namespace.recursive(() => listSelector_), "selector list"), (v) => ({
			type: "fpc:is",
			name: v.name,
			list: v.content.list,
			specificity: maxAllSpec(v.content.list.map((s) => s.specificity))
		})), whereSelector_ = p__namespace.map(fpcBase("where", p__namespace.recursive(() => listSelector_), "selector list"), (v) => ({
			type: "fpc:where",
			name: v.name,
			list: v.content.list,
			specificity: [
				0,
				0,
				0
			]
		})), notSelector_ = p__namespace.map(fpcBase("not", p__namespace.recursive(() => listSelector_), "selector list"), (v) => ({
			type: "fpc:not",
			name: v.name,
			list: v.content.list,
			specificity: maxAllSpec(v.content.list.map((s) => s.specificity))
		})), functionalPseudoClassSelector_ = p__namespace.or(isSelector_, whereSelector_, notSelector_), attrSelector_ = p__namespace.eitherOr(attrPresenceSelector_, attrValueSelector_), typeSelector_ = p__namespace.eitherOr(uniSelector_, tagSelector_), subclassSelector_ = p__namespace.choice(idSelector_, classSelector_, attrSelector_, functionalPseudoClassSelector_, pseudoClassSelector_), compoundSelector_ = p__namespace.map(p__namespace.eitherOr(p__namespace.flatten(typeSelector_, p__namespace.many(subclassSelector_)), p__namespace.many1(subclassSelector_)), (ss) => ({
			type: "compound",
			list: ss,
			specificity: sumAllSpec(ss.map((s) => s.specificity))
		})), combinator_ = p__namespace.choice(p__namespace.map(literal(">"), () => ">"), p__namespace.map(literal("+"), () => "+"), p__namespace.map(literal("~"), () => "~"), p__namespace.ab(literal("|"), literal("|"), () => "||")), combinatorSeparator_ = p__namespace.eitherOr(optionallySpaced(combinator_), p__namespace.map(whitespace_, () => " ")), complexSelector_ = p__namespace.leftAssoc2(compoundSelector_, p__namespace.map(combinatorSeparator_, (c) => (left, right) => ({
			type: "compound",
			list: [...right.list, {
				type: "combinator",
				combinator: c,
				left,
				specificity: left.specificity
			}],
			specificity: sumSpec(left.specificity, right.specificity)
		})), compoundSelector_), listSelector_ = p__namespace.leftAssoc2(p__namespace.map(complexSelector_, (s) => ({
			type: "list",
			list: [s]
		})), p__namespace.map(optionallySpaced(literal(",")), () => (acc, next) => ({
			type: "list",
			list: [...acc.list, next]
		})), complexSelector_);
		function parse_(parser, str) {
			if (!(typeof str == "string" || str instanceof String)) throw new Error("Expected a selector string. Actual input is not a string!");
			let lexerResult = lexSelector(str);
			if (!lexerResult.complete) throw new Error(`The input "${str}" was only partially tokenized, stopped at offset ${lexerResult.offset}!
` + prettyPrintPosition(str, lexerResult.offset));
			let result = optionallySpaced(parser)({
				tokens: lexerResult.tokens,
				options: void 0
			}, 0);
			if (!result.matched) throw new Error(`No match for "${str}" input!`);
			if (result.position < lexerResult.tokens.length) {
				let token = lexerResult.tokens[result.position];
				throw new Error(`The input "${str}" was only partially parsed, stopped at offset ${token.offset}!
` + prettyPrintPosition(str, token.offset, token.len));
			}
			return result.value;
		}
		function prettyPrintPosition(str, offset, len = 1) {
			return `${str.replace(/(\t)|(\r)|(\n)/g, (_m, t, r) => t ? "␉" : r ? "␍" : "␊")}
${"".padEnd(offset)}${"^".repeat(len)}`;
		}
		function parse(str) {
			return parse_(listSelector_, str);
		}
		function parse1(str) {
			return parse_(complexSelector_, str);
		}
		function serialize(selector) {
			if (!selector.type) throw new Error("This is not an AST node.");
			switch (selector.type) {
				case "universal": return _serNs(selector.namespace) + "*";
				case "tag": return _serNs(selector.namespace) + _serIdent(selector.name);
				case "class": return "." + _serIdent(selector.name);
				case "id": return "#" + _serIdent(selector.name);
				case "attrPresence": return `[${_serNs(selector.namespace)}${_serIdent(selector.name)}]`;
				case "attrValue": return `[${_serNs(selector.namespace)}${_serIdent(selector.name)}${selector.matcher}"${_serStr(selector.value)}"${selector.modifier ? selector.modifier : ""}]`;
				case "pc": return ":" + _serIdent(selector.name);
				case "fpc:is":
				case "fpc:where":
				case "fpc:not": return `:${_serIdent(selector.name)}(${selector.list.map(serialize).join(",")})`;
				case "combinator": return serialize(selector.left) + selector.combinator;
				case "compound": return selector.list.reduce((acc, node) => node.type === "combinator" ? serialize(node) + acc : acc + serialize(node), "");
				case "list": return selector.list.map(serialize).join(",");
			}
		}
		function _serNs(ns) {
			return ns || ns === "" ? _serIdent(ns) + "|" : "";
		}
		function _codePoint(char) {
			return `\\${char.codePointAt(0).toString(16)} `;
		}
		function _serIdent(str) {
			return str.replace(/(^[0-9])|(^-[0-9])|(^-$)|([-0-9a-zA-Z_]|[^\x00-\x7F])|(\x00)|([\x01-\x1f]|\x7f)|([\s\S])/g, (_m, d1, d2, hy, safe, nl2, ctrl, other) => d1 ? _codePoint(d1) : d2 ? "-" + _codePoint(d2.slice(1)) : hy ? "\\-" : safe || (nl2 ? "�" : ctrl ? _codePoint(ctrl) : "\\" + other));
		}
		function _serStr(str) {
			return str.replace(/(")|(\\)|(\x00)|([\x01-\x1f]|\x7f)/g, (_m, dq, bs, nl2, ctrl) => dq ? "\\\"" : bs ? "\\\\" : nl2 ? "�" : _codePoint(ctrl));
		}
		function normalize(selector, options = { mode: "html" }) {
			let isHtmlMode = (options.mode ?? "html") === "html", allowUnspecifiedCaseSensitivityForAttributes = options.allowUnspecifiedCaseSensitivityForAttributes ?? !1, attributesWithNormalizedValues = options.attributesWithNormalizedValues, attributesWithNormalizedValuesSet = attributesWithNormalizedValues?.length ? new Set(attributesWithNormalizedValues.map((a) => a.toLowerCase())) : null;
			function visit(node) {
				if (!node.type) throw new Error("This is not an AST node.");
				switch (node.type) {
					case "universal":
						isHtmlMode && node.namespace !== null && (node.namespace = node.namespace.toLowerCase());
						break;
					case "tag":
						isHtmlMode && (node.name = node.name.toLowerCase()), isHtmlMode && node.namespace !== null && (node.namespace = node.namespace.toLowerCase());
						break;
					case "attrPresence":
						isHtmlMode && (node.name = node.name.toLowerCase()), isHtmlMode && node.namespace !== null && (node.namespace = node.namespace.toLowerCase());
						break;
					case "attrValue": {
						isHtmlMode && (node.name = node.name.toLowerCase()), isHtmlMode && node.namespace !== null && (node.namespace = node.namespace.toLowerCase());
						let isCaseInsensitiveValue = node.modifier === "i" || node.modifier === null && !!attributesWithNormalizedValuesSet && attributesWithNormalizedValuesSet.has(node.name.toLowerCase());
						isCaseInsensitiveValue && (node.value = node.value.toLowerCase()), !allowUnspecifiedCaseSensitivityForAttributes && node.modifier === null && (node.modifier = isCaseInsensitiveValue ? "i" : "s");
						break;
					}
					case "pc":
						node.name = node.name.toLowerCase();
						break;
					case "fpc:is":
					case "fpc:where":
					case "fpc:not":
						node.name = node.name.toLowerCase(), node.list.forEach(visit), node.list.sort((a, b) => serialize(a) < serialize(b) ? -1 : 1);
						break;
					case "compound":
						node.list.forEach(visit), node.list.sort((a, b) => _compareSelectorPriority(_getSelectorPriority(a), _getSelectorPriority(b)));
						break;
					case "combinator":
						visit(node.left);
						break;
					case "list":
						node.list.forEach(visit), node.list.sort((a, b) => serialize(a) < serialize(b) ? -1 : 1);
						break;
				}
			}
			return visit(selector), selector;
		}
		function _getSelectorPriority(selector) {
			switch (selector.type) {
				case "universal": return [1];
				case "tag": return [1];
				case "id": return [2];
				case "class": return [3, selector.name];
				case "attrPresence": return [4, serialize(selector)];
				case "attrValue": return [5, serialize(selector)];
				case "pc": return [6, selector.name];
				case "fpc:is":
				case "fpc:where":
				case "fpc:not": return [7, serialize(selector)];
				case "combinator": return [15, serialize(selector)];
			}
		}
		function _compareSelectorPriority(a, b) {
			if (a[0] !== b[0]) return a[0] < b[0] ? -1 : 1;
			let aStr = a[1], bStr = b[1];
			return aStr === bStr ? 0 : aStr === void 0 ? -1 : bStr === void 0 ? 1 : aStr < bStr ? -1 : 1;
		}
		function compareSelectors(a, b) {
			return compareSpecificity(a.specificity, b.specificity);
		}
		function compareSpecificity(a, b) {
			return a[0] !== b[0] ? a[0] < b[0] ? -1 : 1 : a[1] !== b[1] ? a[1] < b[1] ? -1 : 1 : a[2] < b[2] ? -1 : a[2] > b[2] ? 1 : 0;
		}
		exports2.compareSelectors = compareSelectors;
		exports2.compareSpecificity = compareSpecificity;
		exports2.normalize = normalize;
		exports2.parse = parse;
		exports2.parse1 = parse1;
		exports2.serialize = serialize;
	} });
	var require_selderee = __commonJS({ "node_modules/selderee/lib/selderee.cjs"(exports2) {
		"use strict";
		var parseley = require_parseley();
		function _interopNamespaceDefault(e) {
			var n = Object.create(null);
			return e && Object.keys(e).forEach(function(k) {
				if (k !== "default") {
					var d = Object.getOwnPropertyDescriptor(e, k);
					Object.defineProperty(n, k, d.get ? d : {
						enumerable: !0,
						get: function() {
							return e[k];
						}
					});
				}
			}), n.default = e, Object.freeze(n);
		}
		var parseley__namespace = _interopNamespaceDefault(parseley), Ast$1 = Object.freeze({ __proto__: null }), Types$1 = Object.freeze({ __proto__: null });
		function treeify(nodes) {
			return `\u25BD
` + treeifyArray(nodes, thinLines);
		}
		var thinLines = [["├─", "│ "], ["└─", "  "]], heavyLines = [["┠─", "┃ "], ["┖─", "  "]], doubleLines = [["╟─", "║ "], ["╙─", "  "]];
		function treeifyArray(nodes, tpl = heavyLines) {
			return prefixItems(tpl, nodes.map((n) => treeifyNode(n)));
		}
		function treeifyNode(node) {
			switch (node.type) {
				case "terminal": {
					let vctr = node.valueContainer;
					return `\u25C1 #${vctr.index} ${JSON.stringify(vctr.specificity)} ${vctr.value}`;
				}
				case "tagName": return `\u25FB Tag name
${treeifyArray(node.variants, doubleLines)}`;
				case "attrValue": return `\u25A3 Attr value: ${node.name}
${treeifyArray(node.matchers, doubleLines)}`;
				case "attrPresence": return `\u25E8 Attr presence: ${node.name}
${treeifyArray(node.cont)}`;
				case "pseudoClass": return `\u25EA Pseudo-class: ${node.name}
${treeifyArray(node.cont)}`;
				case "pushElement": return `\u25C9 Push element: ${node.combinator}
${treeifyArray(node.cont, thinLines)}`;
				case "popElement": return `\u25CC Pop element
${treeifyArray(node.cont, thinLines)}`;
				case "variant": return `\u25C7 = ${node.value}
${treeifyArray(node.cont)}`;
				case "matcher": return `\u25C8 ${node.matcher} "${node.value}"${node.modifier || ""}
${treeifyArray(node.cont)}`;
			}
		}
		function prefixItems(tpl, items) {
			return items.map((item, i, { length }) => prefixItem(tpl, item, i === length - 1)).join(`
`);
		}
		function prefixItem(tpl, item, tail = !0) {
			let tpl1 = tpl[tail ? 1 : 0];
			return tpl1[0] + item.split(`
`).join(`
` + tpl1[1]);
		}
		var TreeifyBuilder = Object.freeze({
			__proto__: null,
			treeify
		}), DecisionTree = class {
			branches;
			constructor(input, options = {}) {
				this.branches = weave(toAstTerminalPairs(input, options));
			}
			build(builder) {
				return builder(this.branches);
			}
		};
		function toAstTerminalPairs(array, options) {
			let len = array.length, results = new Array(len);
			for (let i = 0; i < len; i++) {
				let [selectorString, val] = array[i], ast = parseley__namespace.parse1(selectorString);
				reduceSelectorVariants(ast), parseley__namespace.normalize(ast, {
					mode: "html",
					attributesWithNormalizedValues: options.attributesWithNormalizedValues ?? [],
					allowUnspecifiedCaseSensitivityForAttributes: !1
				}), results[i] = {
					ast,
					terminal: {
						type: "terminal",
						valueContainer: {
							index: i,
							value: val,
							specificity: ast.specificity
						}
					}
				};
			}
			return results;
		}
		function reduceSelectorVariants(ast) {
			let newList = [];
			ast.list.forEach((sel) => {
				switch (sel.type) {
					case "class":
						newList.push({
							matcher: "~=",
							modifier: null,
							name: "class",
							namespace: null,
							specificity: sel.specificity,
							type: "attrValue",
							value: sel.name
						});
						break;
					case "id":
						newList.push({
							matcher: "=",
							modifier: null,
							name: "id",
							namespace: null,
							specificity: [
								0,
								1,
								0
							],
							type: "attrValue",
							value: sel.name
						});
						break;
					case "combinator":
						reduceSelectorVariants(sel.left), newList.push(sel);
						break;
					case "universal": break;
					default:
						newList.push(sel);
						break;
				}
			}), ast.list = newList;
		}
		function weave(items) {
			let branches = [];
			for (; items.length;) {
				let topKind = findTopKey(items, (_sel) => !0, getSelectorKind), { matches, nonMatches, empty } = breakByKind(items, topKind);
				items = nonMatches, matches.length && branches.push(branchOfKind(topKind, matches)), empty.length && branches.push(...terminate(empty));
			}
			return branches;
		}
		function terminate(items) {
			let results = [];
			for (let item of items) {
				let terminal = item.terminal;
				if (terminal.type === "terminal") results.push(terminal);
				else {
					let { matches, rest } = partition(terminal.cont, (node) => node.type === "terminal");
					matches.forEach((node) => results.push(node)), rest.length && (terminal.cont = rest, results.push(terminal));
				}
			}
			return results;
		}
		function breakByKind(items, selectedKind) {
			let matches = [], nonMatches = [], empty = [];
			for (let item of items) {
				let simpleSelectors = item.ast.list;
				simpleSelectors.length ? (simpleSelectors.some((node) => getSelectorKind(node) === selectedKind) ? matches : nonMatches).push(item) : empty.push(item);
			}
			return {
				matches,
				nonMatches,
				empty
			};
		}
		function getSelectorKind(sel) {
			switch (sel.type) {
				case "attrPresence": return `attrPresence ${sel.name}`;
				case "attrValue": return `attrValue ${sel.name}`;
				case "pc": return `pc ${sel.name}`;
				case "combinator": return `combinator ${sel.combinator}`;
				default: return sel.type;
			}
		}
		function branchOfKind(kind, items) {
			if (kind === "tag") return tagNameBranch(items);
			if (kind.startsWith("attrValue ")) return attrValueBranch(kind.substring(10), items);
			if (kind.startsWith("attrPresence ")) return attrPresenceBranch(kind.substring(13), items);
			if (kind.startsWith("pc ")) return pseudoClassBranch(kind.substring(3), items);
			if (kind === "combinator >") return combinatorBranch(">", items);
			if (kind === "combinator +") return combinatorBranch("+", items);
			throw new Error(`Unsupported selector kind: ${kind}`);
		}
		function tagNameBranch(items) {
			let groups = spliceAndGroup(items, (x) => x.type === "tag", (x) => x.name);
			return {
				type: "tagName",
				variants: Object.entries(groups).map(([name, group]) => ({
					type: "variant",
					value: name,
					cont: weave(group.items)
				}))
			};
		}
		function attrPresenceBranch(name, items) {
			for (let item of items) spliceSimpleSelector(item, (x) => x.type === "attrPresence" && x.name === name);
			return {
				type: "attrPresence",
				name,
				cont: weave(items)
			};
		}
		function attrValueBranch(name, items) {
			let groups = spliceAndGroup(items, (x) => x.type === "attrValue" && x.name === name, (x) => `${x.matcher} ${x.modifier || ""} ${x.value}`), matchers = [];
			for (let group of Object.values(groups)) {
				let sel = group.oneSimpleSelector;
				matchers.push({
					type: "matcher",
					matcher: sel.matcher,
					modifier: sel.modifier,
					value: sel.value,
					predicate: getAttrValuePredicate(sel),
					cont: weave(group.items)
				});
			}
			return {
				type: "attrValue",
				name,
				matchers
			};
		}
		function getAttrValuePredicate(sel) {
			if (sel.modifier === "i") {
				let expected = sel.value.toLowerCase();
				switch (sel.matcher) {
					case "=": return (actual) => expected === actual.toLowerCase();
					case "~=": return (actual) => actual.toLowerCase().split(/[ \t]+/).includes(expected);
					case "^=": return (actual) => actual.toLowerCase().startsWith(expected);
					case "$=": return (actual) => actual.toLowerCase().endsWith(expected);
					case "*=": return (actual) => actual.toLowerCase().includes(expected);
					case "|=": return (actual) => {
						let lower = actual.toLowerCase();
						return expected === lower || lower.startsWith(expected) && lower[expected.length] === "-";
					};
				}
			} else {
				let expected = sel.value;
				switch (sel.matcher) {
					case "=": return (actual) => expected === actual;
					case "~=": return (actual) => actual.split(/[ \t]+/).includes(expected);
					case "^=": return (actual) => actual.startsWith(expected);
					case "$=": return (actual) => actual.endsWith(expected);
					case "*=": return (actual) => actual.includes(expected);
					case "|=": return (actual) => expected === actual || actual.startsWith(expected) && actual[expected.length] === "-";
				}
			}
		}
		function pseudoClassBranch(name, items) {
			if (name !== "empty" && name !== "only-child" && name !== "first-child" && name !== "last-child" && name !== "any-link") throw new Error(`Unsupported pseudo-class: :${name}`);
			for (let item of items) spliceSimpleSelector(item, (x) => x.type === "pc" && x.name === name);
			return {
				type: "pseudoClass",
				name,
				cont: weave(items)
			};
		}
		function combinatorBranch(combinator, items) {
			let groups = spliceAndGroup(items, (x) => x.type === "combinator" && x.combinator === combinator, (x) => parseley__namespace.serialize(x.left)), leftItems = [];
			for (let group of Object.values(groups)) {
				let rightCont = weave(group.items), leftAst = group.oneSimpleSelector.left;
				leftItems.push({
					ast: leftAst,
					terminal: {
						type: "popElement",
						cont: rightCont
					}
				});
			}
			return {
				type: "pushElement",
				combinator,
				cont: weave(leftItems)
			};
		}
		function spliceAndGroup(items, predicate, keyCallback) {
			let groups = {};
			for (; items.length;) {
				let bestKey = findTopKey(items, predicate, keyCallback), bestKeyPredicate = (sel) => predicate(sel) && keyCallback(sel) === bestKey, hasBestKeyPredicate = (item) => item.ast.list.some(bestKeyPredicate), { matches, rest } = partition(items, hasBestKeyPredicate), oneSimpleSelector = null;
				for (let item of matches) {
					let splicedNode = spliceSimpleSelector(item, bestKeyPredicate);
					oneSimpleSelector || (oneSimpleSelector = splicedNode);
				}
				if (oneSimpleSelector == null) throw new Error("No simple selector is found.");
				groups[bestKey] = {
					oneSimpleSelector,
					items: matches
				}, items = rest;
			}
			return groups;
		}
		function spliceSimpleSelector(item, predicate) {
			let simpleSelectors = item.ast.list, matches = new Array(simpleSelectors.length), firstIndex = -1;
			for (let i = simpleSelectors.length; i-- > 0;) predicate(simpleSelectors[i]) && (matches[i] = !0, firstIndex = i);
			if (firstIndex == -1) throw new Error("Couldn't find the required simple selector.");
			let result = simpleSelectors[firstIndex];
			return item.ast.list = simpleSelectors.filter((_, i) => !matches[i]), result;
		}
		function findTopKey(items, predicate, keyCallback) {
			let candidates = {};
			for (let item of items) {
				let candidates1 = {};
				for (let node of item.ast.list.filter(predicate)) candidates1[keyCallback(node)] = !0;
				for (let key of Object.keys(candidates1)) candidates[key] ? candidates[key]++ : candidates[key] = 1;
			}
			let topKind = "", topCounter = 0;
			for (let entry of Object.entries(candidates)) entry[1] > topCounter && (topKind = entry[0], topCounter = entry[1]);
			return topKind;
		}
		function partition(src, predicate) {
			let matches = [], rest = [];
			for (let x of src) predicate(x) ? matches.push(x) : rest.push(x);
			return {
				matches,
				rest
			};
		}
		var Picker = class {
			f;
			constructor(f) {
				this.f = f;
			}
			pickAll(el) {
				return this.f(el);
			}
			pick1(el, preferFirst = !1) {
				let results = this.f(el), len = results.length;
				if (len === 0) return null;
				if (len === 1) return results[0].value;
				let comparator = preferFirst ? comparatorPreferFirst : comparatorPreferLast, result = results[0];
				for (let i = 1; i < len; i++) {
					let next = results[i];
					comparator(result, next) && (result = next);
				}
				return result.value;
			}
		};
		function comparatorPreferFirst(acc, next) {
			let diff = parseley.compareSpecificity(next.specificity, acc.specificity);
			return diff > 0 || diff === 0 && next.index < acc.index;
		}
		function comparatorPreferLast(acc, next) {
			let diff = parseley.compareSpecificity(next.specificity, acc.specificity);
			return diff > 0 || diff === 0 && next.index > acc.index;
		}
		exports2.Ast = Ast$1;
		exports2.DecisionTree = DecisionTree;
		exports2.Picker = Picker;
		exports2.Treeify = TreeifyBuilder;
		exports2.Types = Types$1;
	} });
	var require_hp2_builder = __commonJS({ "node_modules/@selderee/plugin-htmlparser2/lib/hp2-builder.cjs"(exports2) {
		"use strict";
		var domhandler = require_lib2(), domelementtype = require_lib(), selderee = require_selderee();
		function hp2Builder(nodes) {
			return new selderee.Picker(handleArray(nodes));
		}
		function handleArray(nodes) {
			let matchers = nodes.map(handleNode);
			return (el, ...tail) => matchers.flatMap((m) => m(el, ...tail));
		}
		function handleNode(node) {
			switch (node.type) {
				case "terminal": {
					let result = [node.valueContainer];
					return () => result;
				}
				case "tagName": return handleTagName(node);
				case "attrValue": return handleAttrValueName(node);
				case "attrPresence": return handleAttrPresenceName(node);
				case "pseudoClass": return handlePseudoClassNode(node);
				case "pushElement": return handlePushElementNode(node);
				case "popElement": return handlePopElementNode(node);
			}
		}
		function handleTagName(node) {
			let variants = {};
			for (let variant of node.variants) variants[variant.value] = handleArray(variant.cont);
			return (el, ...tail) => {
				let continuation = variants[el.name];
				return continuation ? continuation(el, ...tail) : [];
			};
		}
		function handleAttrPresenceName(node) {
			let attrName = node.name, continuation = handleArray(node.cont);
			return (el, ...tail) => Object.prototype.hasOwnProperty.call(el.attribs, attrName) ? continuation(el, ...tail) : [];
		}
		function handleAttrValueName(node) {
			let callbacks = [];
			for (let matcher of node.matchers) {
				let predicate = matcher.predicate, continuation = handleArray(matcher.cont);
				callbacks.push((attr, el, ...tail) => predicate(attr) ? continuation(el, ...tail) : []);
			}
			let attrName = node.name;
			return (el, ...tail) => {
				let attr = el.attribs[attrName];
				return attr || attr === "" ? callbacks.flatMap((cb) => cb(attr, el, ...tail)) : [];
			};
		}
		function handlePseudoClassNode(node) {
			let continuation = handleArray(node.cont), predicate = pseudoClassPredicates[node.name];
			if (!predicate) throw new Error(`Unsupported pseudo-class: :${node.name}`);
			return (el, ...tail) => predicate(el) ? continuation(el, ...tail) : [];
		}
		var pseudoClassPredicates = {
			empty: isEmptyElement,
			"only-child": isOnlyChildElement,
			"first-child": isFirstChildElement,
			"last-child": isLastChildElement,
			"any-link": isAnyLinkElement
		};
		function isEmptyElement(el) {
			for (let child of el.children) if (domhandler.isTag(child) || child.type === domelementtype.ElementType.Text || child.type === domelementtype.ElementType.CDATA) return !1;
			return !0;
		}
		function isOnlyChildElement(el) {
			return getPrecedingElement(el) === null && getFollowingElement(el) === null;
		}
		function isFirstChildElement(el) {
			return getPrecedingElement(el) === null;
		}
		function isLastChildElement(el) {
			return getFollowingElement(el) === null;
		}
		function isAnyLinkElement(el) {
			return (el.name === "a" || el.name === "area") && Object.prototype.hasOwnProperty.call(el.attribs, "href");
		}
		function handlePushElementNode(node) {
			let continuation = handleArray(node.cont), leftElementGetter = node.combinator === "+" ? getPrecedingElement : getParentElement;
			return (el, ...tail) => {
				let next = leftElementGetter(el);
				return next === null ? [] : continuation(next, el, ...tail);
			};
		}
		var getPrecedingElement = (el) => {
			let prev = el.prev;
			return prev === null ? null : domhandler.isTag(prev) ? prev : getPrecedingElement(prev);
		}, getFollowingElement = (el) => {
			let next = el.next;
			return next === null ? null : domhandler.isTag(next) ? next : getFollowingElement(next);
		}, getParentElement = (el) => {
			let parent = el.parent;
			return parent && domhandler.isTag(parent) ? parent : null;
		};
		function handlePopElementNode(node) {
			let continuation = handleArray(node.cont);
			return (_el, next, ...tail) => continuation(next, ...tail);
		}
		exports2.hp2Builder = hp2Builder;
	} });
	var require_decode_codepoint = __commonJS({ "node_modules/htmlparser2/node_modules/entities/dist/commonjs/decode-codepoint.js"(exports2) {
		"use strict";
		var _a;
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.fromCodePoint = void 0;
		exports2.replaceCodePoint = replaceCodePoint2;
		exports2.decodeCodePoint = decodeCodePoint;
		var decodeMap = /* @__PURE__ */ new Map([
			[0, 65533],
			[128, 8364],
			[130, 8218],
			[131, 402],
			[132, 8222],
			[133, 8230],
			[134, 8224],
			[135, 8225],
			[136, 710],
			[137, 8240],
			[138, 352],
			[139, 8249],
			[140, 338],
			[142, 381],
			[145, 8216],
			[146, 8217],
			[147, 8220],
			[148, 8221],
			[149, 8226],
			[150, 8211],
			[151, 8212],
			[152, 732],
			[153, 8482],
			[154, 353],
			[155, 8250],
			[156, 339],
			[158, 382],
			[159, 376]
		]);
		exports2.fromCodePoint = (_a = String.fromCodePoint) !== null && _a !== void 0 ? _a : ((codePoint) => {
			let output = "";
			return codePoint > 65535 && (codePoint -= 65536, output += String.fromCharCode(codePoint >>> 10 & 1023 | 55296), codePoint = 56320 | codePoint & 1023), output += String.fromCharCode(codePoint), output;
		});
		function replaceCodePoint2(codePoint) {
			var _a2;
			return codePoint >= 55296 && codePoint <= 57343 || codePoint > 1114111 ? 65533 : (_a2 = decodeMap.get(codePoint)) !== null && _a2 !== void 0 ? _a2 : codePoint;
		}
		function decodeCodePoint(codePoint) {
			return (0, exports2.fromCodePoint)(replaceCodePoint2(codePoint));
		}
	} });
	var require_decode_shared = __commonJS({ "node_modules/htmlparser2/node_modules/entities/dist/commonjs/internal/decode-shared.js"(exports2) {
		"use strict";
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.decodeBase64 = decodeBase64;
		function decodeBase64(input) {
			let binary = typeof atob == "function" ? atob(input) : typeof Buffer.from == "function" ? Buffer.from(input, "base64").toString("binary") : new Buffer(input, "base64").toString("binary"), evenLength = binary.length & -2, out = new Uint16Array(evenLength / 2);
			for (let index = 0, outIndex = 0; index < evenLength; index += 2) {
				let lo = binary.charCodeAt(index), hi = binary.charCodeAt(index + 1);
				out[outIndex++] = lo | hi << 8;
			}
			return out;
		}
	} });
	var require_decode_data_html = __commonJS({ "node_modules/htmlparser2/node_modules/entities/dist/commonjs/generated/decode-data-html.js"(exports2) {
		"use strict";
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.htmlDecodeTree = void 0;
		exports2.htmlDecodeTree = (0, require_decode_shared().decodeBase64)("QR08ALkAAgH6AYsDNQR2BO0EPgXZBQEGLAbdBxMISQrvCmQLfQurDKQNLw4fD4YPpA+6D/IPAAAAAAAAAAAAAAAAKhBMEY8TmxUWF2EYLBkxGuAa3RsJHDscWR8YIC8jSCSIJcMl6ie3Ku8rEC0CLjoupS7kLgAIRU1hYmNmZ2xtbm9wcnN0dVQAWgBeAGUAaQBzAHcAfgCBAIQAhwCSAJoAoACsALMAbABpAGcAO4DGAMZAUAA7gCYAJkBjAHUAdABlADuAwQDBQHIiZXZlAAJhAAFpeW0AcgByAGMAO4DCAMJAEGRyAADgNdgE3XIAYQB2AGUAO4DAAMBA8CFoYZFj4SFjcgBhZAAAoFMqAAFncIsAjgBvAG4ABGFmAADgNdg43fAlbHlGdW5jdGlvbgCgYSBpAG4AZwA7gMUAxUAAAWNzpACoAHIAAOA12Jzc6SFnbgCgVCJpAGwAZABlADuAwwDDQG0AbAA7gMQAxEAABGFjZWZvcnN1xQDYANoA7QDxAPYA+QD8AAABY3LJAM8AayNzbGFzaAAAoBYidgHTANUAAKDnKmUAZAAAoAYjeQARZIABY3J0AOAA5QDrAGEidXNlAACgNSLuI291bGxpcwCgLCFhAJJjcgAA4DXYBd1wAGYAAOA12Dnd5SF2ZdhiYwDyAOoAbSJwZXEAAKBOIgAHSE9hY2RlZmhpbG9yc3UXARoBHwE6AVIBVQFiAWQBZgGCAakB6QHtAfIBYwB5ACdkUABZADuAqQCpQIABY3B5ACUBKAE1AfUhdGUGYWmg0iJ0KGFsRGlmZmVyZW50aWFsRAAAoEUhbCJleXMAAKAtIQACYWVpb0EBRAFKAU0B8iFvbgxhZABpAGwAO4DHAMdAcgBjAAhhbiJpbnQAAKAwIm8AdAAKYQABZG5ZAV0BaSJsbGEAuGB0I2VyRG90ALdg8gA5AWkAp2NyImNsZQAAAkRNUFRwAXQBeQF9AW8AdAAAoJkiaSJudXMAAKCWIuwhdXMAoJUiaSJtZXMAAKCXIm8AAAFjc4cBlAFrKndpc2VDb250b3VySW50ZWdyYWwAAKAyImUjQ3VybHkAAAFEUZwBpAFvJXVibGVRdW90ZQAAoB0gdSJvdGUAAKAZIAACbG5wdbABtgHNAdgBbwBuAGWgNyIAoHQqgAFnaXQAvAHBAcUB8iJ1ZW50AKBhIm4AdAAAoC8i7yV1ckludGVncmFsAKAuIgABZnLRAdMBAKACIe8iZHVjdACgECJuLnRlckNsb2Nrd2lzZUNvbnRvdXJJbnRlZ3JhbAAAoDMi7yFzcwCgLypjAHIAAOA12J7ccABDoNMiYQBwAACgTSKABURKU1phY2VmaW9zAAsCEgIVAhgCGwIsAjQCOQI9AnMCfwNvoEUh9CJyYWhkAKARKWMAeQACZGMAeQAFZGMAeQAPZIABZ3JzACECJQIoAuchZXIAoCEgcgAAoKEhaAB2AACg5CoAAWF5MAIzAvIhb24OYRRkbAB0oAciYQCUY3IAAOA12AfdAAFhZkECawIAAWNtRQJnAvIjaXRpY2FsAAJBREdUUAJUAl8CYwJjInV0ZQC0YG8AdAFZAloC2WJiJGxlQWN1dGUA3WJyImF2ZQBgYGkibGRlANxi7yFuZACgxCJmJWVyZW50aWFsRAAAoEYhcAR9AgAAAAAAAIECjgIAABoDZgAA4DXYO91EoagAhQKJAm8AdAAAoNwgcSJ1YWwAAKBQIuIhbGUAA0NETFJVVpkCqAK1Au8C/wIRA28AbgB0AG8AdQByAEkAbgB0AGUAZwByAGEA7ADEAW8AdAKvAgAAAACwAqhgbiNBcnJvdwAAoNMhAAFlb7kC0AJmAHQAgAFBUlQAwQLGAs0CciJyb3cAAKDQIekkZ2h0QXJyb3cAoNQhZQDlACsCbgBnAAABTFLWAugC5SFmdAABQVLcAuECciJyb3cAAKD4J+kkZ2h0QXJyb3cAoPon6SRnaHRBcnJvdwCg+SdpImdodAAAAUFU9gL7AnIicm93AACg0iFlAGUAAKCoInAAQQIGAwAAAAALA3Iicm93AACg0SFvJHduQXJyb3cAAKDVIWUlcnRpY2FsQmFyAACgJSJuAAADQUJMUlRhJAM2AzoDWgNxA3oDciJyb3cAAKGTIUJVLAMwA2EAcgAAoBMpcCNBcnJvdwAAoPUhciJldmUAEWPlIWZ00gJDAwAASwMAAFIDaSVnaHRWZWN0b3IAAKBQKWUkZVZlY3RvcgAAoF4p5SJjdG9yQqC9IWEAcgAAoFYpaSJnaHQA1AFiAwAAaQNlJGVWZWN0b3IAAKBfKeUiY3RvckKgwSFhAHIAAKBXKWUAZQBBoKQiciJyb3cAAKCnIXIAcgBvAPcAtAIAAWN0gwOHA3IAAOA12J/c8iFvaxBhAAhOVGFjZGZnbG1vcHFzdHV4owOlA6kDsAO/A8IDxgPNA9ID8gP9AwEEFAQeBCAEJQRHAEphSAA7gNAA0EBjAHUAdABlADuAyQDJQIABYWl5ALYDuQO+A/Ihb24aYXIAYwA7gMoAykAtZG8AdAAWYXIAAOA12AjdcgBhAHYAZQA7gMgAyEDlIm1lbnQAoAgiAAFhcNYD2QNjAHIAEmF0AHkAUwLhAwAAAADpA20lYWxsU3F1YXJlAACg+yVlJ3J5U21hbGxTcXVhcmUAAKCrJQABZ3D2A/kDbwBuABhhZgAA4DXYPN3zImlsb26VY3UAAAFhaQYEDgRsAFSgdSppImxkZQAAoEIi7CNpYnJpdW0AoMwhAAFjaRgEGwRyAACgMCFtAACgcyphAJdjbQBsADuAywDLQAABaXApBC0E8yF0cwCgAyLvJG5lbnRpYWxFAKBHIYACY2Zpb3MAPQQ/BEMEXQRyBHkAJGRyAADgNdgJ3WwibGVkAFMCTAQAAAAAVARtJWFsbFNxdWFyZQAAoPwlZSdyeVNtYWxsU3F1YXJlAACgqiVwA2UEAABpBAAAAABtBGYAAOA12D3dwSFsbACgACLyI2llcnRyZgCgMSFjAPIAcQQABkpUYWJjZGZnb3JzdIgEiwSOBJMElwSkBKcEqwStBLIE5QTqBGMAeQADZDuAPgA+QO0hbWFkoJMD3GNyImV2ZQAeYYABZWl5AJ0EoASjBOQhaWwiYXIAYwAcYRNkbwB0ACBhcgAA4DXYCt0AoNkicABmAADgNdg+3eUiYXRlcgADRUZHTFNUvwTIBM8E1QTZBOAEcSJ1YWwATKBlIuUhc3MAoNsidSRsbEVxdWFsAACgZyJyI2VhdGVyAACgoirlIXNzAKB3IuwkYW50RXF1YWwAoH4qaSJsZGUAAKBzImMAcgAA4DXYotwAoGsiAARBYWNmaW9zdfkE/QQFBQgFCwUTBSIFKwVSIkRjeQAqZAABY3QBBQQFZQBrAMdiXmDpIXJjJGFyAACgDCFsJWJlcnRTcGFjZQAAoAsh8AEYBQAAGwVmAACgDSHpJXpvbnRhbExpbmUAoAAlAAFjdCYFKAXyABIF8iFvayZhbQBwAEQBMQU5BW8AdwBuAEgAdQBtAPAAAAFxInVhbAAAoE8iAAdFSk9hY2RmZ21ub3N0dVMFVgVZBVwFYwVtBXAFcwV6BZAFtgXFBckFzQVjAHkAFWTsIWlnMmFjAHkAAWRjAHUAdABlADuAzQDNQAABaXlnBWwFcgBjADuAzgDOQBhkbwB0ADBhcgAAoBEhcgBhAHYAZQA7gMwAzEAAoREhYXB/BYsFAAFjZ4MFhQVyACphaSNuYXJ5SQAAoEghbABpAGUA8wD6AvQBlQUAAKUFZaAsIgABZ3KaBZ4F8iFhbACgKyLzI2VjdGlvbgCgwiJpI3NpYmxlAAABQ1SsBbEFbyJtbWEAAKBjIGkibWVzAACgYiCAAWdwdAC8Bb8FwwVvAG4ALmFmAADgNdhA3WEAmWNjAHIAAKAQIWkibGRlAChh6wHSBQAA1QVjAHkABmRsADuAzwDPQIACY2Zvc3UA4QXpBe0F8gX9BQABaXnlBegFcgBjADRhGWRyAADgNdgN3XAAZgAA4DXYQd3jAfcFAAD7BXIAAOA12KXc8iFjeQhk6yFjeQRkgANISmFjZm9zAAwGDwYSBhUGHQYhBiYGYwB5ACVkYwB5AAxk8CFwYZpjAAFleRkGHAbkIWlsNmEaZHIAAOA12A7dcABmAADgNdhC3WMAcgAA4DXYptyABUpUYWNlZmxtb3N0AD0GQAZDBl4GawZkB2gHcAd0B80H2gdjAHkACWQ7gDwAPECAAmNtbnByAEwGTwZSBlUGWwb1IXRlOWHiIWRhm2NnAACg6ifsI2FjZXRyZgCgEiFyAACgniGAAWFleQBkBmcGagbyIW9uPWHkIWlsO2EbZAABZnNvBjQHdAAABUFDREZSVFVWYXKABp4GpAbGBssG3AYDByEHwQIqBwABbnKEBowGZyVsZUJyYWNrZXQAAKDoJ/Ihb3cAoZAhQlKTBpcGYQByAACg5CHpJGdodEFycm93AKDGIWUjaWxpbmcAAKAII28A9QGqBgAAsgZiJWxlQnJhY2tldAAAoOYnbgDUAbcGAAC+BmUkZVZlY3RvcgAAoGEp5SJjdG9yQqDDIWEAcgAAoFkpbCJvb3IAAKAKI2kiZ2h0AAABQVbSBtcGciJyb3cAAKCUIeUiY3RvcgCgTikAAWVy4AbwBmUAAKGjIkFW5gbrBnIicm93AACgpCHlImN0b3IAoFopaSNhbmdsZQBCorIi+wYAAAAA/wZhAHIAAKDPKXEidWFsAACgtCJwAIABRFRWAAoHEQcYB+8kd25WZWN0b3IAoFEpZSRlVmVjdG9yAACgYCnlImN0b3JCoL8hYQByAACgWCnlImN0b3JCoLwhYQByAACgUilpAGcAaAB0AGEAcgByAG8A9wDMAnMAAANFRkdMU1Q/B0cHTgdUB1gHXwfxJXVhbEdyZWF0ZXIAoNoidSRsbEVxdWFsAACgZiJyI2VhdGVyAACgdiLlIXNzAKChKuwkYW50RXF1YWwAoH0qaSJsZGUAAKByInIAAOA12A/dZaDYIuYjdGFycm93AKDaIWkiZG90AD9hgAFucHcAege1B7kHZwAAAkxSbHKCB5QHmwerB+UhZnQAAUFSiAeNB3Iicm93AACg9SfpJGdodEFycm93AKD3J+kkZ2h0QXJyb3cAoPYn5SFmdAABYXLcAqEHaQBnAGgAdABhAHIAcgBvAPcA5wJpAGcAaAB0AGEAcgByAG8A9wDuAmYAAOA12EPdZQByAAABTFK/B8YHZSRmdEFycm93AACgmSHpJGdodEFycm93AKCYIYABY2h0ANMH1QfXB/IAWgYAoLAh8iFva0FhAKBqIgAEYWNlZmlvc3XpB+wH7gf/BwMICQgOCBEIcAAAoAUpeQAcZAABZGzyB/kHaSR1bVNwYWNlAACgXyBsI2ludHJmAACgMyFyAADgNdgQ3e4jdXNQbHVzAKATInAAZgAA4DXYRN1jAPIA/gecY4AESmFjZWZvc3R1ACEIJAgoCDUIgQiFCDsKQApHCmMAeQAKZGMidXRlAENhgAFhZXkALggxCDQI8iFvbkdh5CFpbEVhHWSAAWdzdwA7CGEIfQjhInRpdmWAAU1UVgBECEwIWQhlJWRpdW1TcGFjZQAAoAsgaABpAAABY25SCFMIawBTAHAAYQBjAOUASwhlAHIAeQBUAGgAaQDuAFQI9CFlZAABR0xnCHUIcgBlAGEAdABlAHIARwByAGUAYQB0AGUA8gDrBGUAcwBzAEwAZQBzAPMA2wdMImluZQAKYHIAAOA12BHdAAJCbnB0jAiRCJkInAhyImVhawAAoGAgwiZyZWFraW5nU3BhY2WgYGYAAKAVIUOq7CqzCMIIzQgAAOcIGwkAAAAAAAAtCQAAbwkAAIcJAACdCcAJGQoAADQKAAFvdbYIvAjuI2dydWVudACgYiJwIkNhcAAAoG0ibyh1YmxlVmVydGljYWxCYXIAAKAmIoABbHF4ANII1wjhCOUibWVudACgCSL1IWFsVKBgImkibGRlAADgQiI4A2kic3RzAACgBCJyI2VhdGVyAACjbyJFRkdMU1T1CPoIAgkJCQ0JFQlxInVhbAAAoHEidSRsbEVxdWFsAADgZyI4A3IjZWF0ZXIAAOBrIjgD5SFzcwCgeSLsJGFudEVxdWFsAOB+KjgDaSJsZGUAAKB1IvUhbXBEASAJJwnvI3duSHVtcADgTiI4A3EidWFsAADgTyI4A2UAAAFmczEJRgn0JFRyaWFuZ2xlQqLqIj0JAAAAAEIJYQByAADgzyk4A3EidWFsAACg7CJzAICibiJFR0xTVABRCVYJXAlhCWkJcSJ1YWwAAKBwInIjZWF0ZXIAAKB4IuUhc3MA4GoiOAPsJGFudEVxdWFsAOB9KjgDaSJsZGUAAKB0IuUic3RlZAABR0x1CX8J8iZlYXRlckdyZWF0ZXIA4KIqOAPlI3NzTGVzcwDgoSo4A/IjZWNlZGVzAKGAIkVTjwmVCXEidWFsAADgryo4A+wkYW50RXF1YWwAoOAiAAFlaaAJqQl2JmVyc2VFbGVtZW50AACgDCLnJWh0VHJpYW5nbGVCousitgkAAAAAuwlhAHIAAODQKTgDcSJ1YWwAAKDtIgABcXXDCeAJdSNhcmVTdQAAAWJwywnVCfMhZXRF4I8iOANxInVhbAAAoOIi5SJyc2V0ReCQIjgDcSJ1YWwAAKDjIoABYmNwAOYJ8AkNCvMhZXRF4IIi0iBxInVhbAAAoIgi4yJlZWRzgKGBIkVTVAD6CQAKBwpxInVhbAAA4LAqOAPsJGFudEVxdWFsAKDhImkibGRlAADgfyI4A+UicnNldEXggyLSIHEidWFsAACgiSJpImxkZQCAoUEiRUZUACIKJwouCnEidWFsAACgRCJ1JGxsRXF1YWwAAKBHImkibGRlAACgSSJlJXJ0aWNhbEJhcgAAoCQiYwByAADgNdip3GkAbABkAGUAO4DRANFAnWMAB0VhY2RmZ21vcHJzdHV2XgphCmgKcgp2CnoKgQqRCpYKqwqtCrsKyArNCuwhaWdSYWMAdQB0AGUAO4DTANNAAAFpeWwKcQpyAGMAO4DUANRAHmRiImxhYwBQYXIAAOA12BLdcgBhAHYAZQA7gNIA0kCAAWFlaQCHCooKjQpjAHIATGFnAGEAqWNjInJvbgCfY3AAZgAA4DXYRt3lI25DdXJseQABRFGeCqYKbyV1YmxlUXVvdGUAAKAcIHUib3RlAACgGCAAoFQqAAFjbLEKtQpyAADgNdiq3GEAcwBoADuA2ADYQGkAbAHACsUKZABlADuA1QDVQGUAcwAAoDcqbQBsADuA1gDWQGUAcgAAAUJQ0wrmCgABYXLXCtoKcgAAoD4gYQBjAAABZWvgCuIKAKDeI2UAdAAAoLQjYSVyZW50aGVzaXMAAKDcI4AEYWNmaGlsb3JzAP0KAwsFCwkLCwsMCxELIwtaC3IjdGlhbEQAAKACInkAH2RyAADgNdgT3WkApmOgY/Ujc01pbnVzsWAAAWlwFQsgC24AYwBhAHIAZQBwAGwAYQBuAOUACgVmAACgGSGAobsqZWlvACoLRQtJC+MiZWRlc4CheiJFU1QANAs5C0ALcSJ1YWwAAKCvKuwkYW50RXF1YWwAoHwiaSJsZGUAAKB+Im0AZQAAoDMgAAFkcE0LUQv1IWN0AKAPIm8jcnRpb24AYaA3ImwAAKAdIgABY2leC2ILcgAA4DXYq9yoYwACVWZvc2oLbwtzC3cLTwBUADuAIgAiQHIAAOA12BTdcABmAACgGiFjAHIAAOA12KzcAAZCRWFjZWZoaW9yc3WPC5MLlwupC7YL2AvbC90LhQyTDJoMowzhIXJyAKAQKUcAO4CuAK5AgAFjbnIAnQugC6ML9SF0ZVRhZwAAoOsncgB0oKAhbAAAoBYpgAFhZXkArwuyC7UL8iFvblhh5CFpbFZhIGR2oBwhZSJyc2UAAAFFVb8LzwsAAWxxwwvIC+UibWVudACgCyL1JGlsaWJyaXVtAKDLIXAmRXF1aWxpYnJpdW0AAKBvKXIAAKAcIW8AoWPnIWh0AARBQ0RGVFVWYewLCgwQDDIMNwxeDHwM9gIAAW5y8Av4C2clbGVCcmFja2V0AACg6SfyIW93AKGSIUJM/wsDDGEAcgAAoOUhZSRmdEFycm93AACgxCFlI2lsaW5nAACgCSNvAPUBFgwAAB4MYiVsZUJyYWNrZXQAAKDnJ24A1AEjDAAAKgxlJGVWZWN0b3IAAKBdKeUiY3RvckKgwiFhAHIAAKBVKWwib29yAACgCyMAAWVyOwxLDGUAAKGiIkFWQQxGDHIicm93AACgpiHlImN0b3IAoFspaSNhbmdsZQBCorMiVgwAAAAAWgxhAHIAAKDQKXEidWFsAACgtSJwAIABRFRWAGUMbAxzDO8kd25WZWN0b3IAoE8pZSRlVmVjdG9yAACgXCnlImN0b3JCoL4hYQByAACgVCnlImN0b3JCoMAhYQByAACgUykAAXB1iQyMDGYAAKAdIe4kZEltcGxpZXMAoHAp6SRnaHRhcnJvdwCg2yEAAWNongyhDHIAAKAbIQCgsSHsJGVEZWxheWVkAKD0KYAGSE9hY2ZoaW1vcXN0dQC/DMgMzAzQDOIM5gwKDQ0NFA0ZDU8NVA1YDQABQ2PDDMYMyCFjeSlkeQAoZEYiVGN5ACxkYyJ1dGUAWmEAorwqYWVpedgM2wzeDOEM8iFvbmBh5CFpbF5hcgBjAFxhIWRyAADgNdgW3e8hcnQAAkRMUlXvDPYM/QwEDW8kd25BcnJvdwAAoJMhZSRmdEFycm93AACgkCHpJGdodEFycm93AKCSIXAjQXJyb3cAAKCRIechbWGjY+EkbGxDaXJjbGUAoBgicABmAADgNdhK3XICHw0AAAAAIg10AACgGiLhIXJlgKGhJUlTVQAqDTINSg3uJXRlcnNlY3Rpb24AoJMidQAAAWJwNw1ADfMhZXRFoI8icSJ1YWwAAKCRIuUicnNldEWgkCJxInVhbAAAoJIibiJpb24AAKCUImMAcgAA4DXYrtxhAHIAAKDGIgACYmNtcF8Nag2ODZANc6DQImUAdABFoNAicSJ1YWwAAKCGIgABY2huDYkNZSJlZHMAgKF7IkVTVAB4DX0NhA1xInVhbAAAoLAq7CRhbnRFcXVhbACgfSJpImxkZQAAoH8iVABoAGEA9ADHCwCgESIAodEiZXOVDZ8NciJzZXQARaCDInEidWFsAACghyJlAHQAAKDRIoAFSFJTYWNmaGlvcnMAtQ27Db8NyA3ODdsN3w3+DRgOHQ4jDk8AUgBOADuA3gDeQMEhREUAoCIhAAFIY8MNxg1jAHkAC2R5ACZkAAFidcwNzQ0JYKRjgAFhZXkA1A3XDdoN8iFvbmRh5CFpbGJhImRyAADgNdgX3QABZWnjDe4N8gHoDQAA7Q3lImZvcmUAoDQiYQCYYwABY27yDfkNayNTcGFjZQAA4F8gCiDTInBhY2UAoAkg7CFkZYChPCJFRlQABw4MDhMOcSJ1YWwAAKBDInUkbGxFcXVhbAAAoEUiaSJsZGUAAKBIInAAZgAA4DXYS93pI3BsZURvdACg2yAAAWN0Jw4rDnIAAOA12K/c8iFva2Zh4QpFDlYOYA5qDgAAbg5yDgAAAAAAAAAAAAB5DnwOqA6zDgAADg8RDxYPGg8AAWNySA5ODnUAdABlADuA2gDaQHIAb6CfIeMhaXIAoEkpcgDjAVsOAABdDnkADmR2AGUAbGEAAWl5Yw5oDnIAYwA7gNsA20AjZGIibGFjAHBhcgAA4DXYGN1yAGEAdgBlADuA2QDZQOEhY3JqYQABZGl/Dp8OZQByAAABQlCFDpcOAAFhcokOiw5yAF9gYQBjAAABZWuRDpMOAKDfI2UAdAAAoLUjYSVyZW50aGVzaXMAAKDdI28AbgBQoMMi7CF1cwCgjiIAAWdwqw6uDm8AbgByYWYAAOA12EzdAARBREVUYWRwc78O0g7ZDuEOBQPqDvMOBw9yInJvdwDCoZEhyA4AAMwOYQByAACgEilvJHduQXJyb3cAAKDFIW8kd25BcnJvdwAAoJUhcSV1aWxpYnJpdW0AAKBuKWUAZQBBoKUiciJyb3cAAKClIW8AdwBuAGEAcgByAG8A9wAQA2UAcgAAAUxS+Q4AD2UkZnRBcnJvdwAAoJYh6SRnaHRBcnJvdwCglyFpAGyg0gNvAG4ApWPpIW5nbmFjAHIAAOA12LDcaSJsZGUAaGFtAGwAO4DcANxAgAREYmNkZWZvc3YALQ8xDzUPNw89D3IPdg97D4AP4SFzaACgqyJhAHIAAKDrKnkAEmThIXNobKCpIgCg5ioAAWVyQQ9DDwCgwSKAAWJ0eQBJD00Paw9hAHIAAKAWIGmgFiDjIWFsAAJCTFNUWA9cD18PZg9hAHIAAKAjIukhbmV8YGUkcGFyYXRvcgAAoFgnaSJsZGUAAKBAItQkaGluU3BhY2UAoAogcgAA4DXYGd1wAGYAAOA12E3dYwByAADgNdix3GQiYXNoAACgqiKAAmNlZm9zAI4PkQ+VD5kPng/pIXJjdGHkIWdlAKDAInIAAOA12BrdcABmAADgNdhO3WMAcgAA4DXYstwAAmZpb3OqD64Prw+0D3IAAOA12BvdnmNwAGYAAOA12E/dYwByAADgNdiz3IAEQUlVYWNmb3N1AMgPyw/OD9EP2A/gD+QP6Q/uD2MAeQAvZGMAeQAHZGMAeQAuZGMAdQB0AGUAO4DdAN1AAAFpedwP3w9yAGMAdmErZHIAAOA12BzdcABmAADgNdhQ3WMAcgAA4DXYtNxtAGwAeGEABEhhY2RlZm9z/g8BEAUQDRAQEB0QIBAkEGMAeQAWZGMidXRlAHlhAAFheQkQDBDyIW9ufWEXZG8AdAB7YfIBFRAAABwQbwBXAGkAZAB0AOgAVAhhAJZjcgAAoCghcABmAACgJCFjAHIAAOA12LXc4QtCEEkQTRAAAGcQbRByEAAAAAAAAAAAeRCKEJcQ8hD9EAAAGxEhETIROREAAD4RYwB1AHQAZQA7gOEA4UByImV2ZQADYYCiPiJFZGl1eQBWEFkQWxBgEGUQAOA+IjMDAKA/InIAYwA7gOIA4kB0AGUAO4C0ALRAMGRsAGkAZwA7gOYA5kByoGEgAOA12B7dcgBhAHYAZQA7gOAA4EAAAWVwfBCGEAABZnCAEIQQ8yF5bQCgNSHoAIMQaABhALFjAAFhcI0QWwAAAWNskRCTEHIAAWFnAACgPypkApwQAAAAALEQAKInImFkc3ajEKcQqRCuEG4AZAAAoFUqAKBcKmwib3BlAACgWCoAoFoqAKMgImVsbXJzersQvRDAEN0Q5RDtEACgpCllAACgICJzAGQAYaAhImEEzhDQENIQ1BDWENgQ2hDcEACgqCkAoKkpAKCqKQCgqykAoKwpAKCtKQCgrikAoK8pdAB2oB8iYgBkoL4iAKCdKQABcHTpEOwQaAAAoCIixWDhIXJyAKB8IwABZ3D1EPgQbwBuAAVhZgAA4DXYUt0Ao0giRWFlaW9wBxEJEQ0RDxESERQRAKBwKuMhaXIAoG8qAKBKImQAAKBLInMAJ2DyIW94ZaBIIvEADhFpAG4AZwA7gOUA5UCAAWN0eQAmESoRKxFyAADgNdi23CpgbQBwAGWgSCLxAPgBaQBsAGQAZQA7gOMA40BtAGwAO4DkAORAAAFjaUERRxFvAG4AaQBuAPQA6AFuAHQAAKARKgAITmFiY2RlZmlrbG5vcHJzdWQRaBGXEZ8RpxGrEdIR1hErEjASexKKEn0RThNbE3oTbwB0AACg7SoAAWNybBGJEWsAAAJjZXBzdBF4EX0RghHvIW5nAKBMInAjc2lsb24A9mNyImltZQAAoDUgaQBtAGWgPSJxAACgzSJ2AY0RkRFlAGUAAKC9ImUAZABnoAUjZQAAoAUjcgBrAHSgtSPiIXJrAKC2IwABb3mjEaYRbgDnAHcRMWTxIXVvAKAeIIACY21wcnQAtBG5Eb4RwRHFEeEhdXPloDUi5ABwInR5dgAAoLApcwDpAH0RbgBvAPUA6gCAAWFodwDLEcwRzhGyYwCgNiHlIWVuAKBsInIAAOA12B/dZwCAA2Nvc3R1dncA4xHyEQUSEhIhEiYSKRKAAWFpdQDpEesR7xHwAKMFcgBjAACg7yVwAACgwyKAAWRwdAD4EfwRABJvAHQAAKAAKuwhdXMAoAEqaSJtZXMAAKACKnECCxIAAAAADxLjIXVwAKAGKmEAcgAAoAUm8iNpYW5nbGUAAWR1GhIeEu8hd24AoL0lcAAAoLMlcCJsdXMAAKAEKmUA5QBCD+UAkg9hInJvdwAAoA0pgAFha28ANhJoEncSAAFjbjoSZRJrAIABbHN0AEESRxJNEm8jemVuZ2UAAKDrKXEAdQBhAHIA5QBcBPIjaWFuZ2xlgKG0JWRscgBYElwSYBLvIXduAKC+JeUhZnQAoMIlaSJnaHQAAKC4JWsAAKAjJLEBbRIAAHUSsgFxEgAAcxIAoJIlAKCRJTQAAKCTJWMAawAAoIglAAFlb38ShxJx4D0A5SD1IWl2AOBhIuUgdAAAoBAjAAJwdHd4kRKVEpsSnxJmAADgNdhT3XSgpSJvAG0AAKClIvQhaWUAoMgiAAZESFVWYmRobXB0dXayEsES0RLgEvcS+xIKExoTHxMjEygTNxMAAkxSbHK5ErsSvRK/EgCgVyUAoFQlAKBWJQCgUyUAolAlRFVkdckSyxLNEs8SAKBmJQCgaSUAoGQlAKBnJQACTFJsctgS2hLcEt4SAKBdJQCgWiUAoFwlAKBZJQCjUSVITFJobHLrEu0S7xLxEvMS9RIAoGwlAKBjJQCgYCUAoGslAKBiJQCgXyVvAHgAAKDJKQACTFJscgITBBMGEwgTAKBVJQCgUiUAoBAlAKAMJQCiACVEVWR1EhMUExYTGBMAoGUlAKBoJQCgLCUAoDQlaSJudXMAAKCfIuwhdXMAoJ4iaSJtZXMAAKCgIgACTFJsci8TMRMzEzUTAKBbJQCgWCUAoBglAKAUJQCjAiVITFJobHJCE0QTRhNIE0oTTBMAoGolAKBhJQCgXiUAoDwlAKAkJQCgHCUAAWV2UhNVE3YA5QD5AGIAYQByADuApgCmQAACY2Vpb2ITZhNqE24TcgAA4DXYt9xtAGkAAKBPIG0A5aA9IogRbAAAoVwAYmh0E3YTAKDFKfMhdWIAoMgnbAF+E4QTbABloCIgdAAAoCIgcAAAoU4iRWWJE4sTAKCuKvGgTyI8BeEMqRMAAN8TABQDFB8UAAAjFDQUAAAAAIUUAAAAAI0UAAAAANcU4xT3FPsUAACIFQAAlhWAAWNwcgCuE7ET1RP1IXRlB2GAoikiYWJjZHMAuxO/E8QTzhPSE24AZAAAoEQqciJjdXAAAKBJKgABYXXIE8sTcAAAoEsqcAAAoEcqbwB0AACgQCoA4CkiAP4AAWVv2RPcE3QAAKBBIO4ABAUAAmFlaXXlE+8T9RP4E/AB6hMAAO0TcwAAoE0qbwBuAA1hZABpAGwAO4DnAOdAcgBjAAlhcABzAHOgTCptAACgUCpvAHQAC2GAAWRtbgAIFA0UEhRpAGwAO4C4ALhAcCJ0eXYAAKCyKXQAAIGiADtlGBQZFKJAcgBkAG8A9ABiAXIAAOA12CDdgAFjZWkAKBQqFDIUeQBHZGMAawBtoBMn4SFyawCgEyfHY3IAAKPLJUVjZWZtcz8UQRRHFHcUfBSAFACgwykAocYCZWxGFEkUcQAAoFciZQBhAlAUAAAAAGAUciJyb3cAAAFsclYUWhTlIWZ0AKC6IWkiZ2h0AACguyGAAlJTYWNkAGgUaRRrFG8UcxSuYACgyCRzAHQAAKCbIukhcmMAoJoi4SFzaACgnSJuImludAAAoBAqaQBkAACg7yrjIWlyAKDCKfUhYnN1oGMmaQB0AACgYybsApMUmhS2FAAAwxRvAG4AZaA6APGgVCKrAG0CnxQAAAAAoxRhAHSgLABAYAChASJmbKcUqRTuABMNZQAAAW14rhSyFOUhbnQAoAEiZQDzANIB5wG6FAAAwBRkoEUibwB0AACgbSpuAPQAzAGAAWZyeQDIFMsUzhQA4DXYVN1vAOQA1wEAgakAO3MeAdMUcgAAoBchAAFhb9oU3hRyAHIAAKC1IXMAcwAAoBcnAAFjdeYU6hRyAADgNdi43AABYnDuFPIUZaDPKgCg0SploNAqAKDSKuQhb3QAoO8igANkZWxwcnZ3AAYVEBUbFSEVRBVlFYQV4SFycgABbHIMFQ4VAKA4KQCgNSlwAhYVAAAAABkVcgAAoN4iYwAAoN8i4SFycnCgtiEAoD0pgKIqImJjZG9zACsVMBU6FT4VQRVyImNhcAAAoEgqAAFhdTQVNxVwAACgRipwAACgSipvAHQAAKCNInIAAKBFKgDgKiIA/gACYWxydksVURVuFXMVcgByAG2gtyEAoDwpeQCAAWV2dwBYFWUVaRVxAHACXxUAAAAAYxVyAGUA4wAXFXUA4wAZFWUAZQAAoM4iZSJkZ2UAAKDPImUAbgA7gKQApEBlI2Fycm93AAABbHJ7FX8V5SFmdACgtiFpImdodAAAoLchZQDkAG0VAAFjaYsVkRVvAG4AaQBuAPQAkwFuAHQAAKAxImwiY3R5AACgLSOACUFIYWJjZGVmaGlqbG9yc3R1d3oAuBW7Fb8V1RXgFegV+RUKFhUWHxZUFlcWZRbFFtsW7xb7FgUXChdyAPIAtAJhAHIAAKBlKQACZ2xyc8YVyhXOFdAV5yFlcgCgICDlIXRoAKA4IfIA9QxoAHagECAAoKMiawHZFd4VYSJyb3cAAKAPKWEA4wBfAgABYXnkFecV8iFvbg9hNGQAoUYhYW/tFfQVAAFnciEC8RVyAACgyiF0InNlcQAAoHcqgAFnbG0A/xUCFgUWO4CwALBAdABhALRjcCJ0eXYAAKCxKQABaXIOFhIW8yFodACgfykA4DXYId1hAHIAAAFschsWHRYAoMMhAKDCIYACYWVnc3YAKBauAjYWOhY+Fm0AAKHEIm9zLhY0Fm4AZABzoMQi9SFpdACgZiZhIm1tYQDdY2kAbgAAoPIiAKH3AGlvQxZRFmQAZQAAgfcAO29KFksW90BuI3RpbWVzAACgxyJuAPgAUBZjAHkAUmRjAG8CXhYAAAAAYhZyAG4AAKAeI28AcAAAoA0jgAJscHR1dwBuFnEWdRaSFp4W7CFhciRgZgAA4DXYVd0AotkCZW1wc30WhBaJFo0WcQBkoFAibwB0AACgUSJpIm51cwAAoDgi7CF1cwCgFCLxInVhcmUAoKEiYgBsAGUAYgBhAHIAdwBlAGQAZwDlANcAbgCAAWFkaAClFqoWtBZyAHIAbwD3APUMbwB3AG4AYQByAHIAbwB3APMA8xVhI3Jwb29uAAABbHK8FsAWZQBmAPQAHBZpAGcAaAD0AB4WYgHJFs8WawBhAHIAbwD3AJILbwLUFgAAAADYFnIAbgAAoB8jbwBwAACgDCOAAWNvdADhFukW7BYAAXJ55RboFgDgNdi53FVkbAAAoPYp8iFvaxFhAAFkcvMW9xZvAHQAAKDxImkA5qC/JVsSAAFhaP8WAhdyAPIANQNhAPIA1wvhIm5nbGUAoKYpAAFjaQ4XEBd5AF9k5yJyYXJyAKD/JwAJRGFjZGVmZ2xtbm9wcXJzdHV4MRc4F0YXWxcyBF4XaRd5F40XrBe0F78X2RcVGCEYLRg1GEAYAAFEbzUXgRZvAPQA+BUAAWNzPBdCF3UAdABlADuA6QDpQPQhZXIAoG4qAAJhaW95TRdQF1YXWhfyIW9uG2FyAGOgViI7gOoA6kDsIW9uAKBVIk1kbwB0ABdhAAFEcmIXZhdvAHQAAKBSIgDgNdgi3XKhmipuF3QXYQB2AGUAO4DoAOhAZKCWKm8AdAAAoJgqgKGZKmlscwCAF4UXhxfuInRlcnMAoOcjAKATIWSglSpvAHQAAKCXKoABYXBzAJMXlheiF2MAcgATYXQAeQBzogUinxcAAAAAoRdlAHQAAKAFInAAMaADIDMBqRerFwCgBCAAoAUgAAFnc7AXsRdLYXAAAKACIAABZ3C4F7sXbwBuABlhZgAA4DXYVt2AAWFscwDFF8sXzxdyAHOg1SJsAACg4yl1AHMAAKBxKmkAAKG1A2x21RfYF28AbgC1Y/VjAAJjc3V24BfoF/0XEBgAAWlv5BdWF3IAYwAAoFYiaQLuFwAAAADwF+0ADQThIW50AAFnbPUX+Rd0AHIAAKCWKuUhc3MAoJUqgAFhZWkAAxgGGAoYbABzAD1gcwB0AACgXyJ2AESgYSJEAACgeCrwImFyc2wAoOUpAAFEYRkYHRhvAHQAAKBTInIAcgAAoHEpgAFjZGkAJxgqGO0XcgAAoC8hbwD0AIwCAAFhaDEYMhi3YzuA8ADwQAABbXI5GD0YbAA7gOsA60BvAACgrCCAAWNpcABGGEgYSxhsACFgcwD0ACwEAAFlb08YVxhjAHQAYQB0AGkAbwDuABoEbgBlAG4AdABpAGEAbADlADME4Ql1GAAAgRgAAIMYiBgAAAAAoRilGAAAqhgAALsYvhjRGAAA1xgnGWwAbABpAG4AZwBkAG8AdABzAGUA8QBlF3kARGRtImFsZQAAoEAmgAFpbHIAjRiRGJ0Y7CFpZwCgA/tpApcYAAAAAJoYZwAAoAD7aQBnAACgBPsA4DXYI93sIWlnAKAB++whaWcA4GYAagCAAWFsdACvGLIYthh0AACgbSZpAGcAAKAC+24AcwAAoLElbwBmAJJh8AHCGAAAxhhmAADgNdhX3QABYWvJGMwYbADsAGsEdqDUIgCg2SphI3J0aW50AACgDSoAAWFv2hgiGQABY3PeGB8ZsQPnGP0YBRkSGRUZAAAdGbID7xjyGPQY9xj5GAAA+xg7gL0AvUAAoFMhO4C8ALxAAKBVIQCgWSEAoFshswEBGQAAAxkAoFQhAKBWIbQCCxkOGQAAAAAQGTuAvgC+QACgVyEAoFwhNQAAoFghtgEZGQAAGxkAoFohAKBdITgAAKBeIWwAAKBEIHcAbgAAoCIjYwByAADgNdi73IAIRWFiY2RlZmdpamxub3JzdHYARhlKGVoZXhlmGWkZkhmWGZkZnRmgGa0ZxhnLGc8Z4BkjGmygZyIAoIwqgAFjbXAAUBlTGVgZ9SF0ZfVhbQBhAOSgswM6FgCghipyImV2ZQAfYQABaXliGWUZcgBjAB1hM2RvAHQAIWGAoWUibHFzAMYEcBl6GfGhZSLOBAAAdhlsAGEAbgD0AN8EgKF+KmNkbACBGYQZjBljAACgqSpvAHQAb6CAKmyggioAoIQqZeDbIgD+cwAAoJQqcgAA4DXYJN3noGsirATtIWVsAKA3IWMAeQBTZIChdyJFYWoApxmpGasZAKCSKgCgpSoAoKQqAAJFYWVztBm2Gb0ZwhkAoGkicABwoIoq8iFveACgiipxoIgq8aCIKrUZaQBtAACg5yJwAGYAAOA12FjdYQB2AOUAYwIAAWNp0xnWGXIAAKAKIW0AAKFzImVs3BneGQCgjioAoJAqAIM+ADtjZGxxco0E6xn0GfgZ/BkBGgABY2nvGfEZAKCnKnIAAKB6Km8AdAAAoNci0CFhcgCglSl1ImVzdAAAoHwqgAJhZGVscwAKGvQZFhrVBCAa8AEPGgAAFBpwAHIAbwD4AFkZcgAAoHgpcQAAAWxxxAQbGmwAZQBzAPMASRlpAO0A5AQAAWVuJxouGnIjdG5lcXEAAOBpIgD+xQAsGgAFQWFiY2Vma29zeUAaQxpmGmoabRqDGocalhrCGtMacgDyAMwCAAJpbG1yShpOGlAaVBpyAHMA8ABxD2YAvWBpAGwA9AASBQABZHJYGlsaYwB5AEpkAKGUIWN3YBpkGmkAcgAAoEgpAKCtIWEAcgAAoA8h6SFyYyVhgAFhbHIAcxp7Gn8a8iF0c3WgZSZpAHQAAKBlJuwhaXAAoCYg4yFvbgCguSJyAADgNdgl3XMAAAFld4wakRphInJvdwAAoCUpYSJyb3cAAKAmKYACYW1vcHIAnxqjGqcauhq+GnIAcgAAoP8h9CFodACgOyJrAAABbHKsGrMaZSRmdGFycm93AACgqSHpJGdodGFycm93AKCqIWYAAOA12Fnd4iFhcgCgFSCAAWNsdADIGswa0BpyAADgNdi93GEAcwDoAGka8iFvaydhAAFicNca2xr1IWxsAKBDIOghZW4AoBAg4Qr2GgAA/RoAAAgbExsaGwAAIRs7GwAAAAA+G2IbmRuVG6sbAACyG80b0htjAHUAdABlADuA7QDtQAChYyBpeQEbBhtyAGMAO4DuAO5AOGQAAWN4CxsNG3kANWRjAGwAO4ChAKFAAAFmcssCFhsA4DXYJt1yAGEAdgBlADuA7ADsQIChSCFpbm8AJxsyGzYbAAFpbisbLxtuAHQAAKAMKnQAAKAtIuYhaW4AoNwpdABhAACgKSHsIWlnM2GAAWFvcABDG1sbXhuAAWNndABJG0sbWRtyACthgAFlbHAAcQVRG1UbaQBuAOUAyAVhAHIA9AByBWgAMWFmAACgtyJlAGQAtWEAoggiY2ZvdGkbbRt1G3kb4SFyZQCgBSFpAG4AdKAeImkAZQAAoN0pZABvAPQAWxsAoisiY2VscIEbhRuPG5QbYQBsAACguiIAAWdyiRuNG2UAcgDzACMQ4wCCG2EicmhrAACgFyryIW9kAKA8KgACY2dwdJ8boRukG6gbeQBRZG8AbgAvYWYAAOA12FrdYQC5Y3UAZQBzAHQAO4C/AL9AAAFjabUbuRtyAADgNdi+3G4AAKIIIkVkc3bCG8QbyBvQAwCg+SJvAHQAAKD1Inag9CIAoPMiaaBiIOwhZGUpYesB1hsAANkbYwB5AFZkbAA7gO8A70AAA2NmbW9zdeYb7hvyG/Ub+hsFHAABaXnqG+0bcgBjADVhOWRyAADgNdgn3eEhdGg3YnAAZgAA4DXYW93jAf8bAAADHHIAAOA12L/c8iFjeVhk6yFjeVRkAARhY2ZnaGpvcxUcGhwiHCYcKhwtHDAcNRzwIXBhdqC6A/BjAAFleR4cIRzkIWlsN2E6ZHIAAOA12CjdciJlZW4AOGFjAHkARWRjAHkAXGRwAGYAAOA12FzdYwByAADgNdjA3IALQUJFSGFiY2RlZmdoamxtbm9wcnN0dXYAXhxtHHEcdRx5HN8cBx0dHTwd3B3tHfEdAR4EHh0eLB5FHrwewx7hHgkfPR9LH4ABYXJ0AGQcZxxpHHIA8gBvB/IAxQLhIWlsAKAbKeEhcnIAoA4pZ6BmIgCgiyphAHIAAKBiKWMJjRwAAJAcAACVHAAAAAAAAAAAAACZHJwcAACmHKgcrRwAANIc9SF0ZTph7SJwdHl2AKC0KXIAYQDuAFoG4iFkYbtjZwAAoegnZGyhHKMcAKCRKeUAiwYAoIUqdQBvADuAqwCrQHIAgKOQIWJmaGxwc3QAuhy/HMIcxBzHHMoczhxmoOQhcwAAoB8pcwAAoB0p6wCyGnAAAKCrIWwAAKA5KWkAbQAAoHMpbAAAoKIhAKGrKmFl1hzaHGkAbAAAoBkpc6CtKgDgrSoA/oABYWJyAOUc6RztHHIAcgAAoAwpcgBrAACgcicAAWFr8Rz4HGMAAAFla/Yc9xx7YFtgAAFlc/wc/hwAoIspbAAAAWR1Ax0FHQCgjykAoI0pAAJhZXV5Dh0RHRodHB3yIW9uPmEAAWRpFR0YHWkAbAA8YewAowbiAPccO2QAAmNxcnMkHScdLB05HWEAAKA2KXUAbwDyoBwgqhEAAWR1MB00HeghYXIAoGcpcyJoYXIAAKBLKWgAAKCyIQCiZCJmZ3FzRB1FB5Qdnh10AIACYWhscnQATh1WHWUdbB2NHXIicm93AHSgkCFhAOkAzxxhI3Jwb29uAAABZHVeHWId7yF3bgCgvSFwAACgvCHlJGZ0YXJyb3dzAKDHIWkiZ2h0AIABYWhzAHUdex2DHXIicm93APOglCGdBmEAcgBwAG8AbwBuAPMAzgtxAHUAaQBnAGEAcgByAG8A9wBlGugkcmVldGltZXMAoMsi8aFkIk0HAACaHWwAYQBuAPQAXgcAon0qY2Rnc6YdqR2xHbcdYwAAoKgqbwB0AG+gfypyoIEqAKCDKmXg2iIA/nMAAKCTKoACYWRlZ3MAwB3GHcod1h3ZHXAAcAByAG8A+ACmHG8AdAAAoNYicQAAAWdxzx3SHXQA8gBGB2cAdADyAHQcdADyAFMHaQDtAGMHgAFpbHIA4h3mHeod8yFodACgfClvAG8A8gDKBgDgNdgp3UWgdiIAoJEqYQH1Hf4dcgAAAWR1YB35HWygvCEAoGopbABrAACghCVjAHkAWWQAomoiYWNodAweDx4VHhkecgDyAGsdbwByAG4AZQDyAGAW4SFyZACgaylyAGkAAKD6JQABaW8hHiQe5CFvdEBh9SFzdGGgsCPjIWhlAKCwIwACRWFlczMeNR48HkEeAKBoInAAcKCJKvIhb3gAoIkqcaCHKvGghyo0HmkAbQAAoOYiAARhYm5vcHR3elIeXB5fHoUelh6mHqsetB4AAW5yVh5ZHmcAAKDsJ3IAAKD9IXIA6wCwBmcAgAFsbXIAZh52Hnse5SFmdAABYXKIB2weaQBnAGgAdABhAHIAcgBvAPcAkwfhInBzdG8AoPwnaQBnAGgAdABhAHIAcgBvAPcAmgdwI2Fycm93AAABbHKNHpEeZQBmAPQAxhxpImdodAAAoKwhgAFhZmwAnB6fHqIecgAAoIUpAOA12F3ddQBzAACgLSppIm1lcwAAoDQqYQGvHrMecwB0AACgFyLhAIoOZaHKJbkeRhLuIWdlAKDKJWEAcgBsoCgAdAAAoJMpgAJhY2htdADMHs8e1R7bHt0ecgDyAJ0GbwByAG4AZQDyANYWYQByAGSgyyEAoG0pAKAOIHIAaQAAoL8iAANhY2hpcXTrHu8e1QfzHv0eBh/xIXVvAKA5IHIAAOA12MHcbQDloXIi+h4AAPweAKCNKgCgjyoAAWJ19xwBH28AcqAYIACgGiDyIW9rQmEAhDwAO2NkaGlscXJCBhcfxh0gHyQfKB8sHzEfAAFjaRsfHR8AoKYqcgAAoHkqcgBlAOUAkx3tIWVzAKDJIuEhcnIAoHYpdSJlc3QAAKB7KgABUGk1HzkfYQByAACglillocMlAgdfEnIAAAFkdUIfRx9zImhhcgAAoEop6CFhcgCgZikAAWVuTx9WH3IjdG5lcXEAAOBoIgD+xQBUHwAHRGFjZGVmaGlsbm9wc3VuH3Ifoh+rH68ftx+7H74f5h/uH/MfBwj/HwsgxCFvdACgOiIAAmNscHJ5H30fiR+eH3IAO4CvAK9AAAFldIEfgx8AoEImZaAgJ3MAZQAAoCAnc6CmIXQAbwCAoaYhZGx1AJQfmB+cH28AdwDuAHkDZQBmAPQA6gbwAOkO6yFlcgCgriUAAW95ph+qH+0hbWEAoCkqPGThIXNoAKAUIOElc3VyZWRhbmdsZQCgISJyAADgNdgq3W8AAKAnIYABY2RuAMQfyR/bH3IAbwA7gLUAtUBhoiMi0B8AANMf1x9zAPQAKxFpAHIAAKDwKm8AdAA7gLcAt0B1AHMA4qESIh4TAADjH3WgOCIAoCoqYwHqH+0fcAAAoNsq8gB+GnAAbAB1APMACAgAAWRw9x/7H+UhbHMAoKciZgAA4DXYXt0AAWN0AyAHIHIAAOA12MLc8CFvcwCgPiJsobwDECAVIPQiaW1hcACguCJhAPAAEyAADEdMUlZhYmNkZWZnaGlqbG1vcHJzdHV2dzwgRyBmIG0geSCqILgg2iDeIBEhFSEyIUMhTSFQIZwhnyHSIQAiIyKLIrEivyIUIwABZ3RAIEMgAODZIjgD9uBrItIgBwmAAWVsdABNIF8gYiBmAHQAAAFhclMgWCByInJvdwAAoM0h6SRnaHRhcnJvdwCgziEA4NgiOAP24Goi0iBfCekkZ2h0YXJyb3cAoM8hAAFEZHEgdSDhIXNoAKCvIuEhc2gAoK4igAJiY25wdACCIIYgiSCNIKIgbABhAACgByL1IXRlRGFnAADgICLSIACiSSJFaW9wlSCYIJwgniAA4HAqOANkAADgSyI4A3MASWFyAG8A+AAyCnUAcgBhoG4mbADzoG4mmwjzAa8gAACzIHAAO4CgAKBAbQBwAOXgTiI4AyoJgAJhZW91eQDBIMogzSDWINkg8AHGIAAAyCAAoEMqbwBuAEhh5CFpbEZhbgBnAGSgRyJvAHQAAOBtKjgDcAAAoEIqPWThIXNoAKATIACjYCJBYWRxc3jpIO0g+SD+IAIhDCFyAHIAAKDXIXIAAAFocvIg9SBrAACgJClvoJch9wAGD28AdAAA4FAiOAN1AGkA9gC7CAABZWkGIQohYQByAACgKCntAN8I6SFzdPOgBCLlCHIAAOA12CvdAAJFZXN0/wgcISshLiHxoXEiIiEAABMJ8aFxIgAJAAAnIWwAYQBuAPQAEwlpAO0AGQlyoG8iAKBvIoABQWFwADghOyE/IXIA8gBeIHIAcgAAoK4hYQByAACg8ipzogsiSiEAAAAAxwtkoPwiAKD6ImMAeQBaZIADQUVhZGVzdABcIV8hYiFmIWkhkyGWIXIA8gBXIADgZiI4A3IAcgAAoJohcgAAoCUggKFwImZxcwBwIYQhjiF0AAABYXJ1IXohcgByAG8A9wBlIWkAZwBoAHQAYQByAHIAbwD3AD4h8aFwImAhAACKIWwAYQBuAPQAZwlz4H0qOAMAoG4iaQDtAG0JcqBuImkA5aDqIkUJaQDkADoKAAFwdKMhpyFmAADgNdhf3YCBrAA7aW4AriGvIcchrEBuAIChCSJFZHYAtyG6Ib8hAOD5IjgDbwB0AADg9SI4A+EB1gjEIcYhAKD3IgCg9iJpAHagDCLhAagJzyHRIQCg/iIAoP0igAFhb3IA2CHsIfEhcgCAoSYiYXN0AOAh5SHpIWwAbABlAOwAywhsAADg/SrlIADgAiI4A2wiaW50AACgFCrjoYAi9yEAAPohdQDlAJsJY+CvKjgDZaCAIvEAkwkAAkFhaXQHIgoiFyIeInIA8gBsIHIAcgAAoZshY3cRIhQiAOAzKTgDAOCdITgDZyRodGFycm93AACgmyFyAGkA5aDrIr4JgANjaGltcHF1AC8iPCJHIpwhTSJQIloigKGBImNlcgA2Iv0JOSJ1AOUABgoA4DXYw9zvIXJ0bQKdIQAAAABEImEAcgDhAOEhbQBloEEi8aBEIiYKYQDyAMsIcwB1AAABYnBWIlgi5QDUCeUA3wmAAWJjcABgInMieCKAoYQiRWVzAGci7glqIgDgxSo4A2UAdABl4IIi0iBxAPGgiCJoImMAZaCBIvEA/gmAoYUiRWVzAH8iFgqCIgDgxio4A2UAdABl4IMi0iBxAPGgiSKAIgACZ2lscpIilCKaIpwi7AAMCWwAZABlADuA8QDxQOcAWwlpI2FuZ2xlAAABbHKkIqoi5SFmdGWg6iLxAEUJaSJnaHQAZaDrIvEAvgltoL0DAKEjAGVzuCK8InIAbwAAoBYhcAAAoAcggARESGFkZ2lscnMAziLSItYi2iLeIugi7SICIw8j4SFzaACgrSLhIXJyAKAEKXAAAOBNItIg4SFzaACgrCIAAWV04iLlIgDgZSLSIADgPgDSIG4iZmluAACg3imAAUFldADzIvci+iJyAHIAAKACKQDgZCLSIHLgPADSIGkAZQAA4LQi0iAAAUF0BiMKI3IAcgAAoAMp8iFpZQDgtSLSIGkAbQAA4Dwi0iCAAUFhbgAaIx4jKiNyAHIAAKDWIXIAAAFociMjJiNrAACgIylvoJYh9wD/DuUhYXIAoCcpUxJqFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVCMAAF4jaSN/I4IjjSOeI8AUAAAAAKYjwCMAANoj3yMAAO8jHiQvJD8kRCQAAWNzVyNsFHUAdABlADuA8wDzQAABaXlhI2cjcgBjoJoiO4D0APRAPmSAAmFiaW9zAHEjdCN3I3EBeiNzAOgAdhTsIWFjUWF2AACgOCrvIWxkAKC8KewhaWdTYQABY3KFI4kjaQByAACgvykA4DXYLN1vA5QjAAAAAJYjAACcI24A22JhAHYAZQA7gPIA8kAAoMEpAAFibaEjjAphAHIAAKC1KQACYWNpdKwjryO6I70jcgDyAFkUAAFpcrMjtiNyAACgvinvIXNzAKC7KW4A5QDZCgCgwCmAAWFlaQDFI8gjyyNjAHIATWFnAGEAyWOAAWNkbgDRI9Qj1iPyIW9uv2MAoLYpdQDzAHgBcABmAADgNdhg3YABYWVsAOQj5yPrI3IAAKC3KXIAcAAAoLkpdQDzAHwBAKMoImFkaW9zdvkj/CMPJBMkFiQbJHIA8gBeFIChXSplZm0AAyQJJAwkcgBvoDQhZgAAoDQhO4CqAKpAO4C6ALpA5yFvZgCgtiJyAACgVipsIm9wZQAAoFcqAKBbKoABY2xvACMkJSQrJPIACCRhAHMAaAA7gPgA+EBsAACgmCJpAGwBMyQ4JGQAZQA7gPUA9UBlAHMAYaCXInMAAKA2Km0AbAA7gPYA9kDiIWFyAKA9I+EKXiQAAHokAAB8JJQkAACYJKkkAAAAALUkEQsAAPAkAAAAAAQleiUAAIMlcgCAoSUiYXN0AGUkbyQBCwCBtgA7bGokayS2QGwAZQDsABgDaQJ1JAAAAAB4JG0AAKDzKgCg/Sp5AD9kcgCAAmNpbXB0AIUkiCSLJJkSjyRuAHQAJWBvAGQALmBpAGwAAKAwIOUhbmsAoDEgcgAA4DXYLd2AAWltbwCdJKAkpCR2oMYD1WNtAGEA9AD+B24AZQAAoA4m9KHAA64kAAC0JGMjaGZvcmsAAKDUItZjAAFhdbgkxCRuAAABY2u9JMIkawBooA8hAKAOIfYAaRpzAACkKwBhYmNkZW1zdNMkIRPXJNsk4STjJOck6yTjIWlyAKAjKmkAcgAAoCIqAAFvdYsW3yQAoCUqAKByKm4AO4CxALFAaQBtAACgJip3AG8AAKAnKoABaXB1APUk+iT+JO4idGludACgFSpmAADgNdhh3W4AZAA7gKMAo0CApHoiRWFjZWlub3N1ABMlFSUYJRslTCVRJVklSSV1JQCgsypwAACgtyp1AOUAPwtjoK8qgKJ6ImFjZW5zACclLSU0JTYlSSVwAHAAcgBvAPgAFyV1AHIAbAB5AGUA8QA/C/EAOAuAAWFlcwA8JUElRSXwInByb3gAoLkqcQBxAACgtSppAG0AAKDoImkA7QBEC20AZQDzoDIgIguAAUVhcwBDJVclRSXwAEAlgAFkZnAATwtfJXElgAFhbHMAZSVpJW0l7CFhcgCgLiPpIW5lAKASI/UhcmYAoBMjdKAdIu8AWQvyIWVsAKCwIgABY2l9JYElcgAA4DXYxdzIY24iY3NwAACgCCAAA2Zpb3BzdZElKxuVJZolnyWkJXIAAOA12C7dcABmAADgNdhi3XIiaW1lAACgVyBjAHIAAOA12MbcgAFhZW8AqiW6JcAldAAAAWVpryW2JXIAbgBpAG8AbgDzABkFbgB0AACgFipzAHQAZaA/APEACRj0AG0LgApBQkhhYmNkZWZoaWxtbm9wcnN0dXgA4yXyJfYl+iVpJpAmpia9JtUm5ib4JlonaCdxJ3UnnietJ7EnyCfiJ+cngAFhcnQA6SXsJe4lcgDyAJkM8gD6AuEhaWwAoBwpYQByAPIA3BVhAHIAAKBkKYADY2RlbnFydAAGJhAmEyYYJiYmKyZaJgABZXUKJg0mAOA9IjEDdABlAFVhaQDjACAN7SJwdHl2AKCzKWcAgKHpJ2RlbAAgJiImJCYAoJIpAKClKeUA9wt1AG8AO4C7ALtAcgAApZIhYWJjZmhscHN0dz0mQCZFJkcmSiZMJk4mUSZVJlgmcAAAoHUpZqDlIXMAAKAgKQCgMylzAACgHinrALka8ACVHmwAAKBFKWkAbQAAoHQpbAAAoKMhAKCdIQABYWleJmImaQBsAACgGilvAG6gNiJhAGwA8wB2C4ABYWJyAG8mciZ2JnIA8gAvEnIAawAAoHMnAAFha3omgSZjAAABZWt/JoAmfWBdYAABZXOFJocmAKCMKWwAAAFkdYwmjiYAoI4pAKCQKQACYWV1eZcmmiajJqUm8iFvbllhAAFkaZ4moSZpAGwAV2HsAA8M4gCAJkBkAAJjbHFzrSawJrUmuiZhAACgNylkImhhcgAAoGkpdQBvAPKgHSCjAWgAAKCzIYABYWNnAMMm0iaUC2wAgKEcIWlwcwDLJs4migxuAOUAoAxhAHIA9ADaC3QAAKCtJYABaWxyANsm3ybjJvMhaHQAoH0pbwBvAPIANgwA4DXYL90AAWFv6ib1JnIAAAFkde8m8SYAoMEhbKDAIQCgbCl2oMED8WOAAWducwD+Jk4nUCdoAHQAAANhaGxyc3QKJxInISc1Jz0nRydyInJvdwB0oJIhYQDpAFYmYSNycG9vbgAAAWR1GiceJ28AdwDuAPAmcAAAoMAh5SFmdAABYWgnJy0ncgByAG8AdwDzAAkMYQByAHAAbwBvAG4A8wATBGklZ2h0YXJyb3dzAACgySFxAHUAaQBnAGEAcgByAG8A9wBZJugkcmVldGltZXMAoMwiZwDaYmkAbgBnAGQAbwB0AHMAZQDxABwYgAFhaG0AYCdjJ2YncgDyAAkMYQDyABMEAKAPIG8idXN0AGGgsSPjIWhlAKCxI+0haWQAoO4qAAJhYnB0fCeGJ4knmScAAW5ygCeDJ2cAAKDtJ3IAAKD+IXIA6wAcDIABYWZsAI8nkieVJ3IAAKCGKQDgNdhj3XUAcwAAoC4qaSJtZXMAAKA1KgABYXCiJ6gncgBnoCkAdAAAoJQp7yJsaW50AKASKmEAcgDyADwnAAJhY2hxuCe8J6EMwCfxIXVvAKA6IHIAAOA12MfcAAFidYAmxCdvAPKgGSCoAYABaGlyAM4n0ifWJ3IAZQDlAE0n7SFlcwCgyiJpAIChuSVlZmwAXAxjEt4n9CFyaQCgzinsInVoYXIAoGgpAKAeIWENBSgJKA0oSyhVKIYoAACLKLAoAAAAAOMo5ygAABApJCkxKW0pcSmHKaYpAACYKgAAAACxKmMidXRlAFthcQB1AO8ABR+ApHsiRWFjZWlucHN5ABwoHignKCooLygyKEEoRihJKACgtCrwASMoAAAlKACguCpvAG4AYWF1AOUAgw1koLAqaQBsAF9hcgBjAF1hgAFFYXMAOCg6KD0oAKC2KnAAAKC6KmkAbQAAoOki7yJsaW50AKATKmkA7QCIDUFkbwB0AGKixSKRFgAAAABTKACgZiqAA0FhY21zdHgAYChkKG8ocyh1KHkogihyAHIAAKDYIXIAAAFocmkoayjrAJAab6CYIfcAzAd0ADuApwCnQGkAO2D3IWFyAKApKW0AAAFpbn4ozQBuAHUA8wDOAHQAAKA2J3IA7+A12DDdIxkAAmFjb3mRKJUonSisKHIAcAAAoG8mAAFoeZkonChjAHkASWRIZHIAdABtAqUoAAAAAKgoaQDkAFsPYQByAGEA7ABsJDuArQCtQAABZ22zKLsobQBhAAChwwNmdroouijCY4CjPCJkZWdsbnByAMgozCjPKNMo1yjaKN4obwB0AACgairxoEMiCw5FoJ4qAKCgKkWgnSoAoJ8qZQAAoEYi7CF1cwCgJCrhIXJyAKByKWEAcgDyAPwMAAJhZWl07Sj8KAEpCCkAAWxz8Sj4KGwAcwBlAHQAbQDpAH8oaABwAACgMyrwImFyc2wAoOQpAAFkbFoPBSllAACgIyNloKoqc6CsKgDgrCoA/oABZmxwABUpGCkfKfQhY3lMZGKgLwBhoMQpcgAAoD8jZgAA4DXYZN1hAAABZHIoKRcDZQBzAHWgYCZpAHQAAKBgJoABY3N1ADYpRilhKQABYXU6KUApcABzoJMiAOCTIgD+cABzoJQiAOCUIgD+dQAAAWJwSylWKQChjyJlcz4NUCllAHQAZaCPIvEAPw0AoZAiZXNIDVspZQB0AGWgkCLxAEkNAKGhJWFmZilbBHIAZQFrKVwEAKChJWEAcgDyAAMNAAJjZW10dyl7KX8pgilyAADgNdjI3HQAbQDuAM4AaQDsAAYpYQByAOYAVw0AAWFyiimOKXIA5qAGJhESAAFhbpIpoylpImdodAAAAWVwmSmgKXAAcwBpAGwAbwDuANkXaADpAKAkcwCvYIACYmNtbnAArin8KY4NJSooKgCkgiJFZGVtbnByc7wpvinCKcgpzCnUKdgp3CkAoMUqbwB0AACgvSpkoIYibwB0AACgwyr1IWx0AKDBKgABRWXQKdIpAKDLKgCgiiLsIXVzAKC/KuEhcnIAoHkpgAFlaXUA4inxKfQpdAAAoYIiZW7oKewpcQDxoIYivSllAHEA8aCKItEpbQAAoMcqAAFicPgp+ikAoNUqAKDTKmMAgKJ7ImFjZW5zAAcqDSoUKhYqRihwAHAAcgBvAPgAIyh1AHIAbAB5AGUA8QCDDfEAfA2AAWFlcwAcKiIqPShwAHAAcgBvAPgAPChxAPEAOShnAACgaiYApoMiMTIzRWRlaGxtbnBzPCo/KkIqRSpHKlIqWCpjKmcqaypzKncqO4C5ALlAO4CyALJAO4CzALNAAKDGKgABb3NLKk4qdAAAoL4qdQBiAACg2CpkoIcibwB0AACgxCpzAAABb3VdKmAqbAAAoMknYgAAoNcq4SFycgCgeyn1IWx0AKDCKgABRWVvKnEqAKDMKgCgiyLsIXVzAKDAKoABZWl1AH0qjCqPKnQAAKGDImVugyqHKnEA8aCHIkYqZQBxAPGgiyJwKm0AAKDIKgABYnCTKpUqAKDUKgCg1iqAAUFhbgCdKqEqrCpyAHIAAKDZIXIAAAFocqYqqCrrAJUab6CZIfcAxQf3IWFyAKAqKWwAaQBnADuA3wDfQOELzyrZKtwq6SrsKvEqAAD1KjQrAAAAAAAAAAAAAEwrbCsAAHErvSsAAAAAAADRK3IC1CoAAAAA2CrnIWV0AKAWI8RjcgDrAOUKgAFhZXkA4SrkKucq8iFvbmVh5CFpbGNhQmRvAPQAIg5sInJlYwAAoBUjcgAA4DXYMd0AAmVpa2/7KhIrKCsuK/IBACsAAAkrZQAAATRm6g0EK28AcgDlAOsNYQBzorgDECsAAAAAEit5AG0A0WMAAWNuFislK2sAAAFhcxsrIStwAHAAcgBvAPgAFw5pAG0AAKA8InMA8AD9DQABYXMsKyEr8AAXDnIAbgA7gP4A/kDsATgrOyswG2QA5QBnAmUAcwCAgdcAO2JkAEMrRCtJK9dAYaCgInIAAKAxKgCgMCqAAWVwcwBRK1MraSvhAAkh4qKkIlsrXysAAAAAYytvAHQAAKA2I2kAcgAAoPEqb+A12GXdcgBrAACg2irhAHgociJpbWUAAKA0IIABYWlwAHYreSu3K2QA5QC+DYADYWRlbXBzdACFK6MrmiunK6wrsCuzK24iZ2xlAACitSVkbHFykCuUK5ornCvvIXduAKC/JeUhZnRloMMl8QACBwCgXCJpImdodABloLkl8QBdDG8AdAAAoOwlaSJudXMAAKA6KuwhdXMAoDkqYgAAoM0p6SFtZQCgOyrlInppdW0AoOIjgAFjaHQAwivKK80rAAFyecYrySsA4DXYydxGZGMAeQBbZPIhb2tnYQABaW/UK9creAD0ANERaCJlYWQAAAFsct4r5ytlAGYAdABhAHIAcgBvAPcAXQbpJGdodGFycm93AKCgIQAJQUhhYmNkZmdobG1vcHJzdHV3CiwNLBEsHSwnLDEsQCxLLFIsYix6LIQsjyzLLOgs7Sz/LAotcgDyAAkDYQByAACgYykAAWNyFSwbLHUAdABlADuA+gD6QPIACQ1yAOMBIywAACUseQBeZHYAZQBtYQABaXkrLDAscgBjADuA+wD7QENkgAFhYmgANyw6LD0scgDyANEO7CFhY3FhYQDyAOAOAAFpckQsSCzzIWh0AKB+KQDgNdgy3XIAYQB2AGUAO4D5APlAYQFWLF8scgAAAWxyWixcLACgvyEAoL4hbABrAACggCUAAWN0Zix2LG8CbCwAAAAAcyxyAG4AZaAcI3IAAKAcI28AcAAAoA8jcgBpAACg+CUAAWFsfiyBLGMAcgBrYTuAqACoQAABZ3CILIssbwBuAHNhZgAA4DXYZt0AA2FkaGxzdZksniynLLgsuyzFLHIAcgBvAPcACQ1vAHcAbgBhAHIAcgBvAPcA2A5hI3Jwb29uAAABbHKvLLMsZQBmAPQAWyxpAGcAaAD0AF0sdQDzAKYOaQAAocUDaGzBLMIs0mNvAG4AxWPwI2Fycm93cwCgyCGAAWNpdADRLOEs5CxvAtcsAAAAAN4scgBuAGWgHSNyAACgHSNvAHAAAKAOI24AZwBvYXIAaQAAoPklYwByAADgNdjK3IABZGlyAPMs9yz6LG8AdAAAoPAi7CFkZWlhaQBmoLUlAKC0JQABYW0DLQYtcgDyAMosbAA7gPwA/EDhIm5nbGUAoKcpgAdBQkRhY2RlZmxub3Byc3oAJy0qLTAtNC2bLZ0toS2/LcMtxy3TLdgt3C3gLfwtcgDyABADYQByAHag6CoAoOkqYQBzAOgA/gIAAW5yOC08LechcnQAoJwpgANla25wcnN0AJkpSC1NLVQtXi1iLYItYQBwAHAA4QAaHG8AdABoAGkAbgDnAKEXgAFoaXIAoSmzJFotbwBwAPQAdCVooJUh7wD4JgABaXVmLWotZwBtAOEAuygAAWJwbi14LXMjZXRuZXEAceCKIgD+AODLKgD+cyNldG5lcQBx4IsiAP4A4MwqAP4AAWhyhi2KLWUAdADhABIraSNhbmdsZQAAAWxyki2WLeUhZnQAoLIiaSJnaHQAAKCzInkAMmThIXNoAKCiIoABZWxyAKcttC24LWKiKCKuLQAAAACyLWEAcgAAoLsicQAAoFoi7CFpcACg7iIAAWJ0vC1eD2EA8gBfD3IAAOA12DPddAByAOkAlS1zAHUAAAFicM0t0C0A4IIi0iAA4IMi0iBwAGYAAOA12GfdcgBvAPAAWQt0AHIA6QCaLQABY3XkLegtcgAA4DXYy9wAAWJw7C30LW4AAAFFZXUt8S0A4IoiAP5uAAABRWV/LfktAOCLIgD+6SJnemFnAKCaKYADY2Vmb3BycwANLhAuJS4pLiMuLi40LukhcmN1YQABZGkULiEuAAFiZxguHC5hAHIAAKBfKmUAcaAnIgCgWSLlIXJwAKAYIXIAAOA12DTdcABmAADgNdho3WWgQCJhAHQA6ABqD2MAcgAA4DXYzNzjCuQRUC4AAFQuAABYLmIuAAAAAGMubS5wLnQuAAAAAIguki4AAJouJxIqEnQAcgDpAB0ScgAA4DXYNd0AAUFhWy5eLnIA8gDnAnIA8gCTB75jAAFBYWYuaS5yAPIA4AJyAPIAjAdhAPAAeh5pAHMAAKD7IoABZHB0APgReS6DLgABZmx9LoAuAOA12GnddQDzAP8RaQBtAOUABBIAAUFhiy6OLnIA8gDuAnIA8gCaBwABY3GVLgoScgAA4DXYzdwAAXB0nS6hLmwAdQDzACUScgDpACASAARhY2VmaW9zdbEuvC7ELsguzC7PLtQu2S5jAAABdXm2LrsudABlADuA/QD9QE9kAAFpecAuwy5yAGMAd2FLZG4AO4ClAKVAcgAA4DXYNt1jAHkAV2RwAGYAAOA12GrdYwByAADgNdjO3AABY23dLt8ueQBOZGwAO4D/AP9AAAVhY2RlZmhpb3N38y73Lv8uAi8MLxAvEy8YLx0vIi9jInV0ZQB6YQABYXn7Lv4u8iFvbn5hN2RvAHQAfGEAAWV0Bi8KL3QAcgDmAB8QYQC2Y3IAAOA12DfdYwB5ADZk5yJyYXJyAKDdIXAAZgAA4DXYa91jAHIAAOA12M/cAAFqbiYvKC8AoA0gagAAoAwg");
	} });
	var require_decode_data_xml = __commonJS({ "node_modules/htmlparser2/node_modules/entities/dist/commonjs/generated/decode-data-xml.js"(exports2) {
		"use strict";
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.xmlDecodeTree = void 0;
		exports2.xmlDecodeTree = (0, require_decode_shared().decodeBase64)("AAJhZ2xxBwARABMAFQBtAg0AAAAAAA8AcAAmYG8AcwAnYHQAPmB0ADxg9SFvdCJg");
	} });
	var require_bin_trie_flags = __commonJS({ "node_modules/htmlparser2/node_modules/entities/dist/commonjs/internal/bin-trie-flags.js"(exports2) {
		"use strict";
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.BinTrieFlags = void 0;
		var BinTrieFlags;
		(function(BinTrieFlags2) {
			BinTrieFlags2[BinTrieFlags2.VALUE_LENGTH = 49152] = "VALUE_LENGTH", BinTrieFlags2[BinTrieFlags2.FLAG13 = 8192] = "FLAG13", BinTrieFlags2[BinTrieFlags2.BRANCH_LENGTH = 8064] = "BRANCH_LENGTH", BinTrieFlags2[BinTrieFlags2.JUMP_TABLE = 127] = "JUMP_TABLE";
		})(BinTrieFlags || (exports2.BinTrieFlags = BinTrieFlags = {}));
	} });
	var require_decode = __commonJS({ "node_modules/htmlparser2/node_modules/entities/dist/commonjs/decode.js"(exports2) {
		"use strict";
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.xmlDecodeTree = exports2.htmlDecodeTree = exports2.replaceCodePoint = exports2.fromCodePoint = exports2.decodeCodePoint = exports2.EntityDecoder = exports2.DecodingMode = void 0;
		exports2.determineBranch = determineBranch;
		exports2.decodeHTML = decodeHTML2;
		exports2.decodeHTMLAttribute = decodeHTMLAttribute2;
		exports2.decodeHTMLStrict = decodeHTMLStrict2;
		exports2.decodeXML = decodeXML2;
		var decode_codepoint_js_1 = require_decode_codepoint(), decode_data_html_js_1 = require_decode_data_html(), decode_data_xml_js_1 = require_decode_data_xml(), bin_trie_flags_js_1 = require_bin_trie_flags(), CharCodes;
		(function(CharCodes2) {
			CharCodes2[CharCodes2.NUM = 35] = "NUM", CharCodes2[CharCodes2.SEMI = 59] = "SEMI", CharCodes2[CharCodes2.EQUALS = 61] = "EQUALS", CharCodes2[CharCodes2.ZERO = 48] = "ZERO", CharCodes2[CharCodes2.NINE = 57] = "NINE", CharCodes2[CharCodes2.LOWER_A = 97] = "LOWER_A", CharCodes2[CharCodes2.LOWER_F = 102] = "LOWER_F", CharCodes2[CharCodes2.LOWER_X = 120] = "LOWER_X", CharCodes2[CharCodes2.LOWER_Z = 122] = "LOWER_Z", CharCodes2[CharCodes2.UPPER_A = 65] = "UPPER_A", CharCodes2[CharCodes2.UPPER_F = 70] = "UPPER_F", CharCodes2[CharCodes2.UPPER_Z = 90] = "UPPER_Z";
		})(CharCodes || (CharCodes = {}));
		var TO_LOWER_BIT2 = 32;
		function isNumber2(code) {
			return code >= CharCodes.ZERO && code <= CharCodes.NINE;
		}
		function isHexadecimalCharacter(code) {
			return code >= CharCodes.UPPER_A && code <= CharCodes.UPPER_F || code >= CharCodes.LOWER_A && code <= CharCodes.LOWER_F;
		}
		function isAsciiAlphaNumeric(code) {
			return code >= CharCodes.UPPER_A && code <= CharCodes.UPPER_Z || code >= CharCodes.LOWER_A && code <= CharCodes.LOWER_Z || isNumber2(code);
		}
		function isEntityInAttributeInvalidEnd2(code) {
			return code === CharCodes.EQUALS || isAsciiAlphaNumeric(code);
		}
		var EntityDecoderState;
		(function(EntityDecoderState2) {
			EntityDecoderState2[EntityDecoderState2.EntityStart = 0] = "EntityStart", EntityDecoderState2[EntityDecoderState2.NumericStart = 1] = "NumericStart", EntityDecoderState2[EntityDecoderState2.NumericDecimal = 2] = "NumericDecimal", EntityDecoderState2[EntityDecoderState2.NumericHex = 3] = "NumericHex", EntityDecoderState2[EntityDecoderState2.NamedEntity = 4] = "NamedEntity";
		})(EntityDecoderState || (EntityDecoderState = {}));
		var DecodingMode2;
		(function(DecodingMode3) {
			DecodingMode3[DecodingMode3.Legacy = 0] = "Legacy", DecodingMode3[DecodingMode3.Strict = 1] = "Strict", DecodingMode3[DecodingMode3.Attribute = 2] = "Attribute";
		})(DecodingMode2 || (exports2.DecodingMode = DecodingMode2 = {}));
		var EntityDecoder = class {
			constructor(decodeTree, emitCodePoint, errors) {
				this.decodeTree = decodeTree, this.emitCodePoint = emitCodePoint, this.errors = errors, this.state = EntityDecoderState.EntityStart, this.consumed = 1, this.result = 0, this.treeIndex = 0, this.excess = 1, this.decodeMode = DecodingMode2.Strict, this.runConsumed = 0;
			}
			startEntity(decodeMode) {
				this.decodeMode = decodeMode, this.state = EntityDecoderState.EntityStart, this.result = 0, this.treeIndex = 0, this.excess = 1, this.consumed = 1, this.runConsumed = 0;
			}
			write(input, offset) {
				switch (this.state) {
					case EntityDecoderState.EntityStart: return input.charCodeAt(offset) === CharCodes.NUM ? (this.state = EntityDecoderState.NumericStart, this.consumed += 1, this.stateNumericStart(input, offset + 1)) : (this.state = EntityDecoderState.NamedEntity, this.stateNamedEntity(input, offset));
					case EntityDecoderState.NumericStart: return this.stateNumericStart(input, offset);
					case EntityDecoderState.NumericDecimal: return this.stateNumericDecimal(input, offset);
					case EntityDecoderState.NumericHex: return this.stateNumericHex(input, offset);
					case EntityDecoderState.NamedEntity: return this.stateNamedEntity(input, offset);
				}
			}
			stateNumericStart(input, offset) {
				return offset >= input.length ? -1 : (input.charCodeAt(offset) | TO_LOWER_BIT2) === CharCodes.LOWER_X ? (this.state = EntityDecoderState.NumericHex, this.consumed += 1, this.stateNumericHex(input, offset + 1)) : (this.state = EntityDecoderState.NumericDecimal, this.stateNumericDecimal(input, offset));
			}
			stateNumericHex(input, offset) {
				for (; offset < input.length;) {
					let char = input.charCodeAt(offset);
					if (isNumber2(char) || isHexadecimalCharacter(char)) {
						let digit = char <= CharCodes.NINE ? char - CharCodes.ZERO : (char | TO_LOWER_BIT2) - CharCodes.LOWER_A + 10;
						this.result = this.result * 16 + digit, this.consumed++, offset++;
					} else return this.emitNumericEntity(char, 3);
				}
				return -1;
			}
			stateNumericDecimal(input, offset) {
				for (; offset < input.length;) {
					let char = input.charCodeAt(offset);
					if (isNumber2(char)) this.result = this.result * 10 + (char - CharCodes.ZERO), this.consumed++, offset++;
					else return this.emitNumericEntity(char, 2);
				}
				return -1;
			}
			emitNumericEntity(lastCp, expectedLength) {
				var _a;
				if (this.consumed <= expectedLength) return (_a = this.errors) === null || _a === void 0 || _a.absenceOfDigitsInNumericCharacterReference(this.consumed), 0;
				if (lastCp === CharCodes.SEMI) this.consumed += 1;
				else if (this.decodeMode === DecodingMode2.Strict) return 0;
				return this.emitCodePoint((0, decode_codepoint_js_1.replaceCodePoint)(this.result), this.consumed), this.errors && (lastCp !== CharCodes.SEMI && this.errors.missingSemicolonAfterCharacterReference(), this.errors.validateNumericCharacterReference(this.result)), this.consumed;
			}
			stateNamedEntity(input, offset) {
				let { decodeTree } = this, current = decodeTree[this.treeIndex], valueLength = (current & bin_trie_flags_js_1.BinTrieFlags.VALUE_LENGTH) >> 14;
				for (; offset < input.length;) {
					if (valueLength === 0 && (current & bin_trie_flags_js_1.BinTrieFlags.FLAG13) !== 0) {
						let runLength = (current & bin_trie_flags_js_1.BinTrieFlags.BRANCH_LENGTH) >> 7;
						if (this.runConsumed === 0) {
							let firstChar = current & bin_trie_flags_js_1.BinTrieFlags.JUMP_TABLE;
							if (input.charCodeAt(offset) !== firstChar) return this.result === 0 ? 0 : this.emitNotTerminatedNamedEntity();
							offset++, this.excess++, this.runConsumed++;
						}
						for (; this.runConsumed < runLength;) {
							if (offset >= input.length) return -1;
							let charIndexInPacked = this.runConsumed - 1, packedWord = decodeTree[this.treeIndex + 1 + (charIndexInPacked >> 1)], expectedChar = charIndexInPacked % 2 === 0 ? packedWord & 255 : packedWord >> 8 & 255;
							if (input.charCodeAt(offset) !== expectedChar) return this.runConsumed = 0, this.result === 0 ? 0 : this.emitNotTerminatedNamedEntity();
							offset++, this.excess++, this.runConsumed++;
						}
						this.runConsumed = 0, this.treeIndex += 1 + (runLength >> 1), current = decodeTree[this.treeIndex], valueLength = (current & bin_trie_flags_js_1.BinTrieFlags.VALUE_LENGTH) >> 14;
					}
					if (offset >= input.length) break;
					let char = input.charCodeAt(offset);
					if (char === CharCodes.SEMI && valueLength !== 0 && (current & bin_trie_flags_js_1.BinTrieFlags.FLAG13) !== 0) return this.emitNamedEntityData(this.treeIndex, valueLength, this.consumed + this.excess);
					if (this.treeIndex = determineBranch(decodeTree, current, this.treeIndex + Math.max(1, valueLength), char), this.treeIndex < 0) return this.result === 0 || this.decodeMode === DecodingMode2.Attribute && (valueLength === 0 || isEntityInAttributeInvalidEnd2(char)) ? 0 : this.emitNotTerminatedNamedEntity();
					if (current = decodeTree[this.treeIndex], valueLength = (current & bin_trie_flags_js_1.BinTrieFlags.VALUE_LENGTH) >> 14, valueLength !== 0) {
						if (char === CharCodes.SEMI) return this.emitNamedEntityData(this.treeIndex, valueLength, this.consumed + this.excess);
						this.decodeMode !== DecodingMode2.Strict && (current & bin_trie_flags_js_1.BinTrieFlags.FLAG13) === 0 && (this.result = this.treeIndex, this.consumed += this.excess, this.excess = 0);
					}
					offset++, this.excess++;
				}
				return -1;
			}
			emitNotTerminatedNamedEntity() {
				var _a;
				let { result, decodeTree } = this, valueLength = (decodeTree[result] & bin_trie_flags_js_1.BinTrieFlags.VALUE_LENGTH) >> 14;
				return this.emitNamedEntityData(result, valueLength, this.consumed), (_a = this.errors) === null || _a === void 0 || _a.missingSemicolonAfterCharacterReference(), this.consumed;
			}
			emitNamedEntityData(result, valueLength, consumed) {
				let { decodeTree } = this;
				return this.emitCodePoint(valueLength === 1 ? decodeTree[result] & ~(bin_trie_flags_js_1.BinTrieFlags.VALUE_LENGTH | bin_trie_flags_js_1.BinTrieFlags.FLAG13) : decodeTree[result + 1], consumed), valueLength === 3 && this.emitCodePoint(decodeTree[result + 2], consumed), consumed;
			}
			end() {
				var _a;
				switch (this.state) {
					case EntityDecoderState.NamedEntity: return this.result !== 0 && (this.decodeMode !== DecodingMode2.Attribute || this.result === this.treeIndex) ? this.emitNotTerminatedNamedEntity() : 0;
					case EntityDecoderState.NumericDecimal: return this.emitNumericEntity(0, 2);
					case EntityDecoderState.NumericHex: return this.emitNumericEntity(0, 3);
					case EntityDecoderState.NumericStart: return (_a = this.errors) === null || _a === void 0 || _a.absenceOfDigitsInNumericCharacterReference(this.consumed), 0;
					case EntityDecoderState.EntityStart: return 0;
				}
			}
		};
		exports2.EntityDecoder = EntityDecoder;
		function getDecoder(decodeTree) {
			let returnValue = "", decoder = new EntityDecoder(decodeTree, (data) => returnValue += (0, decode_codepoint_js_1.fromCodePoint)(data));
			return function(input, decodeMode) {
				let lastIndex = 0, offset = 0;
				for (; (offset = input.indexOf("&", offset)) >= 0;) {
					returnValue += input.slice(lastIndex, offset), decoder.startEntity(decodeMode);
					let length = decoder.write(input, offset + 1);
					if (length < 0) {
						lastIndex = offset + decoder.end();
						break;
					}
					lastIndex = offset + length, offset = length === 0 ? lastIndex + 1 : lastIndex;
				}
				let result = returnValue + input.slice(lastIndex);
				return returnValue = "", result;
			};
		}
		function determineBranch(decodeTree, current, nodeIndex, char) {
			let branchCount = (current & bin_trie_flags_js_1.BinTrieFlags.BRANCH_LENGTH) >> 7, jumpOffset = current & bin_trie_flags_js_1.BinTrieFlags.JUMP_TABLE;
			if (branchCount === 0) return jumpOffset !== 0 && char === jumpOffset ? nodeIndex : -1;
			if (jumpOffset) {
				let value = char - jumpOffset;
				return value < 0 || value >= branchCount ? -1 : decodeTree[nodeIndex + value] - 1;
			}
			let packedKeySlots = branchCount + 1 >> 1, lo = 0, hi = branchCount - 1;
			for (; lo <= hi;) {
				let mid = lo + hi >>> 1, midKey = decodeTree[nodeIndex + (mid >> 1)] >> (mid & 1) * 8 & 255;
				if (midKey < char) lo = mid + 1;
				else if (midKey > char) hi = mid - 1;
				else return decodeTree[nodeIndex + packedKeySlots + mid];
			}
			return -1;
		}
		var htmlDecoder = getDecoder(decode_data_html_js_1.htmlDecodeTree), xmlDecoder = getDecoder(decode_data_xml_js_1.xmlDecodeTree);
		function decodeHTML2(htmlString, mode = DecodingMode2.Legacy) {
			return htmlDecoder(htmlString, mode);
		}
		function decodeHTMLAttribute2(htmlAttribute) {
			return htmlDecoder(htmlAttribute, DecodingMode2.Attribute);
		}
		function decodeHTMLStrict2(htmlString) {
			return htmlDecoder(htmlString, DecodingMode2.Strict);
		}
		function decodeXML2(xmlString) {
			return xmlDecoder(xmlString, DecodingMode2.Strict);
		}
		var decode_codepoint_js_2 = require_decode_codepoint();
		Object.defineProperty(exports2, "decodeCodePoint", {
			enumerable: !0,
			get: function() {
				return decode_codepoint_js_2.decodeCodePoint;
			}
		});
		Object.defineProperty(exports2, "fromCodePoint", {
			enumerable: !0,
			get: function() {
				return decode_codepoint_js_2.fromCodePoint;
			}
		});
		Object.defineProperty(exports2, "replaceCodePoint", {
			enumerable: !0,
			get: function() {
				return decode_codepoint_js_2.replaceCodePoint;
			}
		});
		var decode_data_html_js_2 = require_decode_data_html();
		Object.defineProperty(exports2, "htmlDecodeTree", {
			enumerable: !0,
			get: function() {
				return decode_data_html_js_2.htmlDecodeTree;
			}
		});
		var decode_data_xml_js_2 = require_decode_data_xml();
		Object.defineProperty(exports2, "xmlDecodeTree", {
			enumerable: !0,
			get: function() {
				return decode_data_xml_js_2.xmlDecodeTree;
			}
		});
	} });
	var require_Tokenizer = __commonJS({ "node_modules/htmlparser2/dist/commonjs/Tokenizer.js"(exports2) {
		"use strict";
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.QuoteType = void 0;
		var decode_1 = require_decode(), CharCodes;
		(function(CharCodes2) {
			CharCodes2[CharCodes2.Tab = 9] = "Tab", CharCodes2[CharCodes2.NewLine = 10] = "NewLine", CharCodes2[CharCodes2.FormFeed = 12] = "FormFeed", CharCodes2[CharCodes2.CarriageReturn = 13] = "CarriageReturn", CharCodes2[CharCodes2.Space = 32] = "Space", CharCodes2[CharCodes2.ExclamationMark = 33] = "ExclamationMark", CharCodes2[CharCodes2.Number = 35] = "Number", CharCodes2[CharCodes2.Amp = 38] = "Amp", CharCodes2[CharCodes2.SingleQuote = 39] = "SingleQuote", CharCodes2[CharCodes2.DoubleQuote = 34] = "DoubleQuote", CharCodes2[CharCodes2.Dash = 45] = "Dash", CharCodes2[CharCodes2.Slash = 47] = "Slash", CharCodes2[CharCodes2.Zero = 48] = "Zero", CharCodes2[CharCodes2.Nine = 57] = "Nine", CharCodes2[CharCodes2.Semi = 59] = "Semi", CharCodes2[CharCodes2.Lt = 60] = "Lt", CharCodes2[CharCodes2.Eq = 61] = "Eq", CharCodes2[CharCodes2.Gt = 62] = "Gt", CharCodes2[CharCodes2.Questionmark = 63] = "Questionmark", CharCodes2[CharCodes2.UpperA = 65] = "UpperA", CharCodes2[CharCodes2.LowerA = 97] = "LowerA", CharCodes2[CharCodes2.UpperF = 70] = "UpperF", CharCodes2[CharCodes2.LowerF = 102] = "LowerF", CharCodes2[CharCodes2.UpperZ = 90] = "UpperZ", CharCodes2[CharCodes2.LowerZ = 122] = "LowerZ", CharCodes2[CharCodes2.LowerX = 120] = "LowerX", CharCodes2[CharCodes2.OpeningSquareBracket = 91] = "OpeningSquareBracket";
		})(CharCodes || (CharCodes = {}));
		var State;
		(function(State2) {
			State2[State2.Text = 1] = "Text", State2[State2.BeforeTagName = 2] = "BeforeTagName", State2[State2.InTagName = 3] = "InTagName", State2[State2.InSelfClosingTag = 4] = "InSelfClosingTag", State2[State2.BeforeClosingTagName = 5] = "BeforeClosingTagName", State2[State2.InClosingTagName = 6] = "InClosingTagName", State2[State2.AfterClosingTagName = 7] = "AfterClosingTagName", State2[State2.BeforeAttributeName = 8] = "BeforeAttributeName", State2[State2.InAttributeName = 9] = "InAttributeName", State2[State2.AfterAttributeName = 10] = "AfterAttributeName", State2[State2.BeforeAttributeValue = 11] = "BeforeAttributeValue", State2[State2.InAttributeValueDq = 12] = "InAttributeValueDq", State2[State2.InAttributeValueSq = 13] = "InAttributeValueSq", State2[State2.InAttributeValueNq = 14] = "InAttributeValueNq", State2[State2.BeforeDeclaration = 15] = "BeforeDeclaration", State2[State2.InDeclaration = 16] = "InDeclaration", State2[State2.InProcessingInstruction = 17] = "InProcessingInstruction", State2[State2.BeforeComment = 18] = "BeforeComment", State2[State2.CDATASequence = 19] = "CDATASequence", State2[State2.InSpecialComment = 20] = "InSpecialComment", State2[State2.InCommentLike = 21] = "InCommentLike", State2[State2.BeforeSpecialS = 22] = "BeforeSpecialS", State2[State2.BeforeSpecialT = 23] = "BeforeSpecialT", State2[State2.SpecialStartSequence = 24] = "SpecialStartSequence", State2[State2.InSpecialTag = 25] = "InSpecialTag", State2[State2.InEntity = 26] = "InEntity";
		})(State || (State = {}));
		function isWhitespace(c) {
			return c === CharCodes.Space || c === CharCodes.NewLine || c === CharCodes.Tab || c === CharCodes.FormFeed || c === CharCodes.CarriageReturn;
		}
		function isEndOfTagSection(c) {
			return c === CharCodes.Slash || c === CharCodes.Gt || isWhitespace(c);
		}
		function isASCIIAlpha(c) {
			return c >= CharCodes.LowerA && c <= CharCodes.LowerZ || c >= CharCodes.UpperA && c <= CharCodes.UpperZ;
		}
		var QuoteType;
		(function(QuoteType2) {
			QuoteType2[QuoteType2.NoValue = 0] = "NoValue", QuoteType2[QuoteType2.Unquoted = 1] = "Unquoted", QuoteType2[QuoteType2.Single = 2] = "Single", QuoteType2[QuoteType2.Double = 3] = "Double";
		})(QuoteType || (exports2.QuoteType = QuoteType = {}));
		var Sequences = {
			Cdata: new Uint8Array([
				67,
				68,
				65,
				84,
				65,
				91
			]),
			CdataEnd: new Uint8Array([
				93,
				93,
				62
			]),
			CommentEnd: new Uint8Array([
				45,
				45,
				62
			]),
			ScriptEnd: new Uint8Array([
				60,
				47,
				115,
				99,
				114,
				105,
				112,
				116
			]),
			StyleEnd: new Uint8Array([
				60,
				47,
				115,
				116,
				121,
				108,
				101
			]),
			TitleEnd: new Uint8Array([
				60,
				47,
				116,
				105,
				116,
				108,
				101
			]),
			TextareaEnd: new Uint8Array([
				60,
				47,
				116,
				101,
				120,
				116,
				97,
				114,
				101,
				97
			]),
			XmpEnd: new Uint8Array([
				60,
				47,
				120,
				109,
				112
			])
		}, Tokenizer = class {
			constructor({ xmlMode = !1, decodeEntities = !0 }, cbs) {
				this.cbs = cbs, this.state = State.Text, this.buffer = "", this.sectionStart = 0, this.index = 0, this.entityStart = 0, this.baseState = State.Text, this.isSpecial = !1, this.running = !0, this.offset = 0, this.currentSequence = void 0, this.sequenceIndex = 0, this.xmlMode = xmlMode, this.decodeEntities = decodeEntities, this.entityDecoder = new decode_1.EntityDecoder(xmlMode ? decode_1.xmlDecodeTree : decode_1.htmlDecodeTree, (cp, consumed) => this.emitCodePoint(cp, consumed));
			}
			reset() {
				this.state = State.Text, this.buffer = "", this.sectionStart = 0, this.index = 0, this.baseState = State.Text, this.currentSequence = void 0, this.running = !0, this.offset = 0;
			}
			write(chunk) {
				this.offset += this.buffer.length, this.buffer = chunk, this.parse();
			}
			end() {
				this.running && this.finish();
			}
			pause() {
				this.running = !1;
			}
			resume() {
				this.running = !0, this.index < this.buffer.length + this.offset && this.parse();
			}
			stateText(c) {
				c === CharCodes.Lt || !this.decodeEntities && this.fastForwardTo(CharCodes.Lt) ? (this.index > this.sectionStart && this.cbs.ontext(this.sectionStart, this.index), this.state = State.BeforeTagName, this.sectionStart = this.index) : this.decodeEntities && c === CharCodes.Amp && this.startEntity();
			}
			stateSpecialStartSequence(c) {
				let isEnd = this.sequenceIndex === this.currentSequence.length;
				if (!(isEnd ? isEndOfTagSection(c) : (c | 32) === this.currentSequence[this.sequenceIndex])) this.isSpecial = !1;
				else if (!isEnd) {
					this.sequenceIndex++;
					return;
				}
				this.sequenceIndex = 0, this.state = State.InTagName, this.stateInTagName(c);
			}
			stateInSpecialTag(c) {
				if (this.sequenceIndex === this.currentSequence.length) {
					if (c === CharCodes.Gt || isWhitespace(c)) {
						let endOfText = this.index - this.currentSequence.length;
						if (this.sectionStart < endOfText) {
							let actualIndex = this.index;
							this.index = endOfText, this.cbs.ontext(this.sectionStart, endOfText), this.index = actualIndex;
						}
						this.isSpecial = !1, this.sectionStart = endOfText + 2, this.stateInClosingTagName(c);
						return;
					}
					this.sequenceIndex = 0;
				}
				(c | 32) === this.currentSequence[this.sequenceIndex] ? this.sequenceIndex += 1 : this.sequenceIndex === 0 ? this.currentSequence === Sequences.TitleEnd ? this.decodeEntities && c === CharCodes.Amp && this.startEntity() : this.fastForwardTo(CharCodes.Lt) && (this.sequenceIndex = 1) : this.sequenceIndex = +(c === CharCodes.Lt);
			}
			stateCDATASequence(c) {
				c === Sequences.Cdata[this.sequenceIndex] ? ++this.sequenceIndex === Sequences.Cdata.length && (this.state = State.InCommentLike, this.currentSequence = Sequences.CdataEnd, this.sequenceIndex = 0, this.sectionStart = this.index + 1) : (this.sequenceIndex = 0, this.state = State.InDeclaration, this.stateInDeclaration(c));
			}
			fastForwardTo(c) {
				for (; ++this.index < this.buffer.length + this.offset;) if (this.buffer.charCodeAt(this.index - this.offset) === c) return !0;
				return this.index = this.buffer.length + this.offset - 1, !1;
			}
			stateInCommentLike(c) {
				c === this.currentSequence[this.sequenceIndex] ? ++this.sequenceIndex === this.currentSequence.length && (this.currentSequence === Sequences.CdataEnd ? this.cbs.oncdata(this.sectionStart, this.index, 2) : this.cbs.oncomment(this.sectionStart, this.index, 2), this.sequenceIndex = 0, this.sectionStart = this.index + 1, this.state = State.Text) : this.sequenceIndex === 0 ? this.fastForwardTo(this.currentSequence[0]) && (this.sequenceIndex = 1) : c !== this.currentSequence[this.sequenceIndex - 1] && (this.sequenceIndex = 0);
			}
			isTagStartChar(c) {
				return this.xmlMode ? !isEndOfTagSection(c) : isASCIIAlpha(c);
			}
			startSpecial(sequence, offset) {
				this.isSpecial = !0, this.currentSequence = sequence, this.sequenceIndex = offset, this.state = State.SpecialStartSequence;
			}
			stateBeforeTagName(c) {
				if (c === CharCodes.ExclamationMark) this.state = State.BeforeDeclaration, this.sectionStart = this.index + 1;
				else if (c === CharCodes.Questionmark) this.state = State.InProcessingInstruction, this.sectionStart = this.index + 1;
				else if (this.isTagStartChar(c)) {
					let lower = c | 32;
					this.sectionStart = this.index, this.xmlMode ? this.state = State.InTagName : lower === Sequences.ScriptEnd[2] ? this.state = State.BeforeSpecialS : lower === Sequences.TitleEnd[2] || lower === Sequences.XmpEnd[2] ? this.state = State.BeforeSpecialT : this.state = State.InTagName;
				} else c === CharCodes.Slash ? this.state = State.BeforeClosingTagName : (this.state = State.Text, this.stateText(c));
			}
			stateInTagName(c) {
				isEndOfTagSection(c) && (this.cbs.onopentagname(this.sectionStart, this.index), this.sectionStart = -1, this.state = State.BeforeAttributeName, this.stateBeforeAttributeName(c));
			}
			stateBeforeClosingTagName(c) {
				isWhitespace(c) || (c === CharCodes.Gt ? this.state = State.Text : (this.state = this.isTagStartChar(c) ? State.InClosingTagName : State.InSpecialComment, this.sectionStart = this.index));
			}
			stateInClosingTagName(c) {
				(c === CharCodes.Gt || isWhitespace(c)) && (this.cbs.onclosetag(this.sectionStart, this.index), this.sectionStart = -1, this.state = State.AfterClosingTagName, this.stateAfterClosingTagName(c));
			}
			stateAfterClosingTagName(c) {
				(c === CharCodes.Gt || this.fastForwardTo(CharCodes.Gt)) && (this.state = State.Text, this.sectionStart = this.index + 1);
			}
			stateBeforeAttributeName(c) {
				c === CharCodes.Gt ? (this.cbs.onopentagend(this.index), this.isSpecial ? (this.state = State.InSpecialTag, this.sequenceIndex = 0) : this.state = State.Text, this.sectionStart = this.index + 1) : c === CharCodes.Slash ? this.state = State.InSelfClosingTag : isWhitespace(c) || (this.state = State.InAttributeName, this.sectionStart = this.index);
			}
			stateInSelfClosingTag(c) {
				c === CharCodes.Gt ? (this.cbs.onselfclosingtag(this.index), this.state = State.Text, this.sectionStart = this.index + 1, this.isSpecial = !1) : isWhitespace(c) || (this.state = State.BeforeAttributeName, this.stateBeforeAttributeName(c));
			}
			stateInAttributeName(c) {
				(c === CharCodes.Eq || isEndOfTagSection(c)) && (this.cbs.onattribname(this.sectionStart, this.index), this.sectionStart = this.index, this.state = State.AfterAttributeName, this.stateAfterAttributeName(c));
			}
			stateAfterAttributeName(c) {
				c === CharCodes.Eq ? this.state = State.BeforeAttributeValue : c === CharCodes.Slash || c === CharCodes.Gt ? (this.cbs.onattribend(QuoteType.NoValue, this.sectionStart), this.sectionStart = -1, this.state = State.BeforeAttributeName, this.stateBeforeAttributeName(c)) : isWhitespace(c) || (this.cbs.onattribend(QuoteType.NoValue, this.sectionStart), this.state = State.InAttributeName, this.sectionStart = this.index);
			}
			stateBeforeAttributeValue(c) {
				c === CharCodes.DoubleQuote ? (this.state = State.InAttributeValueDq, this.sectionStart = this.index + 1) : c === CharCodes.SingleQuote ? (this.state = State.InAttributeValueSq, this.sectionStart = this.index + 1) : isWhitespace(c) || (this.sectionStart = this.index, this.state = State.InAttributeValueNq, this.stateInAttributeValueNoQuotes(c));
			}
			handleInAttributeValue(c, quote) {
				c === quote || !this.decodeEntities && this.fastForwardTo(quote) ? (this.cbs.onattribdata(this.sectionStart, this.index), this.sectionStart = -1, this.cbs.onattribend(quote === CharCodes.DoubleQuote ? QuoteType.Double : QuoteType.Single, this.index + 1), this.state = State.BeforeAttributeName) : this.decodeEntities && c === CharCodes.Amp && this.startEntity();
			}
			stateInAttributeValueDoubleQuotes(c) {
				this.handleInAttributeValue(c, CharCodes.DoubleQuote);
			}
			stateInAttributeValueSingleQuotes(c) {
				this.handleInAttributeValue(c, CharCodes.SingleQuote);
			}
			stateInAttributeValueNoQuotes(c) {
				isWhitespace(c) || c === CharCodes.Gt ? (this.cbs.onattribdata(this.sectionStart, this.index), this.sectionStart = -1, this.cbs.onattribend(QuoteType.Unquoted, this.index), this.state = State.BeforeAttributeName, this.stateBeforeAttributeName(c)) : this.decodeEntities && c === CharCodes.Amp && this.startEntity();
			}
			stateBeforeDeclaration(c) {
				c === CharCodes.OpeningSquareBracket ? (this.state = State.CDATASequence, this.sequenceIndex = 0) : this.state = c === CharCodes.Dash ? State.BeforeComment : State.InDeclaration;
			}
			stateInDeclaration(c) {
				(c === CharCodes.Gt || this.fastForwardTo(CharCodes.Gt)) && (this.cbs.ondeclaration(this.sectionStart, this.index), this.state = State.Text, this.sectionStart = this.index + 1);
			}
			stateInProcessingInstruction(c) {
				(c === CharCodes.Gt || this.fastForwardTo(CharCodes.Gt)) && (this.cbs.onprocessinginstruction(this.sectionStart, this.index), this.state = State.Text, this.sectionStart = this.index + 1);
			}
			stateBeforeComment(c) {
				c === CharCodes.Dash ? (this.state = State.InCommentLike, this.currentSequence = Sequences.CommentEnd, this.sequenceIndex = 2, this.sectionStart = this.index + 1) : this.state = State.InDeclaration;
			}
			stateInSpecialComment(c) {
				(c === CharCodes.Gt || this.fastForwardTo(CharCodes.Gt)) && (this.cbs.oncomment(this.sectionStart, this.index, 0), this.state = State.Text, this.sectionStart = this.index + 1);
			}
			stateBeforeSpecialS(c) {
				let lower = c | 32;
				lower === Sequences.ScriptEnd[3] ? this.startSpecial(Sequences.ScriptEnd, 4) : lower === Sequences.StyleEnd[3] ? this.startSpecial(Sequences.StyleEnd, 4) : (this.state = State.InTagName, this.stateInTagName(c));
			}
			stateBeforeSpecialT(c) {
				switch (c | 32) {
					case Sequences.TitleEnd[3]:
						this.startSpecial(Sequences.TitleEnd, 4);
						break;
					case Sequences.TextareaEnd[3]:
						this.startSpecial(Sequences.TextareaEnd, 4);
						break;
					case Sequences.XmpEnd[3]:
						this.startSpecial(Sequences.XmpEnd, 4);
						break;
					default: this.state = State.InTagName, this.stateInTagName(c);
				}
			}
			startEntity() {
				this.baseState = this.state, this.state = State.InEntity, this.entityStart = this.index, this.entityDecoder.startEntity(this.xmlMode ? decode_1.DecodingMode.Strict : this.baseState === State.Text || this.baseState === State.InSpecialTag ? decode_1.DecodingMode.Legacy : decode_1.DecodingMode.Attribute);
			}
			stateInEntity() {
				let indexInBuffer = this.index - this.offset, length = this.entityDecoder.write(this.buffer, indexInBuffer);
				if (length >= 0) this.state = this.baseState, length === 0 && (this.index -= 1);
				else {
					if (indexInBuffer < this.buffer.length && this.buffer.charCodeAt(indexInBuffer) === CharCodes.Amp) {
						this.state = this.baseState, this.index -= 1;
						return;
					}
					this.index = this.offset + this.buffer.length - 1;
				}
			}
			cleanup() {
				this.running && this.sectionStart !== this.index && (this.state === State.Text || this.state === State.InSpecialTag && this.sequenceIndex === 0 ? (this.cbs.ontext(this.sectionStart, this.index), this.sectionStart = this.index) : (this.state === State.InAttributeValueDq || this.state === State.InAttributeValueSq || this.state === State.InAttributeValueNq) && (this.cbs.onattribdata(this.sectionStart, this.index), this.sectionStart = this.index));
			}
			shouldContinue() {
				return this.index < this.buffer.length + this.offset && this.running;
			}
			parse() {
				for (; this.shouldContinue();) {
					let c = this.buffer.charCodeAt(this.index - this.offset);
					switch (this.state) {
						case State.Text:
							this.stateText(c);
							break;
						case State.SpecialStartSequence:
							this.stateSpecialStartSequence(c);
							break;
						case State.InSpecialTag:
							this.stateInSpecialTag(c);
							break;
						case State.CDATASequence:
							this.stateCDATASequence(c);
							break;
						case State.InAttributeValueDq:
							this.stateInAttributeValueDoubleQuotes(c);
							break;
						case State.InAttributeName:
							this.stateInAttributeName(c);
							break;
						case State.InCommentLike:
							this.stateInCommentLike(c);
							break;
						case State.InSpecialComment:
							this.stateInSpecialComment(c);
							break;
						case State.BeforeAttributeName:
							this.stateBeforeAttributeName(c);
							break;
						case State.InTagName:
							this.stateInTagName(c);
							break;
						case State.InClosingTagName:
							this.stateInClosingTagName(c);
							break;
						case State.BeforeTagName:
							this.stateBeforeTagName(c);
							break;
						case State.AfterAttributeName:
							this.stateAfterAttributeName(c);
							break;
						case State.InAttributeValueSq:
							this.stateInAttributeValueSingleQuotes(c);
							break;
						case State.BeforeAttributeValue:
							this.stateBeforeAttributeValue(c);
							break;
						case State.BeforeClosingTagName:
							this.stateBeforeClosingTagName(c);
							break;
						case State.AfterClosingTagName:
							this.stateAfterClosingTagName(c);
							break;
						case State.BeforeSpecialS:
							this.stateBeforeSpecialS(c);
							break;
						case State.BeforeSpecialT:
							this.stateBeforeSpecialT(c);
							break;
						case State.InAttributeValueNq:
							this.stateInAttributeValueNoQuotes(c);
							break;
						case State.InSelfClosingTag:
							this.stateInSelfClosingTag(c);
							break;
						case State.InDeclaration:
							this.stateInDeclaration(c);
							break;
						case State.BeforeDeclaration:
							this.stateBeforeDeclaration(c);
							break;
						case State.BeforeComment:
							this.stateBeforeComment(c);
							break;
						case State.InProcessingInstruction:
							this.stateInProcessingInstruction(c);
							break;
						case State.InEntity:
							this.stateInEntity();
							break;
					}
					this.index++;
				}
				this.cleanup();
			}
			finish() {
				this.state === State.InEntity && (this.entityDecoder.end(), this.state = this.baseState), this.handleTrailingData(), this.cbs.onend();
			}
			handleTrailingData() {
				let endIndex = this.buffer.length + this.offset;
				this.sectionStart >= endIndex || (this.state === State.InCommentLike ? this.currentSequence === Sequences.CdataEnd ? this.cbs.oncdata(this.sectionStart, endIndex, 0) : this.cbs.oncomment(this.sectionStart, endIndex, 0) : this.state === State.InTagName || this.state === State.BeforeAttributeName || this.state === State.BeforeAttributeValue || this.state === State.AfterAttributeName || this.state === State.InAttributeName || this.state === State.InAttributeValueSq || this.state === State.InAttributeValueDq || this.state === State.InAttributeValueNq || this.state === State.InClosingTagName || this.cbs.ontext(this.sectionStart, endIndex));
			}
			emitCodePoint(cp, consumed) {
				this.baseState !== State.Text && this.baseState !== State.InSpecialTag ? (this.sectionStart < this.entityStart && this.cbs.onattribdata(this.sectionStart, this.entityStart), this.sectionStart = this.entityStart + consumed, this.index = this.sectionStart - 1, this.cbs.onattribentity(cp)) : (this.sectionStart < this.entityStart && this.cbs.ontext(this.sectionStart, this.entityStart), this.sectionStart = this.entityStart + consumed, this.index = this.sectionStart - 1, this.cbs.ontextentity(cp, this.sectionStart));
			}
		};
		exports2.default = Tokenizer;
	} });
	var require_Parser = __commonJS({ "node_modules/htmlparser2/dist/commonjs/Parser.js"(exports2) {
		"use strict";
		var __createBinding = exports2 && exports2.__createBinding || (Object.create ? (function(o, m, k, k2) {
			k2 === void 0 && (k2 = k);
			var desc = Object.getOwnPropertyDescriptor(m, k);
			(!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) && (desc = {
				enumerable: !0,
				get: function() {
					return m[k];
				}
			}), Object.defineProperty(o, k2, desc);
		}) : (function(o, m, k, k2) {
			k2 === void 0 && (k2 = k), o[k2] = m[k];
		})), __setModuleDefault = exports2 && exports2.__setModuleDefault || (Object.create ? (function(o, v) {
			Object.defineProperty(o, "default", {
				enumerable: !0,
				value: v
			});
		}) : function(o, v) {
			o.default = v;
		}), __importStar = exports2 && exports2.__importStar || (function() {
			var ownKeys = function(o) {
				return ownKeys = Object.getOwnPropertyNames || function(o2) {
					var ar = [];
					for (var k in o2) Object.prototype.hasOwnProperty.call(o2, k) && (ar[ar.length] = k);
					return ar;
				}, ownKeys(o);
			};
			return function(mod) {
				if (mod && mod.__esModule) return mod;
				var result = {};
				if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) k[i] !== "default" && __createBinding(result, mod, k[i]);
				return __setModuleDefault(result, mod), result;
			};
		})();
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.Parser = void 0;
		var Tokenizer_js_1 = __importStar(require_Tokenizer()), decode_1 = require_decode(), formTags = /* @__PURE__ */ new Set([
			"input",
			"option",
			"optgroup",
			"select",
			"button",
			"datalist",
			"textarea"
		]), pTag = /* @__PURE__ */ new Set(["p"]), tableSectionTags = /* @__PURE__ */ new Set(["thead", "tbody"]), ddtTags = /* @__PURE__ */ new Set(["dd", "dt"]), rtpTags = /* @__PURE__ */ new Set(["rt", "rp"]), openImpliesClose = /* @__PURE__ */ new Map([
			["tr", /* @__PURE__ */ new Set([
				"tr",
				"th",
				"td"
			])],
			["th", /* @__PURE__ */ new Set(["th"])],
			["td", /* @__PURE__ */ new Set([
				"thead",
				"th",
				"td"
			])],
			["body", /* @__PURE__ */ new Set([
				"head",
				"link",
				"script"
			])],
			["li", /* @__PURE__ */ new Set(["li"])],
			["p", pTag],
			["h1", pTag],
			["h2", pTag],
			["h3", pTag],
			["h4", pTag],
			["h5", pTag],
			["h6", pTag],
			["select", formTags],
			["input", formTags],
			["output", formTags],
			["button", formTags],
			["datalist", formTags],
			["textarea", formTags],
			["option", /* @__PURE__ */ new Set(["option"])],
			["optgroup", /* @__PURE__ */ new Set(["optgroup", "option"])],
			["dd", ddtTags],
			["dt", ddtTags],
			["address", pTag],
			["article", pTag],
			["aside", pTag],
			["blockquote", pTag],
			["details", pTag],
			["div", pTag],
			["dl", pTag],
			["fieldset", pTag],
			["figcaption", pTag],
			["figure", pTag],
			["footer", pTag],
			["form", pTag],
			["header", pTag],
			["hr", pTag],
			["main", pTag],
			["nav", pTag],
			["ol", pTag],
			["pre", pTag],
			["section", pTag],
			["table", pTag],
			["ul", pTag],
			["rt", rtpTags],
			["rp", rtpTags],
			["tbody", tableSectionTags],
			["tfoot", tableSectionTags]
		]), voidElements2 = /* @__PURE__ */ new Set([
			"area",
			"base",
			"basefont",
			"br",
			"col",
			"command",
			"embed",
			"frame",
			"hr",
			"img",
			"input",
			"isindex",
			"keygen",
			"link",
			"meta",
			"param",
			"source",
			"track",
			"wbr"
		]), foreignContextElements = /* @__PURE__ */ new Set(["math", "svg"]), htmlIntegrationElements = /* @__PURE__ */ new Set([
			"mi",
			"mo",
			"mn",
			"ms",
			"mtext",
			"annotation-xml",
			"foreignobject",
			"desc",
			"title"
		]), reNameEnd = /\s|\//, Parser = class {
			constructor(cbs, options = {}) {
				var _a, _b, _c, _d, _e, _f;
				this.options = options, this.startIndex = 0, this.endIndex = 0, this.openTagStart = 0, this.tagname = "", this.attribname = "", this.attribvalue = "", this.attribs = null, this.stack = [], this.buffers = [], this.bufferOffset = 0, this.writeIndex = 0, this.ended = !1, this.cbs = cbs ?? {}, this.htmlMode = !this.options.xmlMode, this.lowerCaseTagNames = (_a = options.lowerCaseTags) !== null && _a !== void 0 ? _a : this.htmlMode, this.lowerCaseAttributeNames = (_b = options.lowerCaseAttributeNames) !== null && _b !== void 0 ? _b : this.htmlMode, this.recognizeSelfClosing = (_c = options.recognizeSelfClosing) !== null && _c !== void 0 ? _c : !this.htmlMode, this.tokenizer = new ((_d = options.Tokenizer) !== null && _d !== void 0 ? _d : Tokenizer_js_1.default)(this.options, this), this.foreignContext = [!this.htmlMode], (_f = (_e = this.cbs).onparserinit) === null || _f === void 0 || _f.call(_e, this);
			}
			ontext(start, endIndex) {
				var _a, _b;
				let data = this.getSlice(start, endIndex);
				this.endIndex = endIndex - 1, (_b = (_a = this.cbs).ontext) === null || _b === void 0 || _b.call(_a, data), this.startIndex = endIndex;
			}
			ontextentity(cp, endIndex) {
				var _a, _b;
				this.endIndex = endIndex - 1, (_b = (_a = this.cbs).ontext) === null || _b === void 0 || _b.call(_a, (0, decode_1.fromCodePoint)(cp)), this.startIndex = endIndex;
			}
			isVoidElement(name) {
				return this.htmlMode && voidElements2.has(name);
			}
			onopentagname(start, endIndex) {
				this.endIndex = endIndex;
				let name = this.getSlice(start, endIndex);
				this.lowerCaseTagNames && (name = name.toLowerCase()), this.emitOpenTag(name);
			}
			emitOpenTag(name) {
				var _a, _b, _c, _d;
				this.openTagStart = this.startIndex, this.tagname = name;
				let impliesClose = this.htmlMode && openImpliesClose.get(name);
				if (impliesClose) for (; this.stack.length > 0 && impliesClose.has(this.stack[0]);) {
					let element = this.stack.shift();
					(_b = (_a = this.cbs).onclosetag) === null || _b === void 0 || _b.call(_a, element, !0);
				}
				this.isVoidElement(name) || (this.stack.unshift(name), this.htmlMode && (foreignContextElements.has(name) ? this.foreignContext.unshift(!0) : htmlIntegrationElements.has(name) && this.foreignContext.unshift(!1))), (_d = (_c = this.cbs).onopentagname) === null || _d === void 0 || _d.call(_c, name), this.cbs.onopentag && (this.attribs = {});
			}
			endOpenTag(isImplied) {
				var _a, _b;
				this.startIndex = this.openTagStart, this.attribs && ((_b = (_a = this.cbs).onopentag) === null || _b === void 0 || _b.call(_a, this.tagname, this.attribs, isImplied), this.attribs = null), this.cbs.onclosetag && this.isVoidElement(this.tagname) && this.cbs.onclosetag(this.tagname, !0), this.tagname = "";
			}
			onopentagend(endIndex) {
				this.endIndex = endIndex, this.endOpenTag(!1), this.startIndex = endIndex + 1;
			}
			onclosetag(start, endIndex) {
				var _a, _b, _c, _d, _e, _f, _g, _h;
				this.endIndex = endIndex;
				let name = this.getSlice(start, endIndex);
				if (this.lowerCaseTagNames && (name = name.toLowerCase()), this.htmlMode && (foreignContextElements.has(name) || htmlIntegrationElements.has(name)) && this.foreignContext.shift(), this.isVoidElement(name)) this.htmlMode && name === "br" && ((_d = (_c = this.cbs).onopentagname) === null || _d === void 0 || _d.call(_c, "br"), (_f = (_e = this.cbs).onopentag) === null || _f === void 0 || _f.call(_e, "br", {}, !0), (_h = (_g = this.cbs).onclosetag) === null || _h === void 0 || _h.call(_g, "br", !1));
				else {
					let pos = this.stack.indexOf(name);
					if (pos !== -1) for (let index = 0; index <= pos; index++) {
						let element = this.stack.shift();
						(_b = (_a = this.cbs).onclosetag) === null || _b === void 0 || _b.call(_a, element, index !== pos);
					}
					else this.htmlMode && name === "p" && (this.emitOpenTag("p"), this.closeCurrentTag(!0));
				}
				this.startIndex = endIndex + 1;
			}
			onselfclosingtag(endIndex) {
				this.endIndex = endIndex, this.recognizeSelfClosing || this.foreignContext[0] ? (this.closeCurrentTag(!1), this.startIndex = endIndex + 1) : this.onopentagend(endIndex);
			}
			closeCurrentTag(isOpenImplied) {
				var _a, _b;
				let name = this.tagname;
				this.endOpenTag(isOpenImplied), this.stack[0] === name && ((_b = (_a = this.cbs).onclosetag) === null || _b === void 0 || _b.call(_a, name, !isOpenImplied), this.stack.shift());
			}
			onattribname(start, endIndex) {
				this.startIndex = start;
				let name = this.getSlice(start, endIndex);
				this.attribname = this.lowerCaseAttributeNames ? name.toLowerCase() : name;
			}
			onattribdata(start, endIndex) {
				this.attribvalue += this.getSlice(start, endIndex);
			}
			onattribentity(cp) {
				this.attribvalue += (0, decode_1.fromCodePoint)(cp);
			}
			onattribend(quote, endIndex) {
				var _a, _b;
				this.endIndex = endIndex, (_b = (_a = this.cbs).onattribute) === null || _b === void 0 || _b.call(_a, this.attribname, this.attribvalue, quote === Tokenizer_js_1.QuoteType.Double ? "\"" : quote === Tokenizer_js_1.QuoteType.Single ? "'" : quote === Tokenizer_js_1.QuoteType.NoValue ? void 0 : null), this.attribs && !Object.prototype.hasOwnProperty.call(this.attribs, this.attribname) && (this.attribs[this.attribname] = this.attribvalue), this.attribvalue = "";
			}
			getInstructionName(value) {
				let index = value.search(reNameEnd), name = index < 0 ? value : value.substr(0, index);
				return this.lowerCaseTagNames && (name = name.toLowerCase()), name;
			}
			ondeclaration(start, endIndex) {
				this.endIndex = endIndex;
				let value = this.getSlice(start, endIndex);
				if (this.cbs.onprocessinginstruction) {
					let name = this.getInstructionName(value);
					this.cbs.onprocessinginstruction(`!${name}`, `!${value}`);
				}
				this.startIndex = endIndex + 1;
			}
			onprocessinginstruction(start, endIndex) {
				this.endIndex = endIndex;
				let value = this.getSlice(start, endIndex);
				if (this.cbs.onprocessinginstruction) {
					let name = this.getInstructionName(value);
					this.cbs.onprocessinginstruction(`?${name}`, `?${value}`);
				}
				this.startIndex = endIndex + 1;
			}
			oncomment(start, endIndex, offset) {
				var _a, _b, _c, _d;
				this.endIndex = endIndex, (_b = (_a = this.cbs).oncomment) === null || _b === void 0 || _b.call(_a, this.getSlice(start, endIndex - offset)), (_d = (_c = this.cbs).oncommentend) === null || _d === void 0 || _d.call(_c), this.startIndex = endIndex + 1;
			}
			oncdata(start, endIndex, offset) {
				var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
				this.endIndex = endIndex;
				let value = this.getSlice(start, endIndex - offset);
				!this.htmlMode || this.options.recognizeCDATA ? ((_b = (_a = this.cbs).oncdatastart) === null || _b === void 0 || _b.call(_a), (_d = (_c = this.cbs).ontext) === null || _d === void 0 || _d.call(_c, value), (_f = (_e = this.cbs).oncdataend) === null || _f === void 0 || _f.call(_e)) : ((_h = (_g = this.cbs).oncomment) === null || _h === void 0 || _h.call(_g, `[CDATA[${value}]]`), (_k = (_j = this.cbs).oncommentend) === null || _k === void 0 || _k.call(_j)), this.startIndex = endIndex + 1;
			}
			onend() {
				var _a, _b;
				if (this.cbs.onclosetag) {
					this.endIndex = this.startIndex;
					for (let index = 0; index < this.stack.length; index++) this.cbs.onclosetag(this.stack[index], !0);
				}
				(_b = (_a = this.cbs).onend) === null || _b === void 0 || _b.call(_a);
			}
			reset() {
				var _a, _b, _c, _d;
				(_b = (_a = this.cbs).onreset) === null || _b === void 0 || _b.call(_a), this.tokenizer.reset(), this.tagname = "", this.attribname = "", this.attribs = null, this.stack.length = 0, this.startIndex = 0, this.endIndex = 0, (_d = (_c = this.cbs).onparserinit) === null || _d === void 0 || _d.call(_c, this), this.buffers.length = 0, this.foreignContext.length = 0, this.foreignContext.unshift(!this.htmlMode), this.bufferOffset = 0, this.writeIndex = 0, this.ended = !1;
			}
			parseComplete(data) {
				this.reset(), this.end(data);
			}
			getSlice(start, end) {
				for (; start - this.bufferOffset >= this.buffers[0].length;) this.shiftBuffer();
				let slice = this.buffers[0].slice(start - this.bufferOffset, end - this.bufferOffset);
				for (; end - this.bufferOffset > this.buffers[0].length;) this.shiftBuffer(), slice += this.buffers[0].slice(0, end - this.bufferOffset);
				return slice;
			}
			shiftBuffer() {
				this.bufferOffset += this.buffers[0].length, this.writeIndex--, this.buffers.shift();
			}
			write(chunk) {
				var _a, _b;
				if (this.ended) {
					(_b = (_a = this.cbs).onerror) === null || _b === void 0 || _b.call(_a, /* @__PURE__ */ new Error(".write() after done!"));
					return;
				}
				this.buffers.push(chunk), this.tokenizer.running && (this.tokenizer.write(chunk), this.writeIndex++);
			}
			end(chunk) {
				var _a, _b;
				if (this.ended) {
					(_b = (_a = this.cbs).onerror) === null || _b === void 0 || _b.call(_a, /* @__PURE__ */ new Error(".end() after done!"));
					return;
				}
				chunk && this.write(chunk), this.ended = !0, this.tokenizer.end();
			}
			pause() {
				this.tokenizer.pause();
			}
			resume() {
				for (this.tokenizer.resume(); this.tokenizer.running && this.writeIndex < this.buffers.length;) this.tokenizer.write(this.buffers[this.writeIndex++]);
				this.ended && this.tokenizer.end();
			}
			parseChunk(chunk) {
				this.write(chunk);
			}
			done(chunk) {
				this.end(chunk);
			}
		};
		exports2.Parser = Parser;
	} });
	function isTag(element) {
		return element.type === ElementType.Tag || element.type === ElementType.Script || element.type === ElementType.Style;
	}
	var ElementType;
	var Root;
	var Text;
	var Directive;
	var Comment;
	var Script;
	var Style;
	var Tag;
	var CDATA;
	var init_dist = __esm({ "node_modules/domutils/node_modules/domelementtype/dist/index.js"() {
		(function(ElementType2) {
			ElementType2.Root = "root", ElementType2.Text = "text", ElementType2.Directive = "directive", ElementType2.Comment = "comment", ElementType2.Script = "script", ElementType2.Style = "style", ElementType2.Tag = "tag", ElementType2.CDATA = "cdata", ElementType2.Doctype = "doctype";
		})(ElementType || (ElementType = {}));
		Root = ElementType.Root, Text = ElementType.Text, Directive = ElementType.Directive, Comment = ElementType.Comment, Script = ElementType.Script, Style = ElementType.Style, Tag = ElementType.Tag, CDATA = ElementType.CDATA, ElementType.Doctype;
	} });
	function isTag2(node) {
		return isTag(node);
	}
	function isCDATA(node) {
		return node.type === ElementType.CDATA;
	}
	function isText(node) {
		return node.type === ElementType.Text;
	}
	function isComment(node) {
		return node.type === ElementType.Comment;
	}
	function hasChildren(node) {
		return Object.hasOwn(node, "children");
	}
	var init_node = __esm({ "node_modules/domutils/node_modules/domhandler/dist/node.js"() {
		init_dist();
	} });
	var init_dist2 = __esm({ "node_modules/domutils/node_modules/domhandler/dist/index.js"() {
		init_node();
	} });
	function filter(isMatch, node, shouldRecurse = !0, limit = Number.POSITIVE_INFINITY) {
		return find(isMatch, Array.isArray(node) ? node : [node], shouldRecurse, limit);
	}
	function find(isMatch, nodes, shouldRecurse, limit) {
		let result = [];
		if (limit <= 0) return result;
		if (!shouldRecurse) {
			let searchedNodes = Array.isArray(nodes) ? nodes : [nodes];
			for (let index = 0; index < searchedNodes.length; index++) {
				let node = searchedNodes[index];
				if (isMatch(node) && (result.push(node), --limit <= 0)) break;
			}
			return result;
		}
		let nodeStack = [Array.isArray(nodes) ? nodes : [nodes]], indexStack = [0];
		for (;;) {
			let top = nodeStack.length - 1;
			if (indexStack[top] >= nodeStack[top].length) {
				if (indexStack.length === 1) return result;
				nodeStack.pop(), indexStack.pop();
				continue;
			}
			let element = nodeStack[top][indexStack[top]++];
			if (isMatch(element) && (result.push(element), --limit <= 0)) return result;
			hasChildren(element) && element.children.length > 0 && (indexStack.push(0), nodeStack.push(element.children));
		}
	}
	function findOne(isMatch, nodes, shouldRecurse = !0) {
		let searchedNodes = Array.isArray(nodes) ? nodes : [nodes];
		for (let node of searchedNodes) {
			if (isTag2(node) && isMatch(node)) return node;
			if (!(shouldRecurse && hasChildren(node))) continue;
			let { children } = node;
			if (children.length > 0) {
				let found = findOneNested(isMatch, children, 1);
				if (found) return found;
			}
		}
		return null;
	}
	function findOneNested(isMatch, nodes, depth) {
		if (depth > 256) {
			let root = nodes[Symbol.iterator](), stack = [{
				iterator: root,
				next: root.next
			}], found = null, failure;
			try {
				for (; stack.length > 0;) {
					let list = stack.pop(), next = Reflect.apply(list.next, list.iterator, []);
					if (next.done) continue;
					let node = next.value;
					if (stack.push(list), isTag2(node) && isMatch(node)) {
						found = node;
						break;
					}
					if (!hasChildren(node)) continue;
					let { children } = node;
					if (children.length > 0) {
						let iterator = children[Symbol.iterator]();
						stack.push({
							iterator,
							next: iterator.next
						});
					}
				}
			} catch (error) {
				failure = { error };
			}
			for (; stack.length > 0;) try {
				stack.pop()?.iterator.return?.();
			} catch (error) {
				failure ??= { error };
			}
			if (failure) throw failure.error;
			return found;
		}
		for (let node of nodes) {
			if (isTag2(node) && isMatch(node)) return node;
			if (!hasChildren(node)) continue;
			let { children } = node;
			if (children.length > 0) {
				let found = findOneNested(isMatch, children, depth + 1);
				if (found) return found;
			}
		}
		return null;
	}
	function existsOne(isMatch, nodes) {
		return findOne(isMatch, nodes) !== null;
	}
	function findAll(isMatch, nodes) {
		let result = [], nodeStack = [Array.isArray(nodes) ? nodes : [nodes]], indexStack = [0];
		for (;;) {
			let top = nodeStack.length - 1;
			if (indexStack[top] >= nodeStack[top].length) {
				if (nodeStack.length === 1) return result;
				nodeStack.pop(), indexStack.pop();
				continue;
			}
			let element = nodeStack[top][indexStack[top]++];
			isTag2(element) && isMatch(element) && result.push(element), hasChildren(element) && element.children.length > 0 && (indexStack.push(0), nodeStack.push(element.children));
		}
	}
	var init_querying = __esm({ "node_modules/domutils/dist/querying.js"() {
		init_dist2();
	} });
	function getChildren(element) {
		return hasChildren(element) ? element.children : [];
	}
	function getParent(element) {
		return element.parent || null;
	}
	function getSiblings(element) {
		let parent = getParent(element);
		if (parent != null) return getChildren(parent);
		let siblings = [element], { prev, next } = element;
		for (; prev != null;) siblings.push(prev), {prev} = prev;
		for (siblings.length > 1 && siblings.reverse(); next != null;) siblings.push(next), {next} = next;
		return siblings;
	}
	function getAttributeValue(element, name) {
		let { attribs } = element;
		return attribs != null && Object.hasOwn(attribs, name) ? attribs[name] : void 0;
	}
	function hasAttrib(element, name) {
		let { attribs } = element;
		return attribs != null && Object.hasOwn(attribs, name) && attribs[name] != null;
	}
	function getName(element) {
		return element.name;
	}
	function nextElementSibling(element) {
		let { next } = element;
		for (; next !== null && !isTag2(next);) ({next} = next);
		return next;
	}
	function prevElementSibling(element) {
		let { prev } = element;
		for (; prev !== null && !isTag2(prev);) ({prev} = prev);
		return prev;
	}
	var init_traversal = __esm({ "node_modules/domutils/dist/traversal.js"() {
		init_dist2();
	} });
	function getAttribCheck(attrib, value) {
		return typeof value == "function" ? (element) => isTag2(element) && value(getAttributeValue(element, attrib)) : (element) => isTag2(element) && getAttributeValue(element, attrib) === value;
	}
	function combineFuncs(isFirstMatch, isSecondMatch) {
		return (element) => isFirstMatch(element) || isSecondMatch(element);
	}
	function compileTest(options) {
		let funcs = Object.entries(options).map(([key, value]) => Object.hasOwn(Checks, key) ? Checks[key](value) : getAttribCheck(key, value));
		return funcs.length === 0 ? null : funcs.reduce(combineFuncs);
	}
	function testElement(options, node) {
		let test = compileTest(options);
		return test ? test(node) : !0;
	}
	function getElements(options, nodes, shouldRecurse, limit = Number.POSITIVE_INFINITY) {
		let test = compileTest(options);
		return test ? filter(test, nodes, shouldRecurse, limit) : [];
	}
	function getElementById(id, nodes, shouldRecurse = !0) {
		return Array.isArray(nodes) || (nodes = [nodes]), findOne(getAttribCheck("id", id), nodes, shouldRecurse);
	}
	function getElementsByTagName(tagName, nodes, shouldRecurse = !0, limit = Number.POSITIVE_INFINITY) {
		return filter(Checks.tag_name(tagName), nodes, shouldRecurse, limit);
	}
	function getElementsByClassName(className, nodes, shouldRecurse = !0, limit = Number.POSITIVE_INFINITY) {
		return filter(getAttribCheck("class", className), nodes, shouldRecurse, limit);
	}
	function getElementsByTagType(type, nodes, shouldRecurse = !0, limit = Number.POSITIVE_INFINITY) {
		return filter(Checks.tag_type(type), nodes, shouldRecurse, limit);
	}
	var Checks;
	var init_legacy = __esm({ "node_modules/domutils/dist/legacy.js"() {
		init_dist2();
		init_querying();
		init_traversal();
		Checks = {
			tag_name(name) {
				return typeof name == "function" ? (element) => isTag2(element) && name(element.name) : name === "*" ? isTag2 : (element) => isTag2(element) && element.name === name;
			},
			tag_type(type) {
				return typeof type == "function" ? (element) => type(element.type) : (element) => element.type === type;
			},
			tag_contains(data) {
				return typeof data == "function" ? (element) => isText(element) && data(element.data) : (element) => isText(element) && element.data === data;
			}
		};
	} });
	function isInvalidCodePoint(codePoint) {
		return codePoint === 0 || codePoint >= 55296 && codePoint <= 57343 || codePoint > 1114111;
	}
	function replaceCodePoint(codePoint) {
		return isInvalidCodePoint(codePoint) ? 65533 : codePoint >= 128 && codePoint <= 159 && c1[codePoint - 128] || codePoint;
	}
	function codePointToString(codePoint) {
		return codePoint - 1 >>> 0 < 127 || codePoint - 160 >>> 0 < 55136 ? String.fromCharCode(codePoint) : String.fromCodePoint(replaceCodePoint(codePoint));
	}
	var c1;
	var init_decode_codepoint = __esm({ "node_modules/domutils/node_modules/entities/dist/decode-codepoint.js"() {
		c1 = [
			8364,
			0,
			8218,
			402,
			8222,
			8230,
			8224,
			8225,
			710,
			8240,
			352,
			8249,
			338,
			0,
			381,
			0,
			0,
			8216,
			8217,
			8220,
			8221,
			8226,
			8211,
			8212,
			732,
			8482,
			353,
			8250,
			339,
			0,
			382,
			376
		];
	} });
	var htmlDecodeData;
	var init_decode_data_html = __esm({ "node_modules/domutils/node_modules/entities/dist/generated/decode-data-html.js"() {
		htmlDecodeData = ["Q=¨`p0AEligMPacutebrevecircyfrgravelphamacrndogonpfpplyFunctionringscrsigntildeumlBackslashrvwedcyecausernoullistafropfrevescrumpeqCHcyOPYacutepitalDifferentialDyleyscaronedilirconintdotedillanterDotfrhiircleDotMinusPlusTimeslockwiseContourIntegralseCurlyDoubleQuoteQuoteolonengruentinttourIntegralpfroductunterClockwiseContourIntegralrossscrupCapDDotrahdJcyScyZcyaggerrrshvcaronyeltafriacriticalAcuteDotubleAcuteGraveTildemondfferentialDopftDotEqualubleContourIntegralDotwnArrowLeftArrowRightArrowTeeongLeftArrowRightArrowRightArrowRightArrowTeeUpArrowDownArrowVerticalBarwnArrowBarUpArrowBreveLeftRightVectorTeeVectorVectorBarRightTeeVectorVectorBarTeeArrowarrowscrtrokENGTHacutecaronircydotfrgravelementmacrptySmallSquareVerySmallSquareogonpfpsilonqualTildeilibriumscrimtaumlxistsponentialEFcyfrilledSmallSquareVerySmallSquareopfrAlluriertrfscrGJcyTammadbrevecedilircydotfrgopfreaterEqualLessFullEqualGreaterLessSlantEqualTildescrtHARDcyacektcircfrilbertSpaceopfrizontalLinescrtrokumpDownHumpEqualIEcyJligOcyacutecircydotfrgravemacrginaryIpliesntegralrsectionvisibleCommaTimesogonpftascrtildeukcymlJcircyfropfscrercyukcyKHcyJcyappacedilyfropfscrLJcyTacutembdangplacetrfrrcaronedilyeftAngleBracketrrowBarRightArrowCeilingDoubleBracketwnTeeVectorVectorBarFloorRightArrowVectorTeeArrowVectorriangleBarEqualUpDownVectorTeeVectorVectorBarVectorBararrowrightarrowssEqualGreaterFullEqualGreaterLessSlantEqualTildefrleftarrowmidotongLeftArrowRightArrowRightArrowleftarrowrightarrowrightarrowpfwerLeftArrowRightArrowscrhtroktMapcyediumSpacellintrffrinusPlusopfscruNJcyacutecaronedilyegativeMediumSpaceThickSpacenSpaceVeryThinSpacestedGreaterGreaterLessLesswLinefroBreaknBreakingSpacepftCongruentupCapDoubleVerticalBarElementqualTildexistsGreaterEqualFullEqualGreaterLessSlantEqualTildeHumpDownHumpEqualLeftTriangleBarEqualssEqualGreaterLessSlantEqualTildeNestedGreaterGreaterLessLessPrecedesEqualSlantEqualReverseElementightTriangleBarEqualSquareSubsetEqualpersetEqualubsetEqualcceedsEqualSlantEqualTildepersetEqualTildeEqualFullEqualTildeVerticalBarscrtildeuOEligacutecircydblacfrgravemacregaicronopfpenCurlyDoubleQuoteQuoterscrlashtildemesumlverBarraceketParenthesisPartialDcyfrhiilusMinusoincareplanepfrecedesEqualSlantEqualTildeimeoductportionalscriQUOTfropfscrRBarrEGacutengrrtlcaronedilyeverseElementquilibriumUpEquilibriumfrhoightAngleBracketrrowBarLeftArrowCeilingDoubleBracketwnTeeVectorVectorBarFloorTeeArrowVectorriangleBarEqualUpDownVectorTeeVectorVectorBarVectorBararrowopfundImpliesrightarrowscrhuleDelayedSHCHcycyOFTcyacutecaronedilircyfrhortDownArrowLeftArrowRightArrowUpArrowigmamallCircleopfqrtuareIntersectionSubsetEqualpersetEqualUnionscrtarubsetEqualcceedsEqualSlantEqualTildehThatmpersetEqualsetTHORNRADESHcycyabucaronedilyfrhereforetaickSpacenSpaceildeEqualFullEqualTildeopfripleDotscrtrokUacuterrocirbrcyevecircydblacfrgravemacrnderBarraceketParenthesisionPlusogonpfpArrowBarDownArrowDownArrowEquilibriumTeeArrowarrowdownarrowperLeftArrowRightArrowsilonringscrtildeumlVDashbarcydashleerbarticalBarLineSeparatorTildeyThinSpacefropfscrvdashWcircedgefropfscrXfriopfscrYAcyIcyUcyacutecircyfropfscrumlZHcyacutecaronydoteroWidthSpacetafropfscraacutebrevecEdircuteyeligfrgravelefsymphphamacrlgpndanddslopevgelemsdaabcdefghrtvbdsphtzarrogonpfpEacireidosproxeqringscrtympeqtildeumlwconintintbNotackcongepsilonprimesimeqrveewedgebrktbrkcongydquoecausemptyvpsirnoutahweenfrigcapircupodotplustimessqcuptartriangledownupuplusveewedgekarowlacklozengesquaretriangledownleftrightnkk12434ocknequivotopfttomwtiexDLRlrHDUduULRlrVHLRhlrboxdLRlrhDUduminusplustimesuLRlrvHLRhlrprimerevevbarscremiimeolbhsubulletmpEeqcacutepandbrcupcapupdotsretoncapsronedilircupssmdotedilmptyvnterdotfrhcyeckmarkiirEceqlearrowleftrightdRSastcircdashefnintmidscirlubsuitoloneqmmatpfnlementxesngdotintpfrodysrrarrossscrubepetdotudarrlreprsclarrppbrcapcapupdotorsrarrmlyeqprecsuccveewedgerenvearrowleftrightveewedwconintintylctydArrHaraggerlethrrshvbkarowlaccaronydaggerrrotseqegltamptyvfishtrharlriamondsuitsegammasinvideontimesonxjcylcornropollarpfteqdotminusplussquareublebarwedgewnarrowdownarrowsharpoonleftrightrbkarowcornropscryoltroktdotrifuarrharwanglezcyigrarreDDototacutestercaronircolonydotefDotrgravesdotlinterslsdotmacrptysetvsp134ngspogonpfparsllussilonvqcircolonsimlantgtrlessualsestivDDvparslrDotarrscrdotimtahumlroxclistpectationonentialefallingdotseqcyemalefiligligligriligjliglatligtnsnofopfrallkvpartintrac123456823534584556878slownscrgElacutemmadpbrevecircydotelqqslantsccdotollesfrggimeljcylEajnEapproxeqqsimopfravescrimeltccirdotlParquestrapproxrrdoteqlessqlesslesssimvertneqqnEhArrairsplfmiltrdcyrcirwbarcirceartsuitlliprconfrksearowwarowoarrmthtokleftarrowrightarrowpfrbarscrlashtrokybullpheniacutecircyecyxclffrgraveiiintntnfinotajligmacrgelinepartthofpedncarefintieodottcalegersrcallarhkprodocygonpftaprodquestscrinEdotsvvtildeukcymljcircyfrmathopfscrercyukcykappavcedilyfrgreenhcyjcyopfscrlAarrrrtailBarrEgHaracuteemptyvgranmbdangdlepquorrbfsfshklpplsimtltailesbarrbrkracekkeslducaronedililubydcaquorrdharusharsheftarrowtailharpoondownupleftarrowsrightarrowsharpoonssquigarrowthreetimesgqqslantsccdotorgessapproxdoteqgtrqgtrgtrsimfishtloorrgEhardulblkjcylarrcornerhardtrimidotoustachenEapproxeqqsimoangrrbrkngleftarrowrightarrowmapstorightarrowoparrowleftrightparflustimeswastbarzengefparltrarrcornerhardmtrisaquocrhimegqbuortroktccirdothreeimeslarrquestrPariefurdsharuharvertneqqnEmDDotacrletesepstodownleftuprkercommaydasheasuredanglefrhoicrodastcirdotnusbdulcpdrnplusodelspfpscrtposultimapmapnGgtvLeftarrowrightarrowltvRightarrowVDashdashablacutengpEidosproxturalsbspumpecapronedilongdotupydasheArrarhkrowdotquivsearimxistsfrgEeqqslantssimtrhArrarrparisdvjcylArrEarrdreftarrowrightarrowqqslantsssimtriemidopftinEdotvabcnivabcparallelsltolintrcueeceqrArrarrcwightarrowtriesccueerhortmidparallelimeqmidparqsubepeubEeseteqqcceqpEeseteqqtglildelgrianglelefteqrightequmerospvDashHarrapdashgetinfinlArretrierArrtriesimwArrarhkrownearoSacutestcircydashblacivotsoldeligfcirrgonravethbarmintlarrcirrossinetmacregaicrondnusopfparerplusrarrderoffmigoforslopevscrlasholtildemesasumlvbarparallelsimltcyercntiodmilptenkfrhivmmatoneitchforkvlanckhkvusacirbcirdouemnsimtwomointintpfundrEapcueecapproxcurlyeqeqnapproxeqqsimsimimesnEapsimodfalarlinesurfptosimurelscriuncspqfrintopfprimescruaternionsintesteqotrAarrrrtailBarrHaraceutedicemptyvngdelequorrapbfscfshklpplsimtlwtailionalsbarrbrkracekkeslducaronedililubydcaldharquorshealinepartsctgfishtloorrhardulovightarrowtailharpoondownupleftarrowsharpoonsrightarrowssquigarrowthreetimesngsingdotseqlarrharmmoustachenmidoangrrbrkparflustimespargtpolintrarrsaquocrhqbuorthreeimesriefltriuluharxsacutebquocEaproncueedilircnEapsimpolintsimydotbeeArrarhkrowctmiswartminusnxtfrownharpchcyyortmidparallelyigmafvmdoteqgElEneplusrarrlarrmallsetminusshpeparslidletesoftcylbarpfpadesuitrqcapsupssubeseteqpesetequareffrarrscretmnmiletarftarfraightepsilonphinsubEdotedotmultnEeplusrarrseteqqneqqimubpccapproxcurlyeqeqnapproxeqqsimsimmngp123EdotsubedothsolublarrmultnEeplusseteqqneqqimubpwArrarhkrownwarzligtargetubrkcaronedilydotelrecfrhere4foretasymvickapproxsimnspkapsimornildemesbardntoeapbotcirforksaprimeradeiangledownlefteqqrighteqdoteminusplussbtimepeziumscryhcytrokwixtoheadleftarrowrightarrowuArrHaracuterrbrcyevecircydarrblacharfishtrgraveharlrblklcornerroptrimacrlogonpfparrowdownarrowharpoonleftrightlussihlonuparrowsrcornerropingtriscrtdotilderifuarrmlwanglevArrBarvDashangrtrepsilonkappanothingphiiroptorhosigmaubsetneqqpsetneqqthetariangleleftrightcydasheebareqlliprbartfrltrinsubpopfproprtriscrubnEepnEezigzagwcircedbargeqierpfropfpreathscrxcapircupdtrifrhArrarrilArrarrmapnisodotpflustimerArrarrscrqcupuplustriveewedgeyacuteycircyenfricyopfscrucymlzacutecaronydoteetrftafrhcyigrarropfscrwjnjC(D%D($(D'%$$ED($'$'$%$'%E$/D'$F%'D(D&#,%%&&$%$)%+%%$E$F$'$&$(#'D&$(%$&4%($(E'%&%($&$)%*$%$%$+)()')($:&5-($'($%*&&&/%%&)%@$'$F$%&&#%%)$&$&$&$(%%%&$(%$$%&%$E$2.&0,.(.(&'%.$F%$&&&(%6)&+*),---&*/1---)-.&)*+,).%*,&,*'('2+,+)1&'1,)2&'&*('($F%'#&D%D($(E&%$$&$ED($)$'%1(2$'%E$)$'((&+$&%%$%D&$(%-#&$E$3)2$F%'%+$&#'D$$'($$($(%&%$$&$E$$$F$./'*,***'*-*($F$$#)$'%$$'$%$.$&%/$&%'$.'(#'$'$&D(D'%$$&$%D($$%&&*%($%&('+%/,($'%E%%$&$($'E%#(%$$E$F$F%'$'#'$&$'$(%$$E$F$F#'D$$(%'%%%+%%$(%'%$$2(',&,-'*'0).+)1&'('-,)'&*(*)(*/&/('/),))/&')-&'('-%1','*'''-'($E$$%+$($/+-'-',+-'-%E%/(-$&%$%'$$#&$%$-%*$E$+$F$&$$#'$($(%'%$$5+-.)+0%5)+%($E$)%1%%%$&,'(&4&*''+H'(&*-(-L-J-'-M-(&O*H&/2F2((%*(***G*M*(&W,K&+.H.-&1'/3F3(&O2(.I4('H,(().H.-.H(I.(&(+(+,+(&.$FD($$#(D(D'%$$($ED($'%&%($F$6,($$$FE'D(&&D&$)('+&'.#+$%$E$%$$$+$/%%$$%)+(+-+(%&%(&*-%$F%$C'$E$&$F#(D%$(%%%%'%$(%'%$$$%/+-*0$%$%$3)'-&-,(*(0*.,)2&(((&+(+))*0&0((/*,*)0&().&(($&%-$-$&%$$-#)%%$($($$%'%'%&%$$E$0(,(-(*$'$-$F$&%')/))/(+)1()($F$&$%&&)(%)+(+-+(&(%$%$&(+(&&C($'$'%%$%%$$(%'%$$E$+&%%K&)$'(((,(($F$+$F%'C)%%''$'&&D'%$$($ED($'$*)',&(.%&('$'%E$)*&*,%,%.%&((%(%,%/(-%%'&$'$F$(D&#($&$%$'($$%%'&$'*+'+,+(&-$E$F$F$(#($'$E$F$F#F$$$F$F#'$&$&D($'%$$E$F$F$&#'$($(%$$&$0%%$%$&$FC)$($$%D%$E&E&%$D'$$%DD($)&%%&$'&%E$$%&&&$&(&$%$&$&%&&)%*$*$*$*$*$*$*$&%(%*$&&'$&'$'%E$$%$%'%$%%%%%')%D'$F%$%&(%D(D&$*%&#'$*'*'('&*%%'&&)%$&''$'%$$'$()$%(%&%'%%&$&'$E$('&'%&''''(&('&&/.%&(&&&($($.()(+0'0'0(&%%&'$&%%&$E&G%%$F%$&&%'%&'$'$'$&$'$'$'$'$&%'$'$'$&$'$'$'$'$'$'$&&&%'$'$'$&$'$'$'$'$&(&'&(&%'$'$'$&$'$'$'$'$'$'$$($'E'$F%&%%'$%%'$''$&'%%%'$'$($#)%$&&&(&&'%&&&D%&&%$'&&E'%&%&(%$&D'%(E%'($E$&%&('%$$%&$&$'%'..()%*$*&*'*'&$&(&&&'$'(&$'($)$%&($&$'%'))&%%'&&&%E&&F$'%$'%&$F%%'$&$'$$'$))$%&&%%')$%$&(&&'%&&&%&D%')$&+*'(&((F&&.-(%&%&$*%&$(#'$&$(%'%%%%'$$)%&$(%$$$%(&%%(D%%&%($(%D$''$$&'&*''$%$%(%&%$F&)*&&$&$(&&$(%E%$&%(&&(&'&)%/%*'-'..($*%'&&$F&$%%%'$'%%'$$'%&$)$&%)#(%%D(%'$(%%G$%'%$$&$$$'%D$$E'%$&&$$%)%$%$&&$'%&(&($%%'%($$%%%$'%E$&'%%&%%'&'$$(&'%&&**'%'&&&%(%%)$'%&$&%&%%$%E$D&%%$&%&%,&,#0$%$($(%&&&%D$'$G$&%&%&$&$F%'&$'$$*D(($H$($($($'%($G%($($'%'%($'%&%%&$F#%%$$(%&($%$$($'%$$&$$%$%$&$&(%$&%&&)$*$&D'%$E$$%$$'$&$$%$%$%$$%%%''%$&$'$%&$F$'$&%%'$'$D$%%&%%&%'%(%*'%&&&)((&'&&$K%E#'$(%%%'%'&$'&'$$&$'$()&%'%'$E$*&($'%'%.'-%E%'$F%'%'$(%'C)$$E&%$$&E&$%%DD($$%'&%%'%&$'$'&%''''&%%%%&$$%'%&(&%'%$&&&(''&(&'$&%&%E%%$'D($F%%'$'&'$($'$$$%'$'E%#(%$$E$'$F$F%'$'#(($$(%$$E$($&$&$F$F#(%%%'$'$$%$$&$(%)%'%'%%'$'%%$E&%%'$(%'%'%'%'%'&'%%$&&&$'D$'%&%'($&%'&)$$(%'&%%%%$$&%&($%(&(%%$$%*,''..%'-'-1$,+,-'-%$%$&$&(%$&%&&)$*$&D'%&*'&'()''&'&$(%'%D$$%$$''$($%&$&$$%&%)%'%&$(%')'$%%%''%$&$'$%&$'&%%&%.+-')'-%.,(%&&D&&%(%'&&%$&'&$$&'%$'%)%&($%$%&$(%E%$%%'$'$%%&%($%'D$%%&%%&%'%'%'%(%'&$'$'$$*&'$K%E#(D&%%&$'&%$&&)')')%%'$(%$$'$/$E$%D'%$&&&&F&%&($($)$$&%%$($(%E$$$F%'$$%)%&#F%D&D$,(-%D%D&D$-$(%'$'%'%E%$&D&E&%&'%&(%*$D&%F(D$&&&%'%&(F%%%$$'$$%&%''$(%%F%'%'&E%')$$E$E%$&$'D'H&D%&%$&$$'%&%&$$%$&$%$$&$'%D%&%%%$&*(-&$'D'H&D'$%&%$&%($$&$FE$&%(D(F(%)$)$&%(%)$)$$&'('E'D%(%$&&&D'$(E$'%&(D(D%,%&($$%&&&D&D%*)+%%'$($%&%&%((%%%'D'$'F*%,D&%(E&$'D'$'F*%,D$&E'%%%.0%,(1%$$%$&&&%$(%'%E%'%E&D%(%'&D&D'F%'&G%F$'%''$(%%'#%D(%%$&G$%$$'%'%%%%%'$'$'%D$&E'%$$'%$$&$'%&&'%&%$$'%&%(&$&&$F$&%&%&$$%&%$&%(%F$F$%'%%%(%$$&E'%%D(&&)%D&$'#&F$''&&'$&$$%$(&&&&&$&'$E$%&$%'%&$$%*%$$()$'%%%'''$'&'%($'$G%'&'&$$$*%EE&$$%$%%%&%$&$')'*'%'*(&(&'&%&($%%&%&&%%&(''''&$'%%&%'$F%$$(#F$&$F$($F$-'&%&(%E%#(%%%'$'$&$F&&%&%)%%'$'$'%E&%%'%'$(%'$'%'%'%'%'&'%'$%'&%('$'%&%'($&%'&)$$(%'&%%%%$$&%(%&($%%$&'&'''$%%E$$(%'%D$''$($%$&$$,-'(./%(-,+(.(-(-%%%-$'%&%$$()'$'$'&%%&%&&D&&%($&'%%)$'$(%E%$%%&%($$(%'%%'$'$''$)$$#)$'$$%$%%&&%&%$&&%&%%&%&&%)%&%$$&'$'$$'%''$(%E%%%%'%)'$%%$E&&$'%'&$%)(+E$$'($($%$&&&$'$&$'$&$'$&%&'&'$'$/&&%)%%&%%$&$'D$(%$&$'%%E$()&&$$'(D&%(D%&($(&+%'$($(&+%%$&&($&$$'$F%'%'%'$&'$%0+&&%$%&$&&&$'&&'&%'$&'&'&&)%+$)&,$'%'%($%%')'*'%'*(&(&'&%$%%%$F$F$F$&$&&'&&$'&&'(%&'&'&%'$&'&&)%+$)&,$'%'%($$'%''$(%%'D'#)%$$&$(%'%$$&$($E$(('&%(&($%,(&&&%&&&E&$'E&($)%($%%$&%$&&&&&D'&%%$($'%)+'+'/%+$+(0%&&&$&(&'&%&'%)$F&$%&%'$'%1*-#'$&D(%%$'&&D'%$$'%'%&$(%DD($''$%&$()%&&%&$'E$$'%E$)%,%.,(%&%%'$'&%+$()%&&%&%&$F$'%'%%'$$'E%$)#'$&'$$'$(%+&(&*&&'$'(&$'%&('K/D(J/D&('..($%$'$%&&&%%'%'&$$E$'$G'D$F$'$'$F%G(D&F(D$)#($(&%($%'$E$F$$$$%'$F#'%&%%$'$E$'%&$$$'%&$&$&$'%E&&%'$'%&$F%'$(%&$&$(C)&$$'%$D%$E$&$F$F$&E%#)$(%$$&$(%%$E$&$)$F$F$%%%0@0000H8H40H000047P00P@001000@0B0HP@:H9T8P000LB8d@800@I0<110000QQ8400P10030005940@410020000Q02000@0200000@P0101@8000440400000000808000000000@00000000P`0000000040400@0004<000000000008000030000000000P020T400020@0@00000000000000000000000000P0000000400400000400220080000100000000000000000P000000000000P000000@00402000000000@00000000000000000000040000000000000", "Æ&ÁĂÂА𝔄ÀΑĀ⩓Ą𝔸⁡Å𝒜≔ÃÄ∖⫧⌆Б∵ℬΒ𝔅𝔹˘ℬ≎Ч©Ć⋒ⅅℭČÇĈ∰Ċ¸·ℭΧ⊙⊖⊕⊗∲”’∷⩴≡∯∮ℂ∐∳⨯𝒞⋓≍ⅅ⤑ЂЅЏ‡↡⫤ĎД∇Δ𝔇´˙˝`˜⋄ⅆ𝔻¨⃜≐∯¨⇓⇐⇔⫤⟸⟺⟹⇒⊨⇑⇕∥↓⤓⇵̑⥐⥞↽⥖⥟⇁⥗⊤↧⇓𝒟ĐŊÐÉĚÊЭĖ𝔈È∈Ē◻▫Ę𝔼Ε⩵≂⇌ℰ⩳ΗË∃ⅇФ𝔉◼▪𝔽∀ℱℱЃ>ΓϜĞĢĜГĠ𝔊⋙𝔾≥⋛≧⪢≷⩾≳𝒢≫Ъˇ^Ĥℌℋℍ─ℋĦ≎≏ЕĲЁÍÎИİℑÌℑĪⅈ⇒∬∫⋂⁣⁢Į𝕀ΙℐĨІÏĴЙ𝔍𝕁𝒥ЈЄХЌΚĶК𝔎𝕂𝒦Љ<ĹΛ⟪ℒ↞ĽĻЛ⟨←⇤⇆⌈⟦⥡⇃⥙⌊↔⥎⊣↤⥚⊲⧏⊴⥑⥠↿⥘↼⥒⇐⇔⋚≦≶⪡⩽≲𝔏⋘⇚Ŀ⟵⟷⟶⟸⟺⟹𝕃↙↘ℒ↰Ł≪⤅М ℳ𝔐∓𝕄ℳΜЊŃŇŅН​​​​≫≪\n𝔑⁠\xA0ℕ⫬≢≭∦∉≠≂̸∄≯≱≧̸≫̸≹⩾̸≵≎̸≏̸⋪⧏̸⋬≮≰≸≪̸⩽̸≴⪢̸⪡̸⊀⪯̸⋠∌⋫⧐̸⋭⊏̸⋢⊐̸⋣⊂⃒⊈⊁⪰̸⋡≿̸⊃⃒⊉≁≄≇≉∤𝒩ÑΝŒÓÔОŐ𝔒ÒŌΩΟ𝕆“‘⩔𝒪ØÕ⨷Ö‾⏞⎴⏜∂П𝔓ΦΠ±ℌℙ⪻≺⪯≼≾″∏∷∝𝒫Ψ\"𝔔ℚ𝒬⤐®Ŕ⟫↠⤖ŘŖРℜ∋⇋⥯ℜΡ⟩→⇥⇄⌉⟧⥝⇂⥕⌋⊢↦⥛⊳⧐⊵⥏⥜↾⥔⇀⥓⇒ℝ⥰⇛ℛ↱⧴ЩШЬŚ⪼ŠŞŜС𝔖↓←→↑Σ∘𝕊√□⊓⊏⊑⊐⊒⊔𝒮⋆⋐⋐⊆≻⪰≽≿∋∑⋑⊃⊇⋑Þ™ЋЦ	ΤŤŢТ𝔗∴Θ   ∼≃≅≈𝕋⃛𝒯ŦÚ↟⥉ЎŬÛУŰ𝔘ÙŪ_⏟⎵⏝⋃⊎Ų𝕌↑⤒⇅↕⥮⊥↥⇑⇕↖↗ϒΥŮ𝒰ŨÜ⊫⫫В⊩⫦⋁‖‖∣|❘≀ 𝔙𝕍𝒱⊪Ŵ⋀𝔚𝕎𝒲𝔛Ξ𝕏𝒳ЯЇЮÝŶЫ𝔜𝕐𝒴ŸЖŹŽЗŻ​Ζℨℤ𝒵áă∾∾̳∿â´аæ⁡𝔞àℵℵαā⨿&∧⩕⩜⩘⩚∠⦤∠∡⦨⦩⦪⦫⦬⦭⦮⦯∟⊾⦝∢Å⍼ą𝕒≈⩰⩯≊≋'≈≊å𝒶*≈≍ãä∳⨑⫭≌϶‵∽⋍⊽⌅⌅⎵⎶≌б„∵∵⦰϶ℬβℶ≬𝔟⋂◯⋃⨀⨁⨂⨆★▽△⨄⋁⋀⤍⧫▪▴▾◂▸␣▒░▓█=⃥≡⃥⌐𝕓⊥⊥⋈╗╔╖╓═╦╩╤╧╝╚╜╙║╬╣╠╫╢╟⧉╕╒┐┌─╥╨┬┴⊟⊞⊠╛╘┘└│╪╡╞┼┤├‵˘¦𝒷⁏∽⋍\\⧅⟈••≎⪮≏≏ć∩⩄⩉⩋⩇⩀∩︀⁁ˇ⩍čçĉ⩌⩐ċ¸⦲¢·𝔠ч✓✓χ○⧃ˆ≗↺↻®Ⓢ⊛⊚⊝≗⨐⫯⧂♣♣:≔≔,@∁∘∁ℂ≅⩭∮𝕔∐©℗↵✗𝒸⫏⫑⫐⫒⋯⤸⤵⋞⋟↶⤽∪⩈⩆⩊⊍⩅∪︀↷⤼⋞⋟⋎⋏¤↶↷⋎⋏∲∱⌭⇓⥥†ℸ↓‐⊣⤏˝ďдⅆ‡⇊⩷°δ⦱⥿𝔡⇃⇂⋄⋄♦♦¨ϝ⋲÷÷⋇⋇ђ⌞⌍$𝕕˙≐≑∸∔⊡⌆↓⇊⇃⇂⤐⌟⌌𝒹ѕ⧶đ⋱▿▾⇵⥯⦦џ⟿⩷≑é⩮ě≖ê≕эėⅇ≒𝔢⪚è⪖⪘⪙⏧ℓ⪕⪗ē∅∅∅   ŋ ę𝕖⋕⧣⩱εεϵ≖≕≂⪖⪕=≟≡⩸⧥≓⥱ℯ≐≂ηðë€!∃ℰⅇ≒ф♀ﬃﬀﬄ𝔣ﬁfj♭ﬂ▱ƒ𝕗∀⋔⫙⨍½⅓¼⅕⅙⅛⅔⅖¾⅗⅜⅘⅚⅝⅞⁄⌢𝒻≧⪌ǵγϝ⪆ğĝгġ≥⋛≥≧⩾⩾⪩⪀⪂⪄⋛︀⪔𝔤≫⋙ℷѓ≷⪒⪥⪤≩⪊⪊⪈⪈≩⋧𝕘`ℊ≳⪎⪐>⪧⩺⋗⦕⩼⪆⥸⋗⋛⪌≷≳≩︀≩︀⇔ ½ℋъ↔⥈↭ℏĥ♥♥…⊹𝔥⤥⤦⇿∻↩↪𝕙―𝒽ℏħ⁃‐í⁣îие¡⇔𝔦ìⅈ⨌∭⧜℩ĳīℑℐℑı⊷Ƶ∈℅∞⧝ı∫⊺ℤ⊺⨗⨼ёį𝕚ι⨼¿𝒾∈⋹⋵⋴⋳∈⁢ĩіïĵй𝔧ȷ𝕛𝒿јєκϰķк𝔨ĸхќ𝕜𝓀⇚⇐⤛⤎≦⪋⥢ĺ⦴ℒλ⟨⦑⟨⪅«←⇤⤟⤝↩↫⤹⥳↢⪫⤙⪭⪭︀⤌❲{[⦋⦏⦍ľļ⌈{л⤶“„⥧⥋↲≤←↢↽↼⇇↔⇆⇋↭⋋⋚≤≦⩽⩽⪨⩿⪁⪃⋚︀⪓⪅⋖⋚⪋≶≲⥼⌊𝔩≶⪑↽↼⥪▄љ≪⇇⌞⥫◺ŀ⎰⎰≨⪉⪉⪇⪇≨⋦⟬⇽⟦⟵⟷⟼⟶↫↬⦅𝕝⨭⨴∗_◊◊⧫(⦓⇆⌟⇋⥭‎⊿‹𝓁↰≲⪍⪏[‘‚ł<⪦⩹⋖⋋⋉⥶⩻⦖◃⊴◂⥊⥦≨︀≨︀∺¯♂✠✠↦↦↧↤↥▮⨩м—∡𝔪℧µ∣*⫰·−⊟∸⨪⫛…∓⊧𝕞∓𝓂∾μ⊸⊸⋙̸≫⃒≫̸⇍⇎⋘̸≪⃒≪̸⇏⊯⊮∇ń∠⃒≉⩰̸≋̸ŉ≉♮♮ℕ\xA0≎̸≏̸⩃ňņ≇⩭̸⩂н–≠⇗⤤↗↗≐̸≢⤨≂̸∄∄𝔫≧̸≱≱≧̸⩾̸⩾̸≵≯≯⇎↮⫲∋⋼⋺∋њ⇍≦̸↚‥≰↚↮≰≦̸⩽̸⩽̸≮≴≮⋪⋬∤𝕟¬∉⋹̸⋵̸∉⋷⋶∌∌⋾⋽∦∦⫽⃥∂̸⨔⊀⋠⪯̸⊀⪯̸⇏↛⤳̸↝̸↛⋫⋭⊁⋡⪰̸𝓃∤∦≁≄≄∤∦⋢⋣⊄⫅̸⊈⊂⃒⊈⫅̸⊁⪰̸⊅⫆̸⊉⊃⃒⊉⫆̸≹ñ≸⋪⋬⋫⋭ν#№ ⊭⤄≍⃒⊬≥⃒>⃒⧞⤂≤⃒<⃒⊴⃒⤃⊵⃒∼⃒⇖⤣↖↖⤧Ⓢó⊛⊚ôо⊝ő⨸⊙⦼œ⦿𝔬˛ò⧁⦵Ω∮↺⦾⦻‾⧀ōωο⦶⊖𝕠⦷⦹⊕∨↻⩝ℴℴªº⊶⩖⩗⩛ℴø⊘õ⊗⨶ö⌽∥¶∥⫳⫽∂п%.‰⊥‱𝔭φϕℳ☎π⋔ϖℏℎℏ+⨣⊞⨢∔⨥⩲±⨦⨧±⨕𝕡£≺⪳⪷≼⪯≺⪷≼⪯⪹⪵⋨≾′ℙ⪵⪹⋨∏⌮⌒⌓∝∝≾⊰𝓅ψ 𝔮⨌𝕢⁗𝓆ℍ⨖?≟\"⇛⇒⤜⤏⥤∽̱ŕ√⦳⟩⦒⦥⟩»→⥵⇥⤠⤳⤞↪↬⥅⥴↣↝⤚∶ℚ⤍❳}]⦌⦎⦐řŗ⌉}р⤷⥩””↳ℜℛℜℝ▭®⥽⌋𝔯⇁⇀⥬ρϱ→↣⇁⇀⇄⇌⇉↝⋌˚≓⇄⇌‏⎱⎱⫮⟭⇾⟧⦆𝕣⨮⨵)⦔⨒⇉›𝓇↱]’’⋌⋊▹⊵▸⧎⥨℞ś‚≻⪴⪸š≽⪰şŝ⪶⪺⋩⨓≿с⋅⊡⩦⇘⤥↘↘§;⤩∖∖✶𝔰⌢♯щш∣∥­σςς∼⩪≃≃⪞⪠⪝⪟≆⨤⥲←∖⨳⧤∣⌣⪪⪬⪬︀ь/⧄⌿𝕤♠♠∥⊓⊓︀⊔⊔︀⊏⊑⊏⊑⊐⊒⊐⊒□□▪▪→𝓈∖⌣⋆☆★ϵϕ¯⊂⫅⪽⊆⫃⫁⫋⊊⪿⥹⊂⊆⫅⊊⫋⫇⫕⫓≻⪸≽⪰⪺⪶⋩≿∑♪⊃¹²³⫆⪾⫘⊇⫄⟉⫗⥻⫂⫌⊋⫀⊃⊇⫆⊋⫌⫈⫔⫖⇙⤦↙↙⤪ß⌖τ⎴ťţт⃛⌕𝔱∴∴θϑϑ≈∼ ≈∼þ˜×⊠⨱⨰∭⤨⊤⌶⫱𝕥⫚⤩‴™▵▿◃⊴≜▹⊵◬≜⨺⨹⧍⨻⏢𝓉цћŧ≬↞↠⇑⥣ú↑ўŭûу⇅ű⥮⥾𝔲ù↿↾▀⌜⌜⌏◸ū¨ų𝕦↑↕↿↾⊎υϒυ⇈⌝⌝⌎ů◹𝓊⋰ũ▵▴⇈ü⦧⇕⫨⫩⊨⦜ϵϰ∅ϕϖ∝↕ϱς⊊︀⫋︀⊋︀⫌︀ϑ⊲⊳в⊢∨⊻≚⋮||𝔳⊲⊂⃒⊃⃒𝕧∝⊳𝓋⫋︀⊊︀⫌︀⊋︀⦚ŵ⩟∧≙℘𝔴𝕨℘≀≀𝓌⋂◯⋃▽𝔵⟺⟷ξ⟸⟵⟼⋻⨀𝕩⨁⨂⟹⟶𝓍⨆⨄△⋁⋀ýяŷы¥𝔶ї𝕪𝓎юÿźžзżℨζ𝔷ж⇝𝕫𝓏‍‌"];
	} });
	function exactKey(text, nameStart, length) {
		return text.charCodeAt(nameStart) << 25 | text.charCodeAt(nameStart + 1) << 18 | text.charCodeAt(nameStart + length - 2) << 11 | CHAR_REMAP[text.charCodeAt(nameStart + length - 1)] << 5 | length;
	}
	function pairIndex(c0, c12) {
		return (c0 * 3 << 3 ^ c12) & 1023;
	}
	function bucketOne(key, buckets) {
		return (Math.imul(key, 2654435761) >>> 16) * buckets >>> 16;
	}
	function bucketTwo(key, buckets) {
		return (Math.imul(key, 2246822507) >>> 16) * buckets >>> 16;
	}
	function initDecodeData(packed) {
		let [data, values] = packed, nameCount = data.charCodeAt(0) - 48 << 6 | data.charCodeAt(1) - 48, suffixesLength = data.charCodeAt(2) - 48 << 6 | data.charCodeAt(3) - 48, buckets = data.charCodeAt(4) - 48 << 6 | data.charCodeAt(5) - 48, metaStart = 6 + suffixesLength, choicesStart = metaStart + 2 * nameCount, slotCount = 2 * buckets, keys = new Int32Array(slotCount), slotMidOff = new Uint16Array(slotCount), slotValue = new Uint16Array(slotCount), lengthBits = /* @__PURE__ */ new Uint32Array(1024), middleOffsets = /* @__PURE__ */ new Map(), middles = [], name = "", suffixOffset = 6, valueOffset = 0;
		for (let index = 0; index < nameCount; index++) {
			let meta0 = data.charCodeAt(metaStart + 2 * index) - 35, meta1 = data.charCodeAt(metaStart + 2 * index + 1) - 35, prefixLength = meta0 & 31, length = prefixLength + (meta1 & 31), valueLength = (meta1 >> 5) + 1;
			name = name.slice(0, prefixLength) + data.slice(suffixOffset, suffixOffset + length - prefixLength), suffixOffset += length - prefixLength;
			let key = exactKey(name, 0, length), slot = 2 * ((data.charCodeAt(choicesStart + Math.floor(index / 6)) - 48 & 1 << index % 6) === 0 ? bucketOne : bucketTwo)(key, buckets);
			if (keys[slot] !== 0 && (slot += 1), keys[slot] = key, length > 4) {
				let middle = name.slice(2, length - 2), existing = middleOffsets.get(middle);
				if (existing === void 0) {
					middleOffsets.set(middle, middles.length), slotMidOff[slot] = middles.length;
					for (let middleIndex = 0; middleIndex < middle.length; middleIndex += 2) middles.push(middle.charCodeAt(middleIndex) | middle.charCodeAt(middleIndex + 1) << 16);
				} else slotMidOff[slot] = existing;
			}
			let pair = pairIndex(name.charCodeAt(0), name.charCodeAt(1));
			lengthBits[pair] |= length <= 16 ? 1 << length - 2 : 32768, meta0 & 32 && (lengthBits[pair] |= 1 << length - 2 + 16), slotValue[slot] = valueOffset << 2 | valueLength - 1 | (meta0 & 32) >> 4, valueOffset += valueLength;
		}
		return {
			keys,
			buckets,
			slotMidOff,
			slotValue,
			values,
			lengthBits,
			middles: new Uint32Array(middles)
		};
	}
	var CHAR_REMAP;
	var init_decode_data_format = __esm({ "node_modules/domutils/node_modules/entities/dist/internal/decode-data-format.js"() {
		CHAR_REMAP = (() => {
			let remap = /* @__PURE__ */ new Uint8Array(128);
			for (let code = 48; code <= 57; code++) remap[code] = code - 47;
			for (let code = 65; code <= 90; code++) remap[code] = code - 54;
			for (let code = 97; code <= 122; code++) remap[code] = code - 60;
			return remap;
		})();
	} });
	function isNumber(code) {
		return code - CHAR_ZERO >>> 0 <= 9;
	}
	function isAlphaNumeric(code) {
		return isNumber(code) || (code | TO_LOWER_BIT) - CHAR_LOWER_A >>> 0 <= 25;
	}
	function isEntityInAttributeInvalidEnd(code) {
		return code === CHAR_EQUALS || isAlphaNumeric(code);
	}
	function emitHtmlValue(packed) {
		let off = packed >> 2;
		return (packed & 1) === 0 ? htmlValues.charAt(off) : htmlValues.slice(off, off + (packed & 1) + 1);
	}
	function findSlotHtml(text, start, length) {
		let c0 = text.charCodeAt(start), c12 = text.charCodeAt(start + 1), c2 = text.charCodeAt(start + length - 2), c3 = text.charCodeAt(start + length - 1);
		if ((c0 | c12 | c2 | c3) > 127) return -1;
		let key = c0 << 25 | c12 << 18 | c2 << 11 | CHAR_REMAP[c3] << 5 | length, slot = 2 * ((Math.imul(key, 2654435761) >>> 16) * htmlBuckets >>> 16);
		for (let attempt = 0;; attempt++) {
			if (htmlKeys[slot] === key && (length <= 4 || isMidMatchHtml(slot, text, start, length))) return slot;
			if (htmlKeys[slot + 1] === key && (length <= 4 || isMidMatchHtml(slot + 1, text, start, length))) return slot + 1;
			if (attempt === 1) return -1;
			slot = 2 * ((Math.imul(key, 2246822507) >>> 16) * htmlBuckets >>> 16);
		}
	}
	function isMidMatchHtml(slot, text, start, length) {
		let wordIndex = htmlSlotMidOff[slot], index = start + 2, end = start + length - 2;
		for (; index + 1 < end;) {
			if ((text.charCodeAt(index) | text.charCodeAt(index + 1) << 16) !== htmlMiddles[wordIndex++]) return !1;
			index += 2;
		}
		return index === end || text.charCodeAt(index) === (htmlMiddles[wordIndex] & 65535);
	}
	function unpackConsumed(packed) {
		let consumed = packed >>> NUMERIC_CONSUMED_SHIFT;
		return consumed === NUMERIC_CONSUMED_OVERFLOW ? longNumericConsumed : consumed;
	}
	function parseNumericEntity(input, offset, isStrict) {
		let inputLength = input.length, index = offset, codePoint = 0, digitsStart;
		if ((input.charCodeAt(index) | TO_LOWER_BIT) === CHAR_LOWER_X) for (index += 1, digitsStart = index; index < inputLength;) {
			let char = input.charCodeAt(index);
			if (char >= 128) break;
			let digit = numericDigits[char];
			if (digit <= 15) codePoint = codePoint * 16 + digit, index++;
			else break;
		}
		else for (digitsStart = index; index < inputLength;) {
			let char = input.charCodeAt(index);
			if (char >= 128) break;
			let digit = numericDigits[char];
			if (digit <= 9) codePoint = codePoint * 10 + digit, index++;
			else break;
		}
		if (index === digitsStart) return 0;
		codePoint > 1114111 && (codePoint = 1114112);
		let consumed = index - offset + 2;
		if (index < inputLength && input.charCodeAt(index) === CHAR_SEMI) consumed += 1;
		else if (isStrict) return 0;
		return consumed >= NUMERIC_CONSUMED_OVERFLOW && (longNumericConsumed = consumed, consumed = NUMERIC_CONSUMED_OVERFLOW), consumed << NUMERIC_CONSUMED_SHIFT | codePoint;
	}
	function findLegacySlot(input, start, maxLength) {
		let legacy = htmlLengthBits[pairIndex(input.charCodeAt(start), input.charCodeAt(start + 1))] >>> 16 & 31;
		for (; legacy !== 0;) {
			let top = 31 - Math.clz32(legacy);
			if (legacy ^= 1 << top, top + 2 > maxLength) continue;
			let slot = findSlotHtml(input, start, top + 2);
			if (slot >= 0 && (htmlSlotValue[slot] & 2) !== 0) return slot << 3 | top + 2;
		}
		return -1;
	}
	function findLongClassMatch(input, start, mode) {
		let length = input.slice(start, start + 32).indexOf(";");
		if (length - 2 >>> 0 <= 29) {
			let slot = findSlotHtml(input, start, length);
			if (slot >= 0) return slot << 6 | length + 1;
		}
		if (mode !== DecodingMode.Strict) {
			let packed = findLegacySlot(input, start, Math.min(31, input.length - start));
			if (packed >= 0) {
				let length2 = packed & 7;
				if (mode !== DecodingMode.Attribute || start + length2 >= input.length || !isEntityInAttributeInvalidEnd(input.charCodeAt(start + length2))) return packed >> 3 << 6 | length2;
			}
		}
		return -1;
	}
	function nextOffset(input, last) {
		return last >= input.length ? -1 : input.charCodeAt(last) === CHAR_AMP ? last : input.indexOf("&", last);
	}
	function decodeHtmlText(input, mode) {
		let isLegacyAllowed = mode !== DecodingMode.Strict, offset = input.indexOf("&");
		if (offset < 0) return input;
		let inputLength = input.length, result = "", last = 0;
		do {
			let start = offset + 1;
			if (start + 1 >= inputLength) break;
			let c0 = input.charCodeAt(start);
			if (c0 === CHAR_AMP) {
				offset = start;
				continue;
			}
			if (c0 === CHAR_NUM) {
				let packed = parseNumericEntity(input, start + 1, !isLegacyAllowed), consumed = unpackConsumed(packed);
				consumed === 0 ? offset = input.indexOf("&", start) : (last !== offset && (result += input.slice(last, offset)), result += codePointToString(packed & NUMERIC_CODE_POINT_MASK), last = offset + consumed, offset = nextOffset(input, last));
				continue;
			}
			let bits = htmlLengthBits[pairIndex(c0, input.charCodeAt(start + 1))];
			if ((bits & 32768) !== 0) {
				let packed = findLongClassMatch(input, start, mode);
				packed >= 0 ? (last !== offset && (result += input.slice(last, offset)), result += emitHtmlValue(htmlSlotValue[packed >> 6]), last = start + (packed & 63), offset = nextOffset(input, last)) : offset = input.indexOf("&", start);
				continue;
			}
			let probed = bits & 32767, matched = -1;
			for (; probed !== 0;) {
				let low = probed & -probed;
				probed ^= low;
				let length = 33 - Math.clz32(low), end = start + length;
				if (end > inputLength) break;
				let isTerminated = end < inputLength && input.charCodeAt(end) === CHAR_SEMI;
				if (!(isTerminated || isLegacyAllowed && (bits >>> length + 14 & 1) !== 0)) continue;
				let slot = findSlotHtml(input, start, length);
				if (!(slot < 0)) {
					if (isTerminated) {
						matched = slot << 6 | 32 | length + 1;
						break;
					}
					htmlSlotValue[slot] & 2 && (matched = slot << 6 | length);
				}
			}
			if (matched >= 0) {
				let length = matched & 31;
				if ((matched & 32) !== 0 || mode !== DecodingMode.Attribute || start + length >= inputLength || !isEntityInAttributeInvalidEnd(input.charCodeAt(start + length))) {
					last !== offset && (result += input.slice(last, offset)), result += emitHtmlValue(htmlSlotValue[matched >> 6]), last = start + length, offset = nextOffset(input, last);
					continue;
				}
			}
			offset = input.indexOf("&", start + 1);
		} while (offset >= 0);
		return result + input.slice(last);
	}
	function decodeHTMLAttribute(htmlAttribute) {
		return decodeHtmlText(htmlAttribute, DecodingMode.Attribute);
	}
	var CHAR_AMP;
	var CHAR_NUM;
	var CHAR_SEMI;
	var CHAR_EQUALS;
	var CHAR_ZERO;
	var CHAR_LOWER_A;
	var CHAR_LOWER_X;
	var CHAR_UPPER_A;
	var TO_LOWER_BIT;
	var DecodingMode;
	var htmlDecode;
	var htmlKeys;
	var htmlBuckets;
	var htmlSlotMidOff;
	var htmlLengthBits;
	var htmlMiddles;
	var htmlSlotValue;
	var htmlValues;
	var NUMERIC_CONSUMED_SHIFT;
	var NUMERIC_CODE_POINT_MASK;
	var NUMERIC_CONSUMED_OVERFLOW;
	var longNumericConsumed;
	var numericDigits;
	var init_decode = __esm({ "node_modules/domutils/node_modules/entities/dist/decode.js"() {
		init_decode_codepoint();
		init_decode_data_html();
		init_decode_data_format();
		CHAR_AMP = 38, CHAR_NUM = 35, CHAR_SEMI = 59, CHAR_EQUALS = 61, CHAR_ZERO = 48, CHAR_LOWER_A = 97, CHAR_LOWER_X = 120, CHAR_UPPER_A = 65, TO_LOWER_BIT = 32;
		(function(DecodingMode2) {
			DecodingMode2[DecodingMode2.Legacy = 0] = "Legacy", DecodingMode2[DecodingMode2.Strict = 1] = "Strict", DecodingMode2[DecodingMode2.Attribute = 2] = "Attribute";
		})(DecodingMode || (DecodingMode = {}));
		htmlDecode = initDecodeData(htmlDecodeData), htmlKeys = htmlDecode.keys, htmlBuckets = htmlDecode.buckets, htmlSlotMidOff = htmlDecode.slotMidOff, htmlLengthBits = htmlDecode.lengthBits, htmlMiddles = htmlDecode.middles, htmlSlotValue = htmlDecode.slotValue, htmlValues = htmlDecode.values;
		NUMERIC_CONSUMED_SHIFT = 21, NUMERIC_CODE_POINT_MASK = 2097151, NUMERIC_CONSUMED_OVERFLOW = 2047, longNumericConsumed = 0;
		numericDigits = (() => {
			let digits = (/* @__PURE__ */ new Uint8Array(128)).fill(255);
			for (let digit = 0; digit < 10; digit++) digits[CHAR_ZERO + digit] = digit;
			for (let digit = 0; digit < 6; digit++) digits[CHAR_UPPER_A + digit] = digit + 10, digits[CHAR_LOWER_A + digit] = digit + 10;
			return digits;
		})();
	} });
	function getEscape(char) {
		return char === 34 ? "&quot;" : char === 38 ? "&amp;" : char === 39 ? "&apos;" : char === 60 ? "&lt;" : char === 62 ? "&gt;" : "&nbsp;";
	}
	function isXmlEscapable(code) {
		return code >= 128 || code >= 32 && code < 64 && (XML_BITSET_VALUE >>> code & 1) === 1;
	}
	function encodeXML(input) {
		let { length } = input, out, last = 0, index = 0;
		for (; index < length;) {
			let char = input.charCodeAt(index);
			if (!isXmlEscapable(char)) {
				let bound = Math.min(index + 32, length), next = index + 1;
				for (; next < bound && !isXmlEscapable(input.charCodeAt(next));) next++;
				if (next < bound) {
					index = next;
					continue;
				}
				if (next >= length || (xmlEncodeRegex.lastIndex = next, !xmlEncodeRegex.test(input))) break;
				index = xmlEncodeRegex.lastIndex - 1;
				continue;
			}
			if (out === void 0 ? out = input.substring(0, index) : last !== index && (out += input.substring(last, index)), char < 64) {
				out += getEscape(char), last = index += 1;
				continue;
			}
			let cp = input.codePointAt(index);
			out += `&#${cp};`, cp !== char && index++, last = index += 1;
		}
		return out === void 0 ? input : (last < length && (out += input.substr(last)), out);
	}
	function escapeWithRegex(re, data) {
		if (re.lastIndex = 0, !re.test(data)) return data;
		let out = "", last = 0;
		do {
			let index = re.lastIndex - 1;
			last !== index && (out += data.substring(last, index));
			let char = data.charCodeAt(index);
			out += getEscape(char), last = index + 1;
		} while (re.test(data));
		return out + data.substring(last);
	}
	function escapeAttribute(data) {
		return escapeWithRegex(attributeEscapeRegex, data);
	}
	function escapeText(data) {
		return escapeWithRegex(textEscapeRegex, data);
	}
	var XML_BITSET_VALUE;
	var xmlEncodeRegex;
	var attributeEscapeRegex;
	var textEscapeRegex;
	var init_escape = __esm({ "node_modules/domutils/node_modules/entities/dist/escape.js"() {
		XML_BITSET_VALUE = 1342177476, xmlEncodeRegex = /["&'<>\u0080-\uFFFF]/g;
		attributeEscapeRegex = /["&<>\u{A0}]/gu;
		textEscapeRegex = /[&<>\u{A0}]/gu;
	} });
	var EntityLevel;
	var EncodingMode;
	var init_dist3 = __esm({ "node_modules/domutils/node_modules/entities/dist/index.js"() {
		init_decode();
		init_escape();
		(function(EntityLevel2) {
			EntityLevel2[EntityLevel2.XML = 0] = "XML", EntityLevel2[EntityLevel2.HTML = 1] = "HTML";
		})(EntityLevel || (EntityLevel = {}));
		(function(EncodingMode2) {
			EncodingMode2[EncodingMode2.UTF8 = 0] = "UTF8", EncodingMode2[EncodingMode2.ASCII = 1] = "ASCII", EncodingMode2[EncodingMode2.Extensive = 2] = "Extensive", EncodingMode2[EncodingMode2.Attribute = 3] = "Attribute", EncodingMode2[EncodingMode2.Text = 4] = "Text";
		})(EncodingMode || (EncodingMode = {}));
	} });
	var elementNames;
	var attributeNames;
	var init_foreign_names = __esm({ "node_modules/domutils/node_modules/dom-serializer/dist/foreign-names.js"() {
		elementNames = new Map("altGlyph altGlyphDef altGlyphItem animateColor animateMotion animateTransform clipPath feBlend feColorMatrix feComponentTransfer feComposite feConvolveMatrix feDiffuseLighting feDisplacementMap feDistantLight feDropShadow feFlood feFuncA feFuncB feFuncG feFuncR feGaussianBlur feImage feMerge feMergeNode feMorphology feOffset fePointLight feSpecularLighting feSpotLight feTile feTurbulence foreignObject glyphRef linearGradient radialGradient textPath".split(" ").map((name) => [name.toLowerCase(), name])), attributeNames = new Map("definitionURL attributeName attributeType baseFrequency baseProfile calcMode clipPathUnits diffuseConstant edgeMode filterUnits glyphRef gradientTransform gradientUnits kernelMatrix kernelUnitLength keyPoints keySplines keyTimes lengthAdjust limitingConeAngle markerHeight markerUnits markerWidth maskContentUnits maskUnits numOctaves pathLength patternContentUnits patternTransform patternUnits pointsAtX pointsAtY pointsAtZ preserveAlpha preserveAspectRatio primitiveUnits refX refY repeatCount repeatDur requiredExtensions requiredFeatures specularConstant specularExponent spreadMethod startOffset stdDeviation stitchTiles surfaceScale systemLanguage tableValues targetX targetY textLength viewBox viewTarget xChannelSelector yChannelSelector zoomAndPan".split(" ").map((name) => [name.toLowerCase(), name]));
	} });
	function render(node, options = {}) {
		let nodes = "length" in node ? node : [node], first = nodes.length === 1 ? nodes[0] : void 0;
		if (first?.type === Root && (nodes = first.children), nodes.length === 0) return "";
		let xmlMode = options.xmlMode ?? !1;
		return renderChildren(nodes, options, xmlMode);
	}
	function renderChildren(nodes, options, mode) {
		let output = "", index = 0, close = "", stack, htmlAnnotations;
		for (;;) {
			siblings: for (; index < nodes.length;) {
				let node = nodes[index++];
				switch (node.type) {
					case Tag:
					case Script:
					case Style: {
						let element = node, xmlMode = mode;
						if (typeof xmlMode == "string") {
							xmlMode === "foreign" && (element.name = elementNames.get(element.name) ?? element.name);
							let parent = element.parent;
							if (parent) {
								if (options.xmlMode === "foreign") foreignModeIntegrationPoints.has(parent.name) && (xmlMode = !1);
								else if (xmlMode === "foreign") switch (parent.name) {
									case "foreignObject":
									case "desc":
									case "title": xmlMode = !1;
								}
								else if (mathIntegrationPoints.has(parent.name) && element.name !== "mglyph" && element.name !== "malignmark") xmlMode = !1;
								else if (parent.name === "annotation-xml") if (element.name === "svg") xmlMode = "foreign";
								else {
									let isHtml = htmlAnnotations?.get(parent);
									isHtml === void 0 && (isHtml = hasHtmlEncoding(parent.attribs, options), parent.children.length > 1 && (htmlAnnotations ??= /* @__PURE__ */ new Map(), htmlAnnotations.set(parent, isHtml))), isHtml && (xmlMode = !1);
								}
							}
						}
						!xmlMode && foreignElements.has(element.name) && (xmlMode = element.name === "math" && options.xmlMode !== "foreign" ? "math" : "foreign");
						let { name, children } = element, isVoid = !xmlMode && voidElements.has(name), tag = `<${name}${formatAttributes(element.attribs, options, xmlMode)}`;
						if (children.length === 0 && (xmlMode ? options.selfClosingTags !== !1 || xmlMode !== !0 && name === "br" : options.selfClosingTags && isVoid)) tag += xmlMode ? "/>" : " />";
						else if (tag += ">", children.length === 1 && children[0].type === Text) tag += renderText(children[0], options, xmlMode), isVoid || (tag += `</${name}>`);
						else if (children.length > 0) {
							let end = isVoid ? "" : `</${name}>`;
							index < nodes.length ? (stack = {
								nodes,
								index,
								mode,
								close,
								parent: stack
							}, close = end) : close = end + close, nodes = children, index = 0, mode = xmlMode;
						} else isVoid || (tag += `</${name}>`);
						output += tag;
						continue siblings;
					}
					case Root:
						index < nodes.length && (stack = {
							nodes,
							index,
							mode,
							close,
							parent: stack
						}, close = ""), nodes = node.children, index = 0;
						continue siblings;
					default: output += renderNode(node, options, mode);
				}
			}
			if (output += close, !stack) return output;
			({nodes, index, mode, close, parent: stack} = stack);
		}
	}
	function renderNode(node, options, xmlMode) {
		switch (node.type) {
			case Directive: return `<${node.data}>`;
			case Comment: return `<!--${node.data}-->`;
			case CDATA: return `<![CDATA[${node.children[0].data}]]>`;
			case Text: return renderText(node, options, xmlMode);
		}
	}
	function renderText(element, options, xmlMode) {
		let data = element.data || "";
		return (options.encodeEntities ?? options.decodeEntities) !== !1 && !(!xmlMode && element.parent && unencodedElements.has(element.parent.name)) ? (xmlMode || options.encodeEntities !== "utf8" ? encodeXML : escapeText)(data) : data;
	}
	function replaceQuotes(value) {
		return value.replaceAll("\"", "&quot;");
	}
	function hasHtmlEncoding(attributes, options) {
		for (let key in attributes) {
			if (!Object.hasOwn(attributes, key) || key.toLowerCase() !== "encoding") continue;
			let value = String(attributes[key]);
			return (options.encodeEntities ?? options.decodeEntities) === !1 && (value = decodeHTMLAttribute(value)), value === "text/html" || value === "application/xhtml+xml" || reHtmlEncoding.test(value);
		}
		return !1;
	}
	function formatAttributes(attributes, options, xmlMode) {
		if (!attributes) return "";
		let encode = (options.encodeEntities ?? options.decodeEntities) === !1 ? replaceQuotes : xmlMode || options.encodeEntities !== "utf8" ? encodeXML : escapeAttribute, isForeign = typeof xmlMode == "string", isShowEmpty = !!(options.emptyAttrs ?? xmlMode), result = "";
		for (let key in attributes) {
			if (!Object.hasOwn(attributes, key)) continue;
			let value = attributes[key], k = isForeign ? attributeNames.get(key) ?? key : key;
			result += !isShowEmpty && (value == null || value === "") ? ` ${k}` : ` ${k}="${encode(value == null ? "" : String(value))}"`;
		}
		return result;
	}
	var unencodedElements;
	var voidElements;
	var foreignElements;
	var foreignModeIntegrationPoints;
	var mathIntegrationPoints;
	var reHtmlEncoding;
	var dist_default;
	var init_dist4 = __esm({ "node_modules/domutils/node_modules/dom-serializer/dist/index.js"() {
		init_dist();
		init_dist3();
		init_foreign_names();
		unencodedElements = new Set("style script xmp iframe noembed noframes plaintext".split(" ")), voidElements = new Set("area base basefont br col command embed frame hr img input isindex keygen link meta param source track wbr".split(" ")), foreignElements = /* @__PURE__ */ new Set(["svg", "math"]), foreignModeIntegrationPoints = new Set("mi mo mn ms mtext annotation-xml foreignObject desc title".split(" ")), mathIntegrationPoints = /* @__PURE__ */ new Set([
			"mi",
			"mo",
			"mn",
			"ms",
			"mtext"
		]), reHtmlEncoding = /^(?:text\/html|application\/xhtml\+xml)$/i;
		dist_default = render;
	} });
	function getOuterHTML(node, options) {
		return dist_default(node, options);
	}
	function getInnerHTML(node, options) {
		return hasChildren(node) ? node.children.map((node2) => getOuterHTML(node2, options)).join("") : "";
	}
	function getText(node) {
		return collectText(node, "getText");
	}
	function textContent(node) {
		return collectText(node, "textContent");
	}
	function innerText(node) {
		return Array.isArray(node) ? node.map(innerText).join("") : collectText(node.type === ElementType.Root ? node.children : node, "innerText");
	}
	function collectText(node, rule) {
		let nodes = Array.isArray(node) ? node : readNode(node, rule);
		if (typeof nodes == "string") return nodes;
		let end = nodes.length;
		if (end === 0) return "";
		let text = "", parts = end > 1024 ? [] : void 0, parents = [], indices = [], ends = [], depth = 0, index = 0;
		for (;;) {
			if (index >= end) {
				if (depth === 0) return parts ? parts.join("") : text;
				nodes = parents[--depth], index = indices[depth], end = ends[depth];
				continue;
			}
			let current = nodes[index++];
			if (current === void 0) continue;
			let result = readNode(current, rule);
			typeof result == "string" ? parts ? result.length > 0 && parts.push(result) : text += result : result.length > 0 && (index < end && (parents[depth] = nodes, indices[depth] = index, ends[depth++] = end), nodes = result, end = nodes.length, index = 0, !parts && end > 1024 && (parts = [text]));
		}
	}
	function readNode(node, rule) {
		return isText(node) ? node.data : rule === "getText" ? isTag2(node) ? node.name === "br" ? `
` : node.children : isCDATA(node) ? node.children : "" : rule === "textContent" ? !isComment(node) && hasChildren(node) ? node.children : "" : (node.type === ElementType.Tag || isCDATA(node)) && hasChildren(node) ? node.children : "";
	}
	var init_stringify = __esm({ "node_modules/domutils/dist/stringify.js"() {
		init_dist4();
		init_dist();
		init_dist2();
	} });
	function getFeed(document) {
		let feedRoot = getOneElement(isValidFeed, document);
		if (!feedRoot) return null;
		let isAtom = feedRoot.name === "feed", itemName = isAtom ? "entry" : "item", items = [], lists = [feedRoot.children], indices = [0];
		for (; lists.length > 0;) {
			let top = lists.length - 1;
			if (indices[top] >= lists[top].length) {
				lists.pop(), indices.pop();
				continue;
			}
			let node = lists[top][indices[top]++];
			isTag2(node) && node.name === itemName ? items.push(node) : hasChildren(node) && (lists.push(node.children), indices.push(0));
		}
		return isAtom ? getAtomFeed(feedRoot, items) : getRssFeed(feedRoot, items);
	}
	function getAtomFeed(feedRoot, items) {
		let childs = feedRoot.children, feed = {
			type: "atom",
			items: items.map((item) => {
				let { children } = item, entry = { media: getMediaElements(children) };
				addConditionally(entry, "id", "id", children), addConditionally(entry, "title", "title", children);
				let href2 = getAtomLink(children);
				href2 && (entry.link = href2);
				let description = fetch("summary", children) || fetch("content", children);
				description && (entry.description = description);
				let pubDate = fetch("published", children) || fetch("updated", children);
				return pubDate && (entry.pubDate = new Date(pubDate)), entry;
			})
		};
		addConditionally(feed, "id", "id", childs), addConditionally(feed, "title", "title", childs);
		let href = getAtomLink(childs);
		href && (feed.link = href), addConditionally(feed, "description", "subtitle", childs);
		let updated = fetch("updated", childs);
		updated && (feed.updated = new Date(updated));
		let author = getAtomFeedAuthorEmail(childs);
		return author && (feed.author = author), feed;
	}
	function getAtomFeedAuthorEmail(nodes) {
		for (let node of nodes) {
			if (!isTag2(node) || node.name !== "author") continue;
			let email = getAuthorEmail(node);
			if (email) return email;
		}
		let stack = [], children = nodes, index = 0;
		for (;;) {
			if (index === children.length) {
				let frame = stack.pop();
				if (!frame) return;
				({children, index} = frame);
				continue;
			}
			let node = children[index++];
			if (isTag2(node)) {
				let { name } = node;
				if (name === "entry" || name === "feed") continue;
				if (name === "author") {
					if (children !== nodes) {
						let email = getAuthorEmail(node);
						if (email) return email;
					}
					continue;
				}
			} else if (!hasChildren(node)) continue;
			let descendants = node.children;
			descendants.length !== 0 && (index < children.length && stack.push({
				children,
				index
			}), children = descendants, index = 0);
		}
	}
	function getAuthorEmail(author) {
		let stack = [author], isInEmail = !1, text = "";
		for (let node = stack.pop(); node; node = stack.pop()) {
			if (isInEmail ? isText(node) && (text += node.data) : isTag2(node) && node.name === "email" && (isInEmail = !0, stack.length = 0), !hasChildren(node)) continue;
			let { children } = node;
			for (let index = children.length - 1; index >= 0; index--) {
				let child = children[index];
				(!isTag2(child) || child.name !== "author") && stack.push(child);
			}
		}
		return trimCopy(text);
	}
	function getRssFeed(feedRoot, items) {
		let childs = getOneElement("channel", feedRoot.children)?.children ?? [], feed = {
			type: feedRoot.name.substr(0, 3),
			id: "",
			items: items.map((item) => {
				let { children } = item, entry = { media: getMediaElements(children) };
				addConditionally(entry, "id", "guid", children), addConditionally(entry, "title", "title", children), addConditionally(entry, "link", "link", children), addConditionally(entry, "description", "description", children);
				let pubDate = fetch("pubDate", children) || fetch("dc:date", children);
				return pubDate && (entry.pubDate = new Date(pubDate)), entry;
			})
		};
		addConditionally(feed, "title", "title", childs), addConditionally(feed, "link", "link", childs), addConditionally(feed, "description", "description", childs);
		let updated = fetch("lastBuildDate", childs);
		return updated && (feed.updated = new Date(updated)), addConditionally(feed, "author", "managingEditor", childs, !0), feed;
	}
	function getMediaElements(where) {
		return getElementsByTagName("media:content", where).map((element) => {
			let { attribs } = element, media = {
				medium: attribs.medium,
				isDefault: !!attribs.isDefault
			};
			for (let attrib of MEDIA_KEYS_STRING) {
				let value = attribs[attrib];
				value && (media[attrib] = value);
			}
			for (let [attrib, parse] of MEDIA_NUMBERS) {
				let value = attribs[attrib];
				value && (media[attrib] = parse(value, 10));
			}
			return attribs.expression && (media.expression = attribs.expression), media;
		});
	}
	function getOneElement(tagName, node) {
		return getElementsByTagName(tagName, node, !0, 1)[0];
	}
	function getAtomLink(nodes) {
		let first;
		for (let node of nodes) {
			if (!isTag2(node) || node.name !== "link") continue;
			let { rel: relation } = node.attribs;
			if (!relation || relation === "alternate" || relation === ATOM_ALTERNATE) return node.attribs.href;
			first ??= node;
		}
		return first?.attribs.href;
	}
	function fetch(tagName, where, shouldRecurse = !1) {
		return trimCopy(textContent(getElementsByTagName(tagName, where, shouldRecurse, 1)));
	}
	function trimCopy(text) {
		let trimmed = text.trim();
		return trimmed.length === text.length ? trimmed : ` ${trimmed}`.slice(1);
	}
	function addConditionally(object, property, tagName, where, shouldRecurse = !1) {
		let value = fetch(tagName, where, shouldRecurse);
		value && (object[property] = value);
	}
	function isValidFeed(value) {
		return [
			"rss",
			"feed",
			"rdf:RDF"
		].includes(value);
	}
	var MEDIA_KEYS_STRING;
	var MEDIA_NUMBERS;
	var ATOM_ALTERNATE;
	var init_feeds = __esm({ "node_modules/domutils/dist/feeds.js"() {
		init_dist2();
		init_legacy();
		init_stringify();
		MEDIA_KEYS_STRING = [
			"url",
			"type",
			"lang"
		], MEDIA_NUMBERS = [
			["fileSize", Number.parseInt],
			["bitrate", Number.parseFloat],
			["framerate", Number.parseFloat],
			["samplingrate", Number.parseFloat],
			["channels", Number.parseInt],
			["duration", Number.parseFloat],
			["height", Number.parseInt],
			["width", Number.parseInt]
		];
		ATOM_ALTERNATE = "http://www.iana.org/assignments/relation/alternate";
	} });
	function removeSubsets(nodes) {
		if (nodes.length < 2) return nodes;
		let members = new Set(nodes), known = /* @__PURE__ */ new Map(), kept = 0;
		for (let node of members) {
			let ancestor = node.parent;
			for (; ancestor && !members.has(ancestor) && !known.has(ancestor);) ancestor = ancestor.parent;
			let isContained = ancestor !== null && (members.has(ancestor) || known.get(ancestor) === !0);
			for (let walked = node.parent; walked && walked !== ancestor; walked = walked.parent) known.set(walked, isContained);
			isContained || (nodes[kept] !== node && (nodes[kept] = node), kept++);
		}
		return kept !== nodes.length && (nodes.length = kept), nodes;
	}
	function compareDocumentPosition(nodeA, nodeB) {
		if (nodeA === nodeB) return 0;
		let aParents = [], bParents = [], current = hasChildren(nodeA) ? nodeA : nodeA.parent;
		for (; current;) aParents.push(current), current = current.parent;
		for (current = hasChildren(nodeB) ? nodeB : nodeB.parent; current;) bParents.push(current), current = current.parent;
		let a = aParents.length - 1, b = bParents.length - 1;
		for (; a >= 0 && b >= 0 && aParents[a] === bParents[b];) a--, b--;
		if (a === aParents.length - 1) return DocumentPosition.DISCONNECTED;
		let sharedParent = aParents[a + 1], siblings = sharedParent.children, aSibling = a >= 0 ? aParents[a] : nodeA, bSibling = b >= 0 ? bParents[b] : nodeB;
		return siblings.indexOf(aSibling) > siblings.indexOf(bSibling) ? sharedParent === nodeB ? DocumentPosition.FOLLOWING | DocumentPosition.CONTAINED_BY : DocumentPosition.FOLLOWING : sharedParent === nodeA ? DocumentPosition.PRECEDING | DocumentPosition.CONTAINS : DocumentPosition.PRECEDING;
	}
	function uniqueSort(nodes) {
		let lastIndex = /* @__PURE__ */ new Map();
		for (let index = 0; index < nodes.length; index++) index in nodes && lastIndex.set(nodes[index], index);
		if (nodes = nodes.filter((node, index) => lastIndex.get(node) === index), nodes.length >= 32) {
			let roots = [];
			climb: for (let node of nodes) {
				let child = node;
				for (;;) {
					let { parent } = child;
					if (parent === null) {
						roots.push(child);
						continue climb;
					}
					let known = lastIndex.get(parent);
					if (known !== void 0) {
						typeof known == "number" ? lastIndex.set(parent, known < 0 ? known - 1 : parent) : known !== parent && lastIndex.set(parent, -2);
						continue climb;
					}
					lastIndex.set(parent, child), child = parent;
				}
			}
			let sorted = [], rootOf = /* @__PURE__ */ new Map(), stack = [], links = [];
			walk: for (let root of roots) {
				let node = root, next = lastIndex.get(root);
				for (;;) {
					for (; typeof next == "object" && next !== null && next !== node;) node = next, next = lastIndex.get(node);
					if (next == null) break walk;
					let count = Number.POSITIVE_INFINITY;
					if (typeof next == "number" && next < 0 ? count = -next : (roots.length > 1 && (rootOf.set(node, root), lastIndex.set(node, sorted.length)), sorted.push(node), next !== node && (count = 0)), count > 0 && hasChildren(node)) {
						let { children } = node, start = stack.length;
						for (let index = 0; count > 0 && index < children.length; index++) {
							let child = children[index], link = lastIndex.get(child);
							if (link !== void 0) {
								if (link === null || child.parent !== node) break walk;
								lastIndex.set(child, null), stack.push(child), links.push(link), count--;
							}
						}
						for (let a = start, b = stack.length - 1; a < b; a++, b--) {
							let child = stack[a];
							stack[a] = stack[b], stack[b] = child;
							let link = links[a];
							links[a] = links[b], links[b] = link;
						}
					}
					let found = stack.pop();
					if (found === void 0) continue walk;
					node = found, next = links.pop();
				}
			}
			if (sorted.length === nodes.length) return roots.length === 1 ? sorted : (nodes.sort((a, b) => rootOf.get(a) === rootOf.get(b) ? lastIndex.get(a) - lastIndex.get(b) : 0), nodes);
		}
		return nodes.sort((a, b) => {
			let relative = compareDocumentPosition(a, b);
			return relative & DocumentPosition.PRECEDING ? -1 : relative & DocumentPosition.FOLLOWING ? 1 : 0;
		}), nodes;
	}
	var DocumentPosition;
	var init_helpers = __esm({ "node_modules/domutils/dist/helpers.js"() {
		init_dist2();
		(function(DocumentPosition2) {
			DocumentPosition2[DocumentPosition2.DISCONNECTED = 1] = "DISCONNECTED", DocumentPosition2[DocumentPosition2.PRECEDING = 2] = "PRECEDING", DocumentPosition2[DocumentPosition2.FOLLOWING = 4] = "FOLLOWING", DocumentPosition2[DocumentPosition2.CONTAINS = 8] = "CONTAINS", DocumentPosition2[DocumentPosition2.CONTAINED_BY = 16] = "CONTAINED_BY";
		})(DocumentPosition || (DocumentPosition = {}));
	} });
	function removeElement(element) {
		if (element.prev && (element.prev.next = element.next), element.next && (element.next.prev = element.prev), element.parent) {
			let childs = element.parent.children, childsIndex = childs.lastIndexOf(element);
			childsIndex !== -1 && childs.splice(childsIndex, 1);
		}
		element.next = null, element.prev = null, element.parent = null;
	}
	function isInclusiveAncestor(node, target) {
		if (!("children" in node)) return node === target;
		let list = node.children, index = 0, pending;
		for (let current = target; current !== null && current !== node.parent; current = current.parent) {
			if (current === node) return !0;
			if (index === list.length) {
				let next = pending?.pop();
				if (next === void 0) return !1;
				list = next, index = 0;
			}
			let descendant = list[index++];
			"children" in descendant && descendant.children.length > 0 && (index === list.length ? (list = descendant.children, index = 0) : (pending ??= [], pending.push(descendant.children)));
		}
		return !1;
	}
	function replaceElement(element, replacement) {
		if (!isInclusiveAncestor(replacement, element)) {
			if (removeElement(replacement), replacement.prev = element.prev, replacement.prev && (replacement.prev.next = replacement), replacement.next = element.next, replacement.next && (replacement.next.prev = replacement), replacement.parent = element.parent, replacement.parent) {
				let { children } = replacement.parent, elementIndex = children.lastIndexOf(element);
				if (elementIndex === -1) return;
				children[elementIndex] = replacement, element.parent = null;
			}
			element.prev = null, element.next = null;
		}
	}
	function appendChild(parent, child) {
		if (!isInclusiveAncestor(child, parent)) if (removeElement(child), child.next = null, child.parent = parent, parent.children.push(child), parent.children.length > 1) {
			let sibling = parent.children[parent.children.length - 2];
			sibling.next = child, child.prev = sibling;
		} else child.prev = null;
	}
	function append(element, next) {
		if (isInclusiveAncestor(next, element)) return;
		removeElement(next);
		let { parent } = element, currentNext = element.next;
		if (next.next = currentNext, next.prev = element, element.next = next, next.parent = parent, currentNext) {
			if (currentNext.prev = next, parent) {
				let childs = parent.children;
				childs.splice(childs.lastIndexOf(currentNext), 0, next);
			}
		} else parent && parent.children.push(next);
	}
	function prependChild(parent, child) {
		if (!isInclusiveAncestor(child, parent)) if (removeElement(child), child.parent = parent, child.prev = null, parent.children.unshift(child), parent.children.length === 1) child.next = null;
		else {
			let [, sibling] = parent.children;
			sibling.prev = child, child.next = sibling;
		}
	}
	function prepend(element, previous) {
		if (isInclusiveAncestor(previous, element)) return;
		removeElement(previous);
		let { parent } = element;
		if (parent) {
			let childs = parent.children;
			childs.splice(childs.indexOf(element), 0, previous);
		}
		element.prev && (element.prev.next = previous), previous.parent = parent, previous.prev = element.prev, previous.next = element, element.prev = previous;
	}
	var init_manipulation = __esm({ "node_modules/domutils/dist/manipulation.js"() {} });
	var dist_exports2 = {};
	__export(dist_exports2, {
		DocumentPosition: () => DocumentPosition,
		append: () => append,
		appendChild: () => appendChild,
		compareDocumentPosition: () => compareDocumentPosition,
		existsOne: () => existsOne,
		filter: () => filter,
		find: () => find,
		findAll: () => findAll,
		findOne: () => findOne,
		getAttributeValue: () => getAttributeValue,
		getChildren: () => getChildren,
		getElementById: () => getElementById,
		getElements: () => getElements,
		getElementsByClassName: () => getElementsByClassName,
		getElementsByTagName: () => getElementsByTagName,
		getElementsByTagType: () => getElementsByTagType,
		getFeed: () => getFeed,
		getInnerHTML: () => getInnerHTML,
		getName: () => getName,
		getOuterHTML: () => getOuterHTML,
		getParent: () => getParent,
		getSiblings: () => getSiblings,
		getText: () => getText,
		hasAttrib: () => hasAttrib,
		innerText: () => innerText,
		nextElementSibling: () => nextElementSibling,
		prepend: () => prepend,
		prependChild: () => prependChild,
		prevElementSibling: () => prevElementSibling,
		removeElement: () => removeElement,
		removeSubsets: () => removeSubsets,
		replaceElement: () => replaceElement,
		testElement: () => testElement,
		textContent: () => textContent,
		uniqueSort: () => uniqueSort
	});
	var init_dist5 = __esm({ "node_modules/domutils/dist/index.js"() {
		init_feeds();
		init_helpers();
		init_legacy();
		init_manipulation();
		init_querying();
		init_stringify();
		init_traversal();
	} });
	var require_commonjs = __commonJS({ "node_modules/htmlparser2/dist/commonjs/index.js"(exports2) {
		"use strict";
		var __createBinding = exports2 && exports2.__createBinding || (Object.create ? (function(o, m, k, k2) {
			k2 === void 0 && (k2 = k);
			var desc = Object.getOwnPropertyDescriptor(m, k);
			(!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) && (desc = {
				enumerable: !0,
				get: function() {
					return m[k];
				}
			}), Object.defineProperty(o, k2, desc);
		}) : (function(o, m, k, k2) {
			k2 === void 0 && (k2 = k), o[k2] = m[k];
		})), __setModuleDefault = exports2 && exports2.__setModuleDefault || (Object.create ? (function(o, v) {
			Object.defineProperty(o, "default", {
				enumerable: !0,
				value: v
			});
		}) : function(o, v) {
			o.default = v;
		}), __importStar = exports2 && exports2.__importStar || (function() {
			var ownKeys = function(o) {
				return ownKeys = Object.getOwnPropertyNames || function(o2) {
					var ar = [];
					for (var k in o2) Object.prototype.hasOwnProperty.call(o2, k) && (ar[ar.length] = k);
					return ar;
				}, ownKeys(o);
			};
			return function(mod) {
				if (mod && mod.__esModule) return mod;
				var result = {};
				if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) k[i] !== "default" && __createBinding(result, mod, k[i]);
				return __setModuleDefault(result, mod), result;
			};
		})(), __importDefault = exports2 && exports2.__importDefault || function(mod) {
			return mod && mod.__esModule ? mod : { default: mod };
		};
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.DomUtils = exports2.getFeed = exports2.ElementType = exports2.QuoteType = exports2.Tokenizer = exports2.DefaultHandler = exports2.DomHandler = exports2.Parser = void 0;
		exports2.parseDocument = parseDocument;
		exports2.parseDOM = parseDOM;
		exports2.createDocumentStream = createDocumentStream;
		exports2.createDomStream = createDomStream;
		exports2.parseFeed = parseFeed;
		var Parser_js_1 = require_Parser(), Parser_js_2 = require_Parser();
		Object.defineProperty(exports2, "Parser", {
			enumerable: !0,
			get: function() {
				return Parser_js_2.Parser;
			}
		});
		var domhandler_1 = require_lib2(), domhandler_2 = require_lib2();
		Object.defineProperty(exports2, "DomHandler", {
			enumerable: !0,
			get: function() {
				return domhandler_2.DomHandler;
			}
		});
		Object.defineProperty(exports2, "DefaultHandler", {
			enumerable: !0,
			get: function() {
				return domhandler_2.DomHandler;
			}
		});
		function parseDocument(data, options) {
			let handler = new domhandler_1.DomHandler(void 0, options);
			return new Parser_js_1.Parser(handler, options).end(data), handler.root;
		}
		function parseDOM(data, options) {
			return parseDocument(data, options).children;
		}
		function createDocumentStream(callback, options, elementCallback) {
			let handler = new domhandler_1.DomHandler((error) => callback(error, handler.root), options, elementCallback);
			return new Parser_js_1.Parser(handler, options);
		}
		function createDomStream(callback, options, elementCallback) {
			let handler = new domhandler_1.DomHandler(callback, options, elementCallback);
			return new Parser_js_1.Parser(handler, options);
		}
		var Tokenizer_js_1 = require_Tokenizer();
		Object.defineProperty(exports2, "Tokenizer", {
			enumerable: !0,
			get: function() {
				return __importDefault(Tokenizer_js_1).default;
			}
		});
		Object.defineProperty(exports2, "QuoteType", {
			enumerable: !0,
			get: function() {
				return Tokenizer_js_1.QuoteType;
			}
		});
		exports2.ElementType = __importStar(require_lib());
		var domutils_1 = (init_dist5(), __toCommonJS(dist_exports2)), domutils_2 = (init_dist5(), __toCommonJS(dist_exports2));
		Object.defineProperty(exports2, "getFeed", {
			enumerable: !0,
			get: function() {
				return domutils_2.getFeed;
			}
		});
		var parseFeedDefaultOptions = { xmlMode: !0 };
		function parseFeed(feed, options = parseFeedDefaultOptions) {
			return (0, domutils_1.getFeed)(parseDOM(feed, options));
		}
		exports2.DomUtils = __importStar((init_dist5(), __toCommonJS(dist_exports2)));
	} });
	var require_decode_data_html2 = __commonJS({ "node_modules/entities/lib/generated/decode-data-html.js"(exports2) {
		"use strict";
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.default = new Uint16Array("ᵁ<Õıʊҝջאٵ۞ޢߖࠏ੊ઑඡ๭༉༦჊ረዡᐕᒝᓃᓟᔥ\0\0\0\0\0\0ᕫᛍᦍᰒᷝ὾⁠↰⊍⏀⏻⑂⠤⤒ⴈ⹈⿎〖㊺㘹㞬㣾㨨㩱㫠㬮ࠀEMabcfglmnoprstu\\bfms¦³¹ÈÏlig耻Æ䃆P耻&䀦cute耻Á䃁reve;䄂Āiyx}rc耻Â䃂;䐐r;쀀𝔄rave耻À䃀pha;䎑acr;䄀d;橓Āgp¡on;䄄f;쀀𝔸plyFunction;恡ing耻Å䃅Ācs¾Ãr;쀀𝒜ign;扔ilde耻Ã䃃ml耻Ä䃄ЀaceforsuåûþėĜĢħĪĀcrêòkslash;或Ŷöø;櫧ed;挆y;䐑ƀcrtąċĔause;戵noullis;愬a;䎒r;쀀𝔅pf;쀀𝔹eve;䋘còēmpeq;扎܀HOacdefhilorsuōőŖƀƞƢƵƷƺǜȕɳɸɾcy;䐧PY耻©䂩ƀcpyŝŢźute;䄆Ā;iŧŨ拒talDifferentialD;慅leys;愭ȀaeioƉƎƔƘron;䄌dil耻Ç䃇rc;䄈nint;戰ot;䄊ĀdnƧƭilla;䂸terDot;䂷òſi;䎧rcleȀDMPTǇǋǑǖot;抙inus;抖lus;投imes;抗oĀcsǢǸkwiseContourIntegral;戲eCurlyĀDQȃȏoubleQuote;思uote;怙ȀlnpuȞȨɇɕonĀ;eȥȦ户;橴ƀgitȯȶȺruent;扡nt;戯ourIntegral;戮ĀfrɌɎ;愂oduct;成nterClockwiseContourIntegral;戳oss;樯cr;쀀𝒞pĀ;Cʄʅ拓ap;才րDJSZacefiosʠʬʰʴʸˋ˗ˡ˦̳ҍĀ;oŹʥtrahd;椑cy;䐂cy;䐅cy;䐏ƀgrsʿ˄ˇger;怡r;憡hv;櫤Āayː˕ron;䄎;䐔lĀ;t˝˞戇a;䎔r;쀀𝔇Āaf˫̧Ācm˰̢riticalȀADGT̖̜̀̆cute;䂴oŴ̋̍;䋙bleAcute;䋝rave;䁠ilde;䋜ond;拄ferentialD;慆Ѱ̽\0\0\0͔͂\0Ѕf;쀀𝔻ƀ;DE͈͉͍䂨ot;惜qual;扐blèCDLRUVͣͲ΂ϏϢϸontourIntegraìȹoɴ͹\0\0ͻ»͉nArrow;懓Āeo·ΤftƀARTΐΖΡrrow;懐ightArrow;懔eåˊngĀLRΫτeftĀARγιrrow;柸ightArrow;柺ightArrow;柹ightĀATϘϞrrow;懒ee;抨pɁϩ\0\0ϯrrow;懑ownArrow;懕erticalBar;戥ǹABLRTaВЪаўѿͼrrowƀ;BUНОТ憓ar;椓pArrow;懵reve;䌑eft˒к\0ц\0ѐightVector;楐eeVector;楞ectorĀ;Bљњ憽ar;楖ightǔѧ\0ѱeeVector;楟ectorĀ;BѺѻ懁ar;楗eeĀ;A҆҇护rrow;憧ĀctҒҗr;쀀𝒟rok;䄐ࠀNTacdfglmopqstuxҽӀӄӋӞӢӧӮӵԡԯԶՒ՝ՠեG;䅊H耻Ð䃐cute耻É䃉ƀaiyӒӗӜron;䄚rc耻Ê䃊;䐭ot;䄖r;쀀𝔈rave耻È䃈ement;戈ĀapӺӾcr;䄒tyɓԆ\0\0ԒmallSquare;旻erySmallSquare;斫ĀgpԦԪon;䄘f;쀀𝔼silon;䎕uĀaiԼՉlĀ;TՂՃ橵ilde;扂librium;懌Āci՗՚r;愰m;橳a;䎗ml耻Ë䃋Āipժկsts;戃onentialE;慇ʀcfiosօֈ֍ֲ׌y;䐤r;쀀𝔉lledɓ֗\0\0֣mallSquare;旼erySmallSquare;斪Ͱֺ\0ֿ\0\0ׄf;쀀𝔽All;戀riertrf;愱cò׋؀JTabcdfgorstר׬ׯ׺؀ؒؖ؛؝أ٬ٲcy;䐃耻>䀾mmaĀ;d׷׸䎓;䏜reve;䄞ƀeiy؇،ؐdil;䄢rc;䄜;䐓ot;䄠r;쀀𝔊;拙pf;쀀𝔾eater̀EFGLSTصلَٖٛ٦qualĀ;Lؾؿ扥ess;招ullEqual;执reater;檢ess;扷lantEqual;橾ilde;扳cr;쀀𝒢;扫ЀAacfiosuڅڋږڛڞڪھۊRDcy;䐪Āctڐڔek;䋇;䁞irc;䄤r;愌lbertSpace;愋ǰگ\0ڲf;愍izontalLine;攀Āctۃۅòکrok;䄦mpńېۘownHumðįqual;扏܀EJOacdfgmnostuۺ۾܃܇܎ܚܞܡܨ݄ݸދޏޕcy;䐕lig;䄲cy;䐁cute耻Í䃍Āiyܓܘrc耻Î䃎;䐘ot;䄰r;愑rave耻Ì䃌ƀ;apܠܯܿĀcgܴܷr;䄪inaryI;慈lieóϝǴ݉\0ݢĀ;eݍݎ戬Āgrݓݘral;戫section;拂isibleĀCTݬݲomma;恣imes;恢ƀgptݿރވon;䄮f;쀀𝕀a;䎙cr;愐ilde;䄨ǫޚ\0ޞcy;䐆l耻Ï䃏ʀcfosuެ޷޼߂ߐĀiyޱ޵rc;䄴;䐙r;쀀𝔍pf;쀀𝕁ǣ߇\0ߌr;쀀𝒥rcy;䐈kcy;䐄΀HJacfosߤߨ߽߬߱ࠂࠈcy;䐥cy;䐌ppa;䎚Āey߶߻dil;䄶;䐚r;쀀𝔎pf;쀀𝕂cr;쀀𝒦րJTaceflmostࠥࠩࠬࡐࡣ঳সে্਷ੇcy;䐉耻<䀼ʀcmnpr࠷࠼ࡁࡄࡍute;䄹bda;䎛g;柪lacetrf;愒r;憞ƀaeyࡗ࡜ࡡron;䄽dil;䄻;䐛Āfsࡨ॰tԀACDFRTUVarࡾࢩࢱࣦ࣠ࣼयज़ΐ४Ānrࢃ࢏gleBracket;柨rowƀ;BR࢙࢚࢞憐ar;懤ightArrow;懆eiling;挈oǵࢷ\0ࣃbleBracket;柦nǔࣈ\0࣒eeVector;楡ectorĀ;Bࣛࣜ懃ar;楙loor;挊ightĀAV࣯ࣵrrow;憔ector;楎Āerँगeƀ;AVउऊऐ抣rrow;憤ector;楚iangleƀ;BEतथऩ抲ar;槏qual;抴pƀDTVषूौownVector;楑eeVector;楠ectorĀ;Bॖॗ憿ar;楘ectorĀ;B॥०憼ar;楒ightáΜs̀EFGLSTॾঋকঝঢভqualGreater;拚ullEqual;扦reater;扶ess;檡lantEqual;橽ilde;扲r;쀀𝔏Ā;eঽা拘ftarrow;懚idot;䄿ƀnpw৔ਖਛgȀLRlr৞৷ਂਐeftĀAR০৬rrow;柵ightArrow;柷ightArrow;柶eftĀarγਊightáοightáϊf;쀀𝕃erĀLRਢਬeftArrow;憙ightArrow;憘ƀchtਾੀੂòࡌ;憰rok;䅁;扪Ѐacefiosuਗ਼੝੠੷੼અઋ઎p;椅y;䐜Ādl੥੯iumSpace;恟lintrf;愳r;쀀𝔐nusPlus;戓pf;쀀𝕄cò੶;䎜ҀJacefostuણધભીଔଙඑ඗ඞcy;䐊cute;䅃ƀaey઴હાron;䅇dil;䅅;䐝ƀgswે૰଎ativeƀMTV૓૟૨ediumSpace;怋hiĀcn૦૘ë૙eryThiî૙tedĀGL૸ଆreaterGreateòٳessLesóੈLine;䀊r;쀀𝔑ȀBnptଢନଷ଺reak;恠BreakingSpace;䂠f;愕ڀ;CDEGHLNPRSTV୕ୖ୪୼஡௫ఄ౞಄ದ೘ൡඅ櫬Āou୛୤ngruent;扢pCap;扭oubleVerticalBar;戦ƀlqxஃஊ஛ement;戉ualĀ;Tஒஓ扠ilde;쀀≂̸ists;戄reater΀;EFGLSTஶஷ஽௉௓௘௥扯qual;扱ullEqual;쀀≧̸reater;쀀≫̸ess;批lantEqual;쀀⩾̸ilde;扵umpń௲௽ownHump;쀀≎̸qual;쀀≏̸eĀfsఊధtTriangleƀ;BEచఛడ拪ar;쀀⧏̸qual;括s̀;EGLSTవశ఼ౄోౘ扮qual;扰reater;扸ess;쀀≪̸lantEqual;쀀⩽̸ilde;扴estedĀGL౨౹reaterGreater;쀀⪢̸essLess;쀀⪡̸recedesƀ;ESಒಓಛ技qual;쀀⪯̸lantEqual;拠ĀeiಫಹverseElement;戌ghtTriangleƀ;BEೋೌ೒拫ar;쀀⧐̸qual;拭ĀquೝഌuareSuĀbp೨೹setĀ;E೰ೳ쀀⊏̸qual;拢ersetĀ;Eഃആ쀀⊐̸qual;拣ƀbcpഓതൎsetĀ;Eഛഞ쀀⊂⃒qual;抈ceedsȀ;ESTലള഻െ抁qual;쀀⪰̸lantEqual;拡ilde;쀀≿̸ersetĀ;E൘൛쀀⊃⃒qual;抉ildeȀ;EFT൮൯൵ൿ扁qual;扄ullEqual;扇ilde;扉erticalBar;戤cr;쀀𝒩ilde耻Ñ䃑;䎝܀Eacdfgmoprstuvලෂ෉෕ෛ෠෧෼ขภยา฿ไlig;䅒cute耻Ó䃓Āiy෎ීrc耻Ô䃔;䐞blac;䅐r;쀀𝔒rave耻Ò䃒ƀaei෮ෲ෶cr;䅌ga;䎩cron;䎟pf;쀀𝕆enCurlyĀDQฎบoubleQuote;怜uote;怘;橔Āclวฬr;쀀𝒪ash耻Ø䃘iŬื฼de耻Õ䃕es;樷ml耻Ö䃖erĀBP๋๠Āar๐๓r;怾acĀek๚๜;揞et;掴arenthesis;揜Ҁacfhilors๿ງຊຏຒດຝະ໼rtialD;戂y;䐟r;쀀𝔓i;䎦;䎠usMinus;䂱Āipຢອncareplanåڝf;愙Ȁ;eio຺ູ໠໤檻cedesȀ;EST່້໏໚扺qual;檯lantEqual;扼ilde;找me;怳Ādp໩໮uct;戏ortionĀ;aȥ໹l;戝Āci༁༆r;쀀𝒫;䎨ȀUfos༑༖༛༟OT耻\"䀢r;쀀𝔔pf;愚cr;쀀𝒬؀BEacefhiorsu༾གྷཇའཱིྦྷྪྭ႖ႩႴႾarr;椐G耻®䂮ƀcnrཎནབute;䅔g;柫rĀ;tཛྷཝ憠l;椖ƀaeyཧཬཱron;䅘dil;䅖;䐠Ā;vླྀཹ愜erseĀEUྂྙĀlq྇ྎement;戋uilibrium;懋pEquilibrium;楯r»ཹo;䎡ghtЀACDFTUVa࿁࿫࿳ဢဨၛႇϘĀnr࿆࿒gleBracket;柩rowƀ;BL࿜࿝࿡憒ar;懥eftArrow;懄eiling;按oǵ࿹\0စbleBracket;柧nǔည\0နeeVector;楝ectorĀ;Bဝသ懂ar;楕loor;挋Āerိ၃eƀ;AVဵံြ抢rrow;憦ector;楛iangleƀ;BEၐၑၕ抳ar;槐qual;抵pƀDTVၣၮၸownVector;楏eeVector;楜ectorĀ;Bႂႃ憾ar;楔ectorĀ;B႑႒懀ar;楓Āpuႛ႞f;愝ndImplies;楰ightarrow;懛ĀchႹႼr;愛;憱leDelayed;槴ڀHOacfhimoqstuფჱჷჽᄙᄞᅑᅖᅡᅧᆵᆻᆿĀCcჩხHcy;䐩y;䐨FTcy;䐬cute;䅚ʀ;aeiyᄈᄉᄎᄓᄗ檼ron;䅠dil;䅞rc;䅜;䐡r;쀀𝔖ortȀDLRUᄪᄴᄾᅉownArrow»ОeftArrow»࢚ightArrow»࿝pArrow;憑gma;䎣allCircle;战pf;쀀𝕊ɲᅭ\0\0ᅰt;戚areȀ;ISUᅻᅼᆉᆯ斡ntersection;抓uĀbpᆏᆞsetĀ;Eᆗᆘ抏qual;抑ersetĀ;Eᆨᆩ抐qual;抒nion;抔cr;쀀𝒮ar;拆ȀbcmpᇈᇛሉላĀ;sᇍᇎ拐etĀ;Eᇍᇕqual;抆ĀchᇠህeedsȀ;ESTᇭᇮᇴᇿ扻qual;檰lantEqual;扽ilde;承Tháྌ;我ƀ;esሒሓሣ拑rsetĀ;Eሜም抃qual;抇et»ሓրHRSacfhiorsሾቄ቉ቕ቞ቱቶኟዂወዑORN耻Þ䃞ADE;愢ĀHc቎ቒcy;䐋y;䐦Ābuቚቜ;䀉;䎤ƀaeyብቪቯron;䅤dil;䅢;䐢r;쀀𝔗Āeiቻ኉ǲኀ\0ኇefore;戴a;䎘Ācn኎ኘkSpace;쀀  Space;怉ldeȀ;EFTካኬኲኼ戼qual;扃ullEqual;扅ilde;扈pf;쀀𝕋ipleDot;惛Āctዖዛr;쀀𝒯rok;䅦ૡዷጎጚጦ\0ጬጱ\0\0\0\0\0ጸጽ፷ᎅ\0᏿ᐄᐊᐐĀcrዻጁute耻Ú䃚rĀ;oጇገ憟cir;楉rǣጓ\0጖y;䐎ve;䅬Āiyጞጣrc耻Û䃛;䐣blac;䅰r;쀀𝔘rave耻Ù䃙acr;䅪Ādiፁ፩erĀBPፈ፝Āarፍፐr;䁟acĀekፗፙ;揟et;掵arenthesis;揝onĀ;P፰፱拃lus;抎Āgp፻፿on;䅲f;쀀𝕌ЀADETadps᎕ᎮᎸᏄϨᏒᏗᏳrrowƀ;BDᅐᎠᎤar;椒ownArrow;懅ownArrow;憕quilibrium;楮eeĀ;AᏋᏌ报rrow;憥ownáϳerĀLRᏞᏨeftArrow;憖ightArrow;憗iĀ;lᏹᏺ䏒on;䎥ing;䅮cr;쀀𝒰ilde;䅨ml耻Ü䃜ҀDbcdefosvᐧᐬᐰᐳᐾᒅᒊᒐᒖash;披ar;櫫y;䐒ashĀ;lᐻᐼ抩;櫦Āerᑃᑅ;拁ƀbtyᑌᑐᑺar;怖Ā;iᑏᑕcalȀBLSTᑡᑥᑪᑴar;戣ine;䁼eparator;杘ilde;所ThinSpace;怊r;쀀𝔙pf;쀀𝕍cr;쀀𝒱dash;抪ʀcefosᒧᒬᒱᒶᒼirc;䅴dge;拀r;쀀𝔚pf;쀀𝕎cr;쀀𝒲Ȁfiosᓋᓐᓒᓘr;쀀𝔛;䎞pf;쀀𝕏cr;쀀𝒳ҀAIUacfosuᓱᓵᓹᓽᔄᔏᔔᔚᔠcy;䐯cy;䐇cy;䐮cute耻Ý䃝Āiyᔉᔍrc;䅶;䐫r;쀀𝔜pf;쀀𝕐cr;쀀𝒴ml;䅸ЀHacdefosᔵᔹᔿᕋᕏᕝᕠᕤcy;䐖cute;䅹Āayᕄᕉron;䅽;䐗ot;䅻ǲᕔ\0ᕛoWidtè૙a;䎖r;愨pf;愤cr;쀀𝒵௡ᖃᖊᖐ\0ᖰᖶᖿ\0\0\0\0ᗆᗛᗫᙟ᙭\0ᚕ᚛ᚲᚹ\0ᚾcute耻á䃡reve;䄃̀;Ediuyᖜᖝᖡᖣᖨᖭ戾;쀀∾̳;房rc耻â䃢te肻´̆;䐰lig耻æ䃦Ā;r²ᖺ;쀀𝔞rave耻à䃠ĀepᗊᗖĀfpᗏᗔsym;愵èᗓha;䎱ĀapᗟcĀclᗤᗧr;䄁g;樿ɤᗰ\0\0ᘊʀ;adsvᗺᗻᗿᘁᘇ戧nd;橕;橜lope;橘;橚΀;elmrszᘘᘙᘛᘞᘿᙏᙙ戠;榤e»ᘙsdĀ;aᘥᘦ戡ѡᘰᘲᘴᘶᘸᘺᘼᘾ;榨;榩;榪;榫;榬;榭;榮;榯tĀ;vᙅᙆ戟bĀ;dᙌᙍ抾;榝Āptᙔᙗh;戢»¹arr;捼Āgpᙣᙧon;䄅f;쀀𝕒΀;Eaeiop዁ᙻᙽᚂᚄᚇᚊ;橰cir;橯;扊d;手s;䀧roxĀ;e዁ᚒñᚃing耻å䃥ƀctyᚡᚦᚨr;쀀𝒶;䀪mpĀ;e዁ᚯñʈilde耻ã䃣ml耻ä䃤Āciᛂᛈoninôɲnt;樑ࠀNabcdefiklnoprsu᛭ᛱᜰ᜼ᝃᝈ᝸᝽០៦ᠹᡐᜍ᤽᥈ᥰot;櫭Ācrᛶ᜞kȀcepsᜀᜅᜍᜓong;扌psilon;䏶rime;怵imĀ;e᜚᜛戽q;拍Ŷᜢᜦee;抽edĀ;gᜬᜭ挅e»ᜭrkĀ;t፜᜷brk;掶Āoyᜁᝁ;䐱quo;怞ʀcmprtᝓ᝛ᝡᝤᝨausĀ;eĊĉptyv;榰séᜌnoõēƀahwᝯ᝱ᝳ;䎲;愶een;扬r;쀀𝔟g΀costuvwឍឝឳេ៕៛៞ƀaiuបពរðݠrc;旯p»፱ƀdptឤឨឭot;樀lus;樁imes;樂ɱឹ\0\0ើcup;樆ar;昅riangleĀdu៍្own;施p;斳plus;樄eåᑄåᒭarow;植ƀako៭ᠦᠵĀcn៲ᠣkƀlst៺֫᠂ozenge;槫riangleȀ;dlr᠒᠓᠘᠝斴own;斾eft;旂ight;斸k;搣Ʊᠫ\0ᠳƲᠯ\0ᠱ;斒;斑4;斓ck;斈ĀeoᠾᡍĀ;qᡃᡆ쀀=⃥uiv;쀀≡⃥t;挐Ȁptwxᡙᡞᡧᡬf;쀀𝕓Ā;tᏋᡣom»Ꮜtie;拈؀DHUVbdhmptuvᢅᢖᢪᢻᣗᣛᣬ᣿ᤅᤊᤐᤡȀLRlrᢎᢐᢒᢔ;敗;敔;敖;敓ʀ;DUduᢡᢢᢤᢦᢨ敐;敦;敩;敤;敧ȀLRlrᢳᢵᢷᢹ;敝;敚;敜;教΀;HLRhlrᣊᣋᣍᣏᣑᣓᣕ救;敬;散;敠;敫;敢;敟ox;槉ȀLRlrᣤᣦᣨᣪ;敕;敒;攐;攌ʀ;DUduڽ᣷᣹᣻᣽;敥;敨;攬;攴inus;抟lus;択imes;抠ȀLRlrᤙᤛᤝ᤟;敛;敘;攘;攔΀;HLRhlrᤰᤱᤳᤵᤷ᤻᤹攂;敪;敡;敞;攼;攤;攜Āevģ᥂bar耻¦䂦Ȁceioᥑᥖᥚᥠr;쀀𝒷mi;恏mĀ;e᜚᜜lƀ;bhᥨᥩᥫ䁜;槅sub;柈Ŭᥴ᥾lĀ;e᥹᥺怢t»᥺pƀ;Eeįᦅᦇ;檮Ā;qۜۛೡᦧ\0᧨ᨑᨕᨲ\0ᨷᩐ\0\0᪴\0\0᫁\0\0ᬡᬮ᭍᭒\0᯽\0ᰌƀcpr᦭ᦲ᧝ute;䄇̀;abcdsᦿᧀᧄ᧊᧕᧙戩nd;橄rcup;橉Āau᧏᧒p;橋p;橇ot;橀;쀀∩︀Āeo᧢᧥t;恁îړȀaeiu᧰᧻ᨁᨅǰ᧵\0᧸s;橍on;䄍dil耻ç䃧rc;䄉psĀ;sᨌᨍ橌m;橐ot;䄋ƀdmnᨛᨠᨦil肻¸ƭptyv;榲t脀¢;eᨭᨮ䂢räƲr;쀀𝔠ƀceiᨽᩀᩍy;䑇ckĀ;mᩇᩈ朓ark»ᩈ;䏇r΀;Ecefms᩟᩠ᩢᩫ᪤᪪᪮旋;槃ƀ;elᩩᩪᩭ䋆q;扗eɡᩴ\0\0᪈rrowĀlr᩼᪁eft;憺ight;憻ʀRSacd᪒᪔᪖᪚᪟»ཇ;擈st;抛irc;抚ash;抝nint;樐id;櫯cir;槂ubsĀ;u᪻᪼晣it»᪼ˬ᫇᫔᫺\0ᬊonĀ;eᫍᫎ䀺Ā;qÇÆɭ᫙\0\0᫢aĀ;t᫞᫟䀬;䁀ƀ;fl᫨᫩᫫戁îᅠeĀmx᫱᫶ent»᫩eóɍǧ᫾\0ᬇĀ;dኻᬂot;橭nôɆƀfryᬐᬔᬗ;쀀𝕔oäɔ脀©;sŕᬝr;愗Āaoᬥᬩrr;憵ss;朗Ācuᬲᬷr;쀀𝒸Ābpᬼ᭄Ā;eᭁᭂ櫏;櫑Ā;eᭉᭊ櫐;櫒dot;拯΀delprvw᭠᭬᭷ᮂᮬᯔ᯹arrĀlr᭨᭪;椸;椵ɰ᭲\0\0᭵r;拞c;拟arrĀ;p᭿ᮀ憶;椽̀;bcdosᮏᮐᮖᮡᮥᮨ截rcap;橈Āauᮛᮞp;橆p;橊ot;抍r;橅;쀀∪︀Ȁalrv᮵ᮿᯞᯣrrĀ;mᮼᮽ憷;椼yƀevwᯇᯔᯘqɰᯎ\0\0ᯒreã᭳uã᭵ee;拎edge;拏en耻¤䂤earrowĀlrᯮ᯳eft»ᮀight»ᮽeäᯝĀciᰁᰇoninôǷnt;戱lcty;挭ঀAHabcdefhijlorstuwz᰸᰻᰿ᱝᱩᱵᲊᲞᲬᲷ᳻᳿ᴍᵻᶑᶫᶻ᷆᷍rò΁ar;楥Ȁglrs᱈ᱍ᱒᱔ger;怠eth;愸òᄳhĀ;vᱚᱛ怐»ऊūᱡᱧarow;椏aã̕Āayᱮᱳron;䄏;䐴ƀ;ao̲ᱼᲄĀgrʿᲁr;懊tseq;橷ƀglmᲑᲔᲘ耻°䂰ta;䎴ptyv;榱ĀirᲣᲨsht;楿;쀀𝔡arĀlrᲳᲵ»ࣜ»သʀaegsv᳂͸᳖᳜᳠mƀ;oș᳊᳔ndĀ;ș᳑uit;晦amma;䏝in;拲ƀ;io᳧᳨᳸䃷de脀÷;o᳧ᳰntimes;拇nø᳷cy;䑒cɯᴆ\0\0ᴊrn;挞op;挍ʀlptuwᴘᴝᴢᵉᵕlar;䀤f;쀀𝕕ʀ;emps̋ᴭᴷᴽᵂqĀ;d͒ᴳot;扑inus;戸lus;戔quare;抡blebarwedgåúnƀadhᄮᵝᵧownarrowóᲃarpoonĀlrᵲᵶefôᲴighôᲶŢᵿᶅkaro÷གɯᶊ\0\0ᶎrn;挟op;挌ƀcotᶘᶣᶦĀryᶝᶡ;쀀𝒹;䑕l;槶rok;䄑Ādrᶰᶴot;拱iĀ;fᶺ᠖斿Āah᷀᷃ròЩaòྦangle;榦Āci᷒ᷕy;䑟grarr;柿ऀDacdefglmnopqrstuxḁḉḙḸոḼṉṡṾấắẽỡἪἷὄ὎὚ĀDoḆᴴoôᲉĀcsḎḔute耻é䃩ter;橮ȀaioyḢḧḱḶron;䄛rĀ;cḭḮ扖耻ê䃪lon;払;䑍ot;䄗ĀDrṁṅot;扒;쀀𝔢ƀ;rsṐṑṗ檚ave耻è䃨Ā;dṜṝ檖ot;檘Ȁ;ilsṪṫṲṴ檙nters;揧;愓Ā;dṹṺ檕ot;檗ƀapsẅẉẗcr;䄓tyƀ;svẒẓẕ戅et»ẓpĀ1;ẝẤĳạả;怄;怅怃ĀgsẪẬ;䅋p;怂ĀgpẴẸon;䄙f;쀀𝕖ƀalsỄỎỒrĀ;sỊị拕l;槣us;橱iƀ;lvỚớở䎵on»ớ;䏵ȀcsuvỪỳἋἣĀioữḱrc»Ḯɩỹ\0\0ỻíՈantĀglἂἆtr»ṝess»Ṻƀaeiἒ἖Ἒls;䀽st;扟vĀ;DȵἠD;橸parsl;槥ĀDaἯἳot;打rr;楱ƀcdiἾὁỸr;愯oô͒ĀahὉὋ;䎷耻ð䃰Āmrὓὗl耻ë䃫o;悬ƀcipὡὤὧl;䀡sôծĀeoὬὴctatioîՙnentialåչৡᾒ\0ᾞ\0ᾡᾧ\0\0ῆῌ\0ΐ\0ῦῪ \0 ⁚llingdotseñṄy;䑄male;晀ƀilrᾭᾳ῁lig;耀ﬃɩᾹ\0\0᾽g;耀ﬀig;耀ﬄ;쀀𝔣lig;耀ﬁlig;쀀fjƀaltῙ῜ῡt;晭ig;耀ﬂns;斱of;䆒ǰ΅\0ῳf;쀀𝕗ĀakֿῷĀ;vῼ´拔;櫙artint;樍Āao‌⁕Ācs‑⁒α‚‰‸⁅⁈\0⁐β•‥‧‪‬\0‮耻½䂽;慓耻¼䂼;慕;慙;慛Ƴ‴\0‶;慔;慖ʴ‾⁁\0\0⁃耻¾䂾;慗;慜5;慘ƶ⁌\0⁎;慚;慝8;慞l;恄wn;挢cr;쀀𝒻ࢀEabcdefgijlnorstv₂₉₟₥₰₴⃰⃵⃺⃿℃ℒℸ̗ℾ⅒↞Ā;lٍ₇;檌ƀcmpₐₕ₝ute;䇵maĀ;dₜ᳚䎳;檆reve;䄟Āiy₪₮rc;䄝;䐳ot;䄡Ȁ;lqsؾق₽⃉ƀ;qsؾٌ⃄lanô٥Ȁ;cdl٥⃒⃥⃕c;檩otĀ;o⃜⃝檀Ā;l⃢⃣檂;檄Ā;e⃪⃭쀀⋛︀s;檔r;쀀𝔤Ā;gٳ؛mel;愷cy;䑓Ȁ;Eajٚℌℎℐ;檒;檥;檤ȀEaesℛℝ℩ℴ;扩pĀ;p℣ℤ檊rox»ℤĀ;q℮ℯ檈Ā;q℮ℛim;拧pf;쀀𝕘Āci⅃ⅆr;愊mƀ;el٫ⅎ⅐;檎;檐茀>;cdlqr׮ⅠⅪⅮⅳⅹĀciⅥⅧ;檧r;橺ot;拗Par;榕uest;橼ʀadelsↄⅪ←ٖ↛ǰ↉\0↎proø₞r;楸qĀlqؿ↖lesó₈ií٫Āen↣↭rtneqq;쀀≩︀Å↪ԀAabcefkosy⇄⇇⇱⇵⇺∘∝∯≨≽ròΠȀilmr⇐⇔⇗⇛rsðᒄf»․ilôکĀdr⇠⇤cy;䑊ƀ;cwࣴ⇫⇯ir;楈;憭ar;意irc;䄥ƀalr∁∎∓rtsĀ;u∉∊晥it»∊lip;怦con;抹r;쀀𝔥sĀew∣∩arow;椥arow;椦ʀamopr∺∾≃≞≣rr;懿tht;戻kĀlr≉≓eftarrow;憩ightarrow;憪f;쀀𝕙bar;怕ƀclt≯≴≸r;쀀𝒽asè⇴rok;䄧Ābp⊂⊇ull;恃hen»ᱛૡ⊣\0⊪\0⊸⋅⋎\0⋕⋳\0\0⋸⌢⍧⍢⍿\0⎆⎪⎴cute耻í䃭ƀ;iyݱ⊰⊵rc耻î䃮;䐸Ācx⊼⊿y;䐵cl耻¡䂡ĀfrΟ⋉;쀀𝔦rave耻ì䃬Ȁ;inoܾ⋝⋩⋮Āin⋢⋦nt;樌t;戭fin;槜ta;愩lig;䄳ƀaop⋾⌚⌝ƀcgt⌅⌈⌗r;䄫ƀelpܟ⌏⌓inåގarôܠh;䄱f;抷ed;䆵ʀ;cfotӴ⌬⌱⌽⍁are;愅inĀ;t⌸⌹戞ie;槝doô⌙ʀ;celpݗ⍌⍐⍛⍡al;抺Āgr⍕⍙eróᕣã⍍arhk;樗rod;樼Ȁcgpt⍯⍲⍶⍻y;䑑on;䄯f;쀀𝕚a;䎹uest耻¿䂿Āci⎊⎏r;쀀𝒾nʀ;EdsvӴ⎛⎝⎡ӳ;拹ot;拵Ā;v⎦⎧拴;拳Ā;iݷ⎮lde;䄩ǫ⎸\0⎼cy;䑖l耻ï䃯̀cfmosu⏌⏗⏜⏡⏧⏵Āiy⏑⏕rc;䄵;䐹r;쀀𝔧ath;䈷pf;쀀𝕛ǣ⏬\0⏱r;쀀𝒿rcy;䑘kcy;䑔Ѐacfghjos␋␖␢␧␭␱␵␻ppaĀ;v␓␔䎺;䏰Āey␛␠dil;䄷;䐺r;쀀𝔨reen;䄸cy;䑅cy;䑜pf;쀀𝕜cr;쀀𝓀஀ABEHabcdefghjlmnoprstuv⑰⒁⒆⒍⒑┎┽╚▀♎♞♥♹♽⚚⚲⛘❝❨➋⟀⠁⠒ƀart⑷⑺⑼rò৆òΕail;椛arr;椎Ā;gঔ⒋;檋ar;楢ॣ⒥\0⒪\0⒱\0\0\0\0\0⒵Ⓔ\0ⓆⓈⓍ\0⓹ute;䄺mptyv;榴raîࡌbda;䎻gƀ;dlࢎⓁⓃ;榑åࢎ;檅uo耻«䂫rЀ;bfhlpst࢙ⓞⓦⓩ⓫⓮⓱⓵Ā;f࢝ⓣs;椟s;椝ë≒p;憫l;椹im;楳l;憢ƀ;ae⓿─┄檫il;椙Ā;s┉┊檭;쀀⪭︀ƀabr┕┙┝rr;椌rk;杲Āak┢┬cĀek┨┪;䁻;䁛Āes┱┳;榋lĀdu┹┻;榏;榍Ȁaeuy╆╋╖╘ron;䄾Ādi═╔il;䄼ìࢰâ┩;䐻Ȁcqrs╣╦╭╽a;椶uoĀ;rนᝆĀdu╲╷har;楧shar;楋h;憲ʀ;fgqs▋▌উ◳◿扤tʀahlrt▘▤▷◂◨rrowĀ;t࢙□aé⓶arpoonĀdu▯▴own»њp»०eftarrows;懇ightƀahs◍◖◞rrowĀ;sࣴࢧarpoonó྘quigarro÷⇰hreetimes;拋ƀ;qs▋ও◺lanôবʀ;cdgsব☊☍☝☨c;檨otĀ;o☔☕橿Ā;r☚☛檁;檃Ā;e☢☥쀀⋚︀s;檓ʀadegs☳☹☽♉♋pproøⓆot;拖qĀgq♃♅ôউgtò⒌ôছiíলƀilr♕࣡♚sht;楼;쀀𝔩Ā;Eজ♣;檑š♩♶rĀdu▲♮Ā;l॥♳;楪lk;斄cy;䑙ʀ;achtੈ⚈⚋⚑⚖rò◁orneòᴈard;楫ri;旺Āio⚟⚤dot;䅀ustĀ;a⚬⚭掰che»⚭ȀEaes⚻⚽⛉⛔;扨pĀ;p⛃⛄檉rox»⛄Ā;q⛎⛏檇Ā;q⛎⚻im;拦Ѐabnoptwz⛩⛴⛷✚✯❁❇❐Ānr⛮⛱g;柬r;懽rëࣁgƀlmr⛿✍✔eftĀar০✇ightá৲apsto;柼ightá৽parrowĀlr✥✩efô⓭ight;憬ƀafl✶✹✽r;榅;쀀𝕝us;樭imes;樴š❋❏st;戗áፎƀ;ef❗❘᠀旊nge»❘arĀ;l❤❥䀨t;榓ʀachmt❳❶❼➅➇ròࢨorneòᶌarĀ;d྘➃;業;怎ri;抿̀achiqt➘➝ੀ➢➮➻quo;怹r;쀀𝓁mƀ;egল➪➬;檍;檏Ābu┪➳oĀ;rฟ➹;怚rok;䅂萀<;cdhilqrࠫ⟒☹⟜⟠⟥⟪⟰Āci⟗⟙;檦r;橹reå◲mes;拉arr;楶uest;橻ĀPi⟵⟹ar;榖ƀ;ef⠀भ᠛旃rĀdu⠇⠍shar;楊har;楦Āen⠗⠡rtneqq;쀀≨︀Å⠞܀Dacdefhilnopsu⡀⡅⢂⢎⢓⢠⢥⢨⣚⣢⣤ઃ⣳⤂Dot;戺Ȁclpr⡎⡒⡣⡽r耻¯䂯Āet⡗⡙;時Ā;e⡞⡟朠se»⡟Ā;sျ⡨toȀ;dluျ⡳⡷⡻owîҌefôएðᏑker;斮Āoy⢇⢌mma;権;䐼ash;怔asuredangle»ᘦr;쀀𝔪o;愧ƀcdn⢯⢴⣉ro耻µ䂵Ȁ;acdᑤ⢽⣀⣄sôᚧir;櫰ot肻·Ƶusƀ;bd⣒ᤃ⣓戒Ā;uᴼ⣘;横ţ⣞⣡p;櫛ò−ðઁĀdp⣩⣮els;抧f;쀀𝕞Āct⣸⣽r;쀀𝓂pos»ᖝƀ;lm⤉⤊⤍䎼timap;抸ఀGLRVabcdefghijlmoprstuvw⥂⥓⥾⦉⦘⧚⧩⨕⨚⩘⩝⪃⪕⪤⪨⬄⬇⭄⭿⮮ⰴⱧⱼ⳩Āgt⥇⥋;쀀⋙̸Ā;v⥐௏쀀≫⃒ƀelt⥚⥲⥶ftĀar⥡⥧rrow;懍ightarrow;懎;쀀⋘̸Ā;v⥻ే쀀≪⃒ightarrow;懏ĀDd⦎⦓ash;抯ash;抮ʀbcnpt⦣⦧⦬⦱⧌la»˞ute;䅄g;쀀∠⃒ʀ;Eiop඄⦼⧀⧅⧈;쀀⩰̸d;쀀≋̸s;䅉roø඄urĀ;a⧓⧔普lĀ;s⧓ସǳ⧟\0⧣p肻\xA0ଷmpĀ;e௹ఀʀaeouy⧴⧾⨃⨐⨓ǰ⧹\0⧻;橃on;䅈dil;䅆ngĀ;dൾ⨊ot;쀀⩭̸p;橂;䐽ash;怓΀;Aadqsxஒ⨩⨭⨻⩁⩅⩐rr;懗rĀhr⨳⨶k;椤Ā;oᏲᏰot;쀀≐̸uiöୣĀei⩊⩎ar;椨í஘istĀ;s஠டr;쀀𝔫ȀEest௅⩦⩹⩼ƀ;qs஼⩭௡ƀ;qs஼௅⩴lanô௢ií௪Ā;rஶ⪁»ஷƀAap⪊⪍⪑rò⥱rr;憮ar;櫲ƀ;svྍ⪜ྌĀ;d⪡⪢拼;拺cy;䑚΀AEadest⪷⪺⪾⫂⫅⫶⫹rò⥦;쀀≦̸rr;憚r;急Ȁ;fqs఻⫎⫣⫯tĀar⫔⫙rro÷⫁ightarro÷⪐ƀ;qs఻⪺⫪lanôౕĀ;sౕ⫴»శiíౝĀ;rవ⫾iĀ;eచథiäඐĀpt⬌⬑f;쀀𝕟膀¬;in⬙⬚⬶䂬nȀ;Edvஉ⬤⬨⬮;쀀⋹̸ot;쀀⋵̸ǡஉ⬳⬵;拷;拶iĀ;vಸ⬼ǡಸ⭁⭃;拾;拽ƀaor⭋⭣⭩rȀ;ast୻⭕⭚⭟lleì୻l;쀀⫽⃥;쀀∂̸lint;樔ƀ;ceಒ⭰⭳uåಥĀ;cಘ⭸Ā;eಒ⭽ñಘȀAait⮈⮋⮝⮧rò⦈rrƀ;cw⮔⮕⮙憛;쀀⤳̸;쀀↝̸ghtarrow»⮕riĀ;eೋೖ΀chimpqu⮽⯍⯙⬄୸⯤⯯Ȁ;cerല⯆ഷ⯉uå൅;쀀𝓃ortɭ⬅\0\0⯖ará⭖mĀ;e൮⯟Ā;q൴൳suĀbp⯫⯭å೸åഋƀbcp⯶ⰑⰙȀ;Ees⯿ⰀഢⰄ抄;쀀⫅̸etĀ;eഛⰋqĀ;qണⰀcĀ;eലⰗñസȀ;EesⰢⰣൟⰧ抅;쀀⫆̸etĀ;e൘ⰮqĀ;qൠⰣȀgilrⰽⰿⱅⱇìௗlde耻ñ䃱çృiangleĀlrⱒⱜeftĀ;eచⱚñదightĀ;eೋⱥñ೗Ā;mⱬⱭ䎽ƀ;esⱴⱵⱹ䀣ro;愖p;怇ҀDHadgilrsⲏⲔⲙⲞⲣⲰⲶⳓⳣash;抭arr;椄p;쀀≍⃒ash;抬ĀetⲨⲬ;쀀≥⃒;쀀>⃒nfin;槞ƀAetⲽⳁⳅrr;椂;쀀≤⃒Ā;rⳊⳍ쀀<⃒ie;쀀⊴⃒ĀAtⳘⳜrr;椃rie;쀀⊵⃒im;쀀∼⃒ƀAan⳰⳴ⴂrr;懖rĀhr⳺⳽k;椣Ā;oᏧᏥear;椧ቓ᪕\0\0\0\0\0\0\0\0\0\0\0\0\0ⴭ\0ⴸⵈⵠⵥ⵲ⶄᬇ\0\0ⶍⶫ\0ⷈⷎ\0ⷜ⸙⸫⸾⹃Ācsⴱ᪗ute耻ó䃳ĀiyⴼⵅrĀ;c᪞ⵂ耻ô䃴;䐾ʀabios᪠ⵒⵗǈⵚlac;䅑v;樸old;榼lig;䅓Ācr⵩⵭ir;榿;쀀𝔬ͯ⵹\0\0⵼\0ⶂn;䋛ave耻ò䃲;槁Ābmⶈ෴ar;榵Ȁacitⶕ⶘ⶥⶨrò᪀Āir⶝ⶠr;榾oss;榻nå๒;槀ƀaeiⶱⶵⶹcr;䅍ga;䏉ƀcdnⷀⷅǍron;䎿;榶pf;쀀𝕠ƀaelⷔ⷗ǒr;榷rp;榹΀;adiosvⷪⷫⷮ⸈⸍⸐⸖戨rò᪆Ȁ;efmⷷⷸ⸂⸅橝rĀ;oⷾⷿ愴f»ⷿ耻ª䂪耻º䂺gof;抶r;橖lope;橗;橛ƀclo⸟⸡⸧ò⸁ash耻ø䃸l;折iŬⸯ⸴de耻õ䃵esĀ;aǛ⸺s;樶ml耻ö䃶bar;挽ૡ⹞\0⹽\0⺀⺝\0⺢⺹\0\0⻋ຜ\0⼓\0\0⼫⾼\0⿈rȀ;astЃ⹧⹲຅脀¶;l⹭⹮䂶leìЃɩ⹸\0\0⹻m;櫳;櫽y;䐿rʀcimpt⺋⺏⺓ᡥ⺗nt;䀥od;䀮il;怰enk;怱r;쀀𝔭ƀimo⺨⺰⺴Ā;v⺭⺮䏆;䏕maô੶ne;明ƀ;tv⺿⻀⻈䏀chfork»´;䏖Āau⻏⻟nĀck⻕⻝kĀ;h⇴⻛;愎ö⇴sҀ;abcdemst⻳⻴ᤈ⻹⻽⼄⼆⼊⼎䀫cir;樣ir;樢Āouᵀ⼂;樥;橲n肻±ຝim;樦wo;樧ƀipu⼙⼠⼥ntint;樕f;쀀𝕡nd耻£䂣Ԁ;Eaceinosu່⼿⽁⽄⽇⾁⾉⾒⽾⾶;檳p;檷uå໙Ā;c໎⽌̀;acens່⽙⽟⽦⽨⽾pproø⽃urlyeñ໙ñ໎ƀaes⽯⽶⽺pprox;檹qq;檵im;拨iíໟmeĀ;s⾈ຮ怲ƀEas⽸⾐⽺ð⽵ƀdfp໬⾙⾯ƀals⾠⾥⾪lar;挮ine;挒urf;挓Ā;t໻⾴ï໻rel;抰Āci⿀⿅r;쀀𝓅;䏈ncsp;怈̀fiopsu⿚⋢⿟⿥⿫⿱r;쀀𝔮pf;쀀𝕢rime;恗cr;쀀𝓆ƀaeo⿸〉〓tĀei⿾々rnionóڰnt;樖stĀ;e【】䀿ñἙô༔઀ABHabcdefhilmnoprstux぀けさすムㄎㄫㅇㅢㅲㆎ㈆㈕㈤㈩㉘㉮㉲㊐㊰㊷ƀartぇおがròႳòϝail;検aròᱥar;楤΀cdenqrtとふへみわゔヌĀeuねぱ;쀀∽̱te;䅕iãᅮmptyv;榳gȀ;del࿑らるろ;榒;榥å࿑uo耻»䂻rր;abcfhlpstw࿜ガクシスゼゾダッデナp;極Ā;f࿠ゴs;椠;椳s;椞ë≝ð✮l;楅im;楴l;憣;憝Āaiパフil;椚oĀ;nホボ戶aló༞ƀabrョリヮrò៥rk;杳ĀakンヽcĀekヹ・;䁽;䁝Āes㄂㄄;榌lĀduㄊㄌ;榎;榐Ȁaeuyㄗㄜㄧㄩron;䅙Ādiㄡㄥil;䅗ì࿲âヺ;䑀Ȁclqsㄴㄷㄽㅄa;椷dhar;楩uoĀ;rȎȍh;憳ƀacgㅎㅟངlȀ;ipsླྀㅘㅛႜnåႻarôྩt;断ƀilrㅩဣㅮsht;楽;쀀𝔯ĀaoㅷㆆrĀduㅽㅿ»ѻĀ;l႑ㆄ;楬Ā;vㆋㆌ䏁;䏱ƀgns㆕ㇹㇼht̀ahlrstㆤㆰ㇂㇘㇤㇮rrowĀ;t࿜ㆭaéトarpoonĀduㆻㆿowîㅾp»႒eftĀah㇊㇐rrowó࿪arpoonóՑightarrows;應quigarro÷ニhreetimes;拌g;䋚ingdotseñἲƀahm㈍㈐㈓rò࿪aòՑ;怏oustĀ;a㈞㈟掱che»㈟mid;櫮Ȁabpt㈲㈽㉀㉒Ānr㈷㈺g;柭r;懾rëဃƀafl㉇㉊㉎r;榆;쀀𝕣us;樮imes;樵Āap㉝㉧rĀ;g㉣㉤䀩t;榔olint;樒arò㇣Ȁachq㉻㊀Ⴜ㊅quo;怺r;쀀𝓇Ābu・㊊oĀ;rȔȓƀhir㊗㊛㊠reåㇸmes;拊iȀ;efl㊪ၙᠡ㊫方tri;槎luhar;楨;愞ൡ㋕㋛㋟㌬㌸㍱\0㍺㎤\0\0㏬㏰\0㐨㑈㑚㒭㒱㓊㓱\0㘖\0\0㘳cute;䅛quï➺Ԁ;Eaceinpsyᇭ㋳㋵㋿㌂㌋㌏㌟㌦㌩;檴ǰ㋺\0㋼;檸on;䅡uåᇾĀ;dᇳ㌇il;䅟rc;䅝ƀEas㌖㌘㌛;檶p;檺im;择olint;樓iíሄ;䑁otƀ;be㌴ᵇ㌵担;橦΀Aacmstx㍆㍊㍗㍛㍞㍣㍭rr;懘rĀhr㍐㍒ë∨Ā;oਸ਼਴t耻§䂧i;䀻war;椩mĀin㍩ðnuóñt;朶rĀ;o㍶⁕쀀𝔰Ȁacoy㎂㎆㎑㎠rp;景Āhy㎋㎏cy;䑉;䑈rtɭ㎙\0\0㎜iäᑤaraì⹯耻­䂭Āgm㎨㎴maƀ;fv㎱㎲㎲䏃;䏂Ѐ;deglnprካ㏅㏉㏎㏖㏞㏡㏦ot;橪Ā;q኱ኰĀ;E㏓㏔檞;檠Ā;E㏛㏜檝;檟e;扆lus;樤arr;楲aròᄽȀaeit㏸㐈㐏㐗Āls㏽㐄lsetmé㍪hp;樳parsl;槤Ādlᑣ㐔e;挣Ā;e㐜㐝檪Ā;s㐢㐣檬;쀀⪬︀ƀflp㐮㐳㑂tcy;䑌Ā;b㐸㐹䀯Ā;a㐾㐿槄r;挿f;쀀𝕤aĀdr㑍ЂesĀ;u㑔㑕晠it»㑕ƀcsu㑠㑹㒟Āau㑥㑯pĀ;sᆈ㑫;쀀⊓︀pĀ;sᆴ㑵;쀀⊔︀uĀbp㑿㒏ƀ;esᆗᆜ㒆etĀ;eᆗ㒍ñᆝƀ;esᆨᆭ㒖etĀ;eᆨ㒝ñᆮƀ;afᅻ㒦ְrť㒫ֱ»ᅼaròᅈȀcemt㒹㒾㓂㓅r;쀀𝓈tmîñiì㐕aræᆾĀar㓎㓕rĀ;f㓔ឿ昆Āan㓚㓭ightĀep㓣㓪psiloîỠhé⺯s»⡒ʀbcmnp㓻㕞ሉ㖋㖎Ҁ;Edemnprs㔎㔏㔑㔕㔞㔣㔬㔱㔶抂;櫅ot;檽Ā;dᇚ㔚ot;櫃ult;櫁ĀEe㔨㔪;櫋;把lus;檿arr;楹ƀeiu㔽㕒㕕tƀ;en㔎㕅㕋qĀ;qᇚ㔏eqĀ;q㔫㔨m;櫇Ābp㕚㕜;櫕;櫓c̀;acensᇭ㕬㕲㕹㕻㌦pproø㋺urlyeñᇾñᇳƀaes㖂㖈㌛pproø㌚qñ㌗g;晪ڀ123;Edehlmnps㖩㖬㖯ሜ㖲㖴㗀㗉㗕㗚㗟㗨㗭耻¹䂹耻²䂲耻³䂳;櫆Āos㖹㖼t;檾ub;櫘Ā;dሢ㗅ot;櫄sĀou㗏㗒l;柉b;櫗arr;楻ult;櫂ĀEe㗤㗦;櫌;抋lus;櫀ƀeiu㗴㘉㘌tƀ;enሜ㗼㘂qĀ;qሢ㖲eqĀ;q㗧㗤m;櫈Ābp㘑㘓;櫔;櫖ƀAan㘜㘠㘭rr;懙rĀhr㘦㘨ë∮Ā;oਫ਩war;椪lig耻ß䃟௡㙑㙝㙠ዎ㙳㙹\0㙾㛂\0\0\0\0\0㛛㜃\0㜉㝬\0\0\0㞇ɲ㙖\0\0㙛get;挖;䏄rë๟ƀaey㙦㙫㙰ron;䅥dil;䅣;䑂lrec;挕r;쀀𝔱Ȁeiko㚆㚝㚵㚼ǲ㚋\0㚑eĀ4fኄኁaƀ;sv㚘㚙㚛䎸ym;䏑Ācn㚢㚲kĀas㚨㚮pproø዁im»ኬsðኞĀas㚺㚮ð዁rn耻þ䃾Ǭ̟㛆⋧es膀×;bd㛏㛐㛘䃗Ā;aᤏ㛕r;樱;樰ƀeps㛡㛣㜀á⩍Ȁ;bcf҆㛬㛰㛴ot;挶ir;櫱Ā;o㛹㛼쀀𝕥rk;櫚á㍢rime;怴ƀaip㜏㜒㝤dåቈ΀adempst㜡㝍㝀㝑㝗㝜㝟ngleʀ;dlqr㜰㜱㜶㝀㝂斵own»ᶻeftĀ;e⠀㜾ñम;扜ightĀ;e㊪㝋ñၚot;旬inus;樺lus;樹b;槍ime;樻ezium;揢ƀcht㝲㝽㞁Āry㝷㝻;쀀𝓉;䑆cy;䑛rok;䅧Āio㞋㞎xô᝷headĀlr㞗㞠eftarro÷ࡏightarrow»ཝऀAHabcdfghlmoprstuw㟐㟓㟗㟤㟰㟼㠎㠜㠣㠴㡑㡝㡫㢩㣌㣒㣪㣶ròϭar;楣Ācr㟜㟢ute耻ú䃺òᅐrǣ㟪\0㟭y;䑞ve;䅭Āiy㟵㟺rc耻û䃻;䑃ƀabh㠃㠆㠋ròᎭlac;䅱aòᏃĀir㠓㠘sht;楾;쀀𝔲rave耻ù䃹š㠧㠱rĀlr㠬㠮»ॗ»ႃlk;斀Āct㠹㡍ɯ㠿\0\0㡊rnĀ;e㡅㡆挜r»㡆op;挏ri;旸Āal㡖㡚cr;䅫肻¨͉Āgp㡢㡦on;䅳f;쀀𝕦̀adhlsuᅋ㡸㡽፲㢑㢠ownáᎳarpoonĀlr㢈㢌efô㠭ighô㠯iƀ;hl㢙㢚㢜䏅»ᏺon»㢚parrows;懈ƀcit㢰㣄㣈ɯ㢶\0\0㣁rnĀ;e㢼㢽挝r»㢽op;挎ng;䅯ri;旹cr;쀀𝓊ƀdir㣙㣝㣢ot;拰lde;䅩iĀ;f㜰㣨»᠓Āam㣯㣲rò㢨l耻ü䃼angle;榧ހABDacdeflnoprsz㤜㤟㤩㤭㦵㦸㦽㧟㧤㧨㧳㧹㧽㨁㨠ròϷarĀ;v㤦㤧櫨;櫩asèϡĀnr㤲㤷grt;榜΀eknprst㓣㥆㥋㥒㥝㥤㦖appá␕othinçẖƀhir㓫⻈㥙opô⾵Ā;hᎷ㥢ïㆍĀiu㥩㥭gmá㎳Ābp㥲㦄setneqĀ;q㥽㦀쀀⊊︀;쀀⫋︀setneqĀ;q㦏㦒쀀⊋︀;쀀⫌︀Āhr㦛㦟etá㚜iangleĀlr㦪㦯eft»थight»ၑy;䐲ash»ံƀelr㧄㧒㧗ƀ;beⷪ㧋㧏ar;抻q;扚lip;拮Ābt㧜ᑨaòᑩr;쀀𝔳tré㦮suĀbp㧯㧱»ജ»൙pf;쀀𝕧roð໻tré㦴Ācu㨆㨋r;쀀𝓋Ābp㨐㨘nĀEe㦀㨖»㥾nĀEe㦒㨞»㦐igzag;榚΀cefoprs㨶㨻㩖㩛㩔㩡㩪irc;䅵Ādi㩀㩑Ābg㩅㩉ar;機eĀ;qᗺ㩏;扙erp;愘r;쀀𝔴pf;쀀𝕨Ā;eᑹ㩦atèᑹcr;쀀𝓌ૣណ㪇\0㪋\0㪐㪛\0\0㪝㪨㪫㪯\0\0㫃㫎\0㫘ៜ៟tré៑r;쀀𝔵ĀAa㪔㪗ròσrò৶;䎾ĀAa㪡㪤ròθrò৫að✓is;拻ƀdptឤ㪵㪾Āfl㪺ឩ;쀀𝕩imåឲĀAa㫇㫊ròώròਁĀcq㫒ីr;쀀𝓍Āpt៖㫜ré។Ѐacefiosu㫰㫽㬈㬌㬑㬕㬛㬡cĀuy㫶㫻te耻ý䃽;䑏Āiy㬂㬆rc;䅷;䑋n耻¥䂥r;쀀𝔶cy;䑗pf;쀀𝕪cr;쀀𝓎Ācm㬦㬩y;䑎l耻ÿ䃿Ԁacdefhiosw㭂㭈㭔㭘㭤㭩㭭㭴㭺㮀cute;䅺Āay㭍㭒ron;䅾;䐷ot;䅼Āet㭝㭡træᕟa;䎶r;쀀𝔷cy;䐶grarr;懝pf;쀀𝕫cr;쀀𝓏Ājn㮅㮇;怍j;怌".split("").map(function(c) {
			return c.charCodeAt(0);
		}));
	} });
	var require_decode_data_xml2 = __commonJS({ "node_modules/entities/lib/generated/decode-data-xml.js"(exports2) {
		"use strict";
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.default = new Uint16Array("Ȁaglq	\x1Bɭ\0\0p;䀦os;䀧t;䀾t;䀼uot;䀢".split("").map(function(c) {
			return c.charCodeAt(0);
		}));
	} });
	var require_decode_codepoint2 = __commonJS({ "node_modules/entities/lib/decode_codepoint.js"(exports2) {
		"use strict";
		var _a;
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.replaceCodePoint = exports2.fromCodePoint = void 0;
		var decodeMap = /* @__PURE__ */ new Map([
			[0, 65533],
			[128, 8364],
			[130, 8218],
			[131, 402],
			[132, 8222],
			[133, 8230],
			[134, 8224],
			[135, 8225],
			[136, 710],
			[137, 8240],
			[138, 352],
			[139, 8249],
			[140, 338],
			[142, 381],
			[145, 8216],
			[146, 8217],
			[147, 8220],
			[148, 8221],
			[149, 8226],
			[150, 8211],
			[151, 8212],
			[152, 732],
			[153, 8482],
			[154, 353],
			[155, 8250],
			[156, 339],
			[158, 382],
			[159, 376]
		]);
		exports2.fromCodePoint = (_a = String.fromCodePoint) !== null && _a !== void 0 ? _a : function(codePoint) {
			var output = "";
			return codePoint > 65535 && (codePoint -= 65536, output += String.fromCharCode(codePoint >>> 10 & 1023 | 55296), codePoint = 56320 | codePoint & 1023), output += String.fromCharCode(codePoint), output;
		};
		function replaceCodePoint2(codePoint) {
			var _a2;
			return codePoint >= 55296 && codePoint <= 57343 || codePoint > 1114111 ? 65533 : (_a2 = decodeMap.get(codePoint)) !== null && _a2 !== void 0 ? _a2 : codePoint;
		}
		exports2.replaceCodePoint = replaceCodePoint2;
		function decodeCodePoint(codePoint) {
			return (0, exports2.fromCodePoint)(replaceCodePoint2(codePoint));
		}
		exports2.default = decodeCodePoint;
	} });
	var require_decode2 = __commonJS({ "node_modules/entities/lib/decode.js"(exports2) {
		"use strict";
		var __createBinding = exports2 && exports2.__createBinding || (Object.create ? (function(o, m, k, k2) {
			k2 === void 0 && (k2 = k);
			var desc = Object.getOwnPropertyDescriptor(m, k);
			(!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) && (desc = {
				enumerable: !0,
				get: function() {
					return m[k];
				}
			}), Object.defineProperty(o, k2, desc);
		}) : (function(o, m, k, k2) {
			k2 === void 0 && (k2 = k), o[k2] = m[k];
		})), __setModuleDefault = exports2 && exports2.__setModuleDefault || (Object.create ? (function(o, v) {
			Object.defineProperty(o, "default", {
				enumerable: !0,
				value: v
			});
		}) : function(o, v) {
			o.default = v;
		}), __importStar = exports2 && exports2.__importStar || function(mod) {
			if (mod && mod.__esModule) return mod;
			var result = {};
			if (mod != null) for (var k in mod) k !== "default" && Object.prototype.hasOwnProperty.call(mod, k) && __createBinding(result, mod, k);
			return __setModuleDefault(result, mod), result;
		}, __importDefault = exports2 && exports2.__importDefault || function(mod) {
			return mod && mod.__esModule ? mod : { default: mod };
		};
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.decodeXML = exports2.decodeHTMLStrict = exports2.decodeHTMLAttribute = exports2.decodeHTML = exports2.determineBranch = exports2.EntityDecoder = exports2.DecodingMode = exports2.BinTrieFlags = exports2.fromCodePoint = exports2.replaceCodePoint = exports2.decodeCodePoint = exports2.xmlDecodeTree = exports2.htmlDecodeTree = void 0;
		var decode_data_html_js_1 = __importDefault(require_decode_data_html2());
		exports2.htmlDecodeTree = decode_data_html_js_1.default;
		var decode_data_xml_js_1 = __importDefault(require_decode_data_xml2());
		exports2.xmlDecodeTree = decode_data_xml_js_1.default;
		var decode_codepoint_js_1 = __importStar(require_decode_codepoint2());
		exports2.decodeCodePoint = decode_codepoint_js_1.default;
		var decode_codepoint_js_2 = require_decode_codepoint2();
		Object.defineProperty(exports2, "replaceCodePoint", {
			enumerable: !0,
			get: function() {
				return decode_codepoint_js_2.replaceCodePoint;
			}
		});
		Object.defineProperty(exports2, "fromCodePoint", {
			enumerable: !0,
			get: function() {
				return decode_codepoint_js_2.fromCodePoint;
			}
		});
		var CharCodes;
		(function(CharCodes2) {
			CharCodes2[CharCodes2.NUM = 35] = "NUM", CharCodes2[CharCodes2.SEMI = 59] = "SEMI", CharCodes2[CharCodes2.EQUALS = 61] = "EQUALS", CharCodes2[CharCodes2.ZERO = 48] = "ZERO", CharCodes2[CharCodes2.NINE = 57] = "NINE", CharCodes2[CharCodes2.LOWER_A = 97] = "LOWER_A", CharCodes2[CharCodes2.LOWER_F = 102] = "LOWER_F", CharCodes2[CharCodes2.LOWER_X = 120] = "LOWER_X", CharCodes2[CharCodes2.LOWER_Z = 122] = "LOWER_Z", CharCodes2[CharCodes2.UPPER_A = 65] = "UPPER_A", CharCodes2[CharCodes2.UPPER_F = 70] = "UPPER_F", CharCodes2[CharCodes2.UPPER_Z = 90] = "UPPER_Z";
		})(CharCodes || (CharCodes = {}));
		var TO_LOWER_BIT2 = 32, BinTrieFlags;
		(function(BinTrieFlags2) {
			BinTrieFlags2[BinTrieFlags2.VALUE_LENGTH = 49152] = "VALUE_LENGTH", BinTrieFlags2[BinTrieFlags2.BRANCH_LENGTH = 16256] = "BRANCH_LENGTH", BinTrieFlags2[BinTrieFlags2.JUMP_TABLE = 127] = "JUMP_TABLE";
		})(BinTrieFlags = exports2.BinTrieFlags || (exports2.BinTrieFlags = {}));
		function isNumber2(code) {
			return code >= CharCodes.ZERO && code <= CharCodes.NINE;
		}
		function isHexadecimalCharacter(code) {
			return code >= CharCodes.UPPER_A && code <= CharCodes.UPPER_F || code >= CharCodes.LOWER_A && code <= CharCodes.LOWER_F;
		}
		function isAsciiAlphaNumeric(code) {
			return code >= CharCodes.UPPER_A && code <= CharCodes.UPPER_Z || code >= CharCodes.LOWER_A && code <= CharCodes.LOWER_Z || isNumber2(code);
		}
		function isEntityInAttributeInvalidEnd2(code) {
			return code === CharCodes.EQUALS || isAsciiAlphaNumeric(code);
		}
		var EntityDecoderState;
		(function(EntityDecoderState2) {
			EntityDecoderState2[EntityDecoderState2.EntityStart = 0] = "EntityStart", EntityDecoderState2[EntityDecoderState2.NumericStart = 1] = "NumericStart", EntityDecoderState2[EntityDecoderState2.NumericDecimal = 2] = "NumericDecimal", EntityDecoderState2[EntityDecoderState2.NumericHex = 3] = "NumericHex", EntityDecoderState2[EntityDecoderState2.NamedEntity = 4] = "NamedEntity";
		})(EntityDecoderState || (EntityDecoderState = {}));
		var DecodingMode2;
		(function(DecodingMode3) {
			DecodingMode3[DecodingMode3.Legacy = 0] = "Legacy", DecodingMode3[DecodingMode3.Strict = 1] = "Strict", DecodingMode3[DecodingMode3.Attribute = 2] = "Attribute";
		})(DecodingMode2 = exports2.DecodingMode || (exports2.DecodingMode = {}));
		var EntityDecoder = (function() {
			function EntityDecoder2(decodeTree, emitCodePoint, errors) {
				this.decodeTree = decodeTree, this.emitCodePoint = emitCodePoint, this.errors = errors, this.state = EntityDecoderState.EntityStart, this.consumed = 1, this.result = 0, this.treeIndex = 0, this.excess = 1, this.decodeMode = DecodingMode2.Strict;
			}
			return EntityDecoder2.prototype.startEntity = function(decodeMode) {
				this.decodeMode = decodeMode, this.state = EntityDecoderState.EntityStart, this.result = 0, this.treeIndex = 0, this.excess = 1, this.consumed = 1;
			}, EntityDecoder2.prototype.write = function(str, offset) {
				switch (this.state) {
					case EntityDecoderState.EntityStart: return str.charCodeAt(offset) === CharCodes.NUM ? (this.state = EntityDecoderState.NumericStart, this.consumed += 1, this.stateNumericStart(str, offset + 1)) : (this.state = EntityDecoderState.NamedEntity, this.stateNamedEntity(str, offset));
					case EntityDecoderState.NumericStart: return this.stateNumericStart(str, offset);
					case EntityDecoderState.NumericDecimal: return this.stateNumericDecimal(str, offset);
					case EntityDecoderState.NumericHex: return this.stateNumericHex(str, offset);
					case EntityDecoderState.NamedEntity: return this.stateNamedEntity(str, offset);
				}
			}, EntityDecoder2.prototype.stateNumericStart = function(str, offset) {
				return offset >= str.length ? -1 : (str.charCodeAt(offset) | TO_LOWER_BIT2) === CharCodes.LOWER_X ? (this.state = EntityDecoderState.NumericHex, this.consumed += 1, this.stateNumericHex(str, offset + 1)) : (this.state = EntityDecoderState.NumericDecimal, this.stateNumericDecimal(str, offset));
			}, EntityDecoder2.prototype.addToNumericResult = function(str, start, end, base) {
				if (start !== end) {
					var digitCount = end - start;
					this.result = this.result * Math.pow(base, digitCount) + parseInt(str.substr(start, digitCount), base), this.consumed += digitCount;
				}
			}, EntityDecoder2.prototype.stateNumericHex = function(str, offset) {
				for (var startIdx = offset; offset < str.length;) {
					var char = str.charCodeAt(offset);
					if (isNumber2(char) || isHexadecimalCharacter(char)) offset += 1;
					else return this.addToNumericResult(str, startIdx, offset, 16), this.emitNumericEntity(char, 3);
				}
				return this.addToNumericResult(str, startIdx, offset, 16), -1;
			}, EntityDecoder2.prototype.stateNumericDecimal = function(str, offset) {
				for (var startIdx = offset; offset < str.length;) {
					var char = str.charCodeAt(offset);
					if (isNumber2(char)) offset += 1;
					else return this.addToNumericResult(str, startIdx, offset, 10), this.emitNumericEntity(char, 2);
				}
				return this.addToNumericResult(str, startIdx, offset, 10), -1;
			}, EntityDecoder2.prototype.emitNumericEntity = function(lastCp, expectedLength) {
				var _a;
				if (this.consumed <= expectedLength) return (_a = this.errors) === null || _a === void 0 || _a.absenceOfDigitsInNumericCharacterReference(this.consumed), 0;
				if (lastCp === CharCodes.SEMI) this.consumed += 1;
				else if (this.decodeMode === DecodingMode2.Strict) return 0;
				return this.emitCodePoint((0, decode_codepoint_js_1.replaceCodePoint)(this.result), this.consumed), this.errors && (lastCp !== CharCodes.SEMI && this.errors.missingSemicolonAfterCharacterReference(), this.errors.validateNumericCharacterReference(this.result)), this.consumed;
			}, EntityDecoder2.prototype.stateNamedEntity = function(str, offset) {
				for (var decodeTree = this.decodeTree, current = decodeTree[this.treeIndex], valueLength = (current & BinTrieFlags.VALUE_LENGTH) >> 14; offset < str.length; offset++, this.excess++) {
					var char = str.charCodeAt(offset);
					if (this.treeIndex = determineBranch(decodeTree, current, this.treeIndex + Math.max(1, valueLength), char), this.treeIndex < 0) return this.result === 0 || this.decodeMode === DecodingMode2.Attribute && (valueLength === 0 || isEntityInAttributeInvalidEnd2(char)) ? 0 : this.emitNotTerminatedNamedEntity();
					if (current = decodeTree[this.treeIndex], valueLength = (current & BinTrieFlags.VALUE_LENGTH) >> 14, valueLength !== 0) {
						if (char === CharCodes.SEMI) return this.emitNamedEntityData(this.treeIndex, valueLength, this.consumed + this.excess);
						this.decodeMode !== DecodingMode2.Strict && (this.result = this.treeIndex, this.consumed += this.excess, this.excess = 0);
					}
				}
				return -1;
			}, EntityDecoder2.prototype.emitNotTerminatedNamedEntity = function() {
				var _a, _b = this, result = _b.result, valueLength = (_b.decodeTree[result] & BinTrieFlags.VALUE_LENGTH) >> 14;
				return this.emitNamedEntityData(result, valueLength, this.consumed), (_a = this.errors) === null || _a === void 0 || _a.missingSemicolonAfterCharacterReference(), this.consumed;
			}, EntityDecoder2.prototype.emitNamedEntityData = function(result, valueLength, consumed) {
				var decodeTree = this.decodeTree;
				return this.emitCodePoint(valueLength === 1 ? decodeTree[result] & ~BinTrieFlags.VALUE_LENGTH : decodeTree[result + 1], consumed), valueLength === 3 && this.emitCodePoint(decodeTree[result + 2], consumed), consumed;
			}, EntityDecoder2.prototype.end = function() {
				var _a;
				switch (this.state) {
					case EntityDecoderState.NamedEntity: return this.result !== 0 && (this.decodeMode !== DecodingMode2.Attribute || this.result === this.treeIndex) ? this.emitNotTerminatedNamedEntity() : 0;
					case EntityDecoderState.NumericDecimal: return this.emitNumericEntity(0, 2);
					case EntityDecoderState.NumericHex: return this.emitNumericEntity(0, 3);
					case EntityDecoderState.NumericStart: return (_a = this.errors) === null || _a === void 0 || _a.absenceOfDigitsInNumericCharacterReference(this.consumed), 0;
					case EntityDecoderState.EntityStart: return 0;
				}
			}, EntityDecoder2;
		})();
		exports2.EntityDecoder = EntityDecoder;
		function getDecoder(decodeTree) {
			var ret = "", decoder = new EntityDecoder(decodeTree, function(str) {
				return ret += (0, decode_codepoint_js_1.fromCodePoint)(str);
			});
			return function(str, decodeMode) {
				for (var lastIndex = 0, offset = 0; (offset = str.indexOf("&", offset)) >= 0;) {
					ret += str.slice(lastIndex, offset), decoder.startEntity(decodeMode);
					var len = decoder.write(str, offset + 1);
					if (len < 0) {
						lastIndex = offset + decoder.end();
						break;
					}
					lastIndex = offset + len, offset = len === 0 ? lastIndex + 1 : lastIndex;
				}
				var result = ret + str.slice(lastIndex);
				return ret = "", result;
			};
		}
		function determineBranch(decodeTree, current, nodeIdx, char) {
			var branchCount = (current & BinTrieFlags.BRANCH_LENGTH) >> 7, jumpOffset = current & BinTrieFlags.JUMP_TABLE;
			if (branchCount === 0) return jumpOffset !== 0 && char === jumpOffset ? nodeIdx : -1;
			if (jumpOffset) {
				var value = char - jumpOffset;
				return value < 0 || value >= branchCount ? -1 : decodeTree[nodeIdx + value] - 1;
			}
			for (var lo = nodeIdx, hi = lo + branchCount - 1; lo <= hi;) {
				var mid = lo + hi >>> 1, midVal = decodeTree[mid];
				if (midVal < char) lo = mid + 1;
				else if (midVal > char) hi = mid - 1;
				else return decodeTree[mid + branchCount];
			}
			return -1;
		}
		exports2.determineBranch = determineBranch;
		var htmlDecoder = getDecoder(decode_data_html_js_1.default), xmlDecoder = getDecoder(decode_data_xml_js_1.default);
		function decodeHTML2(str, mode) {
			return mode === void 0 && (mode = DecodingMode2.Legacy), htmlDecoder(str, mode);
		}
		exports2.decodeHTML = decodeHTML2;
		function decodeHTMLAttribute2(str) {
			return htmlDecoder(str, DecodingMode2.Attribute);
		}
		exports2.decodeHTMLAttribute = decodeHTMLAttribute2;
		function decodeHTMLStrict2(str) {
			return htmlDecoder(str, DecodingMode2.Strict);
		}
		exports2.decodeHTMLStrict = decodeHTMLStrict2;
		function decodeXML2(str) {
			return xmlDecoder(str, DecodingMode2.Strict);
		}
		exports2.decodeXML = decodeXML2;
	} });
	var require_encode_html = __commonJS({ "node_modules/entities/lib/generated/encode-html.js"(exports2) {
		"use strict";
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		function restoreDiff(arr) {
			for (var i = 1; i < arr.length; i++) arr[i][0] += arr[i - 1][0] + 1;
			return arr;
		}
		exports2.default = new Map(restoreDiff([
			[9, "&Tab;"],
			[0, "&NewLine;"],
			[22, "&excl;"],
			[0, "&quot;"],
			[0, "&num;"],
			[0, "&dollar;"],
			[0, "&percnt;"],
			[0, "&amp;"],
			[0, "&apos;"],
			[0, "&lpar;"],
			[0, "&rpar;"],
			[0, "&ast;"],
			[0, "&plus;"],
			[0, "&comma;"],
			[1, "&period;"],
			[0, "&sol;"],
			[10, "&colon;"],
			[0, "&semi;"],
			[0, {
				v: "&lt;",
				n: 8402,
				o: "&nvlt;"
			}],
			[0, {
				v: "&equals;",
				n: 8421,
				o: "&bne;"
			}],
			[0, {
				v: "&gt;",
				n: 8402,
				o: "&nvgt;"
			}],
			[0, "&quest;"],
			[0, "&commat;"],
			[26, "&lbrack;"],
			[0, "&bsol;"],
			[0, "&rbrack;"],
			[0, "&Hat;"],
			[0, "&lowbar;"],
			[0, "&DiacriticalGrave;"],
			[5, {
				n: 106,
				o: "&fjlig;"
			}],
			[20, "&lbrace;"],
			[0, "&verbar;"],
			[0, "&rbrace;"],
			[34, "&nbsp;"],
			[0, "&iexcl;"],
			[0, "&cent;"],
			[0, "&pound;"],
			[0, "&curren;"],
			[0, "&yen;"],
			[0, "&brvbar;"],
			[0, "&sect;"],
			[0, "&die;"],
			[0, "&copy;"],
			[0, "&ordf;"],
			[0, "&laquo;"],
			[0, "&not;"],
			[0, "&shy;"],
			[0, "&circledR;"],
			[0, "&macr;"],
			[0, "&deg;"],
			[0, "&PlusMinus;"],
			[0, "&sup2;"],
			[0, "&sup3;"],
			[0, "&acute;"],
			[0, "&micro;"],
			[0, "&para;"],
			[0, "&centerdot;"],
			[0, "&cedil;"],
			[0, "&sup1;"],
			[0, "&ordm;"],
			[0, "&raquo;"],
			[0, "&frac14;"],
			[0, "&frac12;"],
			[0, "&frac34;"],
			[0, "&iquest;"],
			[0, "&Agrave;"],
			[0, "&Aacute;"],
			[0, "&Acirc;"],
			[0, "&Atilde;"],
			[0, "&Auml;"],
			[0, "&angst;"],
			[0, "&AElig;"],
			[0, "&Ccedil;"],
			[0, "&Egrave;"],
			[0, "&Eacute;"],
			[0, "&Ecirc;"],
			[0, "&Euml;"],
			[0, "&Igrave;"],
			[0, "&Iacute;"],
			[0, "&Icirc;"],
			[0, "&Iuml;"],
			[0, "&ETH;"],
			[0, "&Ntilde;"],
			[0, "&Ograve;"],
			[0, "&Oacute;"],
			[0, "&Ocirc;"],
			[0, "&Otilde;"],
			[0, "&Ouml;"],
			[0, "&times;"],
			[0, "&Oslash;"],
			[0, "&Ugrave;"],
			[0, "&Uacute;"],
			[0, "&Ucirc;"],
			[0, "&Uuml;"],
			[0, "&Yacute;"],
			[0, "&THORN;"],
			[0, "&szlig;"],
			[0, "&agrave;"],
			[0, "&aacute;"],
			[0, "&acirc;"],
			[0, "&atilde;"],
			[0, "&auml;"],
			[0, "&aring;"],
			[0, "&aelig;"],
			[0, "&ccedil;"],
			[0, "&egrave;"],
			[0, "&eacute;"],
			[0, "&ecirc;"],
			[0, "&euml;"],
			[0, "&igrave;"],
			[0, "&iacute;"],
			[0, "&icirc;"],
			[0, "&iuml;"],
			[0, "&eth;"],
			[0, "&ntilde;"],
			[0, "&ograve;"],
			[0, "&oacute;"],
			[0, "&ocirc;"],
			[0, "&otilde;"],
			[0, "&ouml;"],
			[0, "&div;"],
			[0, "&oslash;"],
			[0, "&ugrave;"],
			[0, "&uacute;"],
			[0, "&ucirc;"],
			[0, "&uuml;"],
			[0, "&yacute;"],
			[0, "&thorn;"],
			[0, "&yuml;"],
			[0, "&Amacr;"],
			[0, "&amacr;"],
			[0, "&Abreve;"],
			[0, "&abreve;"],
			[0, "&Aogon;"],
			[0, "&aogon;"],
			[0, "&Cacute;"],
			[0, "&cacute;"],
			[0, "&Ccirc;"],
			[0, "&ccirc;"],
			[0, "&Cdot;"],
			[0, "&cdot;"],
			[0, "&Ccaron;"],
			[0, "&ccaron;"],
			[0, "&Dcaron;"],
			[0, "&dcaron;"],
			[0, "&Dstrok;"],
			[0, "&dstrok;"],
			[0, "&Emacr;"],
			[0, "&emacr;"],
			[2, "&Edot;"],
			[0, "&edot;"],
			[0, "&Eogon;"],
			[0, "&eogon;"],
			[0, "&Ecaron;"],
			[0, "&ecaron;"],
			[0, "&Gcirc;"],
			[0, "&gcirc;"],
			[0, "&Gbreve;"],
			[0, "&gbreve;"],
			[0, "&Gdot;"],
			[0, "&gdot;"],
			[0, "&Gcedil;"],
			[1, "&Hcirc;"],
			[0, "&hcirc;"],
			[0, "&Hstrok;"],
			[0, "&hstrok;"],
			[0, "&Itilde;"],
			[0, "&itilde;"],
			[0, "&Imacr;"],
			[0, "&imacr;"],
			[2, "&Iogon;"],
			[0, "&iogon;"],
			[0, "&Idot;"],
			[0, "&imath;"],
			[0, "&IJlig;"],
			[0, "&ijlig;"],
			[0, "&Jcirc;"],
			[0, "&jcirc;"],
			[0, "&Kcedil;"],
			[0, "&kcedil;"],
			[0, "&kgreen;"],
			[0, "&Lacute;"],
			[0, "&lacute;"],
			[0, "&Lcedil;"],
			[0, "&lcedil;"],
			[0, "&Lcaron;"],
			[0, "&lcaron;"],
			[0, "&Lmidot;"],
			[0, "&lmidot;"],
			[0, "&Lstrok;"],
			[0, "&lstrok;"],
			[0, "&Nacute;"],
			[0, "&nacute;"],
			[0, "&Ncedil;"],
			[0, "&ncedil;"],
			[0, "&Ncaron;"],
			[0, "&ncaron;"],
			[0, "&napos;"],
			[0, "&ENG;"],
			[0, "&eng;"],
			[0, "&Omacr;"],
			[0, "&omacr;"],
			[2, "&Odblac;"],
			[0, "&odblac;"],
			[0, "&OElig;"],
			[0, "&oelig;"],
			[0, "&Racute;"],
			[0, "&racute;"],
			[0, "&Rcedil;"],
			[0, "&rcedil;"],
			[0, "&Rcaron;"],
			[0, "&rcaron;"],
			[0, "&Sacute;"],
			[0, "&sacute;"],
			[0, "&Scirc;"],
			[0, "&scirc;"],
			[0, "&Scedil;"],
			[0, "&scedil;"],
			[0, "&Scaron;"],
			[0, "&scaron;"],
			[0, "&Tcedil;"],
			[0, "&tcedil;"],
			[0, "&Tcaron;"],
			[0, "&tcaron;"],
			[0, "&Tstrok;"],
			[0, "&tstrok;"],
			[0, "&Utilde;"],
			[0, "&utilde;"],
			[0, "&Umacr;"],
			[0, "&umacr;"],
			[0, "&Ubreve;"],
			[0, "&ubreve;"],
			[0, "&Uring;"],
			[0, "&uring;"],
			[0, "&Udblac;"],
			[0, "&udblac;"],
			[0, "&Uogon;"],
			[0, "&uogon;"],
			[0, "&Wcirc;"],
			[0, "&wcirc;"],
			[0, "&Ycirc;"],
			[0, "&ycirc;"],
			[0, "&Yuml;"],
			[0, "&Zacute;"],
			[0, "&zacute;"],
			[0, "&Zdot;"],
			[0, "&zdot;"],
			[0, "&Zcaron;"],
			[0, "&zcaron;"],
			[19, "&fnof;"],
			[34, "&imped;"],
			[63, "&gacute;"],
			[65, "&jmath;"],
			[142, "&circ;"],
			[0, "&caron;"],
			[16, "&breve;"],
			[0, "&DiacriticalDot;"],
			[0, "&ring;"],
			[0, "&ogon;"],
			[0, "&DiacriticalTilde;"],
			[0, "&dblac;"],
			[51, "&DownBreve;"],
			[127, "&Alpha;"],
			[0, "&Beta;"],
			[0, "&Gamma;"],
			[0, "&Delta;"],
			[0, "&Epsilon;"],
			[0, "&Zeta;"],
			[0, "&Eta;"],
			[0, "&Theta;"],
			[0, "&Iota;"],
			[0, "&Kappa;"],
			[0, "&Lambda;"],
			[0, "&Mu;"],
			[0, "&Nu;"],
			[0, "&Xi;"],
			[0, "&Omicron;"],
			[0, "&Pi;"],
			[0, "&Rho;"],
			[1, "&Sigma;"],
			[0, "&Tau;"],
			[0, "&Upsilon;"],
			[0, "&Phi;"],
			[0, "&Chi;"],
			[0, "&Psi;"],
			[0, "&ohm;"],
			[7, "&alpha;"],
			[0, "&beta;"],
			[0, "&gamma;"],
			[0, "&delta;"],
			[0, "&epsi;"],
			[0, "&zeta;"],
			[0, "&eta;"],
			[0, "&theta;"],
			[0, "&iota;"],
			[0, "&kappa;"],
			[0, "&lambda;"],
			[0, "&mu;"],
			[0, "&nu;"],
			[0, "&xi;"],
			[0, "&omicron;"],
			[0, "&pi;"],
			[0, "&rho;"],
			[0, "&sigmaf;"],
			[0, "&sigma;"],
			[0, "&tau;"],
			[0, "&upsi;"],
			[0, "&phi;"],
			[0, "&chi;"],
			[0, "&psi;"],
			[0, "&omega;"],
			[7, "&thetasym;"],
			[0, "&Upsi;"],
			[2, "&phiv;"],
			[0, "&piv;"],
			[5, "&Gammad;"],
			[0, "&digamma;"],
			[18, "&kappav;"],
			[0, "&rhov;"],
			[3, "&epsiv;"],
			[0, "&backepsilon;"],
			[10, "&IOcy;"],
			[0, "&DJcy;"],
			[0, "&GJcy;"],
			[0, "&Jukcy;"],
			[0, "&DScy;"],
			[0, "&Iukcy;"],
			[0, "&YIcy;"],
			[0, "&Jsercy;"],
			[0, "&LJcy;"],
			[0, "&NJcy;"],
			[0, "&TSHcy;"],
			[0, "&KJcy;"],
			[1, "&Ubrcy;"],
			[0, "&DZcy;"],
			[0, "&Acy;"],
			[0, "&Bcy;"],
			[0, "&Vcy;"],
			[0, "&Gcy;"],
			[0, "&Dcy;"],
			[0, "&IEcy;"],
			[0, "&ZHcy;"],
			[0, "&Zcy;"],
			[0, "&Icy;"],
			[0, "&Jcy;"],
			[0, "&Kcy;"],
			[0, "&Lcy;"],
			[0, "&Mcy;"],
			[0, "&Ncy;"],
			[0, "&Ocy;"],
			[0, "&Pcy;"],
			[0, "&Rcy;"],
			[0, "&Scy;"],
			[0, "&Tcy;"],
			[0, "&Ucy;"],
			[0, "&Fcy;"],
			[0, "&KHcy;"],
			[0, "&TScy;"],
			[0, "&CHcy;"],
			[0, "&SHcy;"],
			[0, "&SHCHcy;"],
			[0, "&HARDcy;"],
			[0, "&Ycy;"],
			[0, "&SOFTcy;"],
			[0, "&Ecy;"],
			[0, "&YUcy;"],
			[0, "&YAcy;"],
			[0, "&acy;"],
			[0, "&bcy;"],
			[0, "&vcy;"],
			[0, "&gcy;"],
			[0, "&dcy;"],
			[0, "&iecy;"],
			[0, "&zhcy;"],
			[0, "&zcy;"],
			[0, "&icy;"],
			[0, "&jcy;"],
			[0, "&kcy;"],
			[0, "&lcy;"],
			[0, "&mcy;"],
			[0, "&ncy;"],
			[0, "&ocy;"],
			[0, "&pcy;"],
			[0, "&rcy;"],
			[0, "&scy;"],
			[0, "&tcy;"],
			[0, "&ucy;"],
			[0, "&fcy;"],
			[0, "&khcy;"],
			[0, "&tscy;"],
			[0, "&chcy;"],
			[0, "&shcy;"],
			[0, "&shchcy;"],
			[0, "&hardcy;"],
			[0, "&ycy;"],
			[0, "&softcy;"],
			[0, "&ecy;"],
			[0, "&yucy;"],
			[0, "&yacy;"],
			[1, "&iocy;"],
			[0, "&djcy;"],
			[0, "&gjcy;"],
			[0, "&jukcy;"],
			[0, "&dscy;"],
			[0, "&iukcy;"],
			[0, "&yicy;"],
			[0, "&jsercy;"],
			[0, "&ljcy;"],
			[0, "&njcy;"],
			[0, "&tshcy;"],
			[0, "&kjcy;"],
			[1, "&ubrcy;"],
			[0, "&dzcy;"],
			[7074, "&ensp;"],
			[0, "&emsp;"],
			[0, "&emsp13;"],
			[0, "&emsp14;"],
			[1, "&numsp;"],
			[0, "&puncsp;"],
			[0, "&ThinSpace;"],
			[0, "&hairsp;"],
			[0, "&NegativeMediumSpace;"],
			[0, "&zwnj;"],
			[0, "&zwj;"],
			[0, "&lrm;"],
			[0, "&rlm;"],
			[0, "&dash;"],
			[2, "&ndash;"],
			[0, "&mdash;"],
			[0, "&horbar;"],
			[0, "&Verbar;"],
			[1, "&lsquo;"],
			[0, "&CloseCurlyQuote;"],
			[0, "&lsquor;"],
			[1, "&ldquo;"],
			[0, "&CloseCurlyDoubleQuote;"],
			[0, "&bdquo;"],
			[1, "&dagger;"],
			[0, "&Dagger;"],
			[0, "&bull;"],
			[2, "&nldr;"],
			[0, "&hellip;"],
			[9, "&permil;"],
			[0, "&pertenk;"],
			[0, "&prime;"],
			[0, "&Prime;"],
			[0, "&tprime;"],
			[0, "&backprime;"],
			[3, "&lsaquo;"],
			[0, "&rsaquo;"],
			[3, "&oline;"],
			[2, "&caret;"],
			[1, "&hybull;"],
			[0, "&frasl;"],
			[10, "&bsemi;"],
			[7, "&qprime;"],
			[7, {
				v: "&MediumSpace;",
				n: 8202,
				o: "&ThickSpace;"
			}],
			[0, "&NoBreak;"],
			[0, "&af;"],
			[0, "&InvisibleTimes;"],
			[0, "&ic;"],
			[72, "&euro;"],
			[46, "&tdot;"],
			[0, "&DotDot;"],
			[37, "&complexes;"],
			[2, "&incare;"],
			[4, "&gscr;"],
			[0, "&hamilt;"],
			[0, "&Hfr;"],
			[0, "&Hopf;"],
			[0, "&planckh;"],
			[0, "&hbar;"],
			[0, "&imagline;"],
			[0, "&Ifr;"],
			[0, "&lagran;"],
			[0, "&ell;"],
			[1, "&naturals;"],
			[0, "&numero;"],
			[0, "&copysr;"],
			[0, "&weierp;"],
			[0, "&Popf;"],
			[0, "&Qopf;"],
			[0, "&realine;"],
			[0, "&real;"],
			[0, "&reals;"],
			[0, "&rx;"],
			[3, "&trade;"],
			[1, "&integers;"],
			[2, "&mho;"],
			[0, "&zeetrf;"],
			[0, "&iiota;"],
			[2, "&bernou;"],
			[0, "&Cayleys;"],
			[1, "&escr;"],
			[0, "&Escr;"],
			[0, "&Fouriertrf;"],
			[1, "&Mellintrf;"],
			[0, "&order;"],
			[0, "&alefsym;"],
			[0, "&beth;"],
			[0, "&gimel;"],
			[0, "&daleth;"],
			[12, "&CapitalDifferentialD;"],
			[0, "&dd;"],
			[0, "&ee;"],
			[0, "&ii;"],
			[10, "&frac13;"],
			[0, "&frac23;"],
			[0, "&frac15;"],
			[0, "&frac25;"],
			[0, "&frac35;"],
			[0, "&frac45;"],
			[0, "&frac16;"],
			[0, "&frac56;"],
			[0, "&frac18;"],
			[0, "&frac38;"],
			[0, "&frac58;"],
			[0, "&frac78;"],
			[49, "&larr;"],
			[0, "&ShortUpArrow;"],
			[0, "&rarr;"],
			[0, "&darr;"],
			[0, "&harr;"],
			[0, "&updownarrow;"],
			[0, "&nwarr;"],
			[0, "&nearr;"],
			[0, "&LowerRightArrow;"],
			[0, "&LowerLeftArrow;"],
			[0, "&nlarr;"],
			[0, "&nrarr;"],
			[1, {
				v: "&rarrw;",
				n: 824,
				o: "&nrarrw;"
			}],
			[0, "&Larr;"],
			[0, "&Uarr;"],
			[0, "&Rarr;"],
			[0, "&Darr;"],
			[0, "&larrtl;"],
			[0, "&rarrtl;"],
			[0, "&LeftTeeArrow;"],
			[0, "&mapstoup;"],
			[0, "&map;"],
			[0, "&DownTeeArrow;"],
			[1, "&hookleftarrow;"],
			[0, "&hookrightarrow;"],
			[0, "&larrlp;"],
			[0, "&looparrowright;"],
			[0, "&harrw;"],
			[0, "&nharr;"],
			[1, "&lsh;"],
			[0, "&rsh;"],
			[0, "&ldsh;"],
			[0, "&rdsh;"],
			[1, "&crarr;"],
			[0, "&cularr;"],
			[0, "&curarr;"],
			[2, "&circlearrowleft;"],
			[0, "&circlearrowright;"],
			[0, "&leftharpoonup;"],
			[0, "&DownLeftVector;"],
			[0, "&RightUpVector;"],
			[0, "&LeftUpVector;"],
			[0, "&rharu;"],
			[0, "&DownRightVector;"],
			[0, "&dharr;"],
			[0, "&dharl;"],
			[0, "&RightArrowLeftArrow;"],
			[0, "&udarr;"],
			[0, "&LeftArrowRightArrow;"],
			[0, "&leftleftarrows;"],
			[0, "&upuparrows;"],
			[0, "&rightrightarrows;"],
			[0, "&ddarr;"],
			[0, "&leftrightharpoons;"],
			[0, "&Equilibrium;"],
			[0, "&nlArr;"],
			[0, "&nhArr;"],
			[0, "&nrArr;"],
			[0, "&DoubleLeftArrow;"],
			[0, "&DoubleUpArrow;"],
			[0, "&DoubleRightArrow;"],
			[0, "&dArr;"],
			[0, "&DoubleLeftRightArrow;"],
			[0, "&DoubleUpDownArrow;"],
			[0, "&nwArr;"],
			[0, "&neArr;"],
			[0, "&seArr;"],
			[0, "&swArr;"],
			[0, "&lAarr;"],
			[0, "&rAarr;"],
			[1, "&zigrarr;"],
			[6, "&larrb;"],
			[0, "&rarrb;"],
			[15, "&DownArrowUpArrow;"],
			[7, "&loarr;"],
			[0, "&roarr;"],
			[0, "&hoarr;"],
			[0, "&forall;"],
			[0, "&comp;"],
			[0, {
				v: "&part;",
				n: 824,
				o: "&npart;"
			}],
			[0, "&exist;"],
			[0, "&nexist;"],
			[0, "&empty;"],
			[1, "&Del;"],
			[0, "&Element;"],
			[0, "&NotElement;"],
			[1, "&ni;"],
			[0, "&notni;"],
			[2, "&prod;"],
			[0, "&coprod;"],
			[0, "&sum;"],
			[0, "&minus;"],
			[0, "&MinusPlus;"],
			[0, "&dotplus;"],
			[1, "&Backslash;"],
			[0, "&lowast;"],
			[0, "&compfn;"],
			[1, "&radic;"],
			[2, "&prop;"],
			[0, "&infin;"],
			[0, "&angrt;"],
			[0, {
				v: "&ang;",
				n: 8402,
				o: "&nang;"
			}],
			[0, "&angmsd;"],
			[0, "&angsph;"],
			[0, "&mid;"],
			[0, "&nmid;"],
			[0, "&DoubleVerticalBar;"],
			[0, "&NotDoubleVerticalBar;"],
			[0, "&and;"],
			[0, "&or;"],
			[0, {
				v: "&cap;",
				n: 65024,
				o: "&caps;"
			}],
			[0, {
				v: "&cup;",
				n: 65024,
				o: "&cups;"
			}],
			[0, "&int;"],
			[0, "&Int;"],
			[0, "&iiint;"],
			[0, "&conint;"],
			[0, "&Conint;"],
			[0, "&Cconint;"],
			[0, "&cwint;"],
			[0, "&ClockwiseContourIntegral;"],
			[0, "&awconint;"],
			[0, "&there4;"],
			[0, "&becaus;"],
			[0, "&ratio;"],
			[0, "&Colon;"],
			[0, "&dotminus;"],
			[1, "&mDDot;"],
			[0, "&homtht;"],
			[0, {
				v: "&sim;",
				n: 8402,
				o: "&nvsim;"
			}],
			[0, {
				v: "&backsim;",
				n: 817,
				o: "&race;"
			}],
			[0, {
				v: "&ac;",
				n: 819,
				o: "&acE;"
			}],
			[0, "&acd;"],
			[0, "&VerticalTilde;"],
			[0, "&NotTilde;"],
			[0, {
				v: "&eqsim;",
				n: 824,
				o: "&nesim;"
			}],
			[0, "&sime;"],
			[0, "&NotTildeEqual;"],
			[0, "&cong;"],
			[0, "&simne;"],
			[0, "&ncong;"],
			[0, "&ap;"],
			[0, "&nap;"],
			[0, "&ape;"],
			[0, {
				v: "&apid;",
				n: 824,
				o: "&napid;"
			}],
			[0, "&backcong;"],
			[0, {
				v: "&asympeq;",
				n: 8402,
				o: "&nvap;"
			}],
			[0, {
				v: "&bump;",
				n: 824,
				o: "&nbump;"
			}],
			[0, {
				v: "&bumpe;",
				n: 824,
				o: "&nbumpe;"
			}],
			[0, {
				v: "&doteq;",
				n: 824,
				o: "&nedot;"
			}],
			[0, "&doteqdot;"],
			[0, "&efDot;"],
			[0, "&erDot;"],
			[0, "&Assign;"],
			[0, "&ecolon;"],
			[0, "&ecir;"],
			[0, "&circeq;"],
			[1, "&wedgeq;"],
			[0, "&veeeq;"],
			[1, "&triangleq;"],
			[2, "&equest;"],
			[0, "&ne;"],
			[0, {
				v: "&Congruent;",
				n: 8421,
				o: "&bnequiv;"
			}],
			[0, "&nequiv;"],
			[1, {
				v: "&le;",
				n: 8402,
				o: "&nvle;"
			}],
			[0, {
				v: "&ge;",
				n: 8402,
				o: "&nvge;"
			}],
			[0, {
				v: "&lE;",
				n: 824,
				o: "&nlE;"
			}],
			[0, {
				v: "&gE;",
				n: 824,
				o: "&ngE;"
			}],
			[0, {
				v: "&lnE;",
				n: 65024,
				o: "&lvertneqq;"
			}],
			[0, {
				v: "&gnE;",
				n: 65024,
				o: "&gvertneqq;"
			}],
			[0, {
				v: "&ll;",
				n: new Map(restoreDiff([[824, "&nLtv;"], [7577, "&nLt;"]]))
			}],
			[0, {
				v: "&gg;",
				n: new Map(restoreDiff([[824, "&nGtv;"], [7577, "&nGt;"]]))
			}],
			[0, "&between;"],
			[0, "&NotCupCap;"],
			[0, "&nless;"],
			[0, "&ngt;"],
			[0, "&nle;"],
			[0, "&nge;"],
			[0, "&lesssim;"],
			[0, "&GreaterTilde;"],
			[0, "&nlsim;"],
			[0, "&ngsim;"],
			[0, "&LessGreater;"],
			[0, "&gl;"],
			[0, "&NotLessGreater;"],
			[0, "&NotGreaterLess;"],
			[0, "&pr;"],
			[0, "&sc;"],
			[0, "&prcue;"],
			[0, "&sccue;"],
			[0, "&PrecedesTilde;"],
			[0, {
				v: "&scsim;",
				n: 824,
				o: "&NotSucceedsTilde;"
			}],
			[0, "&NotPrecedes;"],
			[0, "&NotSucceeds;"],
			[0, {
				v: "&sub;",
				n: 8402,
				o: "&NotSubset;"
			}],
			[0, {
				v: "&sup;",
				n: 8402,
				o: "&NotSuperset;"
			}],
			[0, "&nsub;"],
			[0, "&nsup;"],
			[0, "&sube;"],
			[0, "&supe;"],
			[0, "&NotSubsetEqual;"],
			[0, "&NotSupersetEqual;"],
			[0, {
				v: "&subne;",
				n: 65024,
				o: "&varsubsetneq;"
			}],
			[0, {
				v: "&supne;",
				n: 65024,
				o: "&varsupsetneq;"
			}],
			[1, "&cupdot;"],
			[0, "&UnionPlus;"],
			[0, {
				v: "&sqsub;",
				n: 824,
				o: "&NotSquareSubset;"
			}],
			[0, {
				v: "&sqsup;",
				n: 824,
				o: "&NotSquareSuperset;"
			}],
			[0, "&sqsube;"],
			[0, "&sqsupe;"],
			[0, {
				v: "&sqcap;",
				n: 65024,
				o: "&sqcaps;"
			}],
			[0, {
				v: "&sqcup;",
				n: 65024,
				o: "&sqcups;"
			}],
			[0, "&CirclePlus;"],
			[0, "&CircleMinus;"],
			[0, "&CircleTimes;"],
			[0, "&osol;"],
			[0, "&CircleDot;"],
			[0, "&circledcirc;"],
			[0, "&circledast;"],
			[1, "&circleddash;"],
			[0, "&boxplus;"],
			[0, "&boxminus;"],
			[0, "&boxtimes;"],
			[0, "&dotsquare;"],
			[0, "&RightTee;"],
			[0, "&dashv;"],
			[0, "&DownTee;"],
			[0, "&bot;"],
			[1, "&models;"],
			[0, "&DoubleRightTee;"],
			[0, "&Vdash;"],
			[0, "&Vvdash;"],
			[0, "&VDash;"],
			[0, "&nvdash;"],
			[0, "&nvDash;"],
			[0, "&nVdash;"],
			[0, "&nVDash;"],
			[0, "&prurel;"],
			[1, "&LeftTriangle;"],
			[0, "&RightTriangle;"],
			[0, {
				v: "&LeftTriangleEqual;",
				n: 8402,
				o: "&nvltrie;"
			}],
			[0, {
				v: "&RightTriangleEqual;",
				n: 8402,
				o: "&nvrtrie;"
			}],
			[0, "&origof;"],
			[0, "&imof;"],
			[0, "&multimap;"],
			[0, "&hercon;"],
			[0, "&intcal;"],
			[0, "&veebar;"],
			[1, "&barvee;"],
			[0, "&angrtvb;"],
			[0, "&lrtri;"],
			[0, "&bigwedge;"],
			[0, "&bigvee;"],
			[0, "&bigcap;"],
			[0, "&bigcup;"],
			[0, "&diam;"],
			[0, "&sdot;"],
			[0, "&sstarf;"],
			[0, "&divideontimes;"],
			[0, "&bowtie;"],
			[0, "&ltimes;"],
			[0, "&rtimes;"],
			[0, "&leftthreetimes;"],
			[0, "&rightthreetimes;"],
			[0, "&backsimeq;"],
			[0, "&curlyvee;"],
			[0, "&curlywedge;"],
			[0, "&Sub;"],
			[0, "&Sup;"],
			[0, "&Cap;"],
			[0, "&Cup;"],
			[0, "&fork;"],
			[0, "&epar;"],
			[0, "&lessdot;"],
			[0, "&gtdot;"],
			[0, {
				v: "&Ll;",
				n: 824,
				o: "&nLl;"
			}],
			[0, {
				v: "&Gg;",
				n: 824,
				o: "&nGg;"
			}],
			[0, {
				v: "&leg;",
				n: 65024,
				o: "&lesg;"
			}],
			[0, {
				v: "&gel;",
				n: 65024,
				o: "&gesl;"
			}],
			[2, "&cuepr;"],
			[0, "&cuesc;"],
			[0, "&NotPrecedesSlantEqual;"],
			[0, "&NotSucceedsSlantEqual;"],
			[0, "&NotSquareSubsetEqual;"],
			[0, "&NotSquareSupersetEqual;"],
			[2, "&lnsim;"],
			[0, "&gnsim;"],
			[0, "&precnsim;"],
			[0, "&scnsim;"],
			[0, "&nltri;"],
			[0, "&NotRightTriangle;"],
			[0, "&nltrie;"],
			[0, "&NotRightTriangleEqual;"],
			[0, "&vellip;"],
			[0, "&ctdot;"],
			[0, "&utdot;"],
			[0, "&dtdot;"],
			[0, "&disin;"],
			[0, "&isinsv;"],
			[0, "&isins;"],
			[0, {
				v: "&isindot;",
				n: 824,
				o: "&notindot;"
			}],
			[0, "&notinvc;"],
			[0, "&notinvb;"],
			[1, {
				v: "&isinE;",
				n: 824,
				o: "&notinE;"
			}],
			[0, "&nisd;"],
			[0, "&xnis;"],
			[0, "&nis;"],
			[0, "&notnivc;"],
			[0, "&notnivb;"],
			[6, "&barwed;"],
			[0, "&Barwed;"],
			[1, "&lceil;"],
			[0, "&rceil;"],
			[0, "&LeftFloor;"],
			[0, "&rfloor;"],
			[0, "&drcrop;"],
			[0, "&dlcrop;"],
			[0, "&urcrop;"],
			[0, "&ulcrop;"],
			[0, "&bnot;"],
			[1, "&profline;"],
			[0, "&profsurf;"],
			[1, "&telrec;"],
			[0, "&target;"],
			[5, "&ulcorn;"],
			[0, "&urcorn;"],
			[0, "&dlcorn;"],
			[0, "&drcorn;"],
			[2, "&frown;"],
			[0, "&smile;"],
			[9, "&cylcty;"],
			[0, "&profalar;"],
			[7, "&topbot;"],
			[6, "&ovbar;"],
			[1, "&solbar;"],
			[60, "&angzarr;"],
			[51, "&lmoustache;"],
			[0, "&rmoustache;"],
			[2, "&OverBracket;"],
			[0, "&bbrk;"],
			[0, "&bbrktbrk;"],
			[37, "&OverParenthesis;"],
			[0, "&UnderParenthesis;"],
			[0, "&OverBrace;"],
			[0, "&UnderBrace;"],
			[2, "&trpezium;"],
			[4, "&elinters;"],
			[59, "&blank;"],
			[164, "&circledS;"],
			[55, "&boxh;"],
			[1, "&boxv;"],
			[9, "&boxdr;"],
			[3, "&boxdl;"],
			[3, "&boxur;"],
			[3, "&boxul;"],
			[3, "&boxvr;"],
			[7, "&boxvl;"],
			[7, "&boxhd;"],
			[7, "&boxhu;"],
			[7, "&boxvh;"],
			[19, "&boxH;"],
			[0, "&boxV;"],
			[0, "&boxdR;"],
			[0, "&boxDr;"],
			[0, "&boxDR;"],
			[0, "&boxdL;"],
			[0, "&boxDl;"],
			[0, "&boxDL;"],
			[0, "&boxuR;"],
			[0, "&boxUr;"],
			[0, "&boxUR;"],
			[0, "&boxuL;"],
			[0, "&boxUl;"],
			[0, "&boxUL;"],
			[0, "&boxvR;"],
			[0, "&boxVr;"],
			[0, "&boxVR;"],
			[0, "&boxvL;"],
			[0, "&boxVl;"],
			[0, "&boxVL;"],
			[0, "&boxHd;"],
			[0, "&boxhD;"],
			[0, "&boxHD;"],
			[0, "&boxHu;"],
			[0, "&boxhU;"],
			[0, "&boxHU;"],
			[0, "&boxvH;"],
			[0, "&boxVh;"],
			[0, "&boxVH;"],
			[19, "&uhblk;"],
			[3, "&lhblk;"],
			[3, "&block;"],
			[8, "&blk14;"],
			[0, "&blk12;"],
			[0, "&blk34;"],
			[13, "&square;"],
			[8, "&blacksquare;"],
			[0, "&EmptyVerySmallSquare;"],
			[1, "&rect;"],
			[0, "&marker;"],
			[2, "&fltns;"],
			[1, "&bigtriangleup;"],
			[0, "&blacktriangle;"],
			[0, "&triangle;"],
			[2, "&blacktriangleright;"],
			[0, "&rtri;"],
			[3, "&bigtriangledown;"],
			[0, "&blacktriangledown;"],
			[0, "&dtri;"],
			[2, "&blacktriangleleft;"],
			[0, "&ltri;"],
			[6, "&loz;"],
			[0, "&cir;"],
			[32, "&tridot;"],
			[2, "&bigcirc;"],
			[8, "&ultri;"],
			[0, "&urtri;"],
			[0, "&lltri;"],
			[0, "&EmptySmallSquare;"],
			[0, "&FilledSmallSquare;"],
			[8, "&bigstar;"],
			[0, "&star;"],
			[7, "&phone;"],
			[49, "&female;"],
			[1, "&male;"],
			[29, "&spades;"],
			[2, "&clubs;"],
			[1, "&hearts;"],
			[0, "&diamondsuit;"],
			[3, "&sung;"],
			[2, "&flat;"],
			[0, "&natural;"],
			[0, "&sharp;"],
			[163, "&check;"],
			[3, "&cross;"],
			[8, "&malt;"],
			[21, "&sext;"],
			[33, "&VerticalSeparator;"],
			[25, "&lbbrk;"],
			[0, "&rbbrk;"],
			[84, "&bsolhsub;"],
			[0, "&suphsol;"],
			[28, "&LeftDoubleBracket;"],
			[0, "&RightDoubleBracket;"],
			[0, "&lang;"],
			[0, "&rang;"],
			[0, "&Lang;"],
			[0, "&Rang;"],
			[0, "&loang;"],
			[0, "&roang;"],
			[7, "&longleftarrow;"],
			[0, "&longrightarrow;"],
			[0, "&longleftrightarrow;"],
			[0, "&DoubleLongLeftArrow;"],
			[0, "&DoubleLongRightArrow;"],
			[0, "&DoubleLongLeftRightArrow;"],
			[1, "&longmapsto;"],
			[2, "&dzigrarr;"],
			[258, "&nvlArr;"],
			[0, "&nvrArr;"],
			[0, "&nvHarr;"],
			[0, "&Map;"],
			[6, "&lbarr;"],
			[0, "&bkarow;"],
			[0, "&lBarr;"],
			[0, "&dbkarow;"],
			[0, "&drbkarow;"],
			[0, "&DDotrahd;"],
			[0, "&UpArrowBar;"],
			[0, "&DownArrowBar;"],
			[2, "&Rarrtl;"],
			[2, "&latail;"],
			[0, "&ratail;"],
			[0, "&lAtail;"],
			[0, "&rAtail;"],
			[0, "&larrfs;"],
			[0, "&rarrfs;"],
			[0, "&larrbfs;"],
			[0, "&rarrbfs;"],
			[2, "&nwarhk;"],
			[0, "&nearhk;"],
			[0, "&hksearow;"],
			[0, "&hkswarow;"],
			[0, "&nwnear;"],
			[0, "&nesear;"],
			[0, "&seswar;"],
			[0, "&swnwar;"],
			[8, {
				v: "&rarrc;",
				n: 824,
				o: "&nrarrc;"
			}],
			[1, "&cudarrr;"],
			[0, "&ldca;"],
			[0, "&rdca;"],
			[0, "&cudarrl;"],
			[0, "&larrpl;"],
			[2, "&curarrm;"],
			[0, "&cularrp;"],
			[7, "&rarrpl;"],
			[2, "&harrcir;"],
			[0, "&Uarrocir;"],
			[0, "&lurdshar;"],
			[0, "&ldrushar;"],
			[2, "&LeftRightVector;"],
			[0, "&RightUpDownVector;"],
			[0, "&DownLeftRightVector;"],
			[0, "&LeftUpDownVector;"],
			[0, "&LeftVectorBar;"],
			[0, "&RightVectorBar;"],
			[0, "&RightUpVectorBar;"],
			[0, "&RightDownVectorBar;"],
			[0, "&DownLeftVectorBar;"],
			[0, "&DownRightVectorBar;"],
			[0, "&LeftUpVectorBar;"],
			[0, "&LeftDownVectorBar;"],
			[0, "&LeftTeeVector;"],
			[0, "&RightTeeVector;"],
			[0, "&RightUpTeeVector;"],
			[0, "&RightDownTeeVector;"],
			[0, "&DownLeftTeeVector;"],
			[0, "&DownRightTeeVector;"],
			[0, "&LeftUpTeeVector;"],
			[0, "&LeftDownTeeVector;"],
			[0, "&lHar;"],
			[0, "&uHar;"],
			[0, "&rHar;"],
			[0, "&dHar;"],
			[0, "&luruhar;"],
			[0, "&ldrdhar;"],
			[0, "&ruluhar;"],
			[0, "&rdldhar;"],
			[0, "&lharul;"],
			[0, "&llhard;"],
			[0, "&rharul;"],
			[0, "&lrhard;"],
			[0, "&udhar;"],
			[0, "&duhar;"],
			[0, "&RoundImplies;"],
			[0, "&erarr;"],
			[0, "&simrarr;"],
			[0, "&larrsim;"],
			[0, "&rarrsim;"],
			[0, "&rarrap;"],
			[0, "&ltlarr;"],
			[1, "&gtrarr;"],
			[0, "&subrarr;"],
			[1, "&suplarr;"],
			[0, "&lfisht;"],
			[0, "&rfisht;"],
			[0, "&ufisht;"],
			[0, "&dfisht;"],
			[5, "&lopar;"],
			[0, "&ropar;"],
			[4, "&lbrke;"],
			[0, "&rbrke;"],
			[0, "&lbrkslu;"],
			[0, "&rbrksld;"],
			[0, "&lbrksld;"],
			[0, "&rbrkslu;"],
			[0, "&langd;"],
			[0, "&rangd;"],
			[0, "&lparlt;"],
			[0, "&rpargt;"],
			[0, "&gtlPar;"],
			[0, "&ltrPar;"],
			[3, "&vzigzag;"],
			[1, "&vangrt;"],
			[0, "&angrtvbd;"],
			[6, "&ange;"],
			[0, "&range;"],
			[0, "&dwangle;"],
			[0, "&uwangle;"],
			[0, "&angmsdaa;"],
			[0, "&angmsdab;"],
			[0, "&angmsdac;"],
			[0, "&angmsdad;"],
			[0, "&angmsdae;"],
			[0, "&angmsdaf;"],
			[0, "&angmsdag;"],
			[0, "&angmsdah;"],
			[0, "&bemptyv;"],
			[0, "&demptyv;"],
			[0, "&cemptyv;"],
			[0, "&raemptyv;"],
			[0, "&laemptyv;"],
			[0, "&ohbar;"],
			[0, "&omid;"],
			[0, "&opar;"],
			[1, "&operp;"],
			[1, "&olcross;"],
			[0, "&odsold;"],
			[1, "&olcir;"],
			[0, "&ofcir;"],
			[0, "&olt;"],
			[0, "&ogt;"],
			[0, "&cirscir;"],
			[0, "&cirE;"],
			[0, "&solb;"],
			[0, "&bsolb;"],
			[3, "&boxbox;"],
			[3, "&trisb;"],
			[0, "&rtriltri;"],
			[0, {
				v: "&LeftTriangleBar;",
				n: 824,
				o: "&NotLeftTriangleBar;"
			}],
			[0, {
				v: "&RightTriangleBar;",
				n: 824,
				o: "&NotRightTriangleBar;"
			}],
			[11, "&iinfin;"],
			[0, "&infintie;"],
			[0, "&nvinfin;"],
			[4, "&eparsl;"],
			[0, "&smeparsl;"],
			[0, "&eqvparsl;"],
			[5, "&blacklozenge;"],
			[8, "&RuleDelayed;"],
			[1, "&dsol;"],
			[9, "&bigodot;"],
			[0, "&bigoplus;"],
			[0, "&bigotimes;"],
			[1, "&biguplus;"],
			[1, "&bigsqcup;"],
			[5, "&iiiint;"],
			[0, "&fpartint;"],
			[2, "&cirfnint;"],
			[0, "&awint;"],
			[0, "&rppolint;"],
			[0, "&scpolint;"],
			[0, "&npolint;"],
			[0, "&pointint;"],
			[0, "&quatint;"],
			[0, "&intlarhk;"],
			[10, "&pluscir;"],
			[0, "&plusacir;"],
			[0, "&simplus;"],
			[0, "&plusdu;"],
			[0, "&plussim;"],
			[0, "&plustwo;"],
			[1, "&mcomma;"],
			[0, "&minusdu;"],
			[2, "&loplus;"],
			[0, "&roplus;"],
			[0, "&Cross;"],
			[0, "&timesd;"],
			[0, "&timesbar;"],
			[1, "&smashp;"],
			[0, "&lotimes;"],
			[0, "&rotimes;"],
			[0, "&otimesas;"],
			[0, "&Otimes;"],
			[0, "&odiv;"],
			[0, "&triplus;"],
			[0, "&triminus;"],
			[0, "&tritime;"],
			[0, "&intprod;"],
			[2, "&amalg;"],
			[0, "&capdot;"],
			[1, "&ncup;"],
			[0, "&ncap;"],
			[0, "&capand;"],
			[0, "&cupor;"],
			[0, "&cupcap;"],
			[0, "&capcup;"],
			[0, "&cupbrcap;"],
			[0, "&capbrcup;"],
			[0, "&cupcup;"],
			[0, "&capcap;"],
			[0, "&ccups;"],
			[0, "&ccaps;"],
			[2, "&ccupssm;"],
			[2, "&And;"],
			[0, "&Or;"],
			[0, "&andand;"],
			[0, "&oror;"],
			[0, "&orslope;"],
			[0, "&andslope;"],
			[1, "&andv;"],
			[0, "&orv;"],
			[0, "&andd;"],
			[0, "&ord;"],
			[1, "&wedbar;"],
			[6, "&sdote;"],
			[3, "&simdot;"],
			[2, {
				v: "&congdot;",
				n: 824,
				o: "&ncongdot;"
			}],
			[0, "&easter;"],
			[0, "&apacir;"],
			[0, {
				v: "&apE;",
				n: 824,
				o: "&napE;"
			}],
			[0, "&eplus;"],
			[0, "&pluse;"],
			[0, "&Esim;"],
			[0, "&Colone;"],
			[0, "&Equal;"],
			[1, "&ddotseq;"],
			[0, "&equivDD;"],
			[0, "&ltcir;"],
			[0, "&gtcir;"],
			[0, "&ltquest;"],
			[0, "&gtquest;"],
			[0, {
				v: "&leqslant;",
				n: 824,
				o: "&nleqslant;"
			}],
			[0, {
				v: "&geqslant;",
				n: 824,
				o: "&ngeqslant;"
			}],
			[0, "&lesdot;"],
			[0, "&gesdot;"],
			[0, "&lesdoto;"],
			[0, "&gesdoto;"],
			[0, "&lesdotor;"],
			[0, "&gesdotol;"],
			[0, "&lap;"],
			[0, "&gap;"],
			[0, "&lne;"],
			[0, "&gne;"],
			[0, "&lnap;"],
			[0, "&gnap;"],
			[0, "&lEg;"],
			[0, "&gEl;"],
			[0, "&lsime;"],
			[0, "&gsime;"],
			[0, "&lsimg;"],
			[0, "&gsiml;"],
			[0, "&lgE;"],
			[0, "&glE;"],
			[0, "&lesges;"],
			[0, "&gesles;"],
			[0, "&els;"],
			[0, "&egs;"],
			[0, "&elsdot;"],
			[0, "&egsdot;"],
			[0, "&el;"],
			[0, "&eg;"],
			[2, "&siml;"],
			[0, "&simg;"],
			[0, "&simlE;"],
			[0, "&simgE;"],
			[0, {
				v: "&LessLess;",
				n: 824,
				o: "&NotNestedLessLess;"
			}],
			[0, {
				v: "&GreaterGreater;",
				n: 824,
				o: "&NotNestedGreaterGreater;"
			}],
			[1, "&glj;"],
			[0, "&gla;"],
			[0, "&ltcc;"],
			[0, "&gtcc;"],
			[0, "&lescc;"],
			[0, "&gescc;"],
			[0, "&smt;"],
			[0, "&lat;"],
			[0, {
				v: "&smte;",
				n: 65024,
				o: "&smtes;"
			}],
			[0, {
				v: "&late;",
				n: 65024,
				o: "&lates;"
			}],
			[0, "&bumpE;"],
			[0, {
				v: "&PrecedesEqual;",
				n: 824,
				o: "&NotPrecedesEqual;"
			}],
			[0, {
				v: "&sce;",
				n: 824,
				o: "&NotSucceedsEqual;"
			}],
			[2, "&prE;"],
			[0, "&scE;"],
			[0, "&precneqq;"],
			[0, "&scnE;"],
			[0, "&prap;"],
			[0, "&scap;"],
			[0, "&precnapprox;"],
			[0, "&scnap;"],
			[0, "&Pr;"],
			[0, "&Sc;"],
			[0, "&subdot;"],
			[0, "&supdot;"],
			[0, "&subplus;"],
			[0, "&supplus;"],
			[0, "&submult;"],
			[0, "&supmult;"],
			[0, "&subedot;"],
			[0, "&supedot;"],
			[0, {
				v: "&subE;",
				n: 824,
				o: "&nsubE;"
			}],
			[0, {
				v: "&supE;",
				n: 824,
				o: "&nsupE;"
			}],
			[0, "&subsim;"],
			[0, "&supsim;"],
			[2, {
				v: "&subnE;",
				n: 65024,
				o: "&varsubsetneqq;"
			}],
			[0, {
				v: "&supnE;",
				n: 65024,
				o: "&varsupsetneqq;"
			}],
			[2, "&csub;"],
			[0, "&csup;"],
			[0, "&csube;"],
			[0, "&csupe;"],
			[0, "&subsup;"],
			[0, "&supsub;"],
			[0, "&subsub;"],
			[0, "&supsup;"],
			[0, "&suphsub;"],
			[0, "&supdsub;"],
			[0, "&forkv;"],
			[0, "&topfork;"],
			[0, "&mlcp;"],
			[8, "&Dashv;"],
			[1, "&Vdashl;"],
			[0, "&Barv;"],
			[0, "&vBar;"],
			[0, "&vBarv;"],
			[1, "&Vbar;"],
			[0, "&Not;"],
			[0, "&bNot;"],
			[0, "&rnmid;"],
			[0, "&cirmid;"],
			[0, "&midcir;"],
			[0, "&topcir;"],
			[0, "&nhpar;"],
			[0, "&parsim;"],
			[9, {
				v: "&parsl;",
				n: 8421,
				o: "&nparsl;"
			}],
			[44343, { n: new Map(restoreDiff([
				[56476, "&Ascr;"],
				[1, "&Cscr;"],
				[0, "&Dscr;"],
				[2, "&Gscr;"],
				[2, "&Jscr;"],
				[0, "&Kscr;"],
				[2, "&Nscr;"],
				[0, "&Oscr;"],
				[0, "&Pscr;"],
				[0, "&Qscr;"],
				[1, "&Sscr;"],
				[0, "&Tscr;"],
				[0, "&Uscr;"],
				[0, "&Vscr;"],
				[0, "&Wscr;"],
				[0, "&Xscr;"],
				[0, "&Yscr;"],
				[0, "&Zscr;"],
				[0, "&ascr;"],
				[0, "&bscr;"],
				[0, "&cscr;"],
				[0, "&dscr;"],
				[1, "&fscr;"],
				[1, "&hscr;"],
				[0, "&iscr;"],
				[0, "&jscr;"],
				[0, "&kscr;"],
				[0, "&lscr;"],
				[0, "&mscr;"],
				[0, "&nscr;"],
				[1, "&pscr;"],
				[0, "&qscr;"],
				[0, "&rscr;"],
				[0, "&sscr;"],
				[0, "&tscr;"],
				[0, "&uscr;"],
				[0, "&vscr;"],
				[0, "&wscr;"],
				[0, "&xscr;"],
				[0, "&yscr;"],
				[0, "&zscr;"],
				[52, "&Afr;"],
				[0, "&Bfr;"],
				[1, "&Dfr;"],
				[0, "&Efr;"],
				[0, "&Ffr;"],
				[0, "&Gfr;"],
				[2, "&Jfr;"],
				[0, "&Kfr;"],
				[0, "&Lfr;"],
				[0, "&Mfr;"],
				[0, "&Nfr;"],
				[0, "&Ofr;"],
				[0, "&Pfr;"],
				[0, "&Qfr;"],
				[1, "&Sfr;"],
				[0, "&Tfr;"],
				[0, "&Ufr;"],
				[0, "&Vfr;"],
				[0, "&Wfr;"],
				[0, "&Xfr;"],
				[0, "&Yfr;"],
				[1, "&afr;"],
				[0, "&bfr;"],
				[0, "&cfr;"],
				[0, "&dfr;"],
				[0, "&efr;"],
				[0, "&ffr;"],
				[0, "&gfr;"],
				[0, "&hfr;"],
				[0, "&ifr;"],
				[0, "&jfr;"],
				[0, "&kfr;"],
				[0, "&lfr;"],
				[0, "&mfr;"],
				[0, "&nfr;"],
				[0, "&ofr;"],
				[0, "&pfr;"],
				[0, "&qfr;"],
				[0, "&rfr;"],
				[0, "&sfr;"],
				[0, "&tfr;"],
				[0, "&ufr;"],
				[0, "&vfr;"],
				[0, "&wfr;"],
				[0, "&xfr;"],
				[0, "&yfr;"],
				[0, "&zfr;"],
				[0, "&Aopf;"],
				[0, "&Bopf;"],
				[1, "&Dopf;"],
				[0, "&Eopf;"],
				[0, "&Fopf;"],
				[0, "&Gopf;"],
				[1, "&Iopf;"],
				[0, "&Jopf;"],
				[0, "&Kopf;"],
				[0, "&Lopf;"],
				[0, "&Mopf;"],
				[1, "&Oopf;"],
				[3, "&Sopf;"],
				[0, "&Topf;"],
				[0, "&Uopf;"],
				[0, "&Vopf;"],
				[0, "&Wopf;"],
				[0, "&Xopf;"],
				[0, "&Yopf;"],
				[1, "&aopf;"],
				[0, "&bopf;"],
				[0, "&copf;"],
				[0, "&dopf;"],
				[0, "&eopf;"],
				[0, "&fopf;"],
				[0, "&gopf;"],
				[0, "&hopf;"],
				[0, "&iopf;"],
				[0, "&jopf;"],
				[0, "&kopf;"],
				[0, "&lopf;"],
				[0, "&mopf;"],
				[0, "&nopf;"],
				[0, "&oopf;"],
				[0, "&popf;"],
				[0, "&qopf;"],
				[0, "&ropf;"],
				[0, "&sopf;"],
				[0, "&topf;"],
				[0, "&uopf;"],
				[0, "&vopf;"],
				[0, "&wopf;"],
				[0, "&xopf;"],
				[0, "&yopf;"],
				[0, "&zopf;"]
			])) }],
			[8906, "&fflig;"],
			[0, "&filig;"],
			[0, "&fllig;"],
			[0, "&ffilig;"],
			[0, "&ffllig;"]
		]));
	} });
	var require_escape = __commonJS({ "node_modules/entities/lib/escape.js"(exports2) {
		"use strict";
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.escapeText = exports2.escapeAttribute = exports2.escapeUTF8 = exports2.escape = exports2.encodeXML = exports2.getCodePoint = exports2.xmlReplacer = void 0;
		exports2.xmlReplacer = /["&'<>$\x80-\uFFFF]/g;
		var xmlCodeMap = /* @__PURE__ */ new Map([
			[34, "&quot;"],
			[38, "&amp;"],
			[39, "&apos;"],
			[60, "&lt;"],
			[62, "&gt;"]
		]);
		exports2.getCodePoint = String.prototype.codePointAt != null ? function(str, index) {
			return str.codePointAt(index);
		} : function(c, index) {
			return (c.charCodeAt(index) & 64512) === 55296 ? (c.charCodeAt(index) - 55296) * 1024 + c.charCodeAt(index + 1) - 56320 + 65536 : c.charCodeAt(index);
		};
		function encodeXML2(str) {
			for (var ret = "", lastIdx = 0, match; (match = exports2.xmlReplacer.exec(str)) !== null;) {
				var i = match.index, char = str.charCodeAt(i), next = xmlCodeMap.get(char);
				next !== void 0 ? (ret += str.substring(lastIdx, i) + next, lastIdx = i + 1) : (ret += "".concat(str.substring(lastIdx, i), "&#x").concat((0, exports2.getCodePoint)(str, i).toString(16), ";"), lastIdx = exports2.xmlReplacer.lastIndex += +((char & 64512) === 55296));
			}
			return ret + str.substr(lastIdx);
		}
		exports2.encodeXML = encodeXML2;
		exports2.escape = encodeXML2;
		function getEscaper(regex, map) {
			return function(data) {
				for (var match, lastIdx = 0, result = ""; match = regex.exec(data);) lastIdx !== match.index && (result += data.substring(lastIdx, match.index)), result += map.get(match[0].charCodeAt(0)), lastIdx = match.index + 1;
				return result + data.substring(lastIdx);
			};
		}
		exports2.escapeUTF8 = getEscaper(/[&<>'"]/g, xmlCodeMap);
		exports2.escapeAttribute = getEscaper(/["&\u00A0]/g, /* @__PURE__ */ new Map([
			[34, "&quot;"],
			[38, "&amp;"],
			[160, "&nbsp;"]
		]));
		exports2.escapeText = getEscaper(/[&<>\u00A0]/g, /* @__PURE__ */ new Map([
			[38, "&amp;"],
			[60, "&lt;"],
			[62, "&gt;"],
			[160, "&nbsp;"]
		]));
	} });
	var require_encode = __commonJS({ "node_modules/entities/lib/encode.js"(exports2) {
		"use strict";
		var __importDefault = exports2 && exports2.__importDefault || function(mod) {
			return mod && mod.__esModule ? mod : { default: mod };
		};
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.encodeNonAsciiHTML = exports2.encodeHTML = void 0;
		var encode_html_js_1 = __importDefault(require_encode_html()), escape_js_1 = require_escape(), htmlReplacer = /[\t\n!-,./:-@[-`\f{-}$\x80-\uFFFF]/g;
		function encodeHTML(data) {
			return encodeHTMLTrieRe(htmlReplacer, data);
		}
		exports2.encodeHTML = encodeHTML;
		function encodeNonAsciiHTML(data) {
			return encodeHTMLTrieRe(escape_js_1.xmlReplacer, data);
		}
		exports2.encodeNonAsciiHTML = encodeNonAsciiHTML;
		function encodeHTMLTrieRe(regExp, str) {
			for (var ret = "", lastIdx = 0, match; (match = regExp.exec(str)) !== null;) {
				var i = match.index;
				ret += str.substring(lastIdx, i);
				var char = str.charCodeAt(i), next = encode_html_js_1.default.get(char);
				if (typeof next == "object") {
					if (i + 1 < str.length) {
						var nextChar = str.charCodeAt(i + 1), value = typeof next.n == "number" ? next.n === nextChar ? next.o : void 0 : next.n.get(nextChar);
						if (value !== void 0) {
							ret += value, lastIdx = regExp.lastIndex += 1;
							continue;
						}
					}
					next = next.v;
				}
				if (next !== void 0) ret += next, lastIdx = i + 1;
				else {
					var cp = (0, escape_js_1.getCodePoint)(str, i);
					ret += "&#x".concat(cp.toString(16), ";"), lastIdx = regExp.lastIndex += +(cp !== char);
				}
			}
			return ret + str.substr(lastIdx);
		}
	} });
	var require_lib3 = __commonJS({ "node_modules/entities/lib/index.js"(exports2) {
		"use strict";
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.decodeXMLStrict = exports2.decodeHTML5Strict = exports2.decodeHTML4Strict = exports2.decodeHTML5 = exports2.decodeHTML4 = exports2.decodeHTMLAttribute = exports2.decodeHTMLStrict = exports2.decodeHTML = exports2.decodeXML = exports2.DecodingMode = exports2.EntityDecoder = exports2.encodeHTML5 = exports2.encodeHTML4 = exports2.encodeNonAsciiHTML = exports2.encodeHTML = exports2.escapeText = exports2.escapeAttribute = exports2.escapeUTF8 = exports2.escape = exports2.encodeXML = exports2.encode = exports2.decodeStrict = exports2.decode = exports2.EncodingMode = exports2.EntityLevel = void 0;
		var decode_js_1 = require_decode2(), encode_js_1 = require_encode(), escape_js_1 = require_escape(), EntityLevel2;
		(function(EntityLevel3) {
			EntityLevel3[EntityLevel3.XML = 0] = "XML", EntityLevel3[EntityLevel3.HTML = 1] = "HTML";
		})(EntityLevel2 = exports2.EntityLevel || (exports2.EntityLevel = {}));
		var EncodingMode2;
		(function(EncodingMode3) {
			EncodingMode3[EncodingMode3.UTF8 = 0] = "UTF8", EncodingMode3[EncodingMode3.ASCII = 1] = "ASCII", EncodingMode3[EncodingMode3.Extensive = 2] = "Extensive", EncodingMode3[EncodingMode3.Attribute = 3] = "Attribute", EncodingMode3[EncodingMode3.Text = 4] = "Text";
		})(EncodingMode2 = exports2.EncodingMode || (exports2.EncodingMode = {}));
		function decode(data, options) {
			options === void 0 && (options = EntityLevel2.XML);
			if ((typeof options == "number" ? options : options.level) === EntityLevel2.HTML) {
				var mode = typeof options == "object" ? options.mode : void 0;
				return (0, decode_js_1.decodeHTML)(data, mode);
			}
			return (0, decode_js_1.decodeXML)(data);
		}
		exports2.decode = decode;
		function decodeStrict(data, options) {
			var _a;
			options === void 0 && (options = EntityLevel2.XML);
			var opts = typeof options == "number" ? { level: options } : options;
			return (_a = opts.mode) !== null && _a !== void 0 || (opts.mode = decode_js_1.DecodingMode.Strict), decode(data, opts);
		}
		exports2.decodeStrict = decodeStrict;
		function encode(data, options) {
			options === void 0 && (options = EntityLevel2.XML);
			var opts = typeof options == "number" ? { level: options } : options;
			return opts.mode === EncodingMode2.UTF8 ? (0, escape_js_1.escapeUTF8)(data) : opts.mode === EncodingMode2.Attribute ? (0, escape_js_1.escapeAttribute)(data) : opts.mode === EncodingMode2.Text ? (0, escape_js_1.escapeText)(data) : opts.level === EntityLevel2.HTML ? opts.mode === EncodingMode2.ASCII ? (0, encode_js_1.encodeNonAsciiHTML)(data) : (0, encode_js_1.encodeHTML)(data) : (0, escape_js_1.encodeXML)(data);
		}
		exports2.encode = encode;
		var escape_js_2 = require_escape();
		Object.defineProperty(exports2, "encodeXML", {
			enumerable: !0,
			get: function() {
				return escape_js_2.encodeXML;
			}
		});
		Object.defineProperty(exports2, "escape", {
			enumerable: !0,
			get: function() {
				return escape_js_2.escape;
			}
		});
		Object.defineProperty(exports2, "escapeUTF8", {
			enumerable: !0,
			get: function() {
				return escape_js_2.escapeUTF8;
			}
		});
		Object.defineProperty(exports2, "escapeAttribute", {
			enumerable: !0,
			get: function() {
				return escape_js_2.escapeAttribute;
			}
		});
		Object.defineProperty(exports2, "escapeText", {
			enumerable: !0,
			get: function() {
				return escape_js_2.escapeText;
			}
		});
		var encode_js_2 = require_encode();
		Object.defineProperty(exports2, "encodeHTML", {
			enumerable: !0,
			get: function() {
				return encode_js_2.encodeHTML;
			}
		});
		Object.defineProperty(exports2, "encodeNonAsciiHTML", {
			enumerable: !0,
			get: function() {
				return encode_js_2.encodeNonAsciiHTML;
			}
		});
		Object.defineProperty(exports2, "encodeHTML4", {
			enumerable: !0,
			get: function() {
				return encode_js_2.encodeHTML;
			}
		});
		Object.defineProperty(exports2, "encodeHTML5", {
			enumerable: !0,
			get: function() {
				return encode_js_2.encodeHTML;
			}
		});
		var decode_js_2 = require_decode2();
		Object.defineProperty(exports2, "EntityDecoder", {
			enumerable: !0,
			get: function() {
				return decode_js_2.EntityDecoder;
			}
		});
		Object.defineProperty(exports2, "DecodingMode", {
			enumerable: !0,
			get: function() {
				return decode_js_2.DecodingMode;
			}
		});
		Object.defineProperty(exports2, "decodeXML", {
			enumerable: !0,
			get: function() {
				return decode_js_2.decodeXML;
			}
		});
		Object.defineProperty(exports2, "decodeHTML", {
			enumerable: !0,
			get: function() {
				return decode_js_2.decodeHTML;
			}
		});
		Object.defineProperty(exports2, "decodeHTMLStrict", {
			enumerable: !0,
			get: function() {
				return decode_js_2.decodeHTMLStrict;
			}
		});
		Object.defineProperty(exports2, "decodeHTMLAttribute", {
			enumerable: !0,
			get: function() {
				return decode_js_2.decodeHTMLAttribute;
			}
		});
		Object.defineProperty(exports2, "decodeHTML4", {
			enumerable: !0,
			get: function() {
				return decode_js_2.decodeHTML;
			}
		});
		Object.defineProperty(exports2, "decodeHTML5", {
			enumerable: !0,
			get: function() {
				return decode_js_2.decodeHTML;
			}
		});
		Object.defineProperty(exports2, "decodeHTML4Strict", {
			enumerable: !0,
			get: function() {
				return decode_js_2.decodeHTMLStrict;
			}
		});
		Object.defineProperty(exports2, "decodeHTML5Strict", {
			enumerable: !0,
			get: function() {
				return decode_js_2.decodeHTMLStrict;
			}
		});
		Object.defineProperty(exports2, "decodeXMLStrict", {
			enumerable: !0,
			get: function() {
				return decode_js_2.decodeXML;
			}
		});
	} });
	var require_foreignNames = __commonJS({ "node_modules/dom-serializer/lib/foreignNames.js"(exports2) {
		"use strict";
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.attributeNames = exports2.elementNames = void 0;
		exports2.elementNames = new Map([
			"altGlyph",
			"altGlyphDef",
			"altGlyphItem",
			"animateColor",
			"animateMotion",
			"animateTransform",
			"clipPath",
			"feBlend",
			"feColorMatrix",
			"feComponentTransfer",
			"feComposite",
			"feConvolveMatrix",
			"feDiffuseLighting",
			"feDisplacementMap",
			"feDistantLight",
			"feDropShadow",
			"feFlood",
			"feFuncA",
			"feFuncB",
			"feFuncG",
			"feFuncR",
			"feGaussianBlur",
			"feImage",
			"feMerge",
			"feMergeNode",
			"feMorphology",
			"feOffset",
			"fePointLight",
			"feSpecularLighting",
			"feSpotLight",
			"feTile",
			"feTurbulence",
			"foreignObject",
			"glyphRef",
			"linearGradient",
			"radialGradient",
			"textPath"
		].map(function(val) {
			return [val.toLowerCase(), val];
		}));
		exports2.attributeNames = new Map([
			"definitionURL",
			"attributeName",
			"attributeType",
			"baseFrequency",
			"baseProfile",
			"calcMode",
			"clipPathUnits",
			"diffuseConstant",
			"edgeMode",
			"filterUnits",
			"glyphRef",
			"gradientTransform",
			"gradientUnits",
			"kernelMatrix",
			"kernelUnitLength",
			"keyPoints",
			"keySplines",
			"keyTimes",
			"lengthAdjust",
			"limitingConeAngle",
			"markerHeight",
			"markerUnits",
			"markerWidth",
			"maskContentUnits",
			"maskUnits",
			"numOctaves",
			"pathLength",
			"patternContentUnits",
			"patternTransform",
			"patternUnits",
			"pointsAtX",
			"pointsAtY",
			"pointsAtZ",
			"preserveAlpha",
			"preserveAspectRatio",
			"primitiveUnits",
			"refX",
			"refY",
			"repeatCount",
			"repeatDur",
			"requiredExtensions",
			"requiredFeatures",
			"specularConstant",
			"specularExponent",
			"spreadMethod",
			"startOffset",
			"stdDeviation",
			"stitchTiles",
			"surfaceScale",
			"systemLanguage",
			"tableValues",
			"targetX",
			"targetY",
			"textLength",
			"viewBox",
			"viewTarget",
			"xChannelSelector",
			"yChannelSelector",
			"zoomAndPan"
		].map(function(val) {
			return [val.toLowerCase(), val];
		}));
	} });
	var require_lib4 = __commonJS({ "node_modules/dom-serializer/lib/index.js"(exports2) {
		"use strict";
		var __assign = exports2 && exports2.__assign || function() {
			return __assign = Object.assign || function(t) {
				for (var s, i = 1, n = arguments.length; i < n; i++) {
					s = arguments[i];
					for (var p in s) Object.prototype.hasOwnProperty.call(s, p) && (t[p] = s[p]);
				}
				return t;
			}, __assign.apply(this, arguments);
		}, __createBinding = exports2 && exports2.__createBinding || (Object.create ? (function(o, m, k, k2) {
			k2 === void 0 && (k2 = k);
			var desc = Object.getOwnPropertyDescriptor(m, k);
			(!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) && (desc = {
				enumerable: !0,
				get: function() {
					return m[k];
				}
			}), Object.defineProperty(o, k2, desc);
		}) : (function(o, m, k, k2) {
			k2 === void 0 && (k2 = k), o[k2] = m[k];
		})), __setModuleDefault = exports2 && exports2.__setModuleDefault || (Object.create ? (function(o, v) {
			Object.defineProperty(o, "default", {
				enumerable: !0,
				value: v
			});
		}) : function(o, v) {
			o.default = v;
		}), __importStar = exports2 && exports2.__importStar || function(mod) {
			if (mod && mod.__esModule) return mod;
			var result = {};
			if (mod != null) for (var k in mod) k !== "default" && Object.prototype.hasOwnProperty.call(mod, k) && __createBinding(result, mod, k);
			return __setModuleDefault(result, mod), result;
		};
		Object.defineProperty(exports2, "__esModule", { value: !0 });
		exports2.render = void 0;
		var ElementType2 = __importStar(require_lib()), entities_1 = require_lib3(), foreignNames_js_1 = require_foreignNames(), unencodedElements2 = /* @__PURE__ */ new Set([
			"style",
			"script",
			"xmp",
			"iframe",
			"noembed",
			"noframes",
			"plaintext",
			"noscript"
		]);
		function replaceQuotes2(value) {
			return value.replace(/"/g, "&quot;");
		}
		function formatAttributes2(attributes, opts) {
			var _a;
			if (attributes) {
				var encode = ((_a = opts.encodeEntities) !== null && _a !== void 0 ? _a : opts.decodeEntities) === !1 ? replaceQuotes2 : opts.xmlMode || opts.encodeEntities !== "utf8" ? entities_1.encodeXML : entities_1.escapeAttribute;
				return Object.keys(attributes).map(function(key) {
					var _a2, _b, value = (_a2 = attributes[key]) !== null && _a2 !== void 0 ? _a2 : "";
					return opts.xmlMode === "foreign" && (key = (_b = foreignNames_js_1.attributeNames.get(key)) !== null && _b !== void 0 ? _b : key), !opts.emptyAttrs && !opts.xmlMode && value === "" ? key : "".concat(key, "=\"").concat(encode(value), "\"");
				}).join(" ");
			}
		}
		var singleTag = /* @__PURE__ */ new Set([
			"area",
			"base",
			"basefont",
			"br",
			"col",
			"command",
			"embed",
			"frame",
			"hr",
			"img",
			"input",
			"isindex",
			"keygen",
			"link",
			"meta",
			"param",
			"source",
			"track",
			"wbr"
		]);
		function render2(node, options) {
			options === void 0 && (options = {});
			for (var nodes = ("length" in node) ? node : [node], output = "", i = 0; i < nodes.length; i++) output += renderNode2(nodes[i], options);
			return output;
		}
		exports2.render = render2;
		exports2.default = render2;
		function renderNode2(node, options) {
			switch (node.type) {
				case ElementType2.Root: return render2(node.children, options);
				case ElementType2.Doctype:
				case ElementType2.Directive: return renderDirective(node);
				case ElementType2.Comment: return renderComment(node);
				case ElementType2.CDATA: return renderCdata(node);
				case ElementType2.Script:
				case ElementType2.Style:
				case ElementType2.Tag: return renderTag(node, options);
				case ElementType2.Text: return renderText2(node, options);
			}
		}
		var foreignModeIntegrationPoints2 = /* @__PURE__ */ new Set([
			"mi",
			"mo",
			"mn",
			"ms",
			"mtext",
			"annotation-xml",
			"foreignObject",
			"desc",
			"title"
		]), foreignElements2 = /* @__PURE__ */ new Set(["svg", "math"]);
		function renderTag(elem, opts) {
			var _a;
			opts.xmlMode === "foreign" && (elem.name = (_a = foreignNames_js_1.elementNames.get(elem.name)) !== null && _a !== void 0 ? _a : elem.name, elem.parent && foreignModeIntegrationPoints2.has(elem.parent.name) && (opts = __assign(__assign({}, opts), { xmlMode: !1 }))), !opts.xmlMode && foreignElements2.has(elem.name) && (opts = __assign(__assign({}, opts), { xmlMode: "foreign" }));
			var tag = "<".concat(elem.name), attribs = formatAttributes2(elem.attribs, opts);
			return attribs && (tag += " ".concat(attribs)), elem.children.length === 0 && (opts.xmlMode ? opts.selfClosingTags !== !1 : opts.selfClosingTags && singleTag.has(elem.name)) ? (opts.xmlMode || (tag += " "), tag += "/>") : (tag += ">", elem.children.length > 0 && (tag += render2(elem.children, opts)), (opts.xmlMode || !singleTag.has(elem.name)) && (tag += "</".concat(elem.name, ">"))), tag;
		}
		function renderDirective(elem) {
			return "<".concat(elem.data, ">");
		}
		function renderText2(elem, opts) {
			var _a, data = elem.data || "";
			return ((_a = opts.encodeEntities) !== null && _a !== void 0 ? _a : opts.decodeEntities) !== !1 && !(!opts.xmlMode && elem.parent && unencodedElements2.has(elem.parent.name)) && (data = opts.xmlMode || opts.encodeEntities !== "utf8" ? (0, entities_1.encodeXML)(data) : (0, entities_1.escapeText)(data)), data;
		}
		function renderCdata(elem) {
			return "<![CDATA[".concat(elem.children[0].data, "]]>");
		}
		function renderComment(elem) {
			return "<!--".concat(elem.data, "-->");
		}
	} });
	var require_dist = __commonJS({ "node_modules/deepmerge-ts/dist/index.cjs"(exports2) {
		"use strict";
		var actions = {
			defaultMerge: Symbol("deepmerge-ts: default merge"),
			skip: Symbol("deepmerge-ts: skip")
		}, actionsInto = { defaultMerge: actions.defaultMerge };
		function emptyLike(value) {
			return Array.isArray(value) ? [] : value instanceof Set ? /* @__PURE__ */ new Set() : value instanceof Map ? /* @__PURE__ */ new Map() : typeof value == "object" && value !== null ? {} : value;
		}
		function defaultMetaDataUpdater(previousMeta, mergeInfo) {
			let ancestor = {
				key: mergeInfo.key,
				parents: mergeInfo.parents,
				values: mergeInfo.values,
				result: mergeInfo.result
			}, prevHierarchy = previousMeta?.hierarchy;
			return {
				...ancestor,
				hierarchy: prevHierarchy === void 0 ? [ancestor] : [...prevHierarchy, ancestor]
			};
		}
		function defaultMetaDataUpdaterFast(previousMeta, mergeInfo) {}
		function defaultFilterValues(values, meta) {
			return values.includes(void 0) ? values.filter((value) => value !== void 0) : values;
		}
		function shouldFallbackToDefault(utils, fallback, result) {
			return result === actions.defaultMerge || utils.useImplicitDefaultMerging && result === void 0 && utils.mergeFunctions[fallback] !== utils.defaultMergeFunctions[fallback];
		}
		function resolveCustomMergeFunctions(options, defaultMergeFunctions) {
			return {
				...defaultMergeFunctions,
				...Object.fromEntries(Object.entries(options).filter(([key]) => Object.hasOwn(defaultMergeFunctions, key)).map(([key, option]) => option === !1 ? [key, defaultMergeFunctions.mergeOthers] : typeof option == "function" ? [key, option] : [key, defaultMergeFunctions[key]]))
			};
		}
		function mergeArrays$1(values, utils, meta) {
			return values.flat();
		}
		function mergeSets$1(values, utils, meta) {
			let result = /* @__PURE__ */ new Set();
			for (let set of values) for (let element of set) result.add(element);
			return result;
		}
		function mergeOthers$1(values, utils, meta) {
			return values.at(-1);
		}
		function mergeArraysInto$1(mut_target, values) {
			let result = [];
			for (let value of values) {
				let arr = value;
				for (let element of arr) result.push(element);
			}
			let target = mut_target.value;
			target.length = result.length;
			for (let mut_index = 0; mut_index < result.length; mut_index++) target[mut_index] = result[mut_index];
		}
		function mergeSetsInto$1(mut_target, values) {
			let result = /* @__PURE__ */ new Set();
			for (let value_ of values) for (let value of value_) result.add(value);
			let target = mut_target.value;
			target.clear();
			for (let value of result) target.add(value);
		}
		function mergeOthersInto$1(mut_target, values) {
			mut_target.value = values.at(-1);
		}
		var ObjectType;
		(function(ObjectType2) {
			ObjectType2[ObjectType2.NOT = 0] = "NOT", ObjectType2[ObjectType2.RECORD = 1] = "RECORD", ObjectType2[ObjectType2.ARRAY = 2] = "ARRAY", ObjectType2[ObjectType2.SET = 3] = "SET", ObjectType2[ObjectType2.MAP = 4] = "MAP", ObjectType2[ObjectType2.OTHER = 5] = "OTHER";
		})(ObjectType || (ObjectType = {}));
		function getObjectType(object) {
			return typeof object != "object" || object === null ? ObjectType.NOT : Array.isArray(object) ? ObjectType.ARRAY : isRecord(object) ? ObjectType.RECORD : object instanceof Set ? ObjectType.SET : object instanceof Map ? ObjectType.MAP : ObjectType.OTHER;
		}
		var getKeys = getKeysOfObjects;
		function getKeysOfObjects(objects) {
			let keys = /* @__PURE__ */ new Set();
			for (let currentObject of objects) {
				let stringKeys = Object.keys(currentObject);
				for (let stringKey of stringKeys) keys.add(stringKey);
				let symbols = Object.getOwnPropertySymbols(currentObject);
				if (symbols.length > 0) for (let symbol of symbols) Object.prototype.propertyIsEnumerable.call(currentObject, symbol) && keys.add(symbol);
			}
			return keys;
		}
		function getKeysOfObject(object) {
			let symbols = Object.getOwnPropertySymbols(object).filter((symbol) => Object.prototype.propertyIsEnumerable.call(object, symbol));
			return [...Object.keys(object), ...symbols];
		}
		function objectHasProperty(object, property) {
			return typeof object == "object" && Object.prototype.propertyIsEnumerable.call(object, property);
		}
		function isRecord(value) {
			let prototype = Object.getPrototypeOf(value);
			if (prototype === null || prototype === Object.prototype) return !0;
			let objectToString = Object.prototype.toString.call(value);
			if (objectToString !== "[object Object]" && objectToString !== "[object Module]") return !1;
			let { constructor } = value;
			if (constructor === void 0) return !0;
			let constructorPrototype = constructor.prototype;
			if (constructorPrototype === null || typeof constructorPrototype != "object") return !1;
			let constructorToString = Object.prototype.toString.call(constructorPrototype);
			return !(constructorToString !== "[object Object]" && constructorToString !== "[object Module]" || !Object.hasOwn(constructorPrototype, "isPrototypeOf"));
		}
		function getCyclicReferenceDepth(object, hierarchy, index) {
			if (hierarchy === void 0 || hierarchy.length === 0) return 0;
			let mut_depth = 1;
			for (let mut_index = hierarchy.length - 1; mut_index >= 0; mut_index--) {
				let { parents } = hierarchy[mut_index];
				if (parents[index] === object || parents.includes(object)) return mut_depth;
				mut_depth += 1;
			}
			return 0;
		}
		function getMetaDataHierarchy(meta) {
			return meta?.hierarchy;
		}
		function mergeRecords$1(values, utils, meta) {
			if (values.length === 2) {
				let result = {}, mergeProperty = (key, propValues) => {
					let propertyResult = mergeUnknowns(propValues, utils, utils.metaDataUpdater(meta, {
						key,
						parents: values,
						values: propValues,
						result
					}));
					propertyResult !== actions.skip && (key === "__proto__" ? Object.defineProperty(result, key, {
						value: propertyResult,
						configurable: !0,
						enumerable: !0,
						writable: !0
					}) : result[key] = propertyResult);
				}, firstValue = values[0], secondValue = values[1];
				for (let key of getKeysOfObject(firstValue)) mergeProperty(key, objectHasProperty(secondValue, key) ? [firstValue[key], secondValue[key]] : [firstValue[key]]);
				for (let key of getKeysOfObject(secondValue)) objectHasProperty(firstValue, key) || mergeProperty(key, [secondValue[key]]);
				return result;
			}
			return mergeRecordsGeneral(values, utils, meta);
		}
		function mergeRecordsGeneral(values, utils, meta) {
			let result = {};
			for (let key of getKeysOfObjects(values)) {
				let propValues = [];
				for (let value of values) objectHasProperty(value, key) && propValues.push(value[key]);
				let propertyResult = mergeUnknowns(propValues, utils, utils.metaDataUpdater(meta, {
					key,
					parents: values,
					values: propValues,
					result
				}));
				propertyResult !== actions.skip && (key === "__proto__" ? Object.defineProperty(result, key, {
					value: propertyResult,
					configurable: !0,
					enumerable: !0,
					writable: !0
				}) : result[key] = propertyResult);
			}
			return result;
		}
		function mergeMaps$1(values, utils, meta) {
			let result = /* @__PURE__ */ new Map(), valuesByKey = /* @__PURE__ */ new Map();
			for (let map of values) for (let [key, value] of map) {
				let mut_keyValues = valuesByKey.get(key);
				mut_keyValues === void 0 ? valuesByKey.set(key, [value]) : mut_keyValues.push(value);
			}
			for (let [key, keyValues] of valuesByKey) {
				let keyResult = mergeUnknowns(keyValues, utils, utils.metaDataUpdater(meta, {
					key,
					parents: values,
					values: keyValues,
					result
				}));
				keyResult !== actions.skip && result.set(key, keyResult);
			}
			return result;
		}
		function resolveCyclicReferences(value, utils, meta) {
			if (typeof value != "object" || value === null) return value;
			let hierarchy = getMetaDataHierarchy(meta), depth = getCyclicReferenceDepth(value, hierarchy, 0);
			if (hierarchy !== void 0 && depth > 0) return hierarchy[hierarchy.length - depth]?.result;
			if (getObjectType(value) === ObjectType.RECORD) {
				let record = value, mut_changed = !1, result = {};
				for (let key of getKeysOfObject(record)) {
					let propVal = record[key], resolvedProp = resolveCyclicReferences(propVal, utils, utils.metaDataUpdater(meta, {
						key,
						parents: [record],
						values: [propVal],
						result
					}));
					resolvedProp !== propVal && (mut_changed = !0), key === "__proto__" ? Object.defineProperty(result, key, {
						value: resolvedProp,
						configurable: !0,
						enumerable: !0,
						writable: !0
					}) : result[key] = resolvedProp;
				}
				return mut_changed ? result : value;
			}
			return value;
		}
		function mergeCircularReferences$1(values, cyclicDepths, utils, meta) {
			let depth = cyclicDepths[0], hierarchy = getMetaDataHierarchy(meta);
			for (let mut_index = 1; mut_index < values.length; mut_index++) if (cyclicDepths[mut_index] !== depth) {
				let lastCyclicDepth = cyclicDepths.at(-1);
				return lastCyclicDepth === 0 ? resolveCyclicReferences(values.at(-1), utils, meta) : hierarchy?.[hierarchy.length - lastCyclicDepth]?.result;
			}
			return hierarchy?.[hierarchy.length - depth]?.result;
		}
		var mergeFunctions = {
			mergeRecords: mergeRecords$1,
			mergeArrays: mergeArrays$1,
			mergeSets: mergeSets$1,
			mergeMaps: mergeMaps$1,
			mergeCircularReferences: mergeCircularReferences$1,
			mergeOthers: mergeOthers$1
		}, defaultDeepmerge = deepmergeCustom();
		function deepmerge(...objects) {
			return defaultDeepmerge(...objects);
		}
		function deepmergeCustom(options = {}, rootMetaData) {
			let utils = getUtils$1(options, customizedDeepmerge);
			function customizedDeepmerge(...objects) {
				return mergeUnknowns(objects, utils, rootMetaData ?? void 0);
			}
			return customizedDeepmerge;
		}
		function getUtils$1(options, customizedDeepmerge) {
			let defaultMergeFns = mergeFunctions, defaultMetaDataUpd = defaultMetaDataUpdater;
			return {
				defaultMergeFunctions: defaultMergeFns,
				mergeFunctions: resolveCustomMergeFunctions(options, defaultMergeFns),
				metaDataUpdater: typeof options.metaDataUpdater == "function" ? options.metaDataUpdater : defaultMetaDataUpd,
				deepmerge: customizedDeepmerge,
				useImplicitDefaultMerging: options.enableImplicitDefaultMerging ?? !1,
				filterValues: options.filterValues === !1 ? void 0 : typeof options.filterValues == "function" ? options.filterValues : defaultFilterValues,
				maxDepth: typeof options.maxDepth == "number" && !Number.isNaN(options.maxDepth) && options.maxDepth >= 0 ? options.maxDepth : 1e3,
				actions
			};
		}
		function mergeUnknowns(values, utils, meta) {
			let filteredValues = utils.filterValues?.(values, meta) ?? values;
			if (filteredValues.length === 0) return;
			let hierarchy = getMetaDataHierarchy(meta), currentDepth = hierarchy?.length ?? (typeof meta == "number" ? meta : meta?.depth ?? 0);
			if (utils.maxDepth !== void 0 && currentDepth >= utils.maxDepth) return mergeOthers(filteredValues, utils, meta);
			if (filteredValues.length === 1) {
				if (hierarchy !== void 0) {
					let depth = getCyclicReferenceDepth(filteredValues[0], hierarchy, 0);
					if (depth > 0) return hierarchy[hierarchy.length - depth]?.result ?? hierarchy[hierarchy.length - depth]?.parents[0];
				}
				return mergeOthers(filteredValues, utils, meta);
			}
			let type = getObjectType(filteredValues[0]);
			if (type !== ObjectType.NOT && type !== ObjectType.OTHER) if (filteredValues.length === 2) {
				if (getObjectType(filteredValues[1]) !== type) return mergeOthers(filteredValues, utils, meta);
				let d0 = getCyclicReferenceDepth(filteredValues[0], hierarchy, 0), d1 = getCyclicReferenceDepth(filteredValues[1], hierarchy, 1);
				if (d0 !== 0 || d1 !== 0) return mergeCircularReferences(filteredValues, [d0, d1], utils, meta);
			} else {
				let cyclicDepths = new Array(filteredValues.length);
				cyclicDepths[0] = getCyclicReferenceDepth(filteredValues[0], hierarchy, 0);
				for (let mut_index = 1; mut_index < filteredValues.length; mut_index++) {
					if (getObjectType(filteredValues[mut_index]) !== type) return mergeOthers(filteredValues, utils, meta);
					cyclicDepths[mut_index] = getCyclicReferenceDepth(filteredValues[mut_index], hierarchy, mut_index);
				}
				if (cyclicDepths.some((depth) => depth !== 0)) return mergeCircularReferences(filteredValues, cyclicDepths, utils, meta);
			}
			switch (type) {
				case ObjectType.RECORD: return mergeRecords(filteredValues, utils, meta);
				case ObjectType.ARRAY: return mergeArrays(filteredValues, utils, meta);
				case ObjectType.SET: return mergeSets(filteredValues, utils, meta);
				case ObjectType.MAP: return mergeMaps(filteredValues, utils, meta);
				default: return mergeOthers(filteredValues, utils, meta);
			}
		}
		function mergeRecords(values, utils, meta) {
			let result = utils.mergeFunctions.mergeRecords(values, utils, meta);
			return shouldFallbackToDefault(utils, "mergeRecords", result) ? utils.defaultMergeFunctions.mergeRecords(values, utils, meta) : result;
		}
		function mergeArrays(values, utils, meta) {
			let result = utils.mergeFunctions.mergeArrays(values, utils, meta);
			return shouldFallbackToDefault(utils, "mergeArrays", result) ? utils.defaultMergeFunctions.mergeArrays(values) : result;
		}
		function mergeSets(values, utils, meta) {
			let result = utils.mergeFunctions.mergeSets(values, utils, meta);
			return shouldFallbackToDefault(utils, "mergeSets", result) ? utils.defaultMergeFunctions.mergeSets(values) : result;
		}
		function mergeMaps(values, utils, meta) {
			let result = utils.mergeFunctions.mergeMaps(values, utils, meta);
			return shouldFallbackToDefault(utils, "mergeMaps", result) ? utils.defaultMergeFunctions.mergeMaps(values, utils, meta) : result;
		}
		function mergeCircularReferences(values, cyclicDepths, utils, meta) {
			let result = utils.mergeFunctions.mergeCircularReferences(values, cyclicDepths, utils, meta);
			return shouldFallbackToDefault(utils, "mergeCircularReferences", result) ? utils.defaultMergeFunctions.mergeCircularReferences(values, cyclicDepths, utils, meta) : result;
		}
		function mergeOthers(values, utils, meta) {
			let result = utils.mergeFunctions.mergeOthers(values, utils, meta);
			return shouldFallbackToDefault(utils, "mergeOthers", result) ? utils.defaultMergeFunctions.mergeOthers(values) : result;
		}
		function mergeRecordsFast$1(values, utils) {
			if (values.length === 2) {
				let result = {}, mergeProperty = (key, propValues) => {
					let propertyResult = mergeUnknownsFast(propValues, utils);
					propertyResult !== actions.skip && (result[key] = propertyResult);
				}, firstValue = values[0], secondValue = values[1];
				for (let key of getKeysOfObject(firstValue)) mergeProperty(key, objectHasProperty(secondValue, key) ? [firstValue[key], secondValue[key]] : [firstValue[key]]);
				for (let key of getKeysOfObject(secondValue)) objectHasProperty(firstValue, key) || mergeProperty(key, [secondValue[key]]);
				return result;
			}
			return mergeRecordsFastGeneral(values, utils);
		}
		function mergeRecordsFastGeneral(values, utils) {
			let result = {};
			for (let key of getKeysOfObjects(values)) {
				let propValues = [];
				for (let value of values) objectHasProperty(value, key) && propValues.push(value[key]);
				let propertyResult = mergeUnknownsFast(propValues, utils);
				propertyResult !== actions.skip && (result[key] = propertyResult);
			}
			return result;
		}
		function mergeMapsFast$1(values, utils) {
			let result = /* @__PURE__ */ new Map(), valuesByKey = /* @__PURE__ */ new Map();
			for (let map of values) for (let [key, value] of map) {
				let mut_keyValues = valuesByKey.get(key);
				mut_keyValues === void 0 ? valuesByKey.set(key, [value]) : mut_keyValues.push(value);
			}
			for (let [key, keyValues] of valuesByKey) {
				let keyResult = mergeUnknownsFast(keyValues, utils);
				keyResult !== actions.skip && result.set(key, keyResult);
			}
			return result;
		}
		var mergeFunctionsFast = {
			mergeRecords: mergeRecordsFast$1,
			mergeArrays: mergeArrays$1,
			mergeSets: mergeSets$1,
			mergeMaps: mergeMapsFast$1,
			mergeOthers: mergeOthers$1
		}, defaultDeepmergeFastUnsafe = deepmergeFastUnsafeCustom();
		function deepmergeFastUnsafe(...objects) {
			return defaultDeepmergeFastUnsafe(...objects);
		}
		function deepmergeFastUnsafeCustom(options = {}) {
			let utils = getUtilsFast$1(options, customizedDeepmergeFast);
			function customizedDeepmergeFast(...objects) {
				return mergeUnknownsFast(objects, utils);
			}
			return customizedDeepmergeFast;
		}
		function getUtilsFast$1(options, customizedDeepmergeFast) {
			let defaultMergeFns = mergeFunctionsFast, defaultMetaDataUpd = defaultMetaDataUpdaterFast;
			return {
				defaultMergeFunctions: defaultMergeFns,
				mergeFunctions: resolveCustomMergeFunctions(options, defaultMergeFns),
				metaDataUpdater: defaultMetaDataUpd,
				deepmerge: customizedDeepmergeFast,
				useImplicitDefaultMerging: options.enableImplicitDefaultMerging ?? !1,
				filterValues: options.filterValues === !1 ? void 0 : typeof options.filterValues == "function" ? options.filterValues : defaultFilterValues,
				maxDepth: void 0,
				actions
			};
		}
		function mergeUnknownsFast(values, utils) {
			let filteredValues = utils.filterValues?.(values, void 0) ?? values;
			if (filteredValues.length === 0) return;
			if (filteredValues.length === 1) return mergeOthersFast(filteredValues, utils);
			let type = getObjectType(filteredValues[0]);
			if (type !== ObjectType.NOT && type !== ObjectType.OTHER) {
				if (filteredValues.length === 2) {
					if (getObjectType(filteredValues[1]) !== type) return mergeOthersFast(filteredValues, utils);
				} else for (let mut_index = 1; mut_index < filteredValues.length; mut_index++) if (getObjectType(filteredValues[mut_index]) !== type) return mergeOthersFast(filteredValues, utils);
			}
			switch (type) {
				case ObjectType.RECORD: return mergeRecordsFast(filteredValues, utils);
				case ObjectType.ARRAY: return mergeArraysFast(filteredValues, utils);
				case ObjectType.SET: return mergeSetsFast(filteredValues, utils);
				case ObjectType.MAP: return mergeMapsFast(filteredValues, utils);
				default: return mergeOthersFast(filteredValues, utils);
			}
		}
		function mergeRecordsFast(values, utils) {
			let result = utils.mergeFunctions.mergeRecords(values, utils, void 0);
			return shouldFallbackToDefault(utils, "mergeRecords", result) ? utils.defaultMergeFunctions.mergeRecords(values, utils, void 0) : result;
		}
		function mergeArraysFast(values, utils) {
			let result = utils.mergeFunctions.mergeArrays(values, utils, void 0);
			return shouldFallbackToDefault(utils, "mergeArrays", result) ? utils.defaultMergeFunctions.mergeArrays(values) : result;
		}
		function mergeSetsFast(values, utils) {
			let result = utils.mergeFunctions.mergeSets(values, utils, void 0);
			return shouldFallbackToDefault(utils, "mergeSets", result) ? utils.defaultMergeFunctions.mergeSets(values) : result;
		}
		function mergeMapsFast(values, utils) {
			let result = utils.mergeFunctions.mergeMaps(values, utils, void 0);
			return shouldFallbackToDefault(utils, "mergeMaps", result) ? utils.defaultMergeFunctions.mergeMaps(values, utils, void 0) : result;
		}
		function mergeOthersFast(values, utils) {
			let result = utils.mergeFunctions.mergeOthers(values, utils, void 0);
			return shouldFallbackToDefault(utils, "mergeOthers", result) ? utils.defaultMergeFunctions.mergeOthers(values) : result;
		}
		function mergeRecordsInto$1(mut_target, values, utils, meta) {
			if (values.length === 2) {
				let mergeProperty = (key, propValues) => {
					let updatedMeta = utils.metaDataUpdater(meta, {
						key,
						parents: values,
						values: propValues,
						result: mut_target.value
					}), propertyTarget = objectHasProperty(mut_target.value, key) ? { value: propValues[0] } : { value: emptyLike(propValues[0]) };
					mergeUnknownsInto(propertyTarget, propValues, utils, updatedMeta), key === "__proto__" ? Object.defineProperty(mut_target.value, key, {
						value: propertyTarget.value,
						configurable: !0,
						enumerable: !0,
						writable: !0
					}) : mut_target.value[key] = propertyTarget.value;
				}, firstValue = values[0], secondValue = values[1];
				for (let key of getKeysOfObject(firstValue)) mergeProperty(key, objectHasProperty(secondValue, key) ? [firstValue[key], secondValue[key]] : [firstValue[key]]);
				for (let key of getKeysOfObject(secondValue)) objectHasProperty(firstValue, key) || mergeProperty(key, [secondValue[key]]);
				return;
			}
			mergeRecordsIntoGeneral(mut_target, values, utils, meta);
		}
		function mergeRecordsIntoGeneral(mut_target, values, utils, meta) {
			for (let key of getKeysOfObjects(values)) {
				let propValues = [];
				for (let value of values) objectHasProperty(value, key) && propValues.push(value[key]);
				let updatedMeta = utils.metaDataUpdater(meta, {
					key,
					parents: values,
					values: propValues,
					result: mut_target.value
				}), propertyTarget = objectHasProperty(mut_target.value, key) ? { value: propValues[0] } : { value: emptyLike(propValues[0]) };
				mergeUnknownsInto(propertyTarget, propValues, utils, updatedMeta), key === "__proto__" ? Object.defineProperty(mut_target.value, key, {
					value: propertyTarget.value,
					configurable: !0,
					enumerable: !0,
					writable: !0
				}) : mut_target.value[key] = propertyTarget.value;
			}
		}
		function mergeMapsInto$1(mut_target, values, utils, meta) {
			let valuesByKey = /* @__PURE__ */ new Map();
			for (let value of values) if (value !== mut_target.value) for (let [key, entryValue] of value) {
				let mut_keyValues = valuesByKey.get(key);
				mut_keyValues === void 0 ? valuesByKey.set(key, [entryValue]) : mut_keyValues.push(entryValue);
			}
			let target = mut_target.value;
			for (let [key, keyValues] of valuesByKey) {
				let targetValue = target.get(key), allValues = targetValue === void 0 ? keyValues : [targetValue, ...keyValues], updatedMeta = utils.metaDataUpdater(meta, {
					key,
					parents: values,
					values: allValues,
					result: mut_target.value
				}), propTarget = targetValue === void 0 ? { value: emptyLike(allValues[0]) } : { value: targetValue };
				mergeUnknownsInto(propTarget, allValues, utils, updatedMeta), target.set(key, propTarget.value);
			}
		}
		function resolveCyclicReferencesInto(value, utils, meta) {
			if (typeof value != "object" || value === null) return value;
			let hierarchy = getMetaDataHierarchy(meta), depth = getCyclicReferenceDepth(value, hierarchy, 0);
			if (hierarchy !== void 0 && depth > 0) return hierarchy[hierarchy.length - depth]?.result ?? hierarchy[hierarchy.length - depth]?.parents[0];
			if (getObjectType(value) === ObjectType.RECORD) {
				let record = value, mut_changed = !1, result = {};
				for (let key of getKeysOfObject(record)) {
					let propVal = record[key], resolvedProp = resolveCyclicReferencesInto(propVal, utils, utils.metaDataUpdater(meta, {
						key,
						parents: [record],
						values: [propVal],
						result
					}));
					resolvedProp !== propVal && (mut_changed = !0), key === "__proto__" ? Object.defineProperty(result, key, {
						value: resolvedProp,
						configurable: !0,
						enumerable: !0,
						writable: !0
					}) : result[key] = resolvedProp;
				}
				return mut_changed ? result : value;
			}
			return value;
		}
		function mergeCircularReferencesInto$1(mut_target, values, utils, meta) {
			let hierarchy = getMetaDataHierarchy(meta), cyclicDepths = values.map((v, i) => getCyclicReferenceDepth(v, hierarchy, i)), depth = cyclicDepths[0];
			for (let mut_index = 1; mut_index < values.length; mut_index++) if (cyclicDepths[mut_index] !== depth) {
				let lastCyclicDepth = cyclicDepths.at(-1);
				mut_target.value = lastCyclicDepth === 0 ? resolveCyclicReferencesInto(values.at(-1), utils, meta) : hierarchy?.[hierarchy.length - lastCyclicDepth]?.result ?? hierarchy?.[hierarchy.length - lastCyclicDepth]?.parents[0];
				return;
			}
			mut_target.value = hierarchy?.[hierarchy.length - depth]?.result ?? hierarchy?.[hierarchy.length - depth]?.parents[0];
		}
		var mergeIntoFunctions = {
			mergeRecords: mergeRecordsInto$1,
			mergeArrays: mergeArraysInto$1,
			mergeSets: mergeSetsInto$1,
			mergeMaps: mergeMapsInto$1,
			mergeCircularReferences: mergeCircularReferencesInto$1,
			mergeOthers: mergeOthersInto$1
		}, defaultDeepmergeInto = deepmergeIntoCustom();
		function deepmergeInto(target, ...objects) {
			defaultDeepmergeInto(target, ...objects);
		}
		function deepmergeIntoCustom(options = {}, rootMetaData) {
			let utils = getUtils(options, customizedDeepmergeInto);
			function customizedDeepmergeInto(target, ...objects) {
				mergeUnknownsInto({ value: target }, [target, ...objects], utils, rootMetaData);
			}
			return customizedDeepmergeInto;
		}
		function getUtils(options, customizedDeepmergeInto) {
			let defaultMergeFns = mergeIntoFunctions, defaultMetaDataUpd = defaultMetaDataUpdater;
			return {
				defaultMergeFunctions: defaultMergeFns,
				mergeFunctions: resolveCustomMergeFunctions(options, defaultMergeFns),
				metaDataUpdater: typeof options.metaDataUpdater == "function" ? options.metaDataUpdater : defaultMetaDataUpd,
				deepmergeInto: customizedDeepmergeInto,
				filterValues: options.filterValues === !1 ? void 0 : typeof options.filterValues == "function" ? options.filterValues : defaultFilterValues,
				maxDepth: typeof options.maxDepth == "number" && !Number.isNaN(options.maxDepth) && options.maxDepth >= 0 ? options.maxDepth : 1e3,
				actions: actionsInto
			};
		}
		function mergeUnknownsInto(mut_target, values, utils, meta) {
			let filteredValues = utils.filterValues?.(values, meta) ?? values;
			if (filteredValues.length === 0) return;
			let hierarchy = getMetaDataHierarchy(meta), currentDepth = hierarchy?.length ?? (typeof meta == "number" ? meta : meta?.depth ?? 0);
			if (utils.maxDepth !== void 0 && currentDepth >= utils.maxDepth) return void mergeOthersInto(mut_target, filteredValues, utils, meta);
			if (filteredValues.length === 1) {
				if (hierarchy !== void 0) {
					let depth = getCyclicReferenceDepth(filteredValues[0], hierarchy, 0);
					if (depth > 0) {
						mut_target.value = hierarchy[hierarchy.length - depth]?.result ?? hierarchy[hierarchy.length - depth]?.parents[0];
						return;
					}
				}
				mergeOthersInto(mut_target, filteredValues, utils, meta);
				return;
			}
			let type = getObjectType(mut_target.value);
			if (type !== ObjectType.NOT && type !== ObjectType.OTHER) if (filteredValues.length === 2) {
				if (getObjectType(filteredValues[1]) !== type) return void mergeOthersInto(mut_target, filteredValues, utils, meta);
				let d0 = getCyclicReferenceDepth(filteredValues[0], hierarchy, 0), d1 = getCyclicReferenceDepth(filteredValues[1], hierarchy, 1);
				if (d0 !== 0 || d1 !== 0) return void mergeCircularReferencesInto(mut_target, filteredValues, utils, meta);
			} else {
				let cyclicDepths = new Array(filteredValues.length);
				cyclicDepths[0] = getCyclicReferenceDepth(filteredValues[0], hierarchy, 0);
				for (let mut_index = 1; mut_index < filteredValues.length; mut_index++) {
					if (getObjectType(filteredValues[mut_index]) !== type) return void mergeOthersInto(mut_target, filteredValues, utils, meta);
					cyclicDepths[mut_index] = getCyclicReferenceDepth(filteredValues[mut_index], hierarchy, mut_index);
				}
				if (cyclicDepths.some((depth) => depth !== 0)) return void mergeCircularReferencesInto(mut_target, filteredValues, utils, meta);
			}
			switch (type) {
				case ObjectType.RECORD:
					mergeRecordsInto(mut_target, filteredValues, utils, meta);
					return;
				case ObjectType.ARRAY:
					mergeArraysInto(mut_target, filteredValues, utils, meta);
					return;
				case ObjectType.SET:
					mergeSetsInto(mut_target, filteredValues, utils, meta);
					return;
				case ObjectType.MAP:
					mergeMapsInto(mut_target, filteredValues, utils, meta);
					return;
				default:
					mergeOthersInto(mut_target, filteredValues, utils, meta);
					return;
			}
		}
		function mergeRecordsInto(mut_target, values, utils, meta) {
			utils.mergeFunctions.mergeRecords(mut_target, values, utils, meta) === actionsInto.defaultMerge && utils.defaultMergeFunctions.mergeRecords(mut_target, values, utils, meta);
		}
		function mergeArraysInto(mut_target, values, utils, meta) {
			utils.mergeFunctions.mergeArrays(mut_target, values, utils, meta) === actionsInto.defaultMerge && utils.defaultMergeFunctions.mergeArrays(mut_target, values);
		}
		function mergeSetsInto(mut_target, values, utils, meta) {
			utils.mergeFunctions.mergeSets(mut_target, values, utils, meta) === actionsInto.defaultMerge && utils.defaultMergeFunctions.mergeSets(mut_target, values);
		}
		function mergeMapsInto(mut_target, values, utils, meta) {
			utils.mergeFunctions.mergeMaps(mut_target, values, utils, meta) === actionsInto.defaultMerge && utils.defaultMergeFunctions.mergeMaps(mut_target, values, utils, meta);
		}
		function mergeCircularReferencesInto(mut_target, values, utils, meta) {
			(utils.mergeFunctions.mergeCircularReferences(mut_target, values, utils, meta) === actionsInto.defaultMerge || mut_target.value === actionsInto.defaultMerge) && utils.defaultMergeFunctions.mergeCircularReferences(mut_target, values, utils, meta);
		}
		function mergeOthersInto(mut_target, values, utils, meta) {
			(utils.mergeFunctions.mergeOthers(mut_target, values, utils, meta) === actionsInto.defaultMerge || mut_target.value === actionsInto.defaultMerge) && utils.defaultMergeFunctions.mergeOthers(mut_target, values);
		}
		function mergeRecordsIntoFast$1(mut_target, values, utils) {
			if (values.length === 2) {
				let mergeProperty = (key, propValues) => {
					let propertyTarget = objectHasProperty(mut_target.value, key) ? { value: propValues[0] } : { value: emptyLike(propValues[0]) };
					mergeUnknownsIntoFast(propertyTarget, propValues, utils), mut_target.value[key] = propertyTarget.value;
				}, firstValue = values[0], secondValue = values[1];
				for (let key of getKeysOfObject(firstValue)) mergeProperty(key, objectHasProperty(secondValue, key) ? [firstValue[key], secondValue[key]] : [firstValue[key]]);
				for (let key of getKeysOfObject(secondValue)) objectHasProperty(firstValue, key) || mergeProperty(key, [secondValue[key]]);
				return;
			}
			mergeRecordsIntoFastGeneral(mut_target, values, utils);
		}
		function mergeRecordsIntoFastGeneral(mut_target, values, utils) {
			for (let key of getKeysOfObjects(values)) {
				let propValues = [];
				for (let value of values) objectHasProperty(value, key) && propValues.push(value[key]);
				let propertyTarget = objectHasProperty(mut_target.value, key) ? { value: propValues[0] } : { value: emptyLike(propValues[0]) };
				mergeUnknownsIntoFast(propertyTarget, propValues, utils), mut_target.value[key] = propertyTarget.value;
			}
		}
		function mergeMapsIntoFast$1(mut_target, values, utils) {
			let valuesByKey = /* @__PURE__ */ new Map();
			for (let value of values) if (value !== mut_target.value) for (let [key, entryValue] of value) {
				let mut_keyValues = valuesByKey.get(key);
				mut_keyValues === void 0 ? valuesByKey.set(key, [entryValue]) : mut_keyValues.push(entryValue);
			}
			let target = mut_target.value;
			for (let [key, keyValues] of valuesByKey) {
				let targetValue = target.get(key), allValues = targetValue === void 0 ? keyValues : [targetValue, ...keyValues], propTarget = targetValue === void 0 ? { value: emptyLike(allValues[0]) } : { value: targetValue };
				mergeUnknownsIntoFast(propTarget, allValues, utils), target.set(key, propTarget.value);
			}
		}
		var mergeIntoFunctionsFast = {
			mergeRecords: mergeRecordsIntoFast$1,
			mergeArrays: mergeArraysInto$1,
			mergeSets: mergeSetsInto$1,
			mergeMaps: mergeMapsIntoFast$1,
			mergeOthers: mergeOthersInto$1
		}, defaultDeepmergeIntoFastUnsafe = deepmergeIntoFastUnsafeCustom();
		function deepmergeIntoFastUnsafe(target, ...objects) {
			defaultDeepmergeIntoFastUnsafe(target, ...objects);
		}
		function deepmergeIntoFastUnsafeCustom(options = {}) {
			let utils = getUtilsFast(options, customizedDeepmergeIntoFast);
			function customizedDeepmergeIntoFast(target, ...objects) {
				mergeUnknownsIntoFast({ value: target }, [target, ...objects], utils);
			}
			return customizedDeepmergeIntoFast;
		}
		function getUtilsFast(options, customizedDeepmergeIntoFast) {
			let defaultMergeFns = mergeIntoFunctionsFast, defaultMetaDataUpd = defaultMetaDataUpdaterFast;
			return {
				defaultMergeFunctions: defaultMergeFns,
				mergeFunctions: resolveCustomMergeFunctions(options, defaultMergeFns),
				metaDataUpdater: defaultMetaDataUpd,
				deepmergeInto: customizedDeepmergeIntoFast,
				filterValues: options.filterValues === !1 ? void 0 : typeof options.filterValues == "function" ? options.filterValues : defaultFilterValues,
				maxDepth: void 0,
				actions: actionsInto
			};
		}
		function mergeUnknownsIntoFast(mut_target, values, utils) {
			let filteredValues = utils.filterValues?.(values, void 0) ?? values;
			if (filteredValues.length === 0) return;
			if (filteredValues.length === 1) return void mergeOthersIntoFast(mut_target, filteredValues, utils);
			let type = getObjectType(mut_target.value);
			if (type !== ObjectType.NOT && type !== ObjectType.OTHER) {
				if (filteredValues.length === 2) {
					if (getObjectType(filteredValues[1]) !== type) return void mergeOthersIntoFast(mut_target, filteredValues, utils);
				} else for (let mut_index = 1; mut_index < filteredValues.length; mut_index++) if (getObjectType(filteredValues[mut_index]) !== type) return void mergeOthersIntoFast(mut_target, filteredValues, utils);
			}
			switch (type) {
				case ObjectType.RECORD:
					mergeRecordsIntoFast(mut_target, filteredValues, utils);
					return;
				case ObjectType.ARRAY:
					mergeArraysIntoFast(mut_target, filteredValues, utils);
					return;
				case ObjectType.SET:
					mergeSetsIntoFast(mut_target, filteredValues, utils);
					return;
				case ObjectType.MAP:
					mergeMapsIntoFast(mut_target, filteredValues, utils);
					return;
				default:
					mergeOthersIntoFast(mut_target, filteredValues, utils);
					return;
			}
		}
		function mergeRecordsIntoFast(mut_target, values, utils) {
			utils.mergeFunctions.mergeRecords(mut_target, values, utils, void 0) === actionsInto.defaultMerge && utils.defaultMergeFunctions.mergeRecords(mut_target, values, utils, void 0);
		}
		function mergeArraysIntoFast(mut_target, values, utils) {
			utils.mergeFunctions.mergeArrays(mut_target, values, utils, void 0) === actionsInto.defaultMerge && utils.defaultMergeFunctions.mergeArrays(mut_target, values);
		}
		function mergeSetsIntoFast(mut_target, values, utils) {
			utils.mergeFunctions.mergeSets(mut_target, values, utils, void 0) === actionsInto.defaultMerge && utils.defaultMergeFunctions.mergeSets(mut_target, values);
		}
		function mergeMapsIntoFast(mut_target, values, utils) {
			utils.mergeFunctions.mergeMaps(mut_target, values, utils, void 0) === actionsInto.defaultMerge && utils.defaultMergeFunctions.mergeMaps(mut_target, values, utils, void 0);
		}
		function mergeOthersIntoFast(mut_target, values, utils) {
			(utils.mergeFunctions.mergeOthers(mut_target, values, utils, void 0) === actionsInto.defaultMerge || mut_target.value === actionsInto.defaultMerge) && utils.defaultMergeFunctions.mergeOthers(mut_target, values);
		}
		exports2.deepmerge = deepmerge;
		exports2.deepmergeCustom = deepmergeCustom;
		exports2.deepmergeFastUnsafe = deepmergeFastUnsafe;
		exports2.deepmergeFastUnsafeCustom = deepmergeFastUnsafeCustom;
		exports2.deepmergeInto = deepmergeInto;
		exports2.deepmergeIntoCustom = deepmergeIntoCustom;
		exports2.deepmergeIntoFastUnsafe = deepmergeIntoFastUnsafe;
		exports2.deepmergeIntoFastUnsafeCustom = deepmergeIntoFastUnsafeCustom;
		exports2.getKeys = getKeys;
		exports2.getKeysOfObjects = getKeysOfObjects;
		exports2.getObjectType = getObjectType;
		exports2.objectHasProperty = objectHasProperty;
	} });
	module.exports = {
		htmlToText: __commonJS({ "node_modules/html-to-text/lib/html-to-text.cjs"(exports2) {
			"use strict";
			var pluginHtmlparser2 = require_hp2_builder(), htmlparser2 = require_commonjs(), selderee = require_selderee(), domSerializer = require_lib4(), deepmergeTs = require_dist();
			function limitedDepthRecursive(n, f, g = () => {}) {
				if (n === void 0) {
					let f1 = function(...args) {
						return f(f1, ...args);
					};
					return f1;
				}
				return n >= 0 ? function(...args) {
					return f(limitedDepthRecursive(n - 1, f, g), ...args);
				} : g;
			}
			function trimCharacter(str, char) {
				let start = 0, end = str.length;
				for (; start < end && str[start] === char;) ++start;
				for (; end > start && str[end - 1] === char;) --end;
				return start > 0 || end < str.length ? str.substring(start, end) : str;
			}
			function trimCharacterEnd(str, char) {
				let end = str.length;
				for (; end > 0 && str[end - 1] === char;) --end;
				return end < str.length ? str.substring(0, end) : str;
			}
			function unicodeEscape(str) {
				return str.replace(/[\s\S]/g, (c) => "\\u" + c.charCodeAt().toString(16).padStart(4, "0"));
			}
			function get(obj, path) {
				for (let key of path) {
					if (!obj) return;
					obj = obj[key];
				}
				return obj;
			}
			function numberToLetterSequence(num, baseChar = "a", base = 26) {
				let digits = [];
				do
					num -= 1, digits.push(num % base), num = num / base >> 0;
				while (num > 0);
				let baseCode = baseChar.charCodeAt(0);
				return digits.reverse().map((n) => String.fromCharCode(baseCode + n)).join("");
			}
			var I = [
				"I",
				"X",
				"C",
				"M"
			], V = [
				"V",
				"L",
				"D"
			];
			function numberToRoman(num) {
				return [...num + ""].map((n) => +n).reverse().map((v, i) => v % 5 < 4 ? (v < 5 ? "" : V[i]) + I[i].repeat(v % 5) : I[i] + (v < 5 ? V[i] : I[i + 1])).reverse().join("");
			}
			var InlineTextBuilder = class {
				constructor(options, maxLineLength = void 0) {
					this.lines = [], this.nextLineWords = [], this.maxLineLength = maxLineLength || options.wordwrap || Number.MAX_VALUE, this.nextLineAvailableChars = this.maxLineLength, this.wrapCharacters = get(options, ["longWordSplit", "wrapCharacters"]) || [], this.forceWrapOnLimit = get(options, ["longWordSplit", "forceWrapOnLimit"]) || !1, this.stashedSpace = !1, this.wordBreakOpportunity = !1;
				}
				pushWord(word, noWrap = !1) {
					this.nextLineAvailableChars <= 0 && !noWrap && this.startNewLine();
					let isLineStart = this.nextLineWords.length === 0, cost = word.length + (isLineStart ? 0 : 1);
					if (cost <= this.nextLineAvailableChars || noWrap) this.nextLineWords.push(word), this.nextLineAvailableChars -= cost;
					else {
						let [first, ...rest] = this.splitLongWord(word);
						isLineStart || this.startNewLine(), this.nextLineWords.push(first), this.nextLineAvailableChars -= first.length;
						for (let part of rest) this.startNewLine(), this.nextLineWords.push(part), this.nextLineAvailableChars -= part.length;
					}
				}
				popWord() {
					let lastWord = this.nextLineWords.pop();
					if (lastWord !== void 0) {
						let isLineStart = this.nextLineWords.length === 0, cost = lastWord.length + (isLineStart ? 0 : 1);
						this.nextLineAvailableChars += cost;
					}
					return lastWord;
				}
				concatWord(word, noWrap = !1) {
					if (this.wordBreakOpportunity && word.length > this.nextLineAvailableChars) this.pushWord(word, noWrap), this.wordBreakOpportunity = !1;
					else {
						let lastWord = this.popWord();
						this.pushWord(lastWord ? lastWord.concat(word) : word, noWrap);
					}
				}
				startNewLine(n = 1) {
					this.lines.push(this.nextLineWords), n > 1 && this.lines.push(...Array.from({ length: n - 1 }, () => [])), this.nextLineWords = [], this.nextLineAvailableChars = this.maxLineLength;
				}
				isEmpty() {
					return this.lines.length === 0 && this.nextLineWords.length === 0;
				}
				clear() {
					this.lines.length = 0, this.nextLineWords.length = 0, this.nextLineAvailableChars = this.maxLineLength;
				}
				toString() {
					return [...this.lines, this.nextLineWords].map((words) => words.join(" ")).join(`
`);
				}
				splitLongWord(word) {
					let parts = [], idx = 0;
					for (; word.length > this.maxLineLength;) {
						let firstLine = word.substring(0, this.maxLineLength), remainingChars = word.substring(this.maxLineLength), splitIndex = firstLine.lastIndexOf(this.wrapCharacters[idx]);
						if (splitIndex > -1) word = firstLine.substring(splitIndex + 1) + remainingChars, parts.push(firstLine.substring(0, splitIndex + 1));
						else if (idx++, idx < this.wrapCharacters.length) word = firstLine + remainingChars;
						else {
							if (this.forceWrapOnLimit) {
								if (parts.push(firstLine), word = remainingChars, word.length > this.maxLineLength) continue;
							} else word = firstLine + remainingChars;
							break;
						}
					}
					return parts.push(word), parts;
				}
			}, StackItem = class {
				constructor(next = null) {
					this.next = next;
				}
				getRoot() {
					return this.next ? this.next : this;
				}
			}, BlockStackItem = class extends StackItem {
				constructor(options, next = null, leadingLineBreaks = 1, maxLineLength = void 0) {
					super(next), this.leadingLineBreaks = leadingLineBreaks, this.inlineTextBuilder = new InlineTextBuilder(options, maxLineLength), this.rawText = "", this.stashedLineBreaks = 0, this.isPre = next && next.isPre, this.isNoWrap = next && next.isNoWrap;
				}
			}, ListStackItem = class extends BlockStackItem {
				constructor(options, next = null, { interRowLineBreaks = 1, leadingLineBreaks = 2, maxLineLength = void 0, maxPrefixLength = 0, prefixAlign = "left" } = {}) {
					super(options, next, leadingLineBreaks, maxLineLength), this.maxPrefixLength = maxPrefixLength, this.prefixAlign = prefixAlign, this.interRowLineBreaks = interRowLineBreaks;
				}
			}, ListItemStackItem = class extends BlockStackItem {
				constructor(options, next = null, { leadingLineBreaks = 1, maxLineLength = void 0, prefix = "" } = {}) {
					super(options, next, leadingLineBreaks, maxLineLength), this.prefix = prefix;
				}
			}, TableStackItem = class extends StackItem {
				constructor(next = null) {
					super(next), this.rows = [], this.isPre = next && next.isPre, this.isNoWrap = next && next.isNoWrap;
				}
			}, TableRowStackItem = class extends StackItem {
				constructor(next = null) {
					super(next), this.cells = [], this.isPre = next && next.isPre, this.isNoWrap = next && next.isNoWrap;
				}
			}, TableCellStackItem = class extends StackItem {
				constructor(options, next = null, maxColumnWidth = void 0) {
					super(next), this.inlineTextBuilder = new InlineTextBuilder(options, maxColumnWidth), this.rawText = "", this.stashedLineBreaks = 0, this.isPre = next && next.isPre, this.isNoWrap = next && next.isNoWrap;
				}
			}, TransformerStackItem = class extends StackItem {
				constructor(next = null, transform) {
					super(next), this.transform = transform;
				}
			};
			function charactersToCodes(str) {
				return [...str].map((c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0")).join("");
			}
			var WhitespaceProcessor = class {
				constructor(options) {
					this.whitespaceChars = options.preserveNewlines ? options.whitespaceCharacters.replace(/\n/g, "") : options.whitespaceCharacters;
					let whitespaceCodes = charactersToCodes(this.whitespaceChars);
					if (this.leadingWhitespaceRe = new RegExp(`^[${whitespaceCodes}]`), this.trailingWhitespaceRe = new RegExp(`[${whitespaceCodes}]$`), this.allWhitespaceOrEmptyRe = new RegExp(`^[${whitespaceCodes}]*$`), this.newlineOrNonWhitespaceRe = new RegExp(`(\\n|[^\\n${whitespaceCodes}])`, "g"), this.newlineOrNonNewlineStringRe = /* @__PURE__ */ new RegExp("(\\n|[^\\n]+)", "g"), options.preserveNewlines) {
						let wordOrNewlineRe = new RegExp(`\\n|[^\\n${whitespaceCodes}]+`, "gm");
						this.shrinkWrapAdd = function(text, inlineTextBuilder, transform = ((str) => str), noWrap = !1) {
							if (!text) return;
							let previouslyStashedSpace = inlineTextBuilder.stashedSpace, anyMatch = !1, m = wordOrNewlineRe.exec(text);
							if (m) for (anyMatch = !0, m[0] === `
` ? inlineTextBuilder.startNewLine() : previouslyStashedSpace || this.testLeadingWhitespace(text) ? inlineTextBuilder.pushWord(transform(m[0]), noWrap) : inlineTextBuilder.concatWord(transform(m[0]), noWrap); (m = wordOrNewlineRe.exec(text)) !== null;) m[0] === `
` ? inlineTextBuilder.startNewLine() : inlineTextBuilder.pushWord(transform(m[0]), noWrap);
							inlineTextBuilder.stashedSpace = previouslyStashedSpace && !anyMatch || this.testTrailingWhitespace(text);
						};
					} else {
						let wordRe = new RegExp(`[^${whitespaceCodes}]+`, "g");
						this.shrinkWrapAdd = function(text, inlineTextBuilder, transform = ((str) => str), noWrap = !1) {
							if (!text) return;
							let previouslyStashedSpace = inlineTextBuilder.stashedSpace, anyMatch = !1, m = wordRe.exec(text);
							if (m) for (anyMatch = !0, previouslyStashedSpace || this.testLeadingWhitespace(text) ? inlineTextBuilder.pushWord(transform(m[0]), noWrap) : inlineTextBuilder.concatWord(transform(m[0]), noWrap); (m = wordRe.exec(text)) !== null;) inlineTextBuilder.pushWord(transform(m[0]), noWrap);
							inlineTextBuilder.stashedSpace = previouslyStashedSpace && !anyMatch || this.testTrailingWhitespace(text);
						};
					}
				}
				addLiteral(text, inlineTextBuilder, noWrap = !0) {
					if (!text) return;
					let previouslyStashedSpace = inlineTextBuilder.stashedSpace, anyMatch = !1, m = this.newlineOrNonNewlineStringRe.exec(text);
					if (m) for (anyMatch = !0, m[0] === `
` ? inlineTextBuilder.startNewLine() : previouslyStashedSpace ? inlineTextBuilder.pushWord(m[0], noWrap) : inlineTextBuilder.concatWord(m[0], noWrap); (m = this.newlineOrNonNewlineStringRe.exec(text)) !== null;) m[0] === `
` ? inlineTextBuilder.startNewLine() : inlineTextBuilder.pushWord(m[0], noWrap);
					inlineTextBuilder.stashedSpace = previouslyStashedSpace && !anyMatch;
				}
				testLeadingWhitespace(text) {
					return this.leadingWhitespaceRe.test(text);
				}
				testTrailingWhitespace(text) {
					return this.trailingWhitespaceRe.test(text);
				}
				testContainsWords(text) {
					return !this.allWhitespaceOrEmptyRe.test(text);
				}
				countNewlinesNoWords(text) {
					this.newlineOrNonWhitespaceRe.lastIndex = 0;
					let counter = 0, match;
					for (; (match = this.newlineOrNonWhitespaceRe.exec(text)) !== null;) if (match[0] === `
`) counter++;
					else return 0;
					return counter;
				}
			}, BlockTextBuilder = class {
				constructor(options, picker, metadata = void 0) {
					this.options = options, this.picker = picker, this.metadata = metadata, this.whitespaceProcessor = new WhitespaceProcessor(options), this._stackItem = new BlockStackItem(options), this._wordTransformer = void 0;
				}
				pushWordTransform(wordTransform) {
					this._wordTransformer = new TransformerStackItem(this._wordTransformer, wordTransform);
				}
				popWordTransform() {
					if (!this._wordTransformer) return;
					let transform = this._wordTransformer.transform;
					return this._wordTransformer = this._wordTransformer.next, transform;
				}
				startNoWrap() {
					this._stackItem.isNoWrap = !0;
				}
				stopNoWrap() {
					this._stackItem.isNoWrap = !1;
				}
				_getCombinedWordTransformer() {
					let wt = this._wordTransformer ? ((str) => applyTransformer(str, this._wordTransformer)) : void 0, ce = this.options.encodeCharacters;
					return wt ? ce ? (str) => ce(wt(str)) : wt : ce;
				}
				_popStackItem() {
					let item = this._stackItem;
					return this._stackItem = item.next, item;
				}
				addLineBreak() {
					(this._stackItem instanceof BlockStackItem || this._stackItem instanceof ListItemStackItem || this._stackItem instanceof TableCellStackItem) && (this._stackItem.isPre ? this._stackItem.rawText += `
` : this._stackItem.inlineTextBuilder.startNewLine());
				}
				addWordBreakOpportunity() {
					(this._stackItem instanceof BlockStackItem || this._stackItem instanceof ListItemStackItem || this._stackItem instanceof TableCellStackItem) && (this._stackItem.inlineTextBuilder.wordBreakOpportunity = !0);
				}
				addInline(str, { noWordTransform = !1 } = {}) {
					if (this._stackItem instanceof BlockStackItem || this._stackItem instanceof ListItemStackItem || this._stackItem instanceof TableCellStackItem) {
						if (this._stackItem.isPre) {
							this._stackItem.rawText += str;
							return;
						}
						if (!(str.length === 0 || this._stackItem.stashedLineBreaks && !this.whitespaceProcessor.testContainsWords(str))) {
							if (this.options.preserveNewlines) {
								let newlinesNumber = this.whitespaceProcessor.countNewlinesNoWords(str);
								if (newlinesNumber > 0) {
									this._stackItem.inlineTextBuilder.startNewLine(newlinesNumber);
									return;
								}
							}
							this._stackItem.stashedLineBreaks && this._stackItem.inlineTextBuilder.startNewLine(this._stackItem.stashedLineBreaks), this.whitespaceProcessor.shrinkWrapAdd(str, this._stackItem.inlineTextBuilder, noWordTransform ? void 0 : this._getCombinedWordTransformer(), this._stackItem.isNoWrap), this._stackItem.stashedLineBreaks = 0;
						}
					}
				}
				addLiteral(str) {
					if ((this._stackItem instanceof BlockStackItem || this._stackItem instanceof ListItemStackItem || this._stackItem instanceof TableCellStackItem) && str.length !== 0) {
						if (this._stackItem.isPre) {
							this._stackItem.rawText += str;
							return;
						}
						this._stackItem.stashedLineBreaks && this._stackItem.inlineTextBuilder.startNewLine(this._stackItem.stashedLineBreaks), this.whitespaceProcessor.addLiteral(str, this._stackItem.inlineTextBuilder, this._stackItem.isNoWrap), this._stackItem.stashedLineBreaks = 0;
					}
				}
				openBlock({ leadingLineBreaks = 1, reservedLineLength = 0, isPre = !1 } = {}) {
					let maxLineLength = Math.max(20, this._stackItem.inlineTextBuilder.maxLineLength - reservedLineLength);
					this._stackItem = new BlockStackItem(this.options, this._stackItem, leadingLineBreaks, maxLineLength), isPre && (this._stackItem.isPre = !0);
				}
				closeBlock({ trailingLineBreaks = 1, blockTransform = void 0 } = {}) {
					let block = this._popStackItem(), blockText = blockTransform ? blockTransform(getText2(block)) : getText2(block);
					addText(this._stackItem, blockText, block.leadingLineBreaks, Math.max(block.stashedLineBreaks, trailingLineBreaks));
				}
				openList({ maxPrefixLength = 0, prefixAlign = "left", interRowLineBreaks = 1, leadingLineBreaks = 2 } = {}) {
					this._stackItem = new ListStackItem(this.options, this._stackItem, {
						interRowLineBreaks,
						leadingLineBreaks,
						maxLineLength: this._stackItem.inlineTextBuilder.maxLineLength,
						maxPrefixLength,
						prefixAlign
					});
				}
				openListItem({ prefix = "" } = {}) {
					if (!(this._stackItem instanceof ListStackItem)) throw new Error("Can't add a list item to something that is not a list! Check the formatter.");
					let list = this._stackItem, prefixLength = Math.max(prefix.length, list.maxPrefixLength), maxLineLength = Math.max(20, list.inlineTextBuilder.maxLineLength - prefixLength);
					this._stackItem = new ListItemStackItem(this.options, list, {
						prefix,
						maxLineLength,
						leadingLineBreaks: list.interRowLineBreaks
					});
				}
				closeListItem() {
					let listItem = this._popStackItem(), list = listItem.next, prefixLength = Math.max(listItem.prefix.length, list.maxPrefixLength), spacing = `
` + " ".repeat(prefixLength);
					addText(list, (list.prefixAlign === "right" ? listItem.prefix.padStart(prefixLength) : listItem.prefix.padEnd(prefixLength)) + getText2(listItem).replace(/\n/g, spacing), listItem.leadingLineBreaks, Math.max(listItem.stashedLineBreaks, list.interRowLineBreaks));
				}
				closeList({ trailingLineBreaks = 2 } = {}) {
					let list = this._popStackItem(), text = getText2(list);
					text && addText(this._stackItem, text, list.leadingLineBreaks, trailingLineBreaks);
				}
				openTable() {
					this._stackItem = new TableStackItem(this._stackItem);
				}
				openTableRow() {
					if (!(this._stackItem instanceof TableStackItem)) throw new Error("Can't add a table row to something that is not a table! Check the formatter.");
					this._stackItem = new TableRowStackItem(this._stackItem);
				}
				openTableCell({ maxColumnWidth = void 0 } = {}) {
					if (!(this._stackItem instanceof TableRowStackItem)) throw new Error("Can't add a table cell to something that is not a table row! Check the formatter.");
					this._stackItem = new TableCellStackItem(this.options, this._stackItem, maxColumnWidth);
				}
				closeTableCell({ colspan = 1, rowspan = 1 } = {}) {
					let cell = this._popStackItem(), text = trimCharacter(getText2(cell), `
`);
					cell.next.cells.push({
						colspan,
						rowspan,
						text
					});
				}
				closeTableRow() {
					let row = this._popStackItem();
					row.next.rows.push(row.cells);
				}
				closeTable({ tableToString: tableToString2, leadingLineBreaks = 2, trailingLineBreaks = 2 }) {
					let output = tableToString2(this._popStackItem().rows);
					output && addText(this._stackItem, output, leadingLineBreaks, trailingLineBreaks);
				}
				toString() {
					return getText2(this._stackItem.getRoot());
				}
			};
			function getText2(stackItem) {
				if (!(stackItem instanceof BlockStackItem || stackItem instanceof ListItemStackItem || stackItem instanceof TableCellStackItem)) throw new Error("Only blocks, list items and table cells can be requested for text contents.");
				return stackItem.inlineTextBuilder.isEmpty() ? stackItem.rawText : stackItem.rawText + stackItem.inlineTextBuilder.toString();
			}
			function addText(stackItem, text, leadingLineBreaks, trailingLineBreaks) {
				if (!(stackItem instanceof BlockStackItem || stackItem instanceof ListItemStackItem || stackItem instanceof TableCellStackItem)) throw new Error("Only blocks, list items and table cells can contain text.");
				let parentText = getText2(stackItem), lineBreaks = Math.max(stackItem.stashedLineBreaks, leadingLineBreaks);
				stackItem.inlineTextBuilder.clear(), parentText ? stackItem.rawText = parentText + `
`.repeat(lineBreaks) + text : (stackItem.rawText = text, stackItem.leadingLineBreaks = lineBreaks), stackItem.stashedLineBreaks = trailingLineBreaks;
			}
			function applyTransformer(str, transformer) {
				return transformer ? applyTransformer(transformer.transform(str), transformer.next) : str;
			}
			function compile$1(options = {}) {
				let selectorsWithoutFormat = options.selectors.filter((s) => !s.format);
				if (selectorsWithoutFormat.length) throw new Error("Following selectors have no specified format: " + selectorsWithoutFormat.map((s) => `\`${s.selector}\``).join(", "));
				let picker = new selderee.DecisionTree(options.selectors.map((s) => [s.selector, s])).build(pluginHtmlparser2.hp2Builder);
				typeof options.encodeCharacters != "function" && (options.encodeCharacters = makeReplacerFromDict(options.encodeCharacters));
				let baseSelectorsPicker = new selderee.DecisionTree(options.baseElements.selectors.map((s, i) => [s, i + 1])).build(pluginHtmlparser2.hp2Builder);
				function findBaseElements(dom) {
					return findBases(dom, options, baseSelectorsPicker);
				}
				let limitedWalk = limitedDepthRecursive(options.limits.maxDepth, recursiveWalk, function(dom, builder) {
					builder.addInline(options.limits.ellipsis || "");
				});
				return function(html, metadata = void 0) {
					return process(html, metadata, options, picker, findBaseElements, limitedWalk);
				};
			}
			function process(html, metadata, options, picker, findBaseElements, walk) {
				let maxInputLength = options.limits.maxInputLength;
				maxInputLength && html && html.length > maxInputLength && (console.warn(`Input length ${html.length} is above allowed limit of ${maxInputLength}. Truncating without ellipsis.`), html = html.substring(0, maxInputLength));
				let bases = findBaseElements(htmlparser2.parseDocument(html, { decodeEntities: options.decodeEntities }).children), builder = new BlockTextBuilder(options, picker, metadata);
				return walk(bases, builder), builder.toString();
			}
			function findBases(dom, options, baseSelectorsPicker) {
				let results = [];
				function recursiveWalk2(walk, dom2) {
					dom2 = dom2.slice(0, options.limits.maxChildNodes);
					for (let elem of dom2) {
						if (elem.type !== "tag") continue;
						let pickedSelectorIndex = baseSelectorsPicker.pick1(elem);
						if (pickedSelectorIndex > 0 ? results.push({
							selectorIndex: pickedSelectorIndex,
							element: elem
						}) : elem.children && walk(elem.children), results.length >= options.limits.maxBaseElements) return;
					}
				}
				return limitedDepthRecursive(options.limits.maxDepth, recursiveWalk2)(dom), options.baseElements.orderBy !== "occurrence" && results.sort((a, b) => a.selectorIndex - b.selectorIndex), options.baseElements.returnDomByDefault && results.length === 0 ? dom : results.map((x) => x.element);
			}
			function recursiveWalk(walk, dom, builder) {
				if (!dom) return;
				let options = builder.options;
				dom.length > options.limits.maxChildNodes && (dom = dom.slice(0, options.limits.maxChildNodes), dom.push({
					data: options.limits.ellipsis,
					type: "text"
				}));
				for (let elem of dom) switch (elem.type) {
					case "text":
						builder.addInline(elem.data);
						break;
					case "tag": {
						let tagDefinition = builder.picker.pick1(elem), format = options.formatters[tagDefinition.format];
						format(elem, walk, builder, tagDefinition.options || {});
						break;
					}
				}
			}
			function makeReplacerFromDict(dict) {
				if (!dict || Object.keys(dict).length === 0) return;
				let entries = Object.entries(dict).filter(([, v]) => v !== !1), regex = new RegExp(entries.map(([c]) => `(${unicodeEscape([...c][0])})`).join("|"), "g"), values = entries.map(([, v]) => v), replacer = (m, ...cgs) => values[cgs.findIndex((cg) => cg)];
				return (str) => str.replace(regex, replacer);
			}
			function formatSkip(elem, walk, builder, formatOptions) {}
			function formatInlineString(elem, walk, builder, formatOptions) {
				builder.addLiteral(formatOptions.string || "");
			}
			function formatBlockString(elem, walk, builder, formatOptions) {
				builder.openBlock({ leadingLineBreaks: formatOptions.leadingLineBreaks || 2 }), builder.addLiteral(formatOptions.string || ""), builder.closeBlock({ trailingLineBreaks: formatOptions.trailingLineBreaks || 2 });
			}
			function formatInline(elem, walk, builder, formatOptions) {
				walk(elem.children, builder);
			}
			function formatBlock$1(elem, walk, builder, formatOptions) {
				builder.openBlock({ leadingLineBreaks: formatOptions.leadingLineBreaks || 2 }), walk(elem.children, builder), builder.closeBlock({ trailingLineBreaks: formatOptions.trailingLineBreaks || 2 });
			}
			function renderOpenTag(elem) {
				let attrs = elem.attribs && elem.attribs.length ? " " + Object.entries(elem.attribs).map(([k, v]) => v === "" ? k : `${k}=${v.replace(/"/g, "&quot;")}`).join(" ") : "";
				return `<${elem.name}${attrs}>`;
			}
			function renderCloseTag(elem) {
				return `</${elem.name}>`;
			}
			function formatInlineTag(elem, walk, builder, formatOptions) {
				builder.startNoWrap(), builder.addLiteral(renderOpenTag(elem)), builder.stopNoWrap(), walk(elem.children, builder), builder.startNoWrap(), builder.addLiteral(renderCloseTag(elem)), builder.stopNoWrap();
			}
			function formatBlockTag(elem, walk, builder, formatOptions) {
				builder.openBlock({ leadingLineBreaks: formatOptions.leadingLineBreaks || 2 }), builder.startNoWrap(), builder.addLiteral(renderOpenTag(elem)), builder.stopNoWrap(), walk(elem.children, builder), builder.startNoWrap(), builder.addLiteral(renderCloseTag(elem)), builder.stopNoWrap(), builder.closeBlock({ trailingLineBreaks: formatOptions.trailingLineBreaks || 2 });
			}
			function formatInlineHtml(elem, walk, builder, formatOptions) {
				builder.startNoWrap(), builder.addLiteral(domSerializer.render(elem, { decodeEntities: builder.options.decodeEntities })), builder.stopNoWrap();
			}
			function formatBlockHtml(elem, walk, builder, formatOptions) {
				builder.openBlock({ leadingLineBreaks: formatOptions.leadingLineBreaks || 2 }), builder.startNoWrap(), builder.addLiteral(domSerializer.render(elem, { decodeEntities: builder.options.decodeEntities })), builder.stopNoWrap(), builder.closeBlock({ trailingLineBreaks: formatOptions.trailingLineBreaks || 2 });
			}
			function formatInlineSurround(elem, walk, builder, formatOptions) {
				builder.addLiteral(formatOptions.prefix || ""), walk(elem.children, builder), builder.addLiteral(formatOptions.suffix || "");
			}
			var genericFormatters = Object.freeze({
				__proto__: null,
				block: formatBlock$1,
				blockHtml: formatBlockHtml,
				blockString: formatBlockString,
				blockTag: formatBlockTag,
				inline: formatInline,
				inlineHtml: formatInlineHtml,
				inlineString: formatInlineString,
				inlineSurround: formatInlineSurround,
				inlineTag: formatInlineTag,
				skip: formatSkip
			}), mergeArraysOverwrite = (values) => {
				let lastValue = values[values.length - 1];
				return Array.isArray(lastValue) ? [...lastValue] : [];
			}, deepMergeWithOverwriteArrays = deepmergeTs.deepmergeCustom({
				filterValues: !1,
				mergeArrays: mergeArraysOverwrite
			}), deepMergeWithOptionsComposeRules = deepmergeTs.deepmergeCustom({
				filterValues: !1,
				mergeArrays: (values, utils, meta) => {
					let keyPath = meta?.keyPath ? meta.keyPath : [];
					return keyPath.length === 1 && keyPath[0] === "selectors" ? values.flatMap((value) => value) : mergeArraysOverwrite(values);
				},
				metaDataUpdater: (previousMeta, metaMeta) => previousMeta === void 0 ? metaMeta.key === void 0 ? { keyPath: [] } : { keyPath: [metaMeta.key] } : metaMeta.key === void 0 ? previousMeta : { keyPath: [...previousMeta.keyPath, metaMeta.key] }
			});
			function mergeDuplicatesPreferLast(items, getKey) {
				let map = /* @__PURE__ */ new Map();
				for (let i = items.length; i-- > 0;) {
					let item = items[i], key = getKey(item);
					map.set(key, map.has(key) ? deepMergeWithOverwriteArrays(item, map.get(key)) : item);
				}
				return [...map.values()].reverse();
			}
			function composeOptions({ defaultOptions, userOptions = {}, genericFormatters: genericFormatters2, packageFormatters, handleMergedOptions }) {
				let options = deepMergeWithOptionsComposeRules(defaultOptions, userOptions);
				return options.formatters = Object.assign({}, genericFormatters2, packageFormatters, options.formatters), options.selectors = mergeDuplicatesPreferLast(options.selectors, ((s) => s.selector)), handleMergedOptions && handleMergedOptions(options), options;
			}
			function getRow(matrix, j) {
				return matrix[j] || (matrix[j] = []), matrix[j];
			}
			function findFirstVacantIndex(row, x = 0) {
				for (; row[x];) x++;
				return x;
			}
			function transposeInPlace(matrix, maxSize) {
				for (let i = 0; i < maxSize; i++) {
					let rowI = getRow(matrix, i);
					for (let j = 0; j < i; j++) {
						let rowJ = getRow(matrix, j);
						if (rowI[j] || rowJ[i]) {
							let temp = rowI[j];
							rowI[j] = rowJ[i], rowJ[i] = temp;
						}
					}
				}
			}
			function putCellIntoLayout(cell, layout, baseRow, baseCol) {
				for (let r = 0; r < cell.rowspan; r++) {
					let layoutRow = getRow(layout, baseRow + r);
					for (let c = 0; c < cell.colspan; c++) layoutRow[baseCol + c] = cell;
				}
			}
			function getOrInitOffset(offsets, index) {
				return offsets[index] === void 0 && (offsets[index] = index === 0 ? 0 : 1 + getOrInitOffset(offsets, index - 1)), offsets[index];
			}
			function updateOffset(offsets, base, span, value) {
				offsets[base + span] = Math.max(getOrInitOffset(offsets, base + span), getOrInitOffset(offsets, base) + value);
			}
			function tableToString(tableRows, rowSpacing, colSpacing) {
				let layout = [], colNumber = 0, rowNumber = tableRows.length, rowOffsets = [0];
				for (let j = 0; j < rowNumber; j++) {
					let layoutRow = getRow(layout, j), cells = tableRows[j], x = 0;
					for (let i = 0; i < cells.length; i++) {
						let cell = cells[i];
						x = findFirstVacantIndex(layoutRow, x), putCellIntoLayout(cell, layout, j, x), x += cell.colspan, cell.lines = cell.text.split(`
`);
						let cellHeight = cell.lines.length;
						updateOffset(rowOffsets, j, cell.rowspan, cellHeight + rowSpacing);
					}
					colNumber = layoutRow.length > colNumber ? layoutRow.length : colNumber;
				}
				transposeInPlace(layout, rowNumber > colNumber ? rowNumber : colNumber);
				let outputLines = [], colOffsets = [0];
				for (let x = 0; x < colNumber; x++) {
					let y = 0, cell, rowsInThisColumn = Math.min(rowNumber, layout[x].length);
					for (; y < rowsInThisColumn;) if (cell = layout[x][y], cell) {
						if (!cell.rendered) {
							let cellWidth = 0;
							for (let j = 0; j < cell.lines.length; j++) {
								let line = cell.lines[j], lineOffset = rowOffsets[y] + j;
								outputLines[lineOffset] = (outputLines[lineOffset] || "").padEnd(colOffsets[x]) + line, cellWidth = line.length > cellWidth ? line.length : cellWidth;
							}
							updateOffset(colOffsets, x, cell.colspan, cellWidth + colSpacing), cell.rendered = !0;
						}
						y += cell.rowspan;
					} else {
						let lineOffset = rowOffsets[y];
						outputLines[lineOffset] = outputLines[lineOffset] || "", y++;
					}
				}
				return outputLines.join(`
`);
			}
			function formatLineBreak(elem, walk, builder, formatOptions) {
				builder.addLineBreak();
			}
			function formatWbr(elem, walk, builder, formatOptions) {
				builder.addWordBreakOpportunity();
			}
			function formatHorizontalLine(elem, walk, builder, formatOptions) {
				builder.openBlock({ leadingLineBreaks: formatOptions.leadingLineBreaks || 2 }), builder.addInline("-".repeat(formatOptions.length || builder.options.wordwrap || 40)), builder.closeBlock({ trailingLineBreaks: formatOptions.trailingLineBreaks || 2 });
			}
			function formatParagraph(elem, walk, builder, formatOptions) {
				builder.openBlock({ leadingLineBreaks: formatOptions.leadingLineBreaks || 2 }), walk(elem.children, builder), builder.closeBlock({ trailingLineBreaks: formatOptions.trailingLineBreaks || 2 });
			}
			function formatPre(elem, walk, builder, formatOptions) {
				builder.openBlock({
					isPre: !0,
					leadingLineBreaks: formatOptions.leadingLineBreaks || 2
				}), walk(elem.children, builder), builder.closeBlock({ trailingLineBreaks: formatOptions.trailingLineBreaks || 2 });
			}
			function formatHeading(elem, walk, builder, formatOptions) {
				builder.openBlock({ leadingLineBreaks: formatOptions.leadingLineBreaks || 2 }), formatOptions.uppercase !== !1 ? (builder.pushWordTransform((str) => str.toUpperCase()), walk(elem.children, builder), builder.popWordTransform()) : walk(elem.children, builder), builder.closeBlock({ trailingLineBreaks: formatOptions.trailingLineBreaks || 2 });
			}
			function formatBlockquote(elem, walk, builder, formatOptions) {
				builder.openBlock({
					leadingLineBreaks: formatOptions.leadingLineBreaks || 2,
					reservedLineLength: 2
				}), walk(elem.children, builder), builder.closeBlock({
					trailingLineBreaks: formatOptions.trailingLineBreaks || 2,
					blockTransform: (str) => (formatOptions.trimEmptyLines !== !1 ? trimCharacter(str, `
`) : str).split(`
`).map((line) => "> " + line).join(`
`)
				});
			}
			function withBrackets(str, brackets) {
				if (!brackets) return str;
				let lbr = typeof brackets[0] == "string" ? brackets[0] : "[", rbr = typeof brackets[1] == "string" ? brackets[1] : "]";
				return lbr + str + rbr;
			}
			function pathRewrite(path, rewriter, baseUrl, metadata, elem) {
				let modifiedPath = typeof rewriter == "function" ? rewriter(path, metadata, elem) : path;
				return modifiedPath[0] === "/" && baseUrl ? trimCharacterEnd(baseUrl, "/") + modifiedPath : modifiedPath;
			}
			function formatImage(elem, walk, builder, formatOptions) {
				let attribs = elem.attribs || {}, alt = attribs.alt ? attribs.alt : "", src = attribs.src ? pathRewrite(attribs.src, formatOptions.pathRewrite, formatOptions.baseUrl, builder.metadata, elem) : "", text = src ? alt ? alt + " " + withBrackets(src, formatOptions.linkBrackets) : withBrackets(src, formatOptions.linkBrackets) : alt;
				builder.addInline(text, { noWordTransform: !0 });
			}
			function formatAnchor(elem, walk, builder, formatOptions) {
				function getHref() {
					if (formatOptions.ignoreHref || !elem.attribs || !elem.attribs.href) return "";
					let href2 = elem.attribs.href.replace(/^mailto:/, "");
					return formatOptions.noAnchorUrl && href2[0] === "#" ? "" : (href2 = pathRewrite(href2, formatOptions.pathRewrite, formatOptions.baseUrl, builder.metadata, elem), href2);
				}
				let href = getHref();
				if (!href) walk(elem.children, builder);
				else {
					let text = "";
					builder.pushWordTransform((str) => (str && (text += str), str)), walk(elem.children, builder), builder.popWordTransform(), formatOptions.hideLinkHrefIfSameAsText && href === text || builder.addInline(text ? " " + withBrackets(href, formatOptions.linkBrackets) : href, { noWordTransform: !0 });
				}
			}
			function formatList(elem, walk, builder, formatOptions, nextPrefixCallback) {
				let isNestedList = get(elem, ["parent", "name"]) === "li", maxPrefixLength = 0, listItems = (elem.children || []).filter((child) => child.type !== "text" || !/^\s*$/.test(child.data)).map(function(child) {
					if (child.name !== "li") return {
						node: child,
						prefix: ""
					};
					let prefix = isNestedList ? nextPrefixCallback().trimStart() : nextPrefixCallback();
					return prefix.length > maxPrefixLength && (maxPrefixLength = prefix.length), {
						node: child,
						prefix
					};
				});
				if (listItems.length) {
					builder.openList({
						interRowLineBreaks: 1,
						leadingLineBreaks: isNestedList ? 1 : formatOptions.leadingLineBreaks || 2,
						maxPrefixLength,
						prefixAlign: "left"
					});
					for (let { node, prefix } of listItems) builder.openListItem({ prefix }), walk([node], builder), builder.closeListItem();
					builder.closeList({ trailingLineBreaks: isNestedList ? 1 : formatOptions.trailingLineBreaks || 2 });
				}
			}
			function formatUnorderedList(elem, walk, builder, formatOptions) {
				let prefix = formatOptions.itemPrefix || " * ";
				return formatList(elem, walk, builder, formatOptions, () => prefix);
			}
			function formatOrderedList(elem, walk, builder, formatOptions) {
				let nextIndex = Number(elem.attribs.start || "1"), indexFunction = getOrderedListIndexFunction(elem.attribs.type);
				return formatList(elem, walk, builder, formatOptions, () => " " + indexFunction(nextIndex++) + ". ");
			}
			function getOrderedListIndexFunction(olType = "1") {
				switch (olType) {
					case "a": return (i) => numberToLetterSequence(i, "a");
					case "A": return (i) => numberToLetterSequence(i, "A");
					case "i": return (i) => numberToRoman(i).toLowerCase();
					case "I": return (i) => numberToRoman(i);
					default: return (i) => i.toString();
				}
			}
			function splitClassesAndIds(selectors) {
				let classes = [], ids = [];
				for (let selector of selectors) selector.startsWith(".") ? classes.push(selector.substring(1)) : selector.startsWith("#") && ids.push(selector.substring(1));
				return {
					classes,
					ids
				};
			}
			function isDataTable(attr, tables) {
				if (tables === !0) return !0;
				if (!attr) return !1;
				let { classes, ids } = splitClassesAndIds(tables), attrClasses = (attr.class || "").split(" "), attrIds = (attr.id || "").split(" ");
				return attrClasses.some((x) => classes.includes(x)) || attrIds.some((x) => ids.includes(x));
			}
			function formatTable(elem, walk, builder, formatOptions) {
				return isDataTable(elem.attribs, builder.options.tables) ? formatDataTable(elem, walk, builder, formatOptions) : formatBlock(elem, walk, builder, formatOptions);
			}
			function formatBlock(elem, walk, builder, formatOptions) {
				builder.openBlock({ leadingLineBreaks: formatOptions.leadingLineBreaks }), walk(elem.children, builder), builder.closeBlock({ trailingLineBreaks: formatOptions.trailingLineBreaks });
			}
			function formatDataTable(elem, walk, builder, formatOptions) {
				builder.openTable(), elem.children.forEach(walkTable), builder.closeTable({
					tableToString: (rows) => tableToString(rows, formatOptions.rowSpacing ?? 0, formatOptions.colSpacing ?? 3),
					leadingLineBreaks: formatOptions.leadingLineBreaks,
					trailingLineBreaks: formatOptions.trailingLineBreaks
				});
				function formatCell(cellNode) {
					let colspan = +get(cellNode, ["attribs", "colspan"]) || 1, rowspan = +get(cellNode, ["attribs", "rowspan"]) || 1;
					builder.openTableCell({ maxColumnWidth: formatOptions.maxColumnWidth }), walk(cellNode.children, builder), builder.closeTableCell({
						colspan,
						rowspan
					});
				}
				function walkTable(elem2) {
					if (elem2.type !== "tag") return;
					let formatHeaderCell = formatOptions.uppercaseHeaderCells !== !1 ? (cellNode) => {
						builder.pushWordTransform((str) => str.toUpperCase()), formatCell(cellNode), builder.popWordTransform();
					} : formatCell;
					switch (elem2.name) {
						case "thead":
						case "tbody":
						case "tfoot":
						case "center":
							elem2.children.forEach(walkTable);
							return;
						case "tr":
							builder.openTableRow();
							for (let childOfTr of elem2.children) if (childOfTr.type === "tag") switch (childOfTr.name) {
								case "th":
									formatHeaderCell(childOfTr);
									break;
								case "td":
									formatCell(childOfTr);
									break;
							}
							builder.closeTableRow();
							break;
					}
				}
			}
			var textFormatters = Object.freeze({
				__proto__: null,
				anchor: formatAnchor,
				blockquote: formatBlockquote,
				dataTable: formatDataTable,
				heading: formatHeading,
				horizontalLine: formatHorizontalLine,
				image: formatImage,
				lineBreak: formatLineBreak,
				orderedList: formatOrderedList,
				paragraph: formatParagraph,
				pre: formatPre,
				table: formatTable,
				unorderedList: formatUnorderedList,
				wbr: formatWbr
			}), DEFAULT_OPTIONS = {
				baseElements: {
					selectors: ["body"],
					orderBy: "selectors",
					returnDomByDefault: !0
				},
				decodeEntities: !0,
				encodeCharacters: {},
				formatters: {},
				limits: {
					ellipsis: "...",
					maxBaseElements: void 0,
					maxChildNodes: void 0,
					maxDepth: void 0,
					maxInputLength: 1 << 24
				},
				longWordSplit: {
					forceWrapOnLimit: !1,
					wrapCharacters: []
				},
				preserveNewlines: !1,
				selectors: [
					{
						selector: "*",
						format: "inline"
					},
					{
						selector: "a",
						format: "anchor",
						options: {
							baseUrl: null,
							hideLinkHrefIfSameAsText: !1,
							ignoreHref: !1,
							linkBrackets: ["[", "]"],
							noAnchorUrl: !0
						}
					},
					{
						selector: "article",
						format: "block",
						options: {
							leadingLineBreaks: 1,
							trailingLineBreaks: 1
						}
					},
					{
						selector: "aside",
						format: "block",
						options: {
							leadingLineBreaks: 1,
							trailingLineBreaks: 1
						}
					},
					{
						selector: "blockquote",
						format: "blockquote",
						options: {
							leadingLineBreaks: 2,
							trailingLineBreaks: 2,
							trimEmptyLines: !0
						}
					},
					{
						selector: "br",
						format: "lineBreak"
					},
					{
						selector: "div",
						format: "block",
						options: {
							leadingLineBreaks: 1,
							trailingLineBreaks: 1
						}
					},
					{
						selector: "footer",
						format: "block",
						options: {
							leadingLineBreaks: 1,
							trailingLineBreaks: 1
						}
					},
					{
						selector: "form",
						format: "block",
						options: {
							leadingLineBreaks: 1,
							trailingLineBreaks: 1
						}
					},
					{
						selector: "h1",
						format: "heading",
						options: {
							leadingLineBreaks: 3,
							trailingLineBreaks: 2,
							uppercase: !0
						}
					},
					{
						selector: "h2",
						format: "heading",
						options: {
							leadingLineBreaks: 3,
							trailingLineBreaks: 2,
							uppercase: !0
						}
					},
					{
						selector: "h3",
						format: "heading",
						options: {
							leadingLineBreaks: 3,
							trailingLineBreaks: 2,
							uppercase: !0
						}
					},
					{
						selector: "h4",
						format: "heading",
						options: {
							leadingLineBreaks: 2,
							trailingLineBreaks: 2,
							uppercase: !0
						}
					},
					{
						selector: "h5",
						format: "heading",
						options: {
							leadingLineBreaks: 2,
							trailingLineBreaks: 2,
							uppercase: !0
						}
					},
					{
						selector: "h6",
						format: "heading",
						options: {
							leadingLineBreaks: 2,
							trailingLineBreaks: 2,
							uppercase: !0
						}
					},
					{
						selector: "header",
						format: "block",
						options: {
							leadingLineBreaks: 1,
							trailingLineBreaks: 1
						}
					},
					{
						selector: "hr",
						format: "horizontalLine",
						options: {
							leadingLineBreaks: 2,
							length: void 0,
							trailingLineBreaks: 2
						}
					},
					{
						selector: "img",
						format: "image",
						options: {
							baseUrl: null,
							linkBrackets: ["[", "]"]
						}
					},
					{
						selector: "main",
						format: "block",
						options: {
							leadingLineBreaks: 1,
							trailingLineBreaks: 1
						}
					},
					{
						selector: "nav",
						format: "block",
						options: {
							leadingLineBreaks: 1,
							trailingLineBreaks: 1
						}
					},
					{
						selector: "ol",
						format: "orderedList",
						options: {
							leadingLineBreaks: 2,
							trailingLineBreaks: 2
						}
					},
					{
						selector: "p",
						format: "paragraph",
						options: {
							leadingLineBreaks: 2,
							trailingLineBreaks: 2
						}
					},
					{
						selector: "pre",
						format: "pre",
						options: {
							leadingLineBreaks: 2,
							trailingLineBreaks: 2
						}
					},
					{
						selector: "section",
						format: "block",
						options: {
							leadingLineBreaks: 1,
							trailingLineBreaks: 1
						}
					},
					{
						selector: "table",
						format: "table",
						options: {
							colSpacing: 3,
							leadingLineBreaks: 2,
							maxColumnWidth: 60,
							rowSpacing: 0,
							trailingLineBreaks: 2,
							uppercaseHeaderCells: !0
						}
					},
					{
						selector: "ul",
						format: "unorderedList",
						options: {
							itemPrefix: " * ",
							leadingLineBreaks: 2,
							trailingLineBreaks: 2
						}
					},
					{
						selector: "wbr",
						format: "wbr"
					}
				],
				tables: [],
				whitespaceCharacters: ` 	\r
\f\u200B`,
				wordwrap: 80
			};
			function compile(options = {}) {
				return options = composeOptions({
					defaultOptions: DEFAULT_OPTIONS,
					genericFormatters,
					handleMergedOptions: handleDeprecatedOptions,
					packageFormatters: textFormatters,
					userOptions: options
				}), compile$1(options);
			}
			function convert(html, options = {}, metadata = void 0) {
				return compile(options)(html, metadata);
			}
			function handleDeprecatedOptions(options) {
				if (options.tags) {
					let tagDefinitions = Object.entries(options.tags).map(([selector, definition]) => ({
						...definition,
						selector: selector || "*"
					}));
					options.selectors.push(...tagDefinitions), options.selectors = mergeDuplicatesPreferLast(options.selectors, ((s) => s.selector));
				}
				function set(obj, path, value) {
					let valueKey = path.pop();
					for (let key of path) {
						let nested = obj[key];
						nested || (nested = {}, obj[key] = nested), obj = nested;
					}
					obj[valueKey] = value;
				}
				if (options.baseElement) {
					let baseElement = options.baseElement;
					set(options, ["baseElements", "selectors"], Array.isArray(baseElement) ? baseElement : [baseElement]);
				}
				options.returnDomByDefault !== void 0 && set(options, ["baseElements", "returnDomByDefault"], options.returnDomByDefault);
				for (let definition of options.selectors) definition.format === "anchor" && get(definition, ["options", "noLinkBrackets"]) && set(definition, ["options", "linkBrackets"], !1);
			}
			exports2.compile = compile;
			exports2.convert = convert;
			exports2.htmlToText = convert;
		} })().htmlToText,
		HtmlParser: require_commonjs().Parser
	};
}));
//#endregion
//#region node_modules/mailparser/dist/esm/html.cjs
var require_html = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_html$1();
}));
//#endregion
//#region node_modules/tlds/index.json
var tlds_exports = /* @__PURE__ */ __exportAll({ default: () => tlds_default });
var tlds_default;
var init_tlds = __esmMin((() => {
	tlds_default = /*#__PURE__*/ JSON.parse("[\"aaa\",\"aarp\",\"abb\",\"abbott\",\"abbvie\",\"abc\",\"able\",\"abogado\",\"abudhabi\",\"ac\",\"academy\",\"accenture\",\"accountant\",\"accountants\",\"aco\",\"actor\",\"ad\",\"ads\",\"adult\",\"ae\",\"aeg\",\"aero\",\"aetna\",\"af\",\"afl\",\"africa\",\"ag\",\"agakhan\",\"agency\",\"ai\",\"aig\",\"airbus\",\"airforce\",\"airtel\",\"akdn\",\"al\",\"alibaba\",\"alipay\",\"allfinanz\",\"allstate\",\"ally\",\"alsace\",\"alstom\",\"am\",\"amazon\",\"americanexpress\",\"americanfamily\",\"amex\",\"amfam\",\"amica\",\"amsterdam\",\"analytics\",\"android\",\"anquan\",\"anz\",\"ao\",\"aol\",\"apartments\",\"app\",\"apple\",\"aq\",\"aquarelle\",\"ar\",\"arab\",\"aramco\",\"archi\",\"army\",\"arpa\",\"art\",\"arte\",\"as\",\"asda\",\"asia\",\"associates\",\"at\",\"athleta\",\"attorney\",\"au\",\"auction\",\"audi\",\"audible\",\"audio\",\"auspost\",\"author\",\"auto\",\"autos\",\"aw\",\"aws\",\"ax\",\"axa\",\"az\",\"azure\",\"ba\",\"baby\",\"baidu\",\"banamex\",\"band\",\"bank\",\"bar\",\"barcelona\",\"barclaycard\",\"barclays\",\"barefoot\",\"bargains\",\"baseball\",\"basketball\",\"bauhaus\",\"bayern\",\"bb\",\"bbc\",\"bbt\",\"bbva\",\"bcg\",\"bcn\",\"bd\",\"be\",\"beats\",\"beauty\",\"beer\",\"berlin\",\"best\",\"bestbuy\",\"bet\",\"bf\",\"bg\",\"bh\",\"bharti\",\"bi\",\"bible\",\"bid\",\"bike\",\"bing\",\"bingo\",\"bio\",\"biz\",\"bj\",\"black\",\"blackfriday\",\"blockbuster\",\"blog\",\"bloomberg\",\"blue\",\"bm\",\"bms\",\"bmw\",\"bn\",\"bnpparibas\",\"bo\",\"boats\",\"boehringer\",\"bofa\",\"bom\",\"bond\",\"boo\",\"book\",\"booking\",\"bosch\",\"bostik\",\"boston\",\"bot\",\"boutique\",\"box\",\"br\",\"bradesco\",\"bridgestone\",\"broadway\",\"broker\",\"brother\",\"brussels\",\"bs\",\"bt\",\"build\",\"builders\",\"business\",\"buy\",\"buzz\",\"bv\",\"bw\",\"by\",\"bz\",\"bzh\",\"ca\",\"cab\",\"cafe\",\"cal\",\"call\",\"calvinklein\",\"cam\",\"camera\",\"camp\",\"canon\",\"capetown\",\"capital\",\"capitalone\",\"car\",\"caravan\",\"cards\",\"care\",\"career\",\"careers\",\"cars\",\"casa\",\"case\",\"cash\",\"casino\",\"cat\",\"catering\",\"catholic\",\"cba\",\"cbn\",\"cbre\",\"cc\",\"cd\",\"center\",\"ceo\",\"cern\",\"cf\",\"cfa\",\"cfd\",\"cg\",\"ch\",\"chanel\",\"channel\",\"charity\",\"chase\",\"chat\",\"cheap\",\"chintai\",\"christmas\",\"chrome\",\"church\",\"ci\",\"cipriani\",\"circle\",\"cisco\",\"citadel\",\"citi\",\"citic\",\"city\",\"ck\",\"cl\",\"claims\",\"cleaning\",\"click\",\"clinic\",\"clinique\",\"clothing\",\"cloud\",\"club\",\"clubmed\",\"cm\",\"cn\",\"co\",\"coach\",\"codes\",\"coffee\",\"college\",\"cologne\",\"com\",\"commbank\",\"community\",\"company\",\"compare\",\"computer\",\"comsec\",\"condos\",\"construction\",\"consulting\",\"contact\",\"contractors\",\"cooking\",\"cool\",\"coop\",\"corsica\",\"country\",\"coupon\",\"coupons\",\"courses\",\"cpa\",\"cr\",\"credit\",\"creditcard\",\"creditunion\",\"cricket\",\"crown\",\"crs\",\"cruise\",\"cruises\",\"cu\",\"cuisinella\",\"cv\",\"cw\",\"cx\",\"cy\",\"cymru\",\"cyou\",\"cz\",\"dad\",\"dance\",\"data\",\"date\",\"dating\",\"datsun\",\"day\",\"dclk\",\"dds\",\"de\",\"deal\",\"dealer\",\"deals\",\"degree\",\"delivery\",\"dell\",\"deloitte\",\"delta\",\"democrat\",\"dental\",\"dentist\",\"desi\",\"design\",\"dev\",\"dhl\",\"diamonds\",\"diet\",\"digital\",\"direct\",\"directory\",\"discount\",\"discover\",\"dish\",\"diy\",\"dj\",\"dk\",\"dm\",\"dnp\",\"do\",\"docs\",\"doctor\",\"dog\",\"domains\",\"dot\",\"download\",\"drive\",\"dtv\",\"dubai\",\"dupont\",\"durban\",\"dvag\",\"dvr\",\"dz\",\"earth\",\"eat\",\"ec\",\"eco\",\"edeka\",\"edu\",\"education\",\"ee\",\"eg\",\"email\",\"emerck\",\"energy\",\"engineer\",\"engineering\",\"enterprises\",\"epson\",\"equipment\",\"er\",\"ericsson\",\"erni\",\"es\",\"esq\",\"estate\",\"et\",\"eu\",\"eurovision\",\"eus\",\"events\",\"exchange\",\"expert\",\"exposed\",\"express\",\"extraspace\",\"fage\",\"fail\",\"fairwinds\",\"faith\",\"family\",\"fan\",\"fans\",\"farm\",\"farmers\",\"fashion\",\"fast\",\"fedex\",\"feedback\",\"ferrari\",\"ferrero\",\"fi\",\"fidelity\",\"fido\",\"film\",\"final\",\"finance\",\"financial\",\"fire\",\"firestone\",\"firmdale\",\"fish\",\"fishing\",\"fit\",\"fitness\",\"fj\",\"fk\",\"flickr\",\"flights\",\"flir\",\"florist\",\"flowers\",\"fly\",\"fm\",\"fo\",\"foo\",\"food\",\"football\",\"ford\",\"forex\",\"forsale\",\"forum\",\"foundation\",\"fox\",\"fr\",\"free\",\"fresenius\",\"frl\",\"frogans\",\"frontier\",\"ftr\",\"fujitsu\",\"fun\",\"fund\",\"furniture\",\"futbol\",\"fyi\",\"ga\",\"gal\",\"gallery\",\"gallo\",\"gallup\",\"game\",\"games\",\"gap\",\"garden\",\"gay\",\"gb\",\"gbiz\",\"gd\",\"gdn\",\"ge\",\"gea\",\"gent\",\"genting\",\"george\",\"gf\",\"gg\",\"ggee\",\"gh\",\"gi\",\"gift\",\"gifts\",\"gives\",\"giving\",\"gl\",\"glass\",\"gle\",\"global\",\"globo\",\"gm\",\"gmail\",\"gmbh\",\"gmo\",\"gmx\",\"gn\",\"godaddy\",\"gold\",\"goldpoint\",\"golf\",\"goo\",\"goodyear\",\"goog\",\"google\",\"gop\",\"got\",\"gov\",\"gp\",\"gq\",\"gr\",\"grainger\",\"graphics\",\"gratis\",\"green\",\"gripe\",\"grocery\",\"group\",\"gs\",\"gt\",\"gu\",\"gucci\",\"guge\",\"guide\",\"guitars\",\"guru\",\"gw\",\"gy\",\"hair\",\"hamburg\",\"hangout\",\"haus\",\"hbo\",\"hdfc\",\"hdfcbank\",\"health\",\"healthcare\",\"help\",\"helsinki\",\"here\",\"hermes\",\"hiphop\",\"hisamitsu\",\"hitachi\",\"hiv\",\"hk\",\"hkt\",\"hm\",\"hn\",\"hockey\",\"holdings\",\"holiday\",\"homedepot\",\"homegoods\",\"homes\",\"homesense\",\"honda\",\"horse\",\"hospital\",\"host\",\"hosting\",\"hot\",\"hotels\",\"hotmail\",\"house\",\"how\",\"hr\",\"hsbc\",\"ht\",\"hu\",\"hughes\",\"hyatt\",\"hyundai\",\"ibm\",\"icbc\",\"ice\",\"icu\",\"id\",\"ie\",\"ieee\",\"ifm\",\"ikano\",\"il\",\"im\",\"imamat\",\"imdb\",\"immo\",\"immobilien\",\"in\",\"inc\",\"industries\",\"infiniti\",\"info\",\"ing\",\"ink\",\"institute\",\"insurance\",\"insure\",\"int\",\"international\",\"intuit\",\"investments\",\"io\",\"ipiranga\",\"iq\",\"ir\",\"irish\",\"is\",\"ismaili\",\"ist\",\"istanbul\",\"it\",\"itau\",\"itv\",\"jaguar\",\"java\",\"jcb\",\"je\",\"jeep\",\"jetzt\",\"jewelry\",\"jio\",\"jll\",\"jm\",\"jmp\",\"jnj\",\"jo\",\"jobs\",\"joburg\",\"jot\",\"joy\",\"jp\",\"jpmorgan\",\"jprs\",\"juegos\",\"juniper\",\"kaufen\",\"kddi\",\"ke\",\"kerryhotels\",\"kerryproperties\",\"kfh\",\"kg\",\"kh\",\"ki\",\"kia\",\"kids\",\"kim\",\"kindle\",\"kitchen\",\"kiwi\",\"km\",\"kn\",\"koeln\",\"komatsu\",\"kosher\",\"kp\",\"kpmg\",\"kpn\",\"kr\",\"krd\",\"kred\",\"kuokgroup\",\"kw\",\"ky\",\"kyoto\",\"kz\",\"la\",\"lacaixa\",\"lamborghini\",\"lamer\",\"land\",\"landrover\",\"lanxess\",\"lasalle\",\"lat\",\"latino\",\"latrobe\",\"law\",\"lawyer\",\"lb\",\"lc\",\"lds\",\"lease\",\"leclerc\",\"lefrak\",\"legal\",\"lego\",\"lexus\",\"lgbt\",\"li\",\"lidl\",\"life\",\"lifeinsurance\",\"lifestyle\",\"lighting\",\"like\",\"lilly\",\"limited\",\"limo\",\"lincoln\",\"link\",\"live\",\"living\",\"lk\",\"llc\",\"llp\",\"loan\",\"loans\",\"locker\",\"locus\",\"lol\",\"london\",\"lotte\",\"lotto\",\"love\",\"lpl\",\"lplfinancial\",\"lr\",\"ls\",\"lt\",\"ltd\",\"ltda\",\"lu\",\"lundbeck\",\"luxe\",\"luxury\",\"lv\",\"ly\",\"ma\",\"madrid\",\"maif\",\"maison\",\"makeup\",\"man\",\"management\",\"mango\",\"map\",\"market\",\"marketing\",\"markets\",\"marriott\",\"marshalls\",\"mattel\",\"mba\",\"mc\",\"mckinsey\",\"md\",\"me\",\"med\",\"media\",\"meet\",\"melbourne\",\"meme\",\"memorial\",\"men\",\"menu\",\"merckmsd\",\"mg\",\"mh\",\"miami\",\"microsoft\",\"mil\",\"mini\",\"mint\",\"mit\",\"mitsubishi\",\"mk\",\"ml\",\"mlb\",\"mls\",\"mm\",\"mma\",\"mn\",\"mo\",\"mobi\",\"mobile\",\"moda\",\"moe\",\"moi\",\"mom\",\"monash\",\"money\",\"monster\",\"mormon\",\"mortgage\",\"moscow\",\"moto\",\"motorcycles\",\"mov\",\"movie\",\"mp\",\"mq\",\"mr\",\"ms\",\"msd\",\"mt\",\"mtn\",\"mtr\",\"mu\",\"museum\",\"music\",\"mv\",\"mw\",\"mx\",\"my\",\"mz\",\"na\",\"nab\",\"nagoya\",\"name\",\"navy\",\"nba\",\"nc\",\"ne\",\"nec\",\"net\",\"netbank\",\"netflix\",\"network\",\"neustar\",\"new\",\"news\",\"next\",\"nextdirect\",\"nexus\",\"nf\",\"nfl\",\"ng\",\"ngo\",\"nhk\",\"ni\",\"nico\",\"nike\",\"nikon\",\"ninja\",\"nissan\",\"nissay\",\"nl\",\"no\",\"nokia\",\"norton\",\"now\",\"nowruz\",\"nowtv\",\"np\",\"nr\",\"nra\",\"nrw\",\"ntt\",\"nu\",\"nyc\",\"nz\",\"obi\",\"observer\",\"office\",\"okinawa\",\"olayan\",\"olayangroup\",\"ollo\",\"om\",\"omega\",\"one\",\"ong\",\"onl\",\"online\",\"ooo\",\"open\",\"oracle\",\"orange\",\"org\",\"organic\",\"origins\",\"osaka\",\"otsuka\",\"ott\",\"ovh\",\"pa\",\"page\",\"panasonic\",\"paris\",\"pars\",\"partners\",\"parts\",\"party\",\"pay\",\"pccw\",\"pe\",\"pet\",\"pf\",\"pfizer\",\"pg\",\"ph\",\"pharmacy\",\"phd\",\"philips\",\"phone\",\"photo\",\"photography\",\"photos\",\"physio\",\"pics\",\"pictet\",\"pictures\",\"pid\",\"pin\",\"ping\",\"pink\",\"pioneer\",\"pizza\",\"pk\",\"pl\",\"place\",\"play\",\"playstation\",\"plumbing\",\"plus\",\"pm\",\"pn\",\"pnc\",\"pohl\",\"poker\",\"politie\",\"porn\",\"post\",\"pr\",\"praxi\",\"press\",\"prime\",\"pro\",\"prod\",\"productions\",\"prof\",\"progressive\",\"promo\",\"properties\",\"property\",\"protection\",\"pru\",\"prudential\",\"ps\",\"pt\",\"pub\",\"pw\",\"pwc\",\"py\",\"qa\",\"qpon\",\"quebec\",\"quest\",\"racing\",\"radio\",\"re\",\"read\",\"realestate\",\"realtor\",\"realty\",\"recipes\",\"red\",\"redumbrella\",\"rehab\",\"reise\",\"reisen\",\"reit\",\"reliance\",\"ren\",\"rent\",\"rentals\",\"repair\",\"report\",\"republican\",\"rest\",\"restaurant\",\"review\",\"reviews\",\"rexroth\",\"rich\",\"richardli\",\"ricoh\",\"ril\",\"rio\",\"rip\",\"ro\",\"rocks\",\"rodeo\",\"rogers\",\"room\",\"rs\",\"rsvp\",\"ru\",\"rugby\",\"ruhr\",\"run\",\"rw\",\"rwe\",\"ryukyu\",\"sa\",\"saarland\",\"safe\",\"safety\",\"sakura\",\"sale\",\"salon\",\"samsclub\",\"samsung\",\"sandvik\",\"sandvikcoromant\",\"sanofi\",\"sap\",\"sarl\",\"sas\",\"save\",\"saxo\",\"sb\",\"sbi\",\"sbs\",\"sc\",\"scb\",\"schaeffler\",\"schmidt\",\"scholarships\",\"school\",\"schule\",\"schwarz\",\"science\",\"scot\",\"sd\",\"se\",\"search\",\"seat\",\"secure\",\"security\",\"seek\",\"select\",\"sener\",\"services\",\"seven\",\"sew\",\"sex\",\"sexy\",\"sfr\",\"sg\",\"sh\",\"shangrila\",\"sharp\",\"shell\",\"shia\",\"shiksha\",\"shoes\",\"shop\",\"shopping\",\"shouji\",\"show\",\"si\",\"silk\",\"sina\",\"singles\",\"site\",\"sj\",\"sk\",\"ski\",\"skin\",\"sky\",\"skype\",\"sl\",\"sling\",\"sm\",\"smart\",\"smile\",\"sn\",\"sncf\",\"so\",\"soccer\",\"social\",\"softbank\",\"software\",\"sohu\",\"solar\",\"solutions\",\"song\",\"sony\",\"soy\",\"spa\",\"space\",\"sport\",\"spot\",\"sr\",\"srl\",\"ss\",\"st\",\"stada\",\"staples\",\"star\",\"statebank\",\"statefarm\",\"stc\",\"stcgroup\",\"stockholm\",\"storage\",\"store\",\"stream\",\"studio\",\"study\",\"style\",\"su\",\"sucks\",\"supplies\",\"supply\",\"support\",\"surf\",\"surgery\",\"suzuki\",\"sv\",\"swatch\",\"swiss\",\"sx\",\"sy\",\"sydney\",\"systems\",\"sz\",\"tab\",\"taipei\",\"talk\",\"taobao\",\"target\",\"tatamotors\",\"tatar\",\"tattoo\",\"tax\",\"taxi\",\"tc\",\"tci\",\"td\",\"tdk\",\"team\",\"tech\",\"technology\",\"tel\",\"temasek\",\"tennis\",\"teva\",\"tf\",\"tg\",\"th\",\"thd\",\"theater\",\"theatre\",\"tiaa\",\"tickets\",\"tienda\",\"tips\",\"tires\",\"tirol\",\"tj\",\"tjmaxx\",\"tjx\",\"tk\",\"tkmaxx\",\"tl\",\"tm\",\"tmall\",\"tn\",\"to\",\"today\",\"tokyo\",\"tools\",\"top\",\"toray\",\"toshiba\",\"total\",\"tours\",\"town\",\"toyota\",\"toys\",\"tr\",\"trade\",\"trading\",\"training\",\"travel\",\"travelers\",\"travelersinsurance\",\"trust\",\"trv\",\"tt\",\"tube\",\"tui\",\"tunes\",\"tushu\",\"tv\",\"tvs\",\"tw\",\"tz\",\"ua\",\"ubank\",\"ubs\",\"ug\",\"uk\",\"unicom\",\"university\",\"uno\",\"uol\",\"ups\",\"us\",\"uy\",\"uz\",\"va\",\"vacations\",\"vana\",\"vanguard\",\"vc\",\"ve\",\"vegas\",\"ventures\",\"verisign\",\"vermögensberater\",\"vermögensberatung\",\"versicherung\",\"vet\",\"vg\",\"vi\",\"viajes\",\"video\",\"vig\",\"viking\",\"villas\",\"vin\",\"vip\",\"virgin\",\"visa\",\"vision\",\"viva\",\"vivo\",\"vlaanderen\",\"vn\",\"vodka\",\"volvo\",\"vote\",\"voting\",\"voto\",\"voyage\",\"vu\",\"wales\",\"walmart\",\"walter\",\"wang\",\"wanggou\",\"watch\",\"watches\",\"weather\",\"weatherchannel\",\"webcam\",\"weber\",\"website\",\"wed\",\"wedding\",\"weibo\",\"weir\",\"wf\",\"whoswho\",\"wien\",\"wiki\",\"williamhill\",\"win\",\"windows\",\"wine\",\"winners\",\"wme\",\"wolterskluwer\",\"woodside\",\"work\",\"works\",\"world\",\"wow\",\"ws\",\"wtc\",\"wtf\",\"xbox\",\"xerox\",\"xihuan\",\"xin\",\"xxx\",\"xyz\",\"yachts\",\"yahoo\",\"yamaxun\",\"yandex\",\"ye\",\"yodobashi\",\"yoga\",\"yokohama\",\"you\",\"youtube\",\"yt\",\"yun\",\"za\",\"zappos\",\"zara\",\"zero\",\"zip\",\"zm\",\"zone\",\"zuerich\",\"zw\",\"ελ\",\"ευ\",\"бг\",\"бел\",\"дети\",\"ею\",\"католик\",\"ком\",\"мкд\",\"мон\",\"москва\",\"онлайн\",\"орг\",\"рус\",\"рф\",\"сайт\",\"срб\",\"укр\",\"қаз\",\"հայ\",\"ישראל\",\"קום\",\"ابوظبي\",\"ارامكو\",\"الاردن\",\"البحرين\",\"الجزائر\",\"السعودية\",\"العليان\",\"المغرب\",\"امارات\",\"ایران\",\"بارت\",\"بازار\",\"بيتك\",\"بھارت\",\"تونس\",\"سودان\",\"سورية\",\"شبكة\",\"عراق\",\"عرب\",\"عمان\",\"فلسطين\",\"قطر\",\"كاثوليك\",\"كوم\",\"مصر\",\"مليسيا\",\"موريتانيا\",\"موقع\",\"همراه\",\"پاکستان\",\"ڀارت\",\"कॉम\",\"नेट\",\"भारत\",\"भारतम्\",\"भारोत\",\"संगठन\",\"বাংলা\",\"ভারত\",\"ভাৰত\",\"ਭਾਰਤ\",\"ભારત\",\"ଭାରତ\",\"இந்தியா\",\"இலங்கை\",\"சிங்கப்பூர்\",\"భారత్\",\"ಭಾರತ\",\"ഭാരതം\",\"ලංකා\",\"คอม\",\"ไทย\",\"ລາວ\",\"გე\",\"みんな\",\"アマゾン\",\"クラウド\",\"グーグル\",\"コム\",\"ストア\",\"セール\",\"ファッション\",\"ポイント\",\"世界\",\"中信\",\"中国\",\"中國\",\"中文网\",\"亚马逊\",\"企业\",\"佛山\",\"信息\",\"健康\",\"八卦\",\"公司\",\"公益\",\"台湾\",\"台灣\",\"商城\",\"商店\",\"商标\",\"嘉里\",\"嘉里大酒店\",\"在线\",\"大拿\",\"天主教\",\"娱乐\",\"家電\",\"广东\",\"微博\",\"慈善\",\"我爱你\",\"手机\",\"招聘\",\"政务\",\"政府\",\"新加坡\",\"新闻\",\"时尚\",\"書籍\",\"机构\",\"淡马锡\",\"游戏\",\"澳門\",\"点看\",\"移动\",\"组织机构\",\"网址\",\"网店\",\"网站\",\"网络\",\"联通\",\"谷歌\",\"购物\",\"通販\",\"集团\",\"電訊盈科\",\"飞利浦\",\"食品\",\"餐厅\",\"香格里拉\",\"香港\",\"닷넷\",\"닷컴\",\"삼성\",\"한국\"]");
}));
//#endregion
//#region node_modules/mailparser/dist/esm/tlds.cjs
var require_tlds = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = (init_tlds(), __toCommonJS(tlds_exports).default);
}));
//#endregion
//#region node_modules/mailparser/dist/esm/stream-hash.js
var import_html = /* @__PURE__ */ __toESM(require_html(), 1);
var import_tlds = /* @__PURE__ */ __toESM(require_tlds(), 1);
/**
* A pass-through stream that records the checksum and byte size of what flows through it on the
* given object once the stream ends. Throws when the hash algorithm is not available. With `algo`
* set to `false` nothing is hashed and only the size is recorded.
*/
var StreamHash = class extends Transform {
	constructor(attachment, algo) {
		super();
		this.attachment = attachment;
		this.algo = algo === false ? false : (algo || "md5").toLowerCase();
		this.hash = this.algo === false ? null : crypto.createHash(this.algo);
		this.byteCount = 0;
	}
	_transform(chunk, encoding, done) {
		this.hash?.update(chunk);
		this.byteCount += chunk.length;
		done(null, chunk);
	}
	_flush(done) {
		if (this.hash) this.attachment.checksum = this.hash.digest("hex");
		this.attachment.size = this.byteCount;
		done();
	}
};
//#endregion
//#region node_modules/punycode.js/punycode.es6.js
/** Highest positive signed 32-bit float value */
var maxInt = 2147483647;
/** Bootstring parameters */
var base = 36;
var tMin = 1;
var tMax = 26;
var skew = 38;
var damp = 700;
var initialBias = 72;
var initialN = 128;
var delimiter = "-";
/** Regular expressions */
var regexPunycode = /^xn--/;
var regexNonASCII = /[^\0-\x7F]/;
var regexSeparators = /[\x2E\u3002\uFF0E\uFF61]/g;
/** Error messages */
var errors = {
	"overflow": "Overflow: input needs wider integers to process",
	"not-basic": "Illegal input >= 0x80 (not a basic code point)",
	"invalid-input": "Invalid input"
};
/** Convenience shortcuts */
var baseMinusTMin = base - tMin;
var floor = Math.floor;
var stringFromCharCode = String.fromCharCode;
/**
* A generic error utility function.
* @private
* @param {String} type The error type.
* @returns {Error} Throws a `RangeError` with the applicable error message.
*/
function error(type) {
	throw new RangeError(errors[type]);
}
/**
* A generic `Array#map` utility function.
* @private
* @param {Array} array The array to iterate over.
* @param {Function} callback The function that gets called for every array
* item.
* @returns {Array} A new array of values returned by the callback function.
*/
function map(array, callback) {
	const result = [];
	let length = array.length;
	while (length--) result[length] = callback(array[length]);
	return result;
}
/**
* A simple `Array#map`-like wrapper to work with domain name strings or email
* addresses.
* @private
* @param {String} domain The domain name or email address.
* @param {Function} callback The function that gets called for every
* character.
* @returns {String} A new string of characters returned by the callback
* function.
*/
function mapDomain(domain, callback) {
	const parts = domain.split("@");
	let result = "";
	if (parts.length > 1) {
		result = parts[0] + "@";
		domain = parts[1];
	}
	domain = domain.replace(regexSeparators, ".");
	const encoded = map(domain.split("."), callback).join(".");
	return result + encoded;
}
/**
* Creates an array containing the numeric code points of each Unicode
* character in the string. While JavaScript uses UCS-2 internally,
* this function will convert a pair of surrogate halves (each of which
* UCS-2 exposes as separate characters) into a single code point,
* matching UTF-16.
* @see `punycode.ucs2.encode`
* @see <https://mathiasbynens.be/notes/javascript-encoding>
* @memberOf punycode.ucs2
* @name decode
* @param {String} string The Unicode input string (UCS-2).
* @returns {Array} The new array of code points.
*/
function ucs2decode(string) {
	const output = [];
	let counter = 0;
	const length = string.length;
	while (counter < length) {
		const value = string.charCodeAt(counter++);
		if (value >= 55296 && value <= 56319 && counter < length) {
			const extra = string.charCodeAt(counter++);
			if ((extra & 64512) == 56320) output.push(((value & 1023) << 10) + (extra & 1023) + 65536);
			else {
				output.push(value);
				counter--;
			}
		} else output.push(value);
	}
	return output;
}
/**
* Creates a string based on an array of numeric code points.
* @see `punycode.ucs2.decode`
* @memberOf punycode.ucs2
* @name encode
* @param {Array} codePoints The array of numeric code points.
* @returns {String} The new Unicode string (UCS-2).
*/
var ucs2encode = (codePoints) => String.fromCodePoint(...codePoints);
/**
* Converts a basic code point into a digit/integer.
* @see `digitToBasic()`
* @private
* @param {Number} codePoint The basic numeric code point value.
* @returns {Number} The numeric value of a basic code point (for use in
* representing integers) in the range `0` to `base - 1`, or `base` if
* the code point does not represent a value.
*/
var basicToDigit = function(codePoint) {
	if (codePoint >= 48 && codePoint < 58) return 26 + (codePoint - 48);
	if (codePoint >= 65 && codePoint < 91) return codePoint - 65;
	if (codePoint >= 97 && codePoint < 123) return codePoint - 97;
	return base;
};
/**
* Converts a digit/integer into a basic code point.
* @see `basicToDigit()`
* @private
* @param {Number} digit The numeric value of a basic code point.
* @returns {Number} The basic code point whose value (when used for
* representing integers) is `digit`, which needs to be in the range
* `0` to `base - 1`. If `flag` is non-zero, the uppercase form is
* used; else, the lowercase form is used. The behavior is undefined
* if `flag` is non-zero and `digit` has no uppercase form.
*/
var digitToBasic = function(digit, flag) {
	return digit + 22 + 75 * (digit < 26) - ((flag != 0) << 5);
};
/**
* Bias adaptation function as per section 3.4 of RFC 3492.
* https://tools.ietf.org/html/rfc3492#section-3.4
* @private
*/
var adapt = function(delta, numPoints, firstTime) {
	let k = 0;
	delta = firstTime ? floor(delta / damp) : delta >> 1;
	delta += floor(delta / numPoints);
	for (; delta > 455; k += base) delta = floor(delta / baseMinusTMin);
	return floor(k + 36 * delta / (delta + skew));
};
/**
* Converts a Punycode string of ASCII-only symbols to a string of Unicode
* symbols.
* @memberOf punycode
* @param {String} input The Punycode string of ASCII-only symbols.
* @returns {String} The resulting string of Unicode symbols.
*/
var decode = function(input) {
	const output = [];
	const inputLength = input.length;
	let i = 0;
	let n = initialN;
	let bias = initialBias;
	let basic = input.lastIndexOf(delimiter);
	if (basic < 0) basic = 0;
	for (let j = 0; j < basic; ++j) {
		if (input.charCodeAt(j) >= 128) error("not-basic");
		output.push(input.charCodeAt(j));
	}
	for (let index = basic > 0 ? basic + 1 : 0; index < inputLength;) {
		const oldi = i;
		for (let w = 1, k = base;; k += base) {
			if (index >= inputLength) error("invalid-input");
			const digit = basicToDigit(input.charCodeAt(index++));
			if (digit >= base) error("invalid-input");
			if (digit > floor((maxInt - i) / w)) error("overflow");
			i += digit * w;
			const t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias;
			if (digit < t) break;
			const baseMinusT = base - t;
			if (w > floor(maxInt / baseMinusT)) error("overflow");
			w *= baseMinusT;
		}
		const out = output.length + 1;
		bias = adapt(i - oldi, out, oldi == 0);
		if (floor(i / out) > maxInt - n) error("overflow");
		n += floor(i / out);
		i %= out;
		output.splice(i++, 0, n);
	}
	return String.fromCodePoint(...output);
};
/**
* Converts a string of Unicode symbols (e.g. a domain name label) to a
* Punycode string of ASCII-only symbols.
* @memberOf punycode
* @param {String} input The string of Unicode symbols.
* @returns {String} The resulting Punycode string of ASCII-only symbols.
*/
var encode = function(input) {
	const output = [];
	input = ucs2decode(input);
	const inputLength = input.length;
	let n = initialN;
	let delta = 0;
	let bias = initialBias;
	for (const currentValue of input) if (currentValue < 128) output.push(stringFromCharCode(currentValue));
	const basicLength = output.length;
	let handledCPCount = basicLength;
	if (basicLength) output.push(delimiter);
	while (handledCPCount < inputLength) {
		let m = maxInt;
		for (const currentValue of input) if (currentValue >= n && currentValue < m) m = currentValue;
		const handledCPCountPlusOne = handledCPCount + 1;
		if (m - n > floor((maxInt - delta) / handledCPCountPlusOne)) error("overflow");
		delta += (m - n) * handledCPCountPlusOne;
		n = m;
		for (const currentValue of input) {
			if (currentValue < n && ++delta > maxInt) error("overflow");
			if (currentValue === n) {
				let q = delta;
				for (let k = base;; k += base) {
					const t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias;
					if (q < t) break;
					const qMinusT = q - t;
					const baseMinusT = base - t;
					output.push(stringFromCharCode(digitToBasic(t + qMinusT % baseMinusT, 0)));
					q = floor(qMinusT / baseMinusT);
				}
				output.push(stringFromCharCode(digitToBasic(q, 0)));
				bias = adapt(delta, handledCPCountPlusOne, handledCPCount === basicLength);
				delta = 0;
				++handledCPCount;
			}
		}
		++delta;
		++n;
	}
	return output.join("");
};
/**
* Converts a Punycode string representing a domain name or an email address
* to Unicode. Only the Punycoded parts of the input will be converted, i.e.
* it doesn't matter if you call it on a string that has already been
* converted to Unicode.
* @memberOf punycode
* @param {String} input The Punycoded domain name or email address to
* convert to Unicode.
* @returns {String} The Unicode representation of the given Punycode
* string.
*/
var toUnicode = function(input) {
	return mapDomain(input, function(string) {
		return regexPunycode.test(string) ? decode(string.slice(4).toLowerCase()) : string;
	});
};
/**
* Converts a Unicode string representing a domain name or an email address to
* Punycode. Only the non-ASCII parts of the domain name will be converted,
* i.e. it doesn't matter if you call it with a domain that's already in
* ASCII.
* @memberOf punycode
* @param {String} input The domain name or email address to convert, as a
* Unicode string.
* @returns {String} The Punycode representation of the given domain name or
* email address.
*/
var toASCII = function(input) {
	return mapDomain(input, function(string) {
		return regexNonASCII.test(string) ? "xn--" + encode(string) : string;
	});
};
/** Define the public API */
var punycode = {
	/**
	* A string representing the current Punycode.js version number.
	* @memberOf punycode
	* @type String
	*/
	"version": "2.3.1",
	/**
	* An object of methods to convert from JavaScript's internal character
	* representation (UCS-2) to Unicode code points, and back.
	* @see <https://mathiasbynens.be/notes/javascript-encoding>
	* @memberOf punycode
	* @type Object
	*/
	"ucs2": {
		"decode": ucs2decode,
		"encode": ucs2encode
	},
	"decode": decode,
	"encode": encode,
	"toASCII": toASCII,
	"toUnicode": toUnicode
};
//#endregion
//#region node_modules/mailparser/dist/esm/address-header.js
var ENCODED_WORD = /[=]\?[^?]+\?[BbQq]\?[^?]*\?[=]/;
var MAX_DOMAIN_LENGTH = 253;
/**
* Converts the punycode labels of a domain name to Unicode. Anything too long to be a domain name
* is returned as is, the time the conversion takes grows with the square of the length.
*/
function domainToUnicode(domain) {
	if (domain.length > MAX_DOMAIN_LENGTH) return domain;
	try {
		return punycode.toUnicode(domain);
	} catch {
		return domain;
	}
}
/**
* Decodes the addresses addressparser produced, in place: encoded words in display names, an
* internationalized (punycode) domain, and the members of a group.
*
* @internal
*/
function decodeAddresses(addresses, decoder = libmime, decodePunycode = true) {
	for (let address of addresses) {
		address.name = (address.name || "").toString().trim();
		if (address.name) try {
			address.name = decoder.decodeWords(address.name);
		} catch {}
		if (address.address && ENCODED_WORD.test(address.address)) try {
			let decodedAddr = decoder.decodeWords(address.address);
			if (/^[^\s@]+@[^\s@]+$/.test(decodedAddr) && !/[=]\?/.test(decodedAddr)) address.address = decodedAddr;
			else address.address = "";
		} catch {
			address.address = "";
		}
		if (decodePunycode && address.address && /@xn--/.test(address.address)) {
			let domainStart = address.address.lastIndexOf("@") + 1;
			address.address = address.address.slice(0, domainStart) + domainToUnicode(address.address.slice(domainStart));
		}
		if (address.group) decodeAddresses(address.group, decoder, decodePunycode);
	}
}
/**
* Formats parsed addresses for an HTML context, every value HTML-escaped.
*
* @internal
*/
function formatAddressesHTML(value) {
	let formatSingleLevel = (addresses) => addresses.map((address) => {
		let str = "<span class=\"mp_address_group\">";
		if (address.name) str += "<span class=\"mp_address_name\">" + import_he.default.encode(address.name) + (address.group ? ": " : "") + "</span>";
		if (address.address) {
			let link = "<a href=\"mailto:" + import_he.default.encode(address.address) + "\" class=\"mp_address_email\">" + import_he.default.encode(address.address) + "</a>";
			if (address.name) str += " &lt;" + link + "&gt;";
			else str += link;
		}
		if (address.group) str += formatSingleLevel(address.group) + ";";
		return str + "</span>";
	}).join(", ");
	return formatSingleLevel([].concat(value || []));
}
/**
* Formats parsed addresses as plain text, display names quoted.
*
* @internal
*/
function formatAddressesText(value) {
	let formatSingleLevel = (addresses) => addresses.map((address) => {
		let str = "";
		if (address.name) str += `"${address.name.replace(/["\\]/g, "\\$&")}"` + (address.group ? ": " : "");
		if (address.address) {
			let link = address.address;
			if (address.name) str += " <" + link + ">";
			else str += link;
		}
		if (address.group) str += formatSingleLevel(address.group) + ";";
		return str;
	}).join(", ");
	return formatSingleLevel([].concat(value || []));
}
//#endregion
//#region node_modules/mailparser/dist/esm/otp-token.js
var MAX_FIELD_LENGTH = 8192;
var NUMBER = /-?(?:\d{1,12}\.\d{1,3}|\d{1,15})/y;
var STRING = /"((?:[\x20\x21\x23-\x5b\x5d-\x7e]|\\["\\])*)"/y;
var TOKEN = /[A-Za-z*][!#$%&'*+\-.^_`|~0-9A-Za-z:/]*/y;
var BYTE_SEQUENCE = /:[A-Za-z0-9+/=]*:/y;
var BOOLEAN = /\?[01]/y;
var DATE = /@-?\d{1,15}/y;
var DISPLAY_STRING = /%"((?:[\x20\x21\x23\x24\x26-\x7e]|%[0-9a-f]{2})*)"/y;
var KEY = /[a-z*][a-z0-9_\-.*]*/y;
var SPACES = / */y;
function match(cursor, re) {
	re.lastIndex = cursor.pos;
	const result = re.exec(cursor.input);
	if (result) cursor.pos = re.lastIndex;
	return result;
}
function parseString(cursor) {
	const result = match(cursor, STRING);
	return result && result[1].replace(/\\(["\\])/g, "$1");
}
function isDisplayString(cursor) {
	const result = match(cursor, DISPLAY_STRING);
	if (!result) return false;
	try {
		decodeURIComponent(result[1]);
		return true;
	} catch {
		return false;
	}
}
function parseBareItem(cursor) {
	const c = cursor.input.charAt(cursor.pos);
	switch (c) {
		case "\"": return parseString(cursor) ?? false;
		case ":": return !!match(cursor, BYTE_SEQUENCE);
		case "?": return !!match(cursor, BOOLEAN);
		case "@": return !!match(cursor, DATE);
		case "%": return isDisplayString(cursor);
	}
	return !!match(cursor, c === "-" || c >= "0" && c <= "9" ? NUMBER : TOKEN);
}
/**
* Parses a structured field item (RFC 9651 4.2 with field_type "item") whose bare item is a
* String. Returns the String and the String parameters, or null if the value does not parse
* or the bare item is of another type. A parameter of any other type is stored as true
* @internal
*/
function parseStringItem(value) {
	const cursor = {
		input: value,
		pos: 0
	};
	match(cursor, SPACES);
	const item = parseString(cursor);
	if (item === null) return null;
	const params = /* @__PURE__ */ new Map();
	while (cursor.input[cursor.pos] === ";") {
		cursor.pos++;
		match(cursor, SPACES);
		const key = match(cursor, KEY);
		if (!key) return null;
		let paramValue = true;
		if (cursor.input[cursor.pos] === "=") {
			cursor.pos++;
			paramValue = parseBareItem(cursor);
			if (paramValue === false) return null;
		}
		params.set(key[0], paramValue);
	}
	match(cursor, SPACES);
	return cursor.pos === cursor.input.length ? {
		value: item,
		params
	} : null;
}
/**
* Checks that the origin is the canonical ASCII serialization of a potentially trustworthy
* origin, as the draft requires: https, or http on a loopback host
* @internal
*/
function isOtpOrigin(origin) {
	let url;
	try {
		url = new URL(origin);
	} catch {
		return false;
	}
	if (url.origin !== origin || !/^([a-z0-9_-]+\.)*[a-z0-9_-]+$|^\[[0-9a-f:.]+\]$/.test(url.hostname)) return false;
	const isLoopback = /^(localhost|.+\.localhost|127(\.\d+){3}|\[::1\])$/.test(url.hostname);
	return url.protocol === "https:" || url.protocol === "http:" && isLoopback;
}
var OTP_HEADER = /^otp-token:/i;
/**
* Returns the value of a header without its line breaks and the whitespace around it, or null if
* the value is longer than the field size limit
*/
function getFieldValue(value) {
	value = value.replace(/\r?\n/g, "");
	let start = 0;
	let end = value.length;
	while (start < end && (value[start] === " " || value[start] === "	")) start++;
	while (end > start && (value[end - 1] === " " || value[end - 1] === "	")) end--;
	return end - start > MAX_FIELD_LENGTH ? null : value.slice(start, end);
}
/**
* Returns the one-time passcode from the values of the `OTP-Token` headers of a message header
* section, following the receiver steps of the draft (section 3.2), or undefined if there is no
* valid one. Pass every `OTP-Token` value of the message's own header section, not of a MIME
* part: more than one makes the message have none. The values are the raw ones, with any
* folding left in and no encoded words decoded
*/
function parseOtpToken(values) {
	const list = typeof values === "string" ? [values] : values;
	if (!Array.isArray(list) || list.length !== 1 || typeof list[0] !== "string") return;
	const value = getFieldValue(list[0]);
	const parsed = value === null ? null : parseStringItem(value);
	const origin = parsed?.params.get("origin");
	if (!parsed?.value || typeof origin !== "string" || !isOtpOrigin(origin)) return;
	return {
		code: parsed.value,
		origin
	};
}
/**
* Returns the one-time passcode from the OTP-Token header of a message, or undefined if the
* message has no valid one. Only the header of the message itself counts, the draft has an
* OTP-Token in a MIME part ignored
* @internal
*/
function getOtp(headerLines) {
	const values = headerLines.filter(({ line }) => OTP_HEADER.test(line)).map(({ line }) => line.slice(line.indexOf(":") + 1));
	return values.length ? parseOtpToken(values) : void 0;
}
//#endregion
//#region node_modules/mailparser/dist/esm/mail-parser.js
var { htmlToText, HtmlParser } = import_html.default;
var { Splitter, ChunkedPassthrough } = import_mailsplit.default;
var MAX_LINKIFY_SEGMENT_LENGTH = 4096;
var MAX_LINKIFY_HOST_LABELS = 6;
var MAX_LINKIFY_WORK = 768 * 1024 * 1024;
var MAX_INLINED_IMAGES_SIZE = 20 * 1024 * 1024;
var UNSAFE_LIST_KEYS = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
var MAIL_NAME_CHARS = "-!#$%&*+=?^_`{|}~a-zA-Z0-9";
var MAIL_NAME = new RegExp(`[${MAIL_NAME_CHARS}](?:[${MAIL_NAME_CHARS}']|[.](?=[${MAIL_NAME_CHARS}'])){0,63}`);
var MailNameREBuilder = class extends REBuilder {
	get_mail_name() {
		return MAIL_NAME;
	}
};
var linkify = new LinkifyIt({
	fuzzyLink: true,
	fuzzyEmail: true,
	fuzzyIP: true,
	urlAuth: true,
	rebuilder: new MailNameREBuilder()
});
linkify.tlds(import_tlds.default).tlds("onion", true).add("git:", { validate: (text, pos, self) => self.testSchemaAt(text, "http:", pos) }).add("ftp:", null);
function isHostChar(code) {
	return code >= 97 && code <= 122 || code >= 65 && code <= 90 || code >= 48 && code <= 57 || code === 45 || code >= 128;
}
var twitterHandle;
linkify.add("@", {
	validate(text, pos, self) {
		let tail = text.slice(pos);
		if (!twitterHandle) twitterHandle = new RegExp("^([a-zA-Z0-9_]){1,15}(?!_)(?=$|" + self.re.src_ZPCc + ")");
		let handle = tail.match(twitterHandle);
		if (handle) {
			if (pos >= 2 && text[pos - 2] === "@") return 0;
			return handle[0].length;
		}
		return 0;
	},
	normalize(match) {
		match.url = "https://twitter.com/" + match.url.replace(/^@/, "");
	}
});
var MAX_HTML_NESTING_DEPTH = 1e3;
function exceedsHtmlNestingDepth(html, maxDepth) {
	let depth = 0;
	let exceeded = false;
	const parser = new HtmlParser({
		onopentag() {
			if (++depth > maxDepth) {
				exceeded = true;
				parser.pause();
			}
		},
		onclosetag() {
			depth--;
		}
	});
	parser.end(html);
	return exceeded;
}
var REFUSED_CHARSET = /^(?:(?:cs)?unicode11)?utf7(?:imap)?$|^base64$|^hex$/;
function isRefusedCharset(charset) {
	return REFUSED_CHARSET.test((charset || "").toLowerCase().replace(/[^a-z0-9]/g, ""));
}
var IconvDecoder = class extends Transform {
	constructor(Iconv, charset) {
		super();
		if (charset.toLowerCase() === "ks_c_5601-1987") charset = "CP949";
		this.stream = new Iconv(charset, "UTF-8//TRANSLIT//IGNORE");
		this.inputEnded = false;
		this.endCb = false;
		this.stream.on("error", (err) => this.emit("error", err));
		this.stream.on("data", (chunk) => this.push(chunk));
		this.stream.on("end", () => {
			this.inputEnded = true;
			if (typeof this.endCb === "function") this.endCb();
		});
	}
	_transform(chunk, encoding, done) {
		this.stream.write(chunk);
		done();
	}
	_flush(done) {
		this.endCb = done;
		this.stream.end();
	}
};
/**
* A lower level, streaming e-mail parser. It is a Transform stream: write the raw message in and
* read the parsed content out. It emits:
*
* - a `headers` event with the parsed headers of the message (see {@link Headers}),
* - a `headerLines` event with the raw header lines,
* - an {@link AttachmentStream} object for every attachment, whose content stream has to be read
*   and `release()` called before the parser continues,
* - one {@link MessageText} object with the text content at the end.
*
* For one-shot parsing into a single object, use `simpleParser` instead.
*/
var MailParser = class extends Transform {
	constructor(config) {
		super({
			readableObjectMode: true,
			writableObjectMode: false
		});
		this.options = config || {};
		this.chunkedPassthrough = new ChunkedPassthrough();
		this.splitter = new Splitter(config);
		this.chunkedPassthrough.pipe(this.splitter);
		this.finished = false;
		this.waitingEnd = false;
		this.headers = false;
		this.headerLines = false;
		this.endReceived = false;
		this.reading = false;
		this.hasFailed = false;
		this.tree = false;
		this.curnode = false;
		this.waitUntilAttachmentEnd = false;
		this.attachmentCallback = false;
		this.hasHtml = false;
		this.hasText = false;
		this.text = false;
		this.html = false;
		this.textAsHtml = false;
		this.linkifyWork = 0;
		this.attachmentList = [];
		this.textTypes = ["text/plain", "text/html"].concat(!this.options.keepDeliveryStatus ? "message/delivery-status" : []);
		this.decoder = this.getDecoder();
		this.chunkedPassthrough.on("error", (err) => {
			this.splitter.emit("error", err);
		});
		this.splitter.on("readable", () => {
			if (this.reading) return false;
			this.readData();
		});
		this.splitter.on("end", () => {
			this.endReceived = true;
			if (!this.reading) this.endStream();
		});
		this.splitter.on("error", (err) => {
			this.hasFailed = true;
			if (typeof this.waitingEnd === "function") return this.waitingEnd(err);
			this.emit("error", err);
		});
		this.libmime = new libmime.Libmime({ Iconv: this.options.Iconv });
	}
	/** @internal */
	getDecoder() {
		if (this.options.Iconv) {
			const Iconv = this.options.Iconv;
			return { decodeStream(charset) {
				if (isRefusedCharset(charset)) return libmime.createDecodeStream(charset);
				return new IconvDecoder(Iconv, charset);
			} };
		} else return { decodeStream(charset) {
			return libmime.createDecodeStream(charset || "ascii");
		} };
	}
	/** @internal */
	readData() {
		if (this.hasFailed) return false;
		this.reading = true;
		let data = this.splitter.read();
		if (data === null) {
			this.reading = false;
			if (this.endReceived) this.endStream();
			return;
		}
		this.processChunk(data, (err) => {
			if (err) {
				if (typeof this.waitingEnd === "function") return this.waitingEnd(err);
				return this.emit("error", err);
			}
			setImmediate(() => this.readData());
		});
	}
	/** @internal */
	endStream() {
		this.finished = true;
		if (this.curnode && this.curnode.decoder) this.curnode.decoder.end();
		if (typeof this.waitingEnd === "function") this.waitingEnd();
	}
	_transform(chunk, encoding, done) {
		if (!chunk || !chunk.length) return done();
		if (this.chunkedPassthrough.write(chunk) === false) {
			this.chunkedPassthrough.once("drain", () => {
				done();
			});
			return;
		} else return done();
	}
	_flush(done) {
		setImmediate(() => this.chunkedPassthrough.end());
		if (this.finished) return this.cleanup(done);
		this.waitingEnd = (err) => {
			this.waitingEnd = false;
			if (err) return done(err);
			this.cleanup(done);
		};
	}
	/** @internal */
	cleanup(done) {
		let finish = () => {
			try {
				let t = this.getTextContent();
				this.push(t);
			} catch (err) {
				return done(err);
			}
			done();
		};
		if (this.curnode && this.curnode.decoder && this.curnode.decoder.readable && !this.decoderEnded) {
			(this.curnode.contentStream || this.curnode.decoder).once("end", () => {
				finish();
			});
			this.curnode.decoder.end();
		} else setImmediate(() => {
			finish();
		});
	}
	/** @internal */
	processHeaders(lines) {
		let headers = /* @__PURE__ */ new Map();
		(lines || []).forEach((line) => {
			let key = line.key;
			let value = ((this.libmime.decodeHeader(line.line) || {}).value || "").toString().trim();
			value = Buffer.from(value, "binary").toString();
			switch (key) {
				case "content-type":
				case "content-disposition":
				case "dkim-signature": {
					value = this.libmime.parseHeaderValue(value, { stripComments: key !== "dkim-signature" });
					let rfc2231 = new Set(value.decodedParams);
					if (value.value) value.value = this.libmime.decodeWords(value.value);
					Object.keys(value && value.params || {}).forEach((key) => {
						if (rfc2231.has(key)) return;
						try {
							value.params[key] = this.libmime.decodeWords(value.params[key]);
						} catch {}
					});
					break;
				}
				case "date": {
					let dateValue = new Date(value);
					if (isNaN(dateValue.getTime())) dateValue = /* @__PURE__ */ new Date();
					value = dateValue;
					break;
				}
				case "subject":
					try {
						value = this.libmime.decodeWords(value);
					} catch {}
					break;
				case "references":
					try {
						value = this.libmime.decodeWords(value);
					} catch {}
					value = value.split(/\s+/).map(this.ensureMessageIDFormat).filter((val) => val);
					break;
				case "message-id":
				case "in-reply-to":
					try {
						value = this.libmime.decodeWords(value);
					} catch {}
					value = this.ensureMessageIDFormat(value);
					break;
				case "priority":
				case "x-priority":
				case "x-msmail-priority":
				case "importance":
					key = "priority";
					value = this.parsePriority(value);
					break;
				case "from":
				case "to":
				case "cc":
				case "bcc":
				case "sender":
				case "reply-to":
				case "delivered-to":
				case "return-path":
				case "disposition-notification-to":
					value = addressparser(value);
					this.decodeAddresses(value);
					value = {
						value,
						html: this.getAddressesHTML(value),
						text: this.getAddressesText(value)
					};
					break;
			}
			if (key.slice(0, 5) === "list-") {
				value = this.parseListHeader(key.slice(5), value);
				key = "list";
			}
			if (value) if (!headers.has(key)) headers.set(key, [].concat(value || []));
			else if (Array.isArray(value)) {
				let list = headers.get(key);
				for (let entry of value) list.push(entry);
			} else headers.get(key).push(value);
		});
		let singleKeys = [
			"message-id",
			"content-id",
			"from",
			"sender",
			"in-reply-to",
			"reply-to",
			"subject",
			"date",
			"content-disposition",
			"content-type",
			"content-transfer-encoding",
			"priority",
			"mime-version",
			"content-description",
			"precedence",
			"errors-to",
			"disposition-notification-to"
		];
		headers.forEach((value, key) => {
			if (Array.isArray(value)) {
				if (singleKeys.includes(key) && value.length) headers.set(key, value[0]);
				else if (value.length === 1) headers.set(key, value[0]);
			}
			if (key === "list") {
				let listValue = {};
				[].concat(value || []).forEach((val) => {
					Object.keys(val || {}).forEach((listKey) => {
						listValue[listKey] = val[listKey];
					});
				});
				headers.set(key, listValue);
			}
		});
		return headers;
	}
	/** @internal */
	parseListHeader(key, value) {
		if (UNSAFE_LIST_KEYS.has(key)) return false;
		let response = parseListValue(value);
		return Object.keys(response).length ? { [key]: response } : false;
	}
	/**
	* Turns a `Priority`, `X-Priority`, `X-MSMail-Priority` or `Importance` header value into
	* `'high'`, `'normal'` or `'low'`.
	*/
	parsePriority(value) {
		value = value.toLowerCase().trim();
		if (!isNaN(parseInt(value, 10))) {
			let level = parseInt(value, 10) || 0;
			if (level === 3) return "normal";
			else if (level > 3) return "low";
			else return "high";
		} else switch (value) {
			case "non-urgent":
			case "low": return "low";
			case "urgent":
			case "high": return "high";
		}
		return "normal";
	}
	/**
	* Wraps a Message-ID in angle brackets where they are missing. Returns `false` for an empty value.
	*/
	ensureMessageIDFormat(value) {
		if (!value.length) return false;
		if (value.charAt(0) !== "<") value = "<" + value;
		if (value.charAt(value.length - 1) !== ">") value += ">";
		return value;
	}
	/** @internal */
	decodeAddresses(addresses) {
		decodeAddresses(addresses, this.libmime);
	}
	/** @internal */
	createNode(node) {
		let contentType = node.contentType;
		let disposition = node.disposition;
		let encoding = node.encoding;
		let charset = node.charset;
		if (!contentType && node.root) contentType = "text/plain";
		let newNode = {
			node,
			headerLines: node.headers.lines,
			headers: this.processHeaders(node.headers.getList()),
			contentType,
			children: []
		};
		if (!/^multipart\//i.test(contentType)) {
			if (disposition && !["attachment", "inline"].includes(disposition)) disposition = "attachment";
			if (!disposition && !this.textTypes.includes(contentType)) newNode.disposition = "attachment";
			else newNode.disposition = disposition || "inline";
			newNode.isAttachment = !this.textTypes.includes(contentType) || newNode.disposition !== "inline";
			newNode.encoding = ["quoted-printable", "base64"].includes(encoding) ? encoding : "binary";
			if (charset) newNode.charset = charset;
			let decoder = node.getDecoder();
			decoder.on("end", () => {
				this.decoderEnded = true;
			});
			newNode.decoder = decoder;
		}
		if (node.root) {
			this.headers = newNode.headers;
			this.headerLines = newNode.headerLines;
		}
		if (!this.tree || !this.curnode) {
			newNode.root = true;
			this.curnode = this.tree = newNode;
			return newNode;
		}
		if (!this.curnode.parent) {
			newNode.parent = this.curnode;
			this.curnode.children.push(newNode);
			this.curnode = newNode;
			return newNode;
		}
		if (this.curnode.parent.node === node.parentNode) {
			newNode.parent = this.curnode.parent;
			this.curnode.parent.children.push(newNode);
			this.curnode = newNode;
			return newNode;
		}
		if (this.curnode.node === node.parentNode) {
			newNode.parent = this.curnode;
			this.curnode.children.push(newNode);
			this.curnode = newNode;
			return newNode;
		}
		let parentNode = this.curnode;
		while (parentNode = parentNode.parent) if (parentNode.node === node.parentNode) {
			newNode.parent = parentNode;
			parentNode.children.push(newNode);
			this.curnode = newNode;
			return newNode;
		}
		this.curnode = newNode;
		return newNode;
	}
	/** @internal */
	getTextContent() {
		let text = [];
		let html = [];
		let textConversionError = null;
		let processNode = (alternative, level, node) => {
			if (node.showMeta) {
				let meta = [
					"From",
					"Subject",
					"Date",
					"To",
					"Cc",
					"Bcc"
				].map((fkey) => {
					let key = fkey.toLowerCase();
					if (!node.headers.has(key)) return false;
					let value = node.headers.get(key);
					if (!value) return false;
					return {
						key: fkey,
						value: Array.isArray(value) ? value[value.length - 1] : value
					};
				}).filter((entry) => entry);
				if (this.hasHtml) html.push("<table class=\"mp_head\">" + meta.map((entry) => {
					let value = entry.value;
					switch (entry.key) {
						case "From":
						case "To":
						case "Cc":
						case "Bcc":
							value = value.html;
							break;
						case "Date":
							value = this.options.formatDateString ? this.options.formatDateString(value) : value.toUTCString();
							break;
						case "Subject":
							value = "<strong>" + import_he.default.encode(value) + "</strong>";
							break;
						default: value = import_he.default.encode(value);
					}
					return "<tr><td class=\"mp_head_key\">" + import_he.default.encode(entry.key) + ":</td><td class=\"mp_head_value\">" + value + "<td></tr>";
				}).join("\n") + "<table>");
				if (this.hasText) text.push("\n" + meta.map((entry) => {
					let value = entry.value;
					switch (entry.key) {
						case "From":
						case "To":
						case "Cc":
						case "Bcc":
							value = value.text;
							break;
						case "Date":
							value = this.options.formatDateString ? this.options.formatDateString(value) : value.toUTCString();
							break;
					}
					return entry.key + ": " + value;
				}).join("\n") + "\n");
			}
			if (node.textContent) {
				if (node.contentType === "text/plain") {
					text.push(node.textContent);
					if (!alternative && this.hasHtml) html.push(this.textToHtml(node.textContent));
				} else if (node.contentType === "message/delivery-status" && !this.options.keepDeliveryStatus) {
					text.push(node.textContent);
					if (!alternative && this.hasHtml) html.push(this.textToHtml(node.textContent));
				} else if (node.contentType === "text/html") {
					if (!alternative && this.hasText || node.root && !this.hasText) if (this.options.skipHtmlToText) text.push("");
					else {
						let err = null;
						if (node.textContent.length > this.options.maxHtmlLengthToParse) err = /* @__PURE__ */ new Error(`HTML too long for parsing ${node.textContent.length} bytes`);
						else if (exceedsHtmlNestingDepth(node.textContent, MAX_HTML_NESTING_DEPTH)) err = /* @__PURE__ */ new Error(`HTML nested deeper than ${MAX_HTML_NESTING_DEPTH} levels`);
						else try {
							text.push(htmlToText(node.textContent, { limits: { maxDepth: MAX_HTML_NESTING_DEPTH } }));
						} catch (cause) {
							err = new Error("Failed to parse HTML", { cause });
						}
						if (err) {
							text.push("");
							textConversionError = textConversionError || err;
						}
					}
					html.push(node.textContent);
				}
			}
			alternative = alternative || node.contentType === "multipart/alternative";
			if (node.children) node.children.forEach((subNode) => {
				processNode(alternative, level + 1, subNode);
			});
		};
		processNode(false, 0, this.tree);
		let response = { type: "text" };
		if (html.length) this.html = response.html = html.join("<br/>\n");
		if (text.length) {
			this.text = response.text = text.join("\n");
			this.textAsHtml = response.textAsHtml = text.map((part) => this.textToHtml(part)).join("<br/>\n");
		}
		if (textConversionError) response.textConversionError = textConversionError;
		return response;
	}
	/** @internal */
	processChunk(data, done) {
		let partId = null;
		if (data._parentBoundary) partId = (data.partNr || []).filter((nr) => typeof nr === "number").join(".") || null;
		switch (data.type) {
			case "node": {
				let node = this.createNode(data);
				if (node === this.tree) {
					[
						"subject",
						"references",
						"date",
						"to",
						"from",
						"to",
						"cc",
						"bcc",
						"message-id",
						"in-reply-to",
						"reply-to"
					].forEach((key) => {
						if (node.headers.has(key)) this[key.replace(/-([a-z])/g, (m, c) => c.toUpperCase())] = node.headers.get(key);
					});
					let otp = getOtp(node.headerLines);
					if (otp) this.otp = otp;
					this.emit("headers", node.headers);
					if (node.headerLines) this.emit("headerLines", node.headerLines);
				}
				if (data.contentType === "message/rfc822" && data.messageNode) break;
				if (data.parentNode && data.parentNode.contentType === "message/rfc822") node.showMeta = true;
				if (node.isAttachment) {
					let decoder = node.decoder;
					let contentType = node.contentType;
					if (node.contentType === "application/octet-stream" && data.filename) contentType = this.libmime.detectMimeType(data.filename) || "application/octet-stream";
					let released = false;
					let waitingDrain = false;
					let pump;
					let attachment = {
						type: "attachment",
						content: null,
						contentType,
						partId,
						release: () => {
							attachment.release = null;
							released = true;
							if (waitingDrain) {
								waitingDrain = false;
								pump();
							}
							if (this.waitUntilAttachmentEnd && typeof this.attachmentCallback === "function") setImmediate(this.attachmentCallback);
							this.attachmentCallback = false;
							this.waitUntilAttachmentEnd = false;
						}
					};
					let algo = this.options.checksumAlgo === false ? false : this.options.checksumAlgo || "md5";
					let hasher;
					try {
						hasher = new StreamHash(attachment, algo);
					} catch (err) {
						err.message = `Checksum algorithm "${algo}" is not available: ${err.message}`;
						return done(err);
					}
					decoder.on("error", (err) => {
						hasher.emit("error", err);
					});
					pump = () => {
						let chunk;
						while ((chunk = decoder.read()) !== null) if (hasher.write(chunk) === false && !released) {
							waitingDrain = true;
							hasher.once("drain", () => {
								waitingDrain = false;
								pump();
							});
							return;
						}
					};
					decoder.on("readable", () => {
						if (!waitingDrain) pump();
					});
					decoder.once("end", () => {
						hasher.end();
					});
					attachment.content = hasher;
					this.waitUntilAttachmentEnd = true;
					if (data.disposition) attachment.contentDisposition = data.disposition;
					if (data.filename) attachment.filename = data.filename;
					if (node.headers.has("content-id")) {
						attachment.contentId = [].concat(node.headers.get("content-id") || []).shift();
						attachment.cid = attachment.contentId.trim().replace(/^<|>$/g, "").trim();
						let parentNode = node;
						while (parentNode = parentNode.parent) if (parentNode.contentType === "multipart/related") attachment.related = true;
					}
					attachment.headers = node.headers;
					this.push(attachment);
					this.attachmentList.push(attachment);
				} else if (node.disposition === "inline") {
					let chunks = [];
					let chunklen = 0;
					node.contentStream = node.decoder;
					if (node.contentType === "text/plain") this.hasText = true;
					else if (node.contentType === "text/html") this.hasHtml = true;
					else if (node.contentType === "message/delivery-status" && !this.options.keepDeliveryStatus) this.hasText = true;
					if (node.node.flowed) {
						let contentStream = node.contentStream;
						let flowDecoder = new import_flowed_decoder.default({ delSp: node.node.delSp });
						contentStream.on("error", (err) => {
							flowDecoder.emit("error", err);
						});
						contentStream.pipe(flowDecoder);
						node.contentStream = flowDecoder;
					}
					let charset = node.charset || this.options.defaultTextCharset || "utf-8";
					if (![
						"ascii",
						"usascii",
						"utf8"
					].includes(charset.toLowerCase().replace(/[^a-z0-9]+/g, ""))) try {
						let contentStream = node.contentStream;
						let decodeStream = this.decoder.decodeStream(charset);
						contentStream.on("error", (err) => {
							decodeStream.emit("error", err);
						});
						contentStream.pipe(decodeStream);
						node.contentStream = decodeStream;
					} catch {}
					let contentStream = node.contentStream;
					contentStream.on("readable", () => {
						let chunk;
						while ((chunk = contentStream.read()) !== null) {
							if (typeof chunk === "string") chunk = Buffer.from(chunk);
							chunks.push(chunk);
							chunklen += chunk.length;
						}
					});
					contentStream.once("end", () => {
						node.textContent = Buffer.concat(chunks, chunklen).toString().replace(/\r?\n/g, "\n");
					});
					contentStream.once("error", (err) => {
						this.emit("error", err);
					});
				}
				break;
			}
			case "data":
				if (this.curnode && this.curnode.decoder) this.curnode.decoder.end();
				if (this.waitUntilAttachmentEnd) {
					this.attachmentCallback = done;
					return;
				}
				break;
			case "body":
				if (this.curnode && this.curnode.decoder && this.curnode.decoder.writable) {
					if (this.curnode.decoder.write(data.value) === false) {
						this.curnode.decoder.once("drain", done);
						return;
					}
				}
				break;
		}
		setImmediate(done);
	}
	/**
	* Formats parsed addresses for an HTML context, every value HTML-escaped.
	*/
	getAddressesHTML(value) {
		return formatAddressesHTML(value);
	}
	/**
	* Formats parsed addresses as plain text, display names quoted.
	*/
	getAddressesText(value) {
		return formatAddressesText(value);
	}
	/**
	* Replaces `cid:` links to image attachments in the HTML content. Call it once the parser has
	* ended. `replaceCallback` is called once for every referenced image attachment and answers with
	* the URL to use instead; `done` gets the updated HTML, or `false` when the message has no HTML.
	* The total length of the URLs written is bounded by `maxInlinedImagesSize`.
	*/
	updateImageLinks(replaceCallback, done) {
		if (!this.html) {
			setImmediate(() => done(null, false));
			return;
		}
		let cids = /* @__PURE__ */ new Map();
		let html = (this.html || "").toString();
		if (this.options.skipImageLinks) return done(null, html);
		let images = /* @__PURE__ */ new Map();
		for (let attachment of this.attachmentList) if (attachment.cid && !images.has(attachment.cid) && /^image\/[\w]+$/i.test(attachment.contentType)) images.set(attachment.cid, attachment);
		for (let [, cid] of html.matchAll(/\bcid:([^'"\s]{1,256})/g)) {
			let attachment = images.get(cid);
			if (attachment && !cids.has(cid)) cids.set(cid, { attachment });
		}
		let cidList = [];
		cids.forEach((entry) => {
			cidList.push(entry);
		});
		let pos = 0;
		let processNext = () => {
			if (pos >= cidList.length) {
				let maxSize = this.options.maxInlinedImagesSize;
				if (typeof maxSize !== "number" || !(maxSize >= 0)) maxSize = MAX_INLINED_IMAGES_SIZE;
				let inlinedSize = 0;
				try {
					html = html.replace(/\bcid:([^'"\s]{1,256})/g, (match, cid) => {
						let url = cids.has(cid) && cids.get(cid).url;
						if (!url) return match;
						url = String(url);
						if (inlinedSize + url.length > maxSize) return match;
						inlinedSize += url.length;
						return url;
					});
				} catch (err) {
					return done(err);
				}
				return done(null, html);
			}
			let entry = cidList[pos++];
			replaceCallback(entry.attachment, (err, url) => {
				if (err) {
					setImmediate(() => done(err));
					return;
				}
				entry.url = url;
				setImmediate(processNext);
			});
		};
		setImmediate(processNext);
	}
	/** @internal */
	canScanSegment(segment) {
		if (segment.length > MAX_LINKIFY_SEGMENT_LENGTH || !/[.:@/]/.test(segment)) return false;
		let labels = 0;
		for (let i = 0, len = segment.length; i < len; i++) {
			let code = segment.charCodeAt(i);
			if (code === 46) {
				if (++labels > MAX_LINKIFY_HOST_LABELS) return false;
			} else if (!isHostChar(code)) labels = 0;
		}
		return true;
	}
	/** @internal */
	findLinks(str) {
		let links = [];
		if (this.linkifyWork >= MAX_LINKIFY_WORK) return links;
		let segmentRegex = /[\S\uFEFF]+/g;
		let segmentMatch;
		while ((segmentMatch = segmentRegex.exec(str)) !== null) {
			let segment = segmentMatch[0];
			if (!this.canScanSegment(segment)) continue;
			let matches = linkify.match(segment);
			for (let i = 0; matches && i < matches.length; i++) {
				matches[i].index += segmentMatch.index;
				matches[i].lastIndex += segmentMatch.index;
				links.push(matches[i]);
			}
			this.linkifyWork += segment.length * (segment.length + 1024);
			if (this.linkifyWork >= MAX_LINKIFY_WORK) break;
		}
		return links;
	}
	/**
	* Converts plain text to HTML the way `textAsHtml` is built: HTML-escaped, paragraphs and line
	* breaks kept, and links turned into anchors unless `skipTextLinks` is set. Returns an empty
	* string when `skipTextToHtml` is set.
	*/
	textToHtml(str) {
		if (this.options.skipTextToHtml) return "";
		str = (str || "").toString();
		let encoded;
		if (!this.options.skipTextLinks) try {
			let links = this.findLinks(str);
			if (links.length) {
				let result = [];
				let last = 0;
				links.forEach((link) => {
					if (last < link.index) {
						let textPart = import_he.default.encode(str.slice(last, link.index), { useNamedReferences: true });
						result.push(textPart);
					}
					let safeUrl = link.url.replace(/"/g, "&quot;");
					let safeText = import_he.default.encode(link.text, { useNamedReferences: true });
					result.push(`<a href="${safeUrl}">${safeText}</a>`);
					last = link.lastIndex;
				});
				let textPart = import_he.default.encode(str.slice(last), { useNamedReferences: true });
				result.push(textPart);
				encoded = result.join("");
			}
		} catch {}
		if (!encoded) encoded = import_he.default.encode(str, { useNamedReferences: true });
		return "<p>" + encoded.replace(/\r?\n/g, "\n").trim().replace(/(^|[^ \t])[ \t]+(?=[\n\r\u2028\u2029]|$)/g, "$1").trim().replace(/\n\n+/g, "</p><p>").trim().replace(/\n/g, "<br/>") + "</p>";
	}
};
//#endregion
//#region node_modules/mailparser/dist/esm/simple-parser.js
function simpleParser(input, options, callback) {
	if (input === null || input === void 0) throw new TypeError("Input cannot be null or undefined.");
	if (!callback && typeof options === "function") {
		callback = options;
		options = false;
	}
	let promise;
	let done;
	if (!callback) promise = new Promise((resolve, reject) => {
		done = (err, mail) => {
			if (err) reject(err);
			else resolve(mail);
		};
	});
	else done = callback;
	let settled = false;
	let settle = (...args) => {
		if (settled) return;
		settled = true;
		done(...args);
	};
	let parserOptions = options || {};
	let keepCidLinks = !!parserOptions.keepCidLinks;
	let mail = { attachments: [] };
	let parser = new MailParser(parserOptions);
	parser.on("error", (err) => {
		settle(err);
	});
	parser.on("headers", (headers) => {
		mail.headers = headers;
		mail.headerLines = parser.headerLines;
		if (parser.otp) mail.otp = parser.otp;
	});
	let reading = false;
	let reader = () => {
		reading = true;
		let data = parser.read();
		if (data === null) {
			reading = false;
			return;
		}
		if (data.type === "text") Object.keys(data).forEach((key) => {
			if ([
				"text",
				"html",
				"textAsHtml",
				"textConversionError"
			].includes(key)) mail[key] = data[key];
		});
		if (data.type === "attachment") {
			let attachment = data;
			mail.attachments.push(attachment);
			let chunks = [];
			let chunklen = 0;
			attachment.content.on("readable", () => {
				let chunk;
				while ((chunk = attachment.content.read()) !== null) {
					chunks.push(chunk);
					chunklen += chunk.length;
				}
			});
			attachment.content.on("end", () => {
				attachment.content = Buffer.concat(chunks, chunklen);
				attachment.release();
				reader();
			});
		} else reader();
	};
	parser.on("readable", () => {
		if (!reading) reader();
	});
	parser.on("end", () => {
		[
			"subject",
			"references",
			"date",
			"to",
			"from",
			"to",
			"cc",
			"bcc",
			"message-id",
			"in-reply-to",
			"reply-to"
		].forEach((key) => {
			if (mail.headers && mail.headers.has(key)) mail[key.replace(/-([a-z])/g, (m, c) => c.toUpperCase())] = mail.headers.get(key);
		});
		if (keepCidLinks) return settle(null, mail);
		parser.updateImageLinks((attachment, done) => done(false, "data:" + attachment.contentType + ";base64," + attachment.content.toString("base64")), (err, html) => {
			if (err) return settle(err);
			mail.html = html;
			settle(null, mail);
		});
	});
	if (typeof input === "string") parser.end(Buffer.from(input));
	else if (Buffer.isBuffer(input)) parser.end(input);
	else input.once("error", (err) => {
		input.destroy();
		parser.destroy();
		settle(err);
	}).pipe(parser);
	return promise;
}
//#endregion
export { detectExtension$1 as _, detectExtension as a, encodeWords as c, isPlainText as d, parseHeaderValue as f, isProtoKey as g, copyOwnKeys as h, buildHeaderValue as i, foldLines as l, safeEncodeURIComponent as m, addressparser as n, detectMimeType as o, quoteString as p, parseAddress as r, encodeWord as s, simpleParser as t, hasLongerLines as u, Encoder as v, Encoder$1 as y };
