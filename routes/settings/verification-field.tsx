import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import {
	InputControl,
	InputLayout,
	Button,
	Notice,
	Stack,
} from '@wordpress/ui';
import type { DataFormControlProps } from '@wordpress/dataviews';
import apiFetch from '@wordpress/api-fetch';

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

		// Il meta tag non può verificare una proprietà di dominio.
		if ( selectedSite.startsWith( 'sc-domain:' ) ) {
			setFetchError(
				__(
					'Domain properties can only be verified via DNS.',
					'search-console'
				)
			);
			setIsFetching( false );
			return;
		}

		try {
			const response = await apiFetch< { token?: string } >( {
				path: '/search-console/v1/verification-token',
				method: 'POST',
				data: { site: { identifier: selectedSite, type: 'SITE' } },
			} );

			const rawToken = response.token ?? '';
			const match = rawToken.match( /content=["']([^"']+)["']/i );
			const cleanCode = match ? match[ 1 ].trim() : rawToken.trim();

			onChange( { meta: toMetaTag( cleanCode ) } );
		} catch ( err: any ) {
			setFetchError(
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

	return (
		<Stack direction="column" gap="sm">
			<InputControl
				label={ field.label }
				description={ __(
					'Paste the code or the complete meta tag provided by Search Console, or retrieve it automatically.',
					'search-console'
				) }
				value={ data?.meta?.match( /content="([^"]*)"/ )?.[ 1 ] ?? '' }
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
								disabled={ isFetching }
							>
								{ __( 'Get from Google', 'search-console' ) }
							</Button>
						</InputLayout.Slot>
					) : undefined
				}
			/>

			{ fetchError && (
				<Notice.Root intent="error">
					<Notice.Description>{ fetchError }</Notice.Description>
				</Notice.Root>
			) }
		</Stack>
	);
}
