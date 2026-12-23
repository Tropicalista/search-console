let gapiLoadPromise: Promise< void > | null = null;

const GAPI_SCRIPT_URL = 'https://apis.google.com/js/api.js';

// Nonce CSP, da non confondere con il nonce REST di WordPress.
function resolveCspNonce( explicitNonce?: string ): string | undefined {
	if ( explicitNonce ) {
		return explicitNonce;
	}
	const existingNonceScript =
		document.querySelector< HTMLScriptElement >( 'script[nonce]' );
	return (
		existingNonceScript?.nonce ||
		existingNonceScript?.getAttribute( 'nonce' ) ||
		undefined
	);
}

export function loadGapiClientOnce( cspNonce?: string ): Promise< void > {
	if ( typeof gapi !== 'undefined' && gapi.client ) {
		return Promise.resolve();
	}

	if ( gapiLoadPromise ) {
		return gapiLoadPromise;
	}

	gapiLoadPromise = new Promise( ( resolve, reject ) => {
		const onScriptLoad = () => {
			gapi.load( 'client', {
				callback: () => resolve(),
				onerror: () => {
					gapiLoadPromise = null;
					reject( new Error( 'Error on loading gapi.client' ) );
				},
			} );
		};

		// Rimuove il tag fallito, così il tentativo successivo ne crea uno nuovo.
		const onScriptError = ( script: HTMLScriptElement ) => {
			gapiLoadPromise = null;
			script.remove();
			reject( new Error( `Error on loading ${ GAPI_SCRIPT_URL }` ) );
		};

		const existingScript = document.querySelector< HTMLScriptElement >(
			`script[src="${ GAPI_SCRIPT_URL }"]`
		);

		if ( existingScript ) {
			if ( typeof gapi !== 'undefined' ) {
				onScriptLoad();
			} else {
				existingScript.addEventListener( 'load', onScriptLoad, {
					once: true,
				} );
				existingScript.addEventListener(
					'error',
					() => onScriptError( existingScript ),
					{ once: true }
				);
			}
			return;
		}

		const scriptTag = document.createElement( 'script' );
		scriptTag.src = GAPI_SCRIPT_URL;
		scriptTag.async = true;

		const resolvedNonce = resolveCspNonce( cspNonce );
		if ( resolvedNonce ) {
			scriptTag.nonce = resolvedNonce;
		}

		scriptTag.onload = onScriptLoad;
		scriptTag.onerror = () => onScriptError( scriptTag );

		document.body.appendChild( scriptTag );
	} );

	return gapiLoadPromise;
}
