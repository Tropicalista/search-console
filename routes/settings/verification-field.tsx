import { useState, useCallback } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import {
	InputControl,
	InputLayout,
	Button,
	Notice,
	Stack,
} from '@wordpress/ui';
import type { DataFormControlProps } from '@wordpress/dataviews';
import { useGapiClient } from '../../packages/gapi/src/use-gapi';
import type { GoogleTokenData } from '../../packages/gapi/src/gapiTokenManager';

function toMetaTag( code: string ): string {
	const clean = code.replace( /["'<>\s]/g, '' );
	return clean
		? `<meta name="google-site-verification" content="${ clean }" />`
		: '';
}

export function SiteVerificationField( {
	data,
	field,
	onChange,
}: DataFormControlProps< any > ) {
	const [ isFetching, setIsFetching ] = useState( false );
	const [ fetchError, setFetchError ] = useState< string | null >( null );

	const handleTokenRefreshed = useCallback(
		( newToken: GoogleTokenData | false ) => {
			onChange( { token: newToken } );
		},
		[ onChange ]
	);

	const {
		isReady,
		error: gapiError,
		executeRequest,
	} = useGapiClient( {
		token: data?.token,
		discoveryDocs: [
			'https://www.googleapis.com/discovery/v1/apis/siteVerification/v1/rest',
		],
		onTokenRefreshed: handleTokenRefreshed,
	} );

	const handleFetchToken = async () => {
		const selectedSite: string = data?.site || data?.site || '';
		if ( ! selectedSite ) {
			setFetchError(
				__(
					'Select a Search Console property first.',
					'search-console'
				)
			);
			return;
		}

		setIsFetching( true );
		setFetchError( null );

		const isDomainProperty = selectedSite.startsWith( 'sc-domain:' );
		const sitePayload = isDomainProperty
			? {
					identifier: selectedSite.replace( 'sc-domain:', '' ),
					type: 'INET_DOMAIN',
				}
			: {
					identifier: selectedSite,
					type: 'SITE',
				};

		try {
			const response = await executeRequest( () =>
				( gapi.client as any ).siteVerification.webResource.getToken( {
					verificationMethod: 'META',
					site: sitePayload,
				} )
			);

			const rawToken: string = response.result?.token ?? '';
			const match = rawToken.match( /content=["']([^"']+)["']/i );
			const cleanCode = match ? match[ 1 ].trim() : rawToken.trim();

			onChange( { meta: toMetaTag( cleanCode ) } );
		} catch ( err: any ) {
			setFetchError(
				err?.result?.error?.message ||
					err?.message ||
					__(
						'Unable to retrieve the verification token.',
						'search-console'
					)
			);
		} finally {
			setIsFetching( false );
		}
	};

	const handleValueChange = ( value: string ) => {
		const match = value.match( /content=["']([^"']+)["']/i );
		onChange( {
			meta: toMetaTag( match ? match[ 1 ] : value ),
		} );
	};

	const canFetch = Boolean( data?.token?.access_token && isReady );

	return (
		<Stack direction="column" gap="sm">
			<InputControl
				label={ field.label }
				description={ __(
					'Paste the code or the complete meta tag provided by Search Console, or retrieve it automatically.',
					'search-console'
				) }
				value={
					data?.meta?.match( /content="([^"]*)"/ )?.[ 1 ] ?? ''
				}
				onValueChange={ handleValueChange }
				placeholder="e.g. abc123XYZ..."
				suffix={
					data?.token?.access_token ? (
						<InputLayout.Slot padding="minimal">
							<Button
								size="compact"
								variant="minimal"
								onClick={ handleFetchToken }
								loading={ isFetching }
								disabled={ ! canFetch || isFetching }
							>
								{ __( 'Get from Google', 'search-console' ) }
							</Button>
						</InputLayout.Slot>
					) : undefined
				}
			/>

			{ ( fetchError || gapiError ) && (
				<Notice.Root intent="error">
					<Notice.Description>
						{ fetchError ||
							__(
								'Error loading Google APIs.',
								'search-console'
							) }
					</Notice.Description>
				</Notice.Root>
			) }
		</Stack>
	);
}
