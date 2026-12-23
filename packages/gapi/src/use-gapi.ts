import { useEffect, useState, useRef } from '@wordpress/element';
import { loadGapiClientOnce } from './gapi-loader';
import {
	GoogleTokenData,
	setInitialToken,
	subscribeToToken,
	getValidAccessToken,
	executeGapiRequest,
} from './gapiTokenManager';

interface UseGapiClientOptions {
	token?: GoogleTokenData | null;
	discoveryDocs?: string[];
	nonce?: string;
	onTokenRefreshed?: ( newToken: GoogleTokenData | false ) => void;
}

const discoveryDocsCache = new Map< string, Promise< void > >();

function loadDiscoveryDocOnce( url: string ): Promise< void > {
	const cached = discoveryDocsCache.get( url );
	if ( cached ) {
		return cached;
	}

	const promise = gapi.client.load( url ).catch( ( err ) => {
		discoveryDocsCache.delete( url );
		throw err;
	} );

	discoveryDocsCache.set( url, promise );
	return promise;
}

export function useGapiClient( {
	token,
	discoveryDocs = [],
	nonce,
	onTokenRefreshed,
}: UseGapiClientOptions ) {
	const [ isReady, setIsReady ] = useState( false );
	const [ error, setError ] = useState< unknown >( null );

	const onTokenRefreshedRef = useRef( onTokenRefreshed );
	onTokenRefreshedRef.current = onTokenRefreshed;

	const docsKey = discoveryDocs.join( ',' );

	// Synchronizes the initial token passed from the WordPress settings
	useEffect( () => {
		if ( token ) {
			setInitialToken( token );
		}
	}, [ token ] );

	// Listens for refreshes or revocations that occurred in other components
	useEffect( () => {
		if ( ! onTokenRefreshed ) {
			return;
		}

		return subscribeToToken( ( newToken ) => {
			onTokenRefreshedRef.current?.( newToken ?? false );
			if ( ! newToken ) {
				setIsReady( false );
			}
		} );
	}, [] );

	useEffect( () => {
		if ( ! token?.access_token ) {
			setIsReady( false );
			return;
		}

		let isMounted = true;

		async function setup() {
			try {
				setError( null );
				await loadGapiClientOnce( nonce );

				const validAccessToken = await getValidAccessToken();
				gapi.client.setToken( { access_token: validAccessToken } );

				const docsToLoad = docsKey ? docsKey.split( ',' ) : [];
				if ( docsToLoad.length > 0 ) {
					await Promise.all(
						docsToLoad.map( ( url ) => loadDiscoveryDocOnce( url ) )
					);
				}

				if ( isMounted ) {
					setIsReady( true );
				}
			} catch ( err ) {
				if ( isMounted ) {
					setError( err );
					setIsReady( false );
				}
			}
		}

		setup();

		return () => {
			isMounted = false;
		};
	}, [ token?.access_token, docsKey, nonce ] );

	return {
		isReady,
		error,
		executeRequest: executeGapiRequest,
	};
}
