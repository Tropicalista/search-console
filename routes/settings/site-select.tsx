import { useEffect, useState, useCallback } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { SelectControl, Spinner, Notice } from '@wordpress/components';
import type { DataFormControlProps } from '@wordpress/dataviews';
import { useGapiClient } from '../../packages/gapi/src/use-gapi';
import type { GoogleTokenData } from '../../packages/gapi/src/gapiTokenManager';

interface SiteEntry {
	siteUrl: string;
	permissionLevel: string;
}

export function SearchConsoleSiteField( {
	data,
	field,
	onChange,
}: DataFormControlProps< any > ) {
	const [ sites, setSites ] = useState< SiteEntry[] >( [] );
	// Inizia a true se abbiamo già un token: evita il frame vuoto tra isReady=true e fetchSites()
	const [ isLoading, setIsLoading ] = useState( () =>
		Boolean( data?.token?.access_token )
	);
	const [ apiError, setApiError ] = useState< string | null >( null );

	// 1. Stabilizza la callback per evitare ri-esecuzioni inutili in useGapiClient
	const handleTokenRefreshed = useCallback(
		( newToken: GoogleTokenData | false ) => {
			onChange( { token: newToken } );
		},
		[ onChange ]
	);

	// 2. Inizializza gapi con il Discovery Doc di Search Console
	const {
		isReady,
		error: gapiError,
		executeRequest,
	} = useGapiClient( {
		token: data?.token,
		discoveryDocs: [
			'https://searchconsole.googleapis.com/$discovery/rest',
		],
		onTokenRefreshed: handleTokenRefreshed,
	} );

	// 3. Esegui la chiamata API appena gapi è pronto
	useEffect( () => {
		if ( ! isReady ) {
			return;
		}

		let isMounted = true;
		setIsLoading( true );
		setApiError( null );

		async function fetchSites() {
			try {
				const response = await executeRequest( () =>
					( gapi.client as any ).webmasters.sites.list()
				);

				if ( isMounted ) {
					setSites( response.result?.siteEntry || [] );
				}
			} catch ( err: any ) {
				if ( isMounted ) {
					setApiError(
						err?.result?.error?.message ||
							err?.message ||
							__(
								'Error retrieving sites from Search Console.',
								'search-console'
							)
					);
				}
			} finally {
				if ( isMounted ) {
					setIsLoading( false );
				}
			}
		}

		fetchSites();

		return () => {
			isMounted = false;
		};
	}, [ isReady, executeRequest ] );

	// 4. Render condizionale senza stati intermedi vuoti
	if ( ! data?.token?.access_token ) {
		return (
			<p className="description">
				{ __(
					'Connect your Google account to select a property.',
					'search-console'
				) }
			</p>
		);
	}

	if ( gapiError || apiError ) {
		return (
			<Notice status="error" isDismissible={ false }>
				{ apiError ||
					__(
						'Unable to load the Google API library.',
						'search-console'
					) }
			</Notice>
		);
	}

	if ( ! isReady || isLoading ) {
		return <Spinner />;
	}

	return (
		<SelectControl
			label={ field.label }
			value={ data?.site ?? '' }
			options={ [
				{
					value: '',
					label: __( 'Select a property', 'search-console' ),
				},
				...sites.map( ( site ) => ( {
					value: site.siteUrl,
					label: `${ site.siteUrl } (${ site.permissionLevel })`,
				} ) ),
			] }
			onChange={ ( value ) => onChange( { site: value } ) }
			__nextHasNoMarginBottom
		/>
	);
}
