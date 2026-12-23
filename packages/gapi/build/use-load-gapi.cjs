"use strict";
Object.defineProperties(exports, {
	__esModule: { value: true },
	[Symbol.toStringTag]: { value: "Module" }
});
let _wordpress_element = require("@wordpress/element");
// packages/gapi/src/use-load-gapi.ts
function useLoadGapi(options = {}) {
	const { nonce, onScriptLoadSuccess, onScriptLoadError } = options;
	const [isGapiReady, setIsGapiReady] = (0, _wordpress_element.useState)(() => Boolean(window.gapi?.client));
	const onScriptLoadSuccessRef = (0, _wordpress_element.useRef)(onScriptLoadSuccess);
	onScriptLoadSuccessRef.current = onScriptLoadSuccess;
	const onScriptLoadErrorRef = (0, _wordpress_element.useRef)(onScriptLoadError);
	onScriptLoadErrorRef.current = onScriptLoadError;
	(0, _wordpress_element.useEffect)(() => {
		if (window.gapi?.client) {
			setIsGapiReady(true);
			onScriptLoadSuccessRef.current?.();
			return;
		}
		const initGapiClient = () => {
			window.gapi.load("client", () => {
				setIsGapiReady(true);
				onScriptLoadSuccessRef.current?.();
			});
		};
		const existingScript = document.querySelector("script[src=\"https://apis.google.com/js/api.js\"]");
		if (existingScript) {
			if (window.gapi) initGapiClient();
			else existingScript.addEventListener("load", initGapiClient);
			return;
		}
		const scriptTag = document.createElement("script");
		scriptTag.src = "https://apis.google.com/js/api.js";
		scriptTag.async = true;
		scriptTag.defer = true;
		if (nonce) scriptTag.nonce = nonce;
		scriptTag.onload = initGapiClient;
		scriptTag.onerror = () => {
			setIsGapiReady(false);
			onScriptLoadErrorRef.current?.();
		};
		document.body.appendChild(scriptTag);
	}, [nonce]);
	return isGapiReady;
}
exports.useLoadGapi = useLoadGapi;

//# sourceMappingURL=use-load-gapi.cjs.map