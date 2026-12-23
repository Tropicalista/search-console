import { createRoot } from "@wordpress/element";
import { SearchAnalyticsWidget } from "./widget.mjs";
import { jsx } from "react/jsx-runtime";
// packages/widget/src/index.tsx
function initWidget() {
	const container = document.getElementById("gsc-dashboard-widget-root");
	if (!container) return;
	createRoot(container).render(/* @__PURE__ */ jsx(SearchAnalyticsWidget, { dashboardUrl: container.dataset.dashboardUrl || "" }));
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initWidget);
else initWidget();
export { SearchAnalyticsWidget };

//# sourceMappingURL=index.mjs.map