"use strict";
Object.defineProperties(exports, {
	__esModule: { value: true },
	[Symbol.toStringTag]: { value: "Module" }
});
// packages/gapi/src/gapi-loader.ts
let gapiLoadPromise = null;
const GAPI_SCRIPT_URL = "https://apis.google.com/js/api.js";
function resolveCspNonce(explicitNonce) {
	if (explicitNonce) return explicitNonce;
	const existingNonceScript = document.querySelector("script[nonce]");
	return existingNonceScript?.nonce || existingNonceScript?.getAttribute("nonce") || void 0;
}
function loadGapiClientOnce(cspNonce) {
	if (typeof gapi !== "undefined" && gapi.client) return Promise.resolve();
	if (gapiLoadPromise) return gapiLoadPromise;
	gapiLoadPromise = new Promise((resolve, reject) => {
		const onScriptLoad = () => {
			gapi.load("client", {
				callback: () => resolve(),
				onerror: () => {
					gapiLoadPromise = null;
					reject(/* @__PURE__ */ new Error("Error on loading gapi.client"));
				}
			});
		};
		const onScriptError = (script) => {
			gapiLoadPromise = null;
			script.remove();
			reject(/* @__PURE__ */ new Error(`Error on loading ${GAPI_SCRIPT_URL}`));
		};
		const existingScript = document.querySelector(`script[src="${GAPI_SCRIPT_URL}"]`);
		if (existingScript) {
			if (typeof gapi !== "undefined") onScriptLoad();
			else {
				existingScript.addEventListener("load", onScriptLoad, { once: true });
				existingScript.addEventListener("error", () => onScriptError(existingScript), { once: true });
			}
			return;
		}
		const scriptTag = document.createElement("script");
		scriptTag.src = GAPI_SCRIPT_URL;
		scriptTag.async = true;
		const resolvedNonce = resolveCspNonce(cspNonce);
		if (resolvedNonce) scriptTag.nonce = resolvedNonce;
		scriptTag.onload = onScriptLoad;
		scriptTag.onerror = () => onScriptError(scriptTag);
		document.body.appendChild(scriptTag);
	});
	return gapiLoadPromise;
}
exports.loadGapiClientOnce = loadGapiClientOnce;

//# sourceMappingURL=gapi-loader.cjs.map