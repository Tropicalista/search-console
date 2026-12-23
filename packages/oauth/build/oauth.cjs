"use strict";
Object.defineProperties(exports, {
	__esModule: { value: true },
	[Symbol.toStringTag]: { value: "Module" }
});
let _wordpress_element = require("@wordpress/element");
let _wordpress_components = require("@wordpress/components");
let _wordpress_i18n = require("@wordpress/i18n");
let _react_oauth_google = require("@react-oauth/google");
let react_jsx_runtime = require("react/jsx-runtime");
// packages/oauth/src/oauth.tsx
const SCOPE_ALIASES = {
	email: "https://www.googleapis.com/auth/userinfo.email",
	profile: "https://www.googleapis.com/auth/userinfo.profile"
};
/**
* Decodifica in modo sicuro il payload del JWT (id_token)
* gestendo correttamente la codifica base64url.
* @param idToken
*/
const parseJwtEmail = (idToken) => {
	if (!idToken) return null;
	try {
		const base64Url = idToken.split(".")[1];
		if (!base64Url) return null;
		const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
		const jsonPayload = decodeURIComponent(atob(base64).split("").map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join(""));
		return JSON.parse(jsonPayload)?.email || null;
	} catch {
		return null;
	}
};
const GoogleOAuthControls = ({ scopes, token, getToken, revokeToken }) => {
	const googleLogin = (0, _react_oauth_google.useGoogleLogin)({
		flow: "auth-code",
		onSuccess: ({ code }) => getToken(code),
		scope: scopes.join(" ")
	});
	const userEmail = (0, _wordpress_element.useMemo)(() => parseJwtEmail(token?.id_token), [token?.id_token]);
	const hasRequiredScopes = (0, _wordpress_element.useMemo)(() => {
		const normalizedScopes = scopes.map((scope) => SCOPE_ALIASES[scope] ?? scope);
		return (0, _react_oauth_google.hasGrantedAllScopesGoogle)(token, normalizedScopes[0], ...normalizedScopes.slice(1));
	}, [token, scopes]);
	const isAuthenticated = Boolean(token?.id_token);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: "google-oauth-controls",
		children: [isAuthenticated && !hasRequiredScopes && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.Notice, {
			status: "error",
			isDismissible: false,
			children: (0, _wordpress_i18n.__)("Permissions missing. Please login again and grant all requested Google Search Console permissions.", "search-console")
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			style: {
				display: "flex",
				gap: "12px",
				alignItems: "center",
				marginTop: "12px"
			},
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.Button, {
				variant: isAuthenticated ? "secondary" : "primary",
				onClick: () => googleLogin(),
				icon: "google",
				children: userEmail ? (0, _wordpress_i18n.sprintf)(
					/** translators: %s: Google account email */
					(0, _wordpress_i18n.__)("Connected as %s", "search-console"),
					userEmail
				) : (0, _wordpress_i18n.__)("Login with Google", "search-console")
			}), isAuthenticated && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.Button, {
				variant: "tertiary",
				onClick: revokeToken,
				isDestructive: true,
				size: "small",
				children: (0, _wordpress_i18n.__)("Revoke token", "search-console")
			})]
		})]
	});
};
const GoogleOAuth = ({ credentials, token, getToken, revokeToken, scopes }) => {
	const clientId = credentials?.client_id?.trim();
	const [isScriptLoaded, setIsScriptLoaded] = (0, _wordpress_element.useState)(false);
	if (!clientId) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.Notice, {
		status: "warning",
		isDismissible: false,
		children: (0, _wordpress_i18n.__)("You must insert a Client Id and a Client secret to correctly request your authentication token.", "search-console")
	});
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_react_oauth_google.GoogleOAuthProvider, {
		clientId,
		onScriptLoadSuccess: () => setIsScriptLoaded(true),
		children: isScriptLoaded && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(GoogleOAuthControls, {
			token,
			getToken,
			revokeToken,
			scopes
		})
	});
};
exports.GoogleOAuth = GoogleOAuth;

//# sourceMappingURL=oauth.cjs.map