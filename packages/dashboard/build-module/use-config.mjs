import { dispatch } from "@wordpress/data";
import { store, useEntityRecord } from "@wordpress/core-data";
// packages/dashboard/src/use-config.ts
dispatch(store).addEntities([{
	kind: "search-console",
	name: "config",
	baseURL: "/search-console/v1/config"
}]);
function useSearchConsoleConfig() {
	return useEntityRecord("search-console", "config");
}
export { useSearchConsoleConfig };

//# sourceMappingURL=use-config.mjs.map