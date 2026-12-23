import { dispatch } from '@wordpress/data';
import { store as coreStore, useEntityRecord } from '@wordpress/core-data';
import type { GoogleTokenData } from '@search-console/gapi';

dispatch( coreStore ).addEntities( [
	{
		kind: 'search-console',
		name: 'config',
		baseURL: '/search-console/v1/config',
	},
] );

export function useSearchConsoleConfig() {
	return useEntityRecord< {
		site: string;
		token: GoogleTokenData | null;
	} >( 'search-console', 'config' );
}
