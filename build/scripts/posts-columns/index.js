(function(_wordpress_element, _wordpress_i18n, _wordpress_escape_html, _wordpress_date, _wordpress_api_fetch, react_jsx_runtime) {

"use strict";
// \0rolldown/runtime.js
	var __create = Object.create;
	var __defProp = Object.defineProperty;
	var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
	var __getOwnPropNames = Object.getOwnPropertyNames;
	var __getProtoOf = Object.getPrototypeOf;
	var __hasOwnProp = Object.prototype.hasOwnProperty;
	var __copyProps = (to, from, except, desc) => {
		if (from && typeof from === "object" || typeof from === "function") {
			for (let key of __getOwnPropNames(from)) {
				if (!__hasOwnProp.call(to, key) && key !== except) {
					desc = __getOwnPropDesc(from, key);
					__defProp(to, key, {
						get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
						enumerable: !desc || desc.enumerable
					});
				}
			}
		}
		return to;
	};
	var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
		value: mod,
		enumerable: true
	}) : target, mod));

_wordpress_api_fetch = __toESM(_wordpress_api_fetch, 1);

// packages/posts-columns/build-module/posts-columns.mjs
	const MAX_REGEX_LENGTH = 4096;
	const PREFIX = "(?i)^https?://(?:";
	const SUFFIX = ")/?$";
	function daysAgo(days) {
		const date = /* @__PURE__ */ new Date();
		date.setDate(date.getDate() - days);
		return (0, _wordpress_date.dateI18n)("Y-m-d", date);
	}
	function normalizeUrl(url) {
		return url.replace(/^https?:\/\//, "").replace(/\/$/, "").toLowerCase();
	}
	function escapeRegex(value) {
		return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	}
	function buildUrlRegexes(urls) {
		const regexes = [];
		let parts = [];
		const build = () => PREFIX + parts.join("|") + SUFFIX;
		for (const url of new Set(urls.map(normalizeUrl).filter(Boolean))) {
			parts.push(escapeRegex(url));
			if (parts.length > 1 && build().length > MAX_REGEX_LENGTH) {
				const last = parts.pop();
				regexes.push(build());
				parts = [last];
			}
		}
		if (parts.length) regexes.push(build());
		return regexes;
	}
	function formatNumber(value, decimals = 0) {
		return value.toLocaleString("it-IT", {
			minimumFractionDigits: decimals,
			maximumFractionDigits: decimals
		});
	}
	function formatDelta(diff, decimals, suffix = "", lowerIsBetter = false) {
		const rounded = Number(diff.toFixed(decimals));
		if (rounded === 0) return "";
		return ` <span style="color:${(lowerIsBetter ? rounded < 0 : rounded > 0) ? "#008a20" : "#d63638"};">(${rounded > 0 ? "+" : ""}${formatNumber(rounded, decimals)}${suffix})</span>`;
	}
	function PostsColumns() {
		(0, _wordpress_element.useEffect)(() => {
			const cells = document.querySelectorAll(".gsc-post-cell[data-url]");
			if (cells.length === 0) return;
			async function fetchMetrics(regexes, startDate, endDate) {
				const responses = await Promise.all(regexes.map((expression) => (0, _wordpress_api_fetch.default)({
					path: "/search-console/v1/query",
					method: "POST",
					data: {
						startDate,
						endDate,
						dimensions: ["page"],
						dimensionFilterGroups: [{ filters: [{
							dimension: "page",
							operator: "includingRegex",
							expression
						}] }],
						rowLimit: 5e3
					}
				})));
				const metrics = /* @__PURE__ */ new Map();
				responses.flatMap((response) => response.rows).forEach((row) => {
					const key = normalizeUrl(row.keys?.[0] || "");
					if (key && !metrics.has(key)) metrics.set(key, row);
				});
				return metrics;
			}
			async function fetchAndPopulate() {
				try {
					const regexes = buildUrlRegexes(Array.from(cells, (cell) => cell.dataset.url || ""));
					const [current, previous] = await Promise.all([fetchMetrics(regexes, daysAgo(29), daysAgo(2)), fetchMetrics(regexes, daysAgo(57), daysAgo(30))]);
					cells.forEach((cell) => {
						const key = normalizeUrl(cell.dataset.url || "");
						const stats = current.get(key);
						const old = previous.get(key);
						if (!stats) {
							cell.innerHTML = "<span style=\"color:#8c8f94;\">No data</span>";
							return;
						}
						const clicks = formatNumber(stats.clicks ?? 0);
						const impressions = formatNumber(stats.impressions ?? 0);
						const ctr = `${formatNumber((stats.ctr ?? 0) * 100, 1)}%`;
						const position = stats.position ? formatNumber(stats.position, 1) : "-";
						const delta = {
							clicks: old ? formatDelta((stats.clicks ?? 0) - (old.clicks ?? 0), 0) : "",
							impressions: old ? formatDelta((stats.impressions ?? 0) - (old.impressions ?? 0), 0) : "",
							ctr: old ? formatDelta(((stats.ctr ?? 0) - (old.ctr ?? 0)) * 100, 1, " pt") : "",
							position: stats.position && old?.position ? formatDelta(stats.position - old.position, 1, "", true) : ""
						};
						const labels = {
							clicks: (0, _wordpress_escape_html.escapeHTML)((0, _wordpress_i18n.__)("Clicks:", "search-console")),
							impressions: (0, _wordpress_escape_html.escapeHTML)((0, _wordpress_i18n.__)("Impr:", "search-console")),
							ctr: (0, _wordpress_escape_html.escapeHTML)((0, _wordpress_i18n.__)("CTR:", "search-console")),
							position: (0, _wordpress_escape_html.escapeHTML)((0, _wordpress_i18n.__)("Pos:", "search-console"))
						};
						cell.innerHTML = `
                        <div style="font-size:12px;line-height:1.5;">
                            <div><strong>${labels.clicks}</strong> ${clicks}${delta.clicks} &nbsp;|&nbsp; <strong>${labels.impressions}</strong> ${impressions}${delta.impressions}</div>
                            <div style="color:#646970;"><strong>${labels.ctr}</strong> ${ctr}${delta.ctr} &nbsp;|&nbsp; <strong>${labels.position}</strong> ${position}${delta.position}</div>
                        </div>
                    `;
					});
				} catch {
					cells.forEach((cell) => {
						cell.innerHTML = "<span style=\"color:#d63638;\">Loading error</span>";
					});
				}
			}
			fetchAndPopulate();
		}, []);
		return null;
	}

// packages/posts-columns/build-module/index.mjs
	function isColumnVisible() {
		const cell = document.querySelector(".gsc-post-cell[data-url]");
		return !!cell && !cell.closest("td")?.classList.contains("hidden");
	}
	function PostsColumnsGate() {
		const [shouldLoad, setShouldLoad] = (0, _wordpress_element.useState)(isColumnVisible);
		(0, _wordpress_element.useEffect)(() => {
			if (shouldLoad) return;
			const onChange = () => {
				if (isColumnVisible()) setShouldLoad(true);
			};
			document.addEventListener("change", onChange);
			return () => document.removeEventListener("change", onChange);
		}, [shouldLoad]);
		return shouldLoad ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PostsColumns, {}) : null;
	}
	function initPostsColumns() {
		if (!document.querySelector(".gsc-post-cell[data-url]")) return;
		const mountNode = document.createElement("div");
		document.body.appendChild(mountNode);
		(0, _wordpress_element.createRoot)(mountNode).render(/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PostsColumnsGate, {}));
	}
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initPostsColumns);
	else initPostsColumns();

(window.searchConsole ||= {}).postsColumns = undefined;
})(window.wp.element, window.wp.i18n, window.wp.escapeHtml, window.wp.date, window.wp.apiFetch, window.ReactJSXRuntime);
//# sourceMappingURL=index.js.map