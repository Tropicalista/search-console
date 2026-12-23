"use strict";
Object.defineProperties(exports, {
	__esModule: { value: true },
	[Symbol.toStringTag]: { value: "Module" }
});
let _wordpress_element = require("@wordpress/element");
let __widget_tsx = require("./widget.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
// packages/widget/src/index.tsx
function initWidget() {
	const container = document.getElementById("gsc-dashboard-widget-root");
	if (!container?.dataset.config) return;
	try {
		const data = JSON.parse(container.dataset.config);
		console.log(data);
		(0, _wordpress_element.createRoot)(container).render(/* @__PURE__ */ (0, react_jsx_runtime.jsx)(__widget_tsx.SearchAnalyticsWidget, {
			token: data.token,
			nonce: data.nonce,
			settings: data.settings,
			dashboardUrl: data.dashboardUrl
		}));
	} catch (err) {
		console.error("Errore parsing configurazione widget Search Console:", err);
	}
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initWidget);
else initWidget();
Object.defineProperty(exports, "SearchAnalyticsWidget", {
	enumerable: true,
	get: function() {
		return __widget_tsx.SearchAnalyticsWidget;
	}
});

//# sourceMappingURL=index.cjs.map