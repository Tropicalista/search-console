import { useEffect, useState, useRef } from '@wordpress/element';

interface UseLoadGapiOptions {
	nonce?: string;
	onScriptLoadSuccess?: () => void;
	onScriptLoadError?: () => void;
}

export function useLoadGapi( options: UseLoadGapiOptions = {} ) {
	const { nonce, onScriptLoadSuccess, onScriptLoadError } = options;

	const [ isGapiReady, setIsGapiReady ] = useState( () =>
		Boolean( window.gapi?.client )
	);

	const onScriptLoadSuccessRef = useRef( onScriptLoadSuccess );
	onScriptLoadSuccessRef.current = onScriptLoadSuccess;

	const onScriptLoadErrorRef = useRef( onScriptLoadError );
	onScriptLoadErrorRef.current = onScriptLoadError;

	useEffect( () => {
		// Se gapi.client è già pronto, non ricaricare nulla
		if ( window.gapi?.client ) {
			setIsGapiReady( true );
			onScriptLoadSuccessRef.current?.();
			return;
		}

		const initGapiClient = () => {
			window.gapi.load( 'client', () => {
				setIsGapiReady( true );
				onScriptLoadSuccessRef.current?.();
			} );
		};

		// Se lo script base è già nel DOM ma sta ancora caricando
		const existingScript = document.querySelector< HTMLScriptElement >(
			'script[src="https://apis.google.com/js/api.js"]'
		);

		if ( existingScript ) {
			if ( window.gapi ) {
				initGapiClient();
			} else {
				existingScript.addEventListener( 'load', initGapiClient );
			}
			return;
		}

		const scriptTag = document.createElement( 'script' );
		scriptTag.src = 'https://apis.google.com/js/api.js';
		scriptTag.async = true;
		scriptTag.defer = true;
		if ( nonce ) {
			scriptTag.nonce = nonce;
		}

		scriptTag.onload = initGapiClient;

		scriptTag.onerror = () => {
			setIsGapiReady( false );
			onScriptLoadErrorRef.current?.();
		};

		document.body.appendChild( scriptTag );

		// Do not remove script in cleanup: gapi locks a global state on window.___jsl
	}, [ nonce ] );

	return isGapiReady;
}
