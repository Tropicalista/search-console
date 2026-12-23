"use strict";
Object.defineProperties(exports, {
	__esModule: { value: true },
	[Symbol.toStringTag]: { value: "Module" }
});
let _wordpress_element = require("@wordpress/element");
let __gapi_loader_ts = require("./gapi-loader.cjs");
let __gapiTokenManager_ts = require("./gapiTokenManager.cjs");
// packages/gapi/src/use-gapi.ts
const discoveryDocsCache = /* @__PURE__ */ new Map();
function loadDiscoveryDocOnce(url) {
	const cached = discoveryDocsCache.get(url);
	if (cached) return cached;
	const promise = gapi.client.load(url).catch((err) => {
		discoveryDocsCache.delete(url);
		throw err;
	});
	discoveryDocsCache.set(url, promise);
	return promise;
}
function useGapiClient({ token, discoveryDocs = [], nonce, onTokenRefreshed }) {
	const [isReady, setIsReady] = (0, _wordpress_element.useState)(false);
	const [error, setError] = (0, _wordpress_element.useState)(null);
	const onTokenRefreshedRef = (0, _wordpress_element.useRef)(onTokenRefreshed);
	onTokenRefreshedRef.current = onTokenRefreshed;
	const docsKey = discoveryDocs.join(",");
	(0, _wordpress_element.useEffect)(() => {
		if (token) (0, __gapiTokenManager_ts.setInitialToken)(token);
	}, [token]);
	(0, _wordpress_element.useEffect)(() => {
		if (!onTokenRefreshed) return;
		return (0, __gapiTokenManager_ts.subscribeToToken)((newToken) => {
			onTokenRefreshedRef.current?.(newToken ?? false);
			if (!newToken) setIsReady(false);
		});
	}, []);
	(0, _wordpress_element.useEffect)(() => {
		if (!token?.access_token) {
			setIsReady(false);
			return;
		}
		let isMounted = true;
		async function setup() {
			try {
				setError(null);
				await (0, __gapi_loader_ts.loadGapiClientOnce)(nonce);
				const validAccessToken = await (0, __gapiTokenManager_ts.getValidAccessToken)();
				gapi.client.setToken({ access_token: validAccessToken });
				const docsToLoad = docsKey ? docsKey.split(",") : [];
				if (docsToLoad.length > 0) await Promise.all(docsToLoad.map((url) => loadDiscoveryDocOnce(url)));
				if (isMounted) setIsReady(true);
			} catch (err) {
				if (isMounted) {
					setError(err);
					setIsReady(false);
				}
			}
		}
		setup();
		return () => {
			isMounted = false;
		};
	}, [
		token?.access_token,
		docsKey,
		nonce
	]);
	return {
		isReady,
		error,
		executeRequest: __gapiTokenManager_ts.executeGapiRequest
	};
}
exports.useGapiClient = useGapiClient;

//# sourceMappingURL=use-gapi.cjs.map