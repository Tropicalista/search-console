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
let _wordpress_element = require("@wordpress/element");
let _wordpress_components = require("@wordpress/components");
let _wordpress_dataviews = require("@wordpress/dataviews");
let _wordpress_i18n = require("@wordpress/i18n");
let _wordpress_api_fetch = require("@wordpress/api-fetch");
let __utils_ts = require("./utils.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
_wordpress_api_fetch = __toESM(_wordpress_api_fetch);
// node_modules/.pnpm/@wordpress+style-runtime@0.17.0/node_modules/@wordpress/style-runtime/src/index.ts
const STYLE_HASH_ATTRIBUTE = "data-wp-hash";
/**
* Returns the shared style runtime registry.
*
* The registry is stored on `globalThis` so separately bundled copies of this
* package can coordinate through the same document and style maps.
*
* @return The shared runtime registry.
*/
function getRuntime() {
	const globalScope = globalThis;
	if (globalScope.__wpStyleRuntime) return globalScope.__wpStyleRuntime;
	globalScope.__wpStyleRuntime = {
		documents: /* @__PURE__ */ new Map(),
		styles: /* @__PURE__ */ new Map(),
		injectedStyles: /* @__PURE__ */ new WeakMap()
	};
	if (typeof document !== "undefined") registerDocument(document);
	return globalScope.__wpStyleRuntime;
}
/**
* Checks whether a document already contains a style tag for a hash.
*
* @param targetDocument Document to inspect.
* @param hash           Stable hash for the transformed CSS.
*
* @return Whether the style hash already exists in the document.
*/
function documentContainsStyleHash(targetDocument, hash) {
	if (!targetDocument.head) return false;
	for (const style of targetDocument.head.querySelectorAll(`style[${STYLE_HASH_ATTRIBUTE}]`)) if (style.getAttribute(STYLE_HASH_ATTRIBUTE) === hash) return true;
	return false;
}
/**
* Injects a registered style into a document, unless that document already
* contains a style tag for the same hash.
*
* @param targetDocument Document to inject the style into.
* @param hash           Stable hash for the transformed CSS.
* @param css            CSS text to inject.
*/
function injectStyle(targetDocument, hash, css) {
	if (!targetDocument.head) return;
	const runtime = getRuntime();
	let injectedStyles = runtime.injectedStyles.get(targetDocument);
	if (!injectedStyles) {
		injectedStyles = /* @__PURE__ */ new Set();
		runtime.injectedStyles.set(targetDocument, injectedStyles);
	}
	if (injectedStyles.has(hash)) return;
	if (documentContainsStyleHash(targetDocument, hash)) {
		injectedStyles.add(hash);
		return;
	}
	const style = targetDocument.createElement("style");
	style.setAttribute(STYLE_HASH_ATTRIBUTE, hash);
	style.appendChild(targetDocument.createTextNode(css));
	targetDocument.head.appendChild(style);
	injectedStyles.add(hash);
}
/**
* Registers a document as a style injection target.
*
* Existing registered styles are replayed into the document immediately.
* Documents are reference-counted so multiple providers can safely register the
* same document without one cleanup removing it while another registration is
* still active.
*
* @param targetDocument Document to receive registered styles.
* @return Cleanup function that unregisters this document registration.
*/
function registerDocument(targetDocument) {
	const runtime = getRuntime();
	runtime.documents.set(targetDocument, (runtime.documents.get(targetDocument) ?? 0) + 1);
	for (const [hash, css] of runtime.styles) injectStyle(targetDocument, hash, css);
	return () => {
		const count = runtime.documents.get(targetDocument);
		if (count === void 0) return;
		if (count <= 1) {
			runtime.documents.delete(targetDocument);
			return;
		}
		runtime.documents.set(targetDocument, count - 1);
	};
}
/**
* Registers a style and injects it into all registered documents.
*
* The hash is used as the deduplication key, so calling this repeatedly with
* the same hash will not add duplicate style tags to a document.
* Registered styles are retained for the lifetime of the page so they can be
* replayed into documents that are registered later.
*
* @param hash Stable hash for the transformed CSS.
* @param css  CSS text to inject.
*/
function registerStyle(hash, css) {
	const runtime = getRuntime();
	runtime.styles.set(hash, css);
	for (const targetDocument of runtime.documents.keys()) injectStyle(targetDocument, hash, css);
}
// packages/dashboard/src/style.module.css
if (typeof process === "undefined" || process.env.NODE_ENV !== "test") registerStyle("1330e2c039", ".a9aa2350b366438b__chart{margin-bottom:16px}._0fff33e3994ea4f9__toolbar{align-items:center;background-color:#fff;border:1px solid #dcdcde;border-radius:4px;display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;padding:12px 16px}._2866a0985a04fb24__popoverWrapper{position:relative}.e014ce5b81d060dc__dateWrapper{margin-left:auto;position:relative}.a5052cf3b51ff861__datePopoverContent{min-width:300px;padding:16px}.e74db058e192c84d__presetButtons{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px}._15aa4eaf0736527d__filterPopoverContent{display:flex;flex-direction:column;gap:12px;padding:16px;width:280px}._2a849ac362e25785__filterPopoverActions{display:flex;gap:8px;justify-content:flex-end}.c7b4fbddc97776f2__filterChip{align-items:center;background-color:#e8f0fe;border-radius:16px;color:#1967d2;display:inline-flex;font-size:12px;font-weight:500;gap:6px;padding:4px 10px}.b7b9a2884c5ee61a__filterChipRemove{background:transparent;border:none;color:#1967d2;cursor:pointer;font-weight:700;line-height:1;padding:0}.b7b9a2884c5ee61a__filterChipRemove:hover{color:#174ea6}._2f1ae2bb294436d5__metricsGrid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));margin-bottom:20px}._794554008548e6f8__metricCard{background-color:#f6f7f7;border:1px solid #dcdcde;border-radius:4px;border-top:4px solid transparent;color:#646970;cursor:pointer;padding:14px 16px;text-align:left;transition:background-color .15s ease,box-shadow .15s ease}._794554008548e6f8__metricCard:hover{background-color:#fff;box-shadow:0 1px 3px rgba(0,0,0,.08)}._8617b3ae657b73d1__metricCardActive{background-color:#fff;border-top-color:var(--metric-color,#4285f4);color:#1d2327}.cf567da476482b69__metricLabel{font-size:12px;font-weight:500;margin-bottom:6px}.e221ab1e8e2ba222__metricValue{color:#50575e;font-size:24px;font-weight:600}._8617b3ae657b73d1__metricCardActive .e221ab1e8e2ba222__metricValue{color:var(--metric-color,#4285f4)}._67b3ad8966d011b9__tableWrapper{margin-top:24px}.ca892fdaf127246f__tableLoading{padding:24px;text-align:center}._2199b0268cc0f752__pageLink{word-break:break-all}");
var style_module_default = {
	"chart": "a9aa2350b366438b__chart",
	"toolbar": "_0fff33e3994ea4f9__toolbar",
	"popoverWrapper": "_2866a0985a04fb24__popoverWrapper",
	"dateWrapper": "e014ce5b81d060dc__dateWrapper",
	"datePopoverContent": "a5052cf3b51ff861__datePopoverContent",
	"presetButtons": "e74db058e192c84d__presetButtons",
	"filterPopoverContent": "_15aa4eaf0736527d__filterPopoverContent",
	"filterPopoverActions": "_2a849ac362e25785__filterPopoverActions",
	"filterChip": "c7b4fbddc97776f2__filterChip",
	"filterChipRemove": "b7b9a2884c5ee61a__filterChipRemove",
	"metricsGrid": "_2f1ae2bb294436d5__metricsGrid",
	"metricCard": "_794554008548e6f8__metricCard",
	"metricCardActive": "_8617b3ae657b73d1__metricCardActive",
	"metricLabel": "cf567da476482b69__metricLabel",
	"metricValue": "e221ab1e8e2ba222__metricValue",
	"tableWrapper": "_67b3ad8966d011b9__tableWrapper",
	"tableLoading": "ca892fdaf127246f__tableLoading",
	"pageLink": "_2199b0268cc0f752__pageLink"
};
// packages/dashboard/src/table.tsx
const DIMENSION_TABS = [
	{
		name: "query",
		title: "Query",
		columnLabel: "Most frequent queries"
	},
	{
		name: "page",
		title: "Pages",
		columnLabel: "Main pages"
	},
	{
		name: "country",
		title: "Countries",
		columnLabel: "Countries"
	},
	{
		name: "device",
		title: "Devices",
		columnLabel: "Devices"
	}
];
function SearchAnalyticsTable({ query }) {
	const [activeDimension, setActiveDimension] = (0, _wordpress_element.useState)("query");
	const [rawRows, setRawRows] = (0, _wordpress_element.useState)([]);
	const [isLoading, setIsLoading] = (0, _wordpress_element.useState)(true);
	const [apiError, setApiError] = (0, _wordpress_element.useState)(null);
	const [view, setView] = (0, _wordpress_element.useState)({
		type: "table",
		search: "",
		page: 1,
		perPage: 10,
		fields: [
			"dimensionValue",
			"clicks",
			"impressions",
			"ctr",
			"avgPosition"
		],
		sort: {
			field: "clicks",
			direction: "desc"
		},
		layout: {},
		filters: []
	});
	const queryKey = JSON.stringify(query);
	(0, _wordpress_element.useEffect)(() => {
		let isMounted = true;
		const parsedQuery = JSON.parse(queryKey);
		async function fetchDimensionData() {
			setIsLoading(true);
			setApiError(null);
			try {
				const response = await (0, _wordpress_api_fetch.default)({
					path: "/search-console/v1/query",
					method: "POST",
					data: {
						...parsedQuery,
						dimensions: [activeDimension],
						rowLimit: parsedQuery.rowLimit ?? 1e3
					}
				});
				if (isMounted) {
					const mapped = (response.rows || []).map((row, idx) => {
						const rawKey = row.keys?.[0] || "";
						const formattedValue = (0, __utils_ts.formatDimensionLabel)(activeDimension, rawKey);
						return {
							id: `${activeDimension}-${idx}-${rawKey}`,
							dimensionValue: formattedValue,
							clicks: row.clicks ?? 0,
							impressions: row.impressions ?? 0,
							ctr: Number(((row.ctr ?? 0) * 100).toFixed(2)),
							avgPosition: Number((row.position ?? 0).toFixed(1))
						};
					});
					setRawRows(mapped);
					setView((prev) => ({
						...prev,
						page: 1
					}));
				}
			} catch (err) {
				if (isMounted) setApiError(err?.message || "Error while retrieving the Search Analytics table.");
			} finally {
				if (isMounted) setIsLoading(false);
			}
		}
		fetchDimensionData();
		return () => {
			isMounted = false;
		};
	}, [queryKey, activeDimension]);
	const currentTabConfig = (0, _wordpress_element.useMemo)(() => DIMENSION_TABS.find((t) => t.name === activeDimension) || DIMENSION_TABS[0], [activeDimension]);
	const fields = (0, _wordpress_element.useMemo)(() => [
		{
			id: "dimensionValue",
			label: currentTabConfig.columnLabel,
			enableGlobalSearch: true,
			enableHiding: false,
			render: ({ item }) => {
				if (activeDimension === "page") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
					href: item.dimensionValue,
					target: "_blank",
					rel: "noopener noreferrer",
					className: style_module_default.pageLink,
					children: item.dimensionValue
				});
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: item.dimensionValue });
			}
		},
		{
			id: "clicks",
			label: (0, _wordpress_i18n.__)("Clicks", "search-console"),
			type: "integer",
			render: ({ item }) => item.clicks.toLocaleString("it-IT")
		},
		{
			id: "impressions",
			label: (0, _wordpress_i18n.__)("Impressions", "search-console"),
			type: "integer",
			render: ({ item }) => item.impressions.toLocaleString("it-IT")
		},
		{
			id: "ctr",
			label: "CTR",
			type: "number",
			render: ({ item }) => `${item.ctr.toFixed(2).replace(".", ",")}%`
		},
		{
			id: "avgPosition",
			label: (0, _wordpress_i18n.__)("Position", "search-console"),
			type: "number",
			render: ({ item }) => item.avgPosition > 0 ? item.avgPosition.toFixed(1).replace(".", ",") : "-"
		}
	], [currentTabConfig.columnLabel, activeDimension]);
	const { data: processedData, paginationInfo } = (0, _wordpress_element.useMemo)(() => {
		return (0, _wordpress_dataviews.filterSortAndPaginate)(rawRows, view, fields);
	}, [
		rawRows,
		view,
		fields
	]);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		className: style_module_default.tableWrapper,
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.TabPanel, {
			tabs: DIMENSION_TABS,
			onSelect: (tabName) => setActiveDimension(tabName),
			children: () => {
				if (apiError) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.Notice, {
					status: "error",
					isDismissible: false,
					children: apiError
				});
				if (isLoading) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: style_module_default.tableLoading,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.Spinner, {})
				});
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_dataviews.DataViews, {
					data: processedData,
					fields,
					view,
					onChangeView: setView,
					paginationInfo,
					defaultLayouts: { table: {} }
				});
			}
		})
	});
}
exports.SearchAnalyticsTable = SearchAnalyticsTable;

//# sourceMappingURL=table.cjs.map