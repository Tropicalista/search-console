import { useMemo } from "@wordpress/element";
import { __ } from "@wordpress/i18n";
import { SearchAnalyticsChart } from "@search-console/dashboard";
import { jsx, jsxs } from "react/jsx-runtime";
// packages/widget/src/widget.tsx
function SearchAnalyticsWidget({ token, nonce, settings, dashboardUrl }) {
	const defaultQuery = useMemo(() => {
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
	return /* @__PURE__ */ jsxs("div", {
		className: "gsc-wp-dashboard-widget",
		children: [/* @__PURE__ */ jsx(SearchAnalyticsChart, {
			token,
			nonce,
			settings,
			query: defaultQuery
		}), /* @__PURE__ */ jsxs("div", {
			style: {
				marginTop: "12px",
				paddingTop: "10px",
				borderTop: "1px solid #dcdcde",
				display: "flex",
				justifyContent: "space-between",
				alignItems: "center",
				fontSize: "12px"
			},
			children: [/* @__PURE__ */ jsx("span", { children: __("Last 28 days", "search-console") }), /* @__PURE__ */ jsx("a", {
				href: dashboardUrl,
				children: __("View complete report →", "search-console")
			})]
		})]
	});
}
export { SearchAnalyticsWidget };

//# sourceMappingURL=widget.mjs.map