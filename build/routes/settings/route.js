import { redirect } from "@wordpress/route";

// \0rolldown/runtime.js
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);

// \0wp-global:@wordpress/data
var require_data = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = window.wp.data;
}));

// \0wp-global:@wordpress/core-data
var require_core_data = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = window.wp.coreData;
}));

// routes/settings/route.tsx
var import_data = require_data();
var import_core_data = require_core_data();
const route = { beforeLoad: async ({ params }) => {
	if (params.tab !== "settings") return;
	if (!await (0, import_data.resolveSelect)(import_core_data.store).canUser("update", {
		kind: "root",
		name: "site"
	})) throw redirect({ to: "/dashboard" });
} };

export { route };