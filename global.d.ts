/// <reference types="gapi" />
/// <reference types="gapi.client" />

import type { GoogleTokenData } from '@search-console/gapi';

declare global {
	interface Window {
		gapi: typeof gapi;
	}
}

declare global {
	const gscPostsData: {
		token: GoogleTokenData | null;
		nonce: string;
		site: string;
	};
}

declare module '*.module.css' {
	const classes: { readonly [ key: string ]: string };
	export default classes;
}
