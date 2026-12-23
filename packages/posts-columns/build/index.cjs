"use strict";
Object.defineProperties(exports, {
	__esModule: { value: true },
	[Symbol.toStringTag]: { value: "Module" }
});
let _wordpress_element = require("@wordpress/element");
let __posts_columns_tsx = require("./posts-columns.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
// packages/posts-columns/src/index.tsx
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
	return shouldLoad ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__posts_columns_tsx.PostsColumns, {}) : null;
}
function initPostsColumns() {
	if (typeof gscPostsData === "undefined" || !gscPostsData.token) return;
	const mountNode = document.createElement("div");
	document.body.appendChild(mountNode);
	(0, _wordpress_element.createRoot)(mountNode).render(/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PostsColumnsGate, {}));
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initPostsColumns);
else initPostsColumns();

//# sourceMappingURL=index.cjs.map