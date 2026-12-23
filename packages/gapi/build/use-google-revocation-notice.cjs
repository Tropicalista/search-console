"use strict";
Object.defineProperties(exports, {
	__esModule: { value: true },
	[Symbol.toStringTag]: { value: "Module" }
});
let _wordpress_element = require("@wordpress/element");
let __gapiTokenManager_ts = require("./gapiTokenManager.cjs");
// packages/gapi/src/use-google-revocation-notice.ts
function useGoogleRevocationNotice() {
	const [isRevoked, setIsRevoked] = (0, _wordpress_element.useState)(false);
	(0, _wordpress_element.useEffect)(() => {
		return (0, __gapiTokenManager_ts.subscribeToToken)((newToken, revoked) => {
			if (revoked) setIsRevoked(true);
			else if (newToken?.access_token) setIsRevoked(false);
		});
	}, []);
	const dismissNotice = () => setIsRevoked(false);
	return {
		isRevoked,
		dismissNotice
	};
}
exports.useGoogleRevocationNotice = useGoogleRevocationNotice;

//# sourceMappingURL=use-google-revocation-notice.cjs.map