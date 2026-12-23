"use strict";
Object.defineProperties(exports, {
	__esModule: { value: true },
	[Symbol.toStringTag]: { value: "Module" }
});
let _wordpress_element = require("@wordpress/element");
let _wordpress_i18n = require("@wordpress/i18n");
let _search_console_dashboard = require("@search-console/dashboard");
let react_jsx_runtime = require("react/jsx-runtime");
// packages/widget/src/widget.tsx
function SearchAnalyticsWidget({ token, nonce, settings, dashboardUrl }) {
	const defaultQuery = (0, _wordpress_element.useMemo)(() => {
		const end = /* @__PURE__ */ new Date();
		end.setDate(end.getDate() - 2);
		const start = /* @__PURE__ */ new Date();
		start.setDate(start.getDate() - 30);
		return {
			startDate: start.toISOString().split("T")[0],
			endDate: end.toISOString().split("T")[0],
			type: "web"
		};
	}, []);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: "gsc-wp-dashboard-widget",
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_search_console_dashboard.SearchAnalyticsChart, {
			token,
			nonce,
			settings,
			query: defaultQuery
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			style: {
				marginTop: "12px",
				paddingTop: "10px",
				borderTop: "1px solid #dcdcde",
				display: "flex",
				justifyContent: "space-between",
				alignItems: "center",
				fontSize: "12px"
			},
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: (0, _wordpress_i18n.__)("Last 28 days", "search-console") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
				href: dashboardUrl,
				children: (0, _wordpress_i18n.__)("View complete report →", "search-console")
			})]
		})]
	});
}
exports.SearchAnalyticsWidget = SearchAnalyticsWidget;

//# sourceMappingURL=widget.cjs.map