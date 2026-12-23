import { createRoot, useEffect, useState } from "@wordpress/element";
import { PostsColumns } from "./posts-columns.mjs";
import { jsx } from "react/jsx-runtime";
// packages/posts-columns/src/index.tsx
function isColumnVisible() {
	const cell = document.querySelector(".gsc-post-cell[data-url]");
	return !!cell && !cell.closest("td")?.classList.contains("hidden");
}
function PostsColumnsGate() {
	const [shouldLoad, setShouldLoad] = useState(isColumnVisible);
	useEffect(() => {
		if (shouldLoad) return;
		const onChange = () => {
			if (isColumnVisible()) setShouldLoad(true);
		};
		document.addEventListener("change", onChange);
		return () => document.removeEventListener("change", onChange);
	}, [shouldLoad]);
	return shouldLoad ? /* @__PURE__ */ jsx(PostsColumns, {}) : null;
}
function initPostsColumns() {
	if (typeof gscPostsData === "undefined" || !gscPostsData.token) return;
	const mountNode = document.createElement("div");
	document.body.appendChild(mountNode);
	createRoot(mountNode).render(/* @__PURE__ */ jsx(PostsColumnsGate, {}));
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initPostsColumns);
else initPostsColumns();

//# sourceMappingURL=index.mjs.map