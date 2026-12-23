import apiFetch from '@wordpress/api-fetch';

export interface GoogleTokenData {
	access_token: string;
	expires_in?: number;
	created_at?: number;
	refresh_token?: string;
}

type TokenListener = (
	token: GoogleTokenData | null,
	isRevoked?: boolean
) => void;

let currentToken: GoogleTokenData | null = null;
let refreshPromise: Promise< GoogleTokenData > | null = null;
const listeners = new Set< TokenListener >();

export function setInitialToken( token: GoogleTokenData | null ) {
	if ( ! currentToken && token ) {
		currentToken = token;
	}
}

export function subscribeToToken( listener: TokenListener ) {
	listeners.add( listener );
	return () => {
		listeners.delete( listener );
	};
}

function notifyListeners( token: GoogleTokenData | null, isRevoked = false ) {
	listeners.forEach( ( listener ) => listener( token, isRevoked ) );
}

// Margine di sicurezza di 2 minuti prima della scadenza effettiva
function isTokenExpired( token: GoogleTokenData ): boolean {
	const bufferMs = 120 * 1000;
	if ( token.created_at && token.expires_in ) {
		const expiresAtMs = ( token.created_at + token.expires_in ) * 1000;
		return Date.now() >= expiresAtMs - bufferMs;
	}
	return false;
}

export async function refreshAccessToken(): Promise< GoogleTokenData > {
	if ( refreshPromise ) {
		return refreshPromise;
	}

	refreshPromise = apiFetch< GoogleTokenData >( {
		path: '/search-console/v1/refresh',
		method: 'POST',
	} )
		.then( ( newToken ) => {
			currentToken = newToken;
			if ( typeof gapi !== 'undefined' && gapi.client ) {
				gapi.client.setToken( { access_token: newToken.access_token } );
			}
			notifyListeners( newToken, false );
			return newToken;
		} )
		.catch( ( error: any ) => {
			if (
				error?.code === 'google_token_revoked' ||
				error?.code === 'missing_refresh_token'
			) {
				currentToken = null;
				if ( typeof gapi !== 'undefined' && gapi.client ) {
					gapi.client.setToken( null );
				}
				notifyListeners( null, true );
			}
			throw error;
		} )
		.finally( () => {
			refreshPromise = null;
		} );

	return refreshPromise;
}

export async function getValidAccessToken(): Promise< string > {
	if ( ! currentToken?.access_token ) {
		throw new Error( 'Nessun token Google disponibile' );
	}

	if ( isTokenExpired( currentToken ) ) {
		const refreshed = await refreshAccessToken();
		return refreshed.access_token;
	}

	return currentToken.access_token;
}

export async function executeGapiRequest< T >(
	requestFn: () => Promise< T >
): Promise< T > {
	const validToken = await getValidAccessToken();
	gapi.client.setToken( { access_token: validToken } );

	try {
		return await requestFn();
	} catch ( error: any ) {
		const status = error?.status || error?.result?.error?.code;
		if ( status === 401 ) {
			const refreshed = await refreshAccessToken();
			gapi.client.setToken( { access_token: refreshed.access_token } );
			return await requestFn();
		}
		throw error;
	}
}
