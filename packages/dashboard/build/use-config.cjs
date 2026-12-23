"use strict";
Object.defineProperties(exports, {
	__esModule: { value: true },
	[Symbol.toStringTag]: { value: "Module" }
});
let _wordpress_data = require("@wordpress/data");
let _wordpress_core_data = require("@wordpress/core-data");
// packages/dashboard/src/use-config.ts
(0, _wordpress_data.dispatch)(_wordpress_core_data.store).addEntities([{
	kind: "search-console",
	name: "config",
	baseURL: "/search-console/v1/config"
}]);
function useSearchConsoleConfig() {
	return (0, _wordpress_core_data.useEntityRecord)("search-console", "config");
}
exports.useSearchConsoleConfig = useSearchConsoleConfig;

//# sourceMappingURL=use-config.cjs.map