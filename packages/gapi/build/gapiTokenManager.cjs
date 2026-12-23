"use strict";
Object.defineProperties(exports, {
	__esModule: { value: true },
	[Symbol.toStringTag]: { value: "Module" }
});
// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
			desc = __getOwnPropDesc(from, key);
			__defProp(to, key, {
				get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
				enumerable: !desc || desc.enumerable
			});
		}
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
let _wordpress_api_fetch = require("@wordpress/api-fetch");
_wordpress_api_fetch = __toESM(_wordpress_api_fetch);
// packages/gapi/src/gapiTokenManager.ts
let currentToken = null;
let refreshPromise = null;
const listeners = /* @__PURE__ */ new Set();
function setInitialToken(token) {
	if (!currentToken && token) currentToken = token;
}
function subscribeToToken(listener) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}
function notifyListeners(token, isRevoked = false) {
	listeners.forEach((listener) => listener(token, isRevoked));
}
function isTokenExpired(token) {
	const bufferMs = 12e4;
	if (token.created_at && token.expires_in) {
		const expiresAtMs = (token.created_at + token.expires_in) * 1e3;
		return Date.now() >= expiresAtMs - bufferMs;
	}
	return false;
}
async function refreshAccessToken() {
	if (refreshPromise) return refreshPromise;
	refreshPromise = (0, _wordpress_api_fetch.default)({
		path: "/search-console/v1/refresh",
		method: "POST"
	}).then((newToken) => {
		currentToken = newToken;
		if (typeof gapi !== "undefined" && gapi.client) gapi.client.setToken({ access_token: newToken.access_token });
		notifyListeners(newToken, false);
		return newToken;
	}).catch((error) => {
		if (error?.code === "google_token_revoked" || error?.code === "missing_refresh_token") {
			currentToken = null;
			if (typeof gapi !== "undefined" && gapi.client) gapi.client.setToken(null);
			notifyListeners(null, true);
		}
		throw error;
	}).finally(() => {
		refreshPromise = null;
	});
	return refreshPromise;
}
async function getValidAccessToken() {
	if (!currentToken?.access_token) throw new Error("Nessun token Google disponibile");
	if (isTokenExpired(currentToken)) return (await refreshAccessToken()).access_token;
	return currentToken.access_token;
}
async function executeGapiRequest(requestFn) {
	const validToken = await getValidAccessToken();
	gapi.client.setToken({ access_token: validToken });
	try {
		return await requestFn();
	} catch (error) {
		if ((error?.status || error?.result?.error?.code) === 401) {
			const refreshed = await refreshAccessToken();
			gapi.client.setToken({ access_token: refreshed.access_token });
			return await requestFn();
		}
		throw error;
	}
}
exports.executeGapiRequest = executeGapiRequest;
exports.getValidAccessToken = getValidAccessToken;
exports.refreshAccessToken = refreshAccessToken;
exports.setInitialToken = setInitialToken;
exports.subscribeToToken = subscribeToToken;

//# sourceMappingURL=gapiTokenManager.cjs.map