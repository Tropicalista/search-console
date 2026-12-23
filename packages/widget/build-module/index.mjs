import { createRoot } from "@wordpress/element";
import { SearchAnalyticsWidget } from "./widget.mjs";
import { jsx } from "react/jsx-runtime";
// packages/widget/src/index.tsx
function initWidget() {
	const container = document.getElementById("gsc-dashboard-widget-root");
	if (!container?.dataset.config) return;
	try {
		const data = JSON.parse(container.dataset.config);
		console.log(data);
		createRoot(container).render(/* @__PURE__ */ jsx(SearchAnalyticsWidget, {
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
export { SearchAnalyticsWidget };

//# sourceMappingURL=index.mjs.map