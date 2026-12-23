/// <reference types="gapi" />
/// <reference types="gapi.client" />

import type { GoogleTokenData } from '@search-console/gapi';

declare global {
	interface Window {
		gapi: typeof gapi;
	}

	const gscPostsData: {
		token: GoogleTokenData | null;
		nonce: string;
		site: string;
	};
}
