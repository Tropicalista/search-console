"use strict";
Object.defineProperties(exports, {
	__esModule: { value: true },
	[Symbol.toStringTag]: { value: "Module" }
});
let _wordpress_element = require("@wordpress/element");
let _wordpress_components = require("@wordpress/components");
let _wordpress_ui = require("@wordpress/ui");
let __utils_ts = require("./utils.cjs");
let _wordpress_i18n = require("@wordpress/i18n");
let react_jsx_runtime = require("react/jsx-runtime");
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
// packages/dashboard/src/toolbar.tsx
function formatLocalDate(date) {
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function parseLocalDate(dateStr) {
	const [y, m, d] = dateStr.split("-").map(Number);
	return new Date(y, m - 1, d);
}
function getPastDate(daysAgo) {
	const d = /* @__PURE__ */ new Date();
	d.setDate(d.getDate() - daysAgo);
	return formatLocalDate(d);
}
const hasFixedValues = (dimension) => dimension === "country" || dimension === "device";
const TEXT_OPERATORS = [
	{
		label: (0, _wordpress_i18n.__)("Contains", "search-console"),
		value: "contains"
	},
	{
		label: (0, _wordpress_i18n.__)("Does not contain", "search-console"),
		value: "notContains"
	},
	{
		label: (0, _wordpress_i18n.__)("Exactly matches", "search-console"),
		value: "equals"
	},
	{
		label: (0, _wordpress_i18n.__)("Does not equal", "search-console"),
		value: "notEquals"
	},
	{
		label: (0, _wordpress_i18n.__)("Matching regex", "search-console"),
		value: "includingRegex"
	},
	{
		label: (0, _wordpress_i18n.__)("Not matching regex", "search-console"),
		value: "excludingRegex"
	}
];
const FIXED_OPERATORS = [{
	label: (0, _wordpress_i18n.__)("Is", "search-console"),
	value: "equals"
}, {
	label: (0, _wordpress_i18n.__)("Is not", "search-console"),
	value: "notEquals"
}];
const findCountry = (text) => {
	const needle = text.trim().toLowerCase();
	return __utils_ts.COUNTRY_OPTIONS.find(({ value, label }) => value === needle || label.toLowerCase() === needle);
};
function SearchAnalyticsToolbar({ query, onChangeQuery }) {
	const [activePreset, setActivePreset] = (0, _wordpress_element.useState)("28d");
	const [isDatePopoverOpen, setIsDatePopoverOpen] = (0, _wordpress_element.useState)(false);
	const [isFilterPopoverOpen, setIsFilterPopoverOpen] = (0, _wordpress_element.useState)(false);
	const [filterDim, setFilterDim] = (0, _wordpress_element.useState)("query");
	const [filterOp, setFilterOp] = (0, _wordpress_element.useState)("contains");
	const [filterExpr, setFilterExpr] = (0, _wordpress_element.useState)("");
	const selectedCountry = findCountry(filterExpr)?.value;
	const applyDatePreset = (preset) => {
		setActivePreset(preset);
		if (preset === "custom") {
			setIsDatePopoverOpen(true);
			return;
		}
		const daysMap = {
			"7d": 9,
			"28d": 30,
			"3m": 92,
			"6m": 182
		};
		onChangeQuery({
			...query,
			startDate: getPastDate(daysMap[preset]),
			endDate: getPastDate(2)
		});
	};
	const changeFilterDim = (dimension) => {
		setFilterDim(dimension);
		setFilterOp(hasFixedValues(dimension) ? "equals" : "contains");
		setFilterExpr(dimension === "device" ? "DESKTOP" : "");
	};
	const handleAddFilter = () => {
		const expression = filterDim === "country" ? findCountry(filterExpr)?.value : filterExpr.trim();
		if (!expression) return;
		const updatedFilters = [...(query.dimensionFilterGroups?.[0]?.filters || []).filter((f) => !(hasFixedValues(filterDim) && filterOp === "equals" && f.dimension === filterDim)), {
			dimension: filterDim,
			operator: filterOp,
			expression
		}];
		onChangeQuery({
			...query,
			dimensionFilterGroups: [{
				groupType: "and",
				filters: updatedFilters
			}]
		});
		changeFilterDim("query");
		setIsFilterPopoverOpen(false);
	};
	const handleRemoveFilter = (indexToRemove) => {
		const updatedFilters = (query.dimensionFilterGroups?.[0]?.filters || []).filter((_, idx) => idx !== indexToRemove);
		onChangeQuery({
			...query,
			dimensionFilterGroups: updatedFilters.length > 0 ? [{
				groupType: "and",
				filters: updatedFilters
			}] : void 0
		});
	};
	const activeFilters = query.dimensionFilterGroups?.[0]?.filters || [];
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: style_module_default.toolbar,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.SelectControl, {
				value: query.type || "web",
				options: [
					{
						label: (0, _wordpress_i18n.__)("Search type: Web", "search-console"),
						value: "web"
					},
					{
						label: (0, _wordpress_i18n.__)("Search type: Image", "search-console"),
						value: "image"
					},
					{
						label: (0, _wordpress_i18n.__)("Search type: Video", "search-console"),
						value: "video"
					},
					{
						label: (0, _wordpress_i18n.__)("Search type: News", "search-console"),
						value: "news"
					},
					{
						label: (0, _wordpress_i18n.__)("Search type: Discover", "search-console"),
						value: "discover"
					}
				],
				onChange: (val) => onChangeQuery({
					...query,
					type: val
				})
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: style_module_default.popoverWrapper,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.Button, {
					variant: "secondary",
					onClick: () => setIsFilterPopoverOpen((prev) => !prev),
					children: "+ New filter"
				}), isFilterPopoverOpen && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.Popover, {
					position: "bottom right",
					onClose: () => setIsFilterPopoverOpen(false),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: style_module_default.filterPopoverContent,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.SelectControl, {
								label: "Dimension",
								value: filterDim,
								options: [
									{
										label: "Query",
										value: "query"
									},
									{
										label: "Page",
										value: "page"
									},
									{
										label: "Country",
										value: "country"
									},
									{
										label: "Device",
										value: "device"
									}
								],
								onChange: changeFilterDim
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.SelectControl, {
								label: "Condition",
								value: filterOp,
								options: hasFixedValues(filterDim) ? FIXED_OPERATORS : TEXT_OPERATORS,
								onChange: setFilterOp
							}),
							filterDim === "country" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_wordpress_ui.Autocomplete.Root, {
								inline: true,
								open: true,
								items: __utils_ts.COUNTRY_OPTIONS,
								itemToStringValue: (item) => item.label,
								value: filterExpr,
								onValueChange: setFilterExpr,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Autocomplete.Input, {
										"aria-label": "Country",
										placeholder: "Cerca un paese..."
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Autocomplete.Empty, { children: "Nessun paese trovato." }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Autocomplete.List, {
										style: {
											maxHeight: 200,
											overflowY: "auto"
										},
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Autocomplete.ListBody, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Autocomplete.Collection, { children: (item) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Autocomplete.Item, {
											value: item,
											onClick: () => setFilterExpr(item.label),
											"aria-current": item.value === selectedCountry,
											style: item.value === selectedCountry ? {
												background: "color-mix(in srgb, var(--wp-admin-theme-color, #3858e9) 12%, transparent)",
												fontWeight: 600
											} : void 0,
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_wordpress_ui.Autocomplete.ItemLabel, { children: [item.value === selectedCountry && "✓ ", item.label] })
										}, item.value) }) })
									})
								]
							}),
							filterDim === "device" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.SelectControl, {
								label: (0, _wordpress_i18n.__)("Device", "search-console"),
								value: filterExpr,
								options: __utils_ts.DEVICE_OPTIONS,
								onChange: setFilterExpr
							}),
							!hasFixedValues(filterDim) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.TextControl, {
								label: (0, _wordpress_i18n.__)("Value", "search-console"),
								value: filterExpr,
								onChange: setFilterExpr,
								placeholder: (0, _wordpress_i18n.__)("E.g. wordpress, /blog/…", "search-console")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: style_module_default.filterPopoverActions,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.Button, {
									variant: "tertiary",
									onClick: () => setIsFilterPopoverOpen(false),
									children: "Cancel"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.Button, {
									variant: "primary",
									onClick: handleAddFilter,
									disabled: filterDim === "country" ? !findCountry(filterExpr) : !filterExpr.trim(),
									accessibleWhenDisabled: true,
									children: "Apply"
								})]
							})
						]
					})
				})]
			}),
			activeFilters.map((filter, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: style_module_default.filterChip,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
					filter.dimension,
					": ",
					filter.operator,
					" “",
					hasFixedValues(filter.dimension) ? (0, __utils_ts.formatDimensionLabel)(filter.dimension, filter.expression) : filter.expression,
					"”"
				] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => handleRemoveFilter(index),
					className: style_module_default.filterChipRemove,
					"aria-label": (0, _wordpress_i18n.__)("Remove filter", "search-console"),
					children: "×"
				})]
			}, `${filter.dimension}-${filter.expression}-${index}`)),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: style_module_default.dateWrapper,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_wordpress_components.Button, {
					variant: "secondary",
					onClick: () => setIsDatePopoverOpen((prev) => !prev),
					children: [
						"Date: ",
						query.startDate,
						" → ",
						query.endDate
					]
				}), isDatePopoverOpen && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.Popover, {
					position: "bottom left",
					onClose: () => setIsDatePopoverOpen(false),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: style_module_default.datePopoverContent,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: style_module_default.presetButtons,
							children: [
								["7d", (0, _wordpress_i18n.__)("Last 7 days", "search-console")],
								["28d", (0, _wordpress_i18n.__)("Last 28 days", "search-console")],
								["3m", (0, _wordpress_i18n.__)("Last 3 months", "search-console")],
								["6m", (0, _wordpress_i18n.__)("Last 6 months", "search-console")]
							].map(([key, label]) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.Button, {
								variant: activePreset === key ? "primary" : "secondary",
								size: "small",
								onClick: () => {
									applyDatePreset(key);
									setIsDatePopoverOpen(false);
								},
								children: label
							}, key))
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.RangeCalendar, {
							defaultValue: {
								from: parseLocalDate(query.startDate),
								to: parseLocalDate(query.endDate)
							},
							onValueChange: (range) => {
								if (range?.from && range?.to) {
									setActivePreset("custom");
									onChangeQuery({
										...query,
										startDate: formatLocalDate(range.from),
										endDate: formatLocalDate(range.to)
									});
								}
							},
							disabled: { after: parseLocalDate(getPastDate(2)) }
						}, `${query.startDate}-${query.endDate}`)]
					})
				})]
			})
		]
	});
}
exports.SearchAnalyticsToolbar = SearchAnalyticsToolbar;

//# sourceMappingURL=toolbar.cjs.map