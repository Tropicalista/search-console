import { __ } from '@wordpress/i18n';
import { ToggleControl } from '@wordpress/components';
import { createInterpolateElement, useMemo } from '@wordpress/element';
import { Stack, Link, Spinner, Notice } from '@wordpress/ui';
import type { Field, DataFormControlProps } from '@wordpress/dataviews';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import { GoogleOAuth } from '@search-console/oauth';
import apiFetch from '@wordpress/api-fetch';
import { useGoogleRevocationNotice } from '../../packages/gapi/src/use-google-revocation-notice';
import { SearchConsoleSiteField } from './site-select';
import { SiteVerificationField } from './verification-field';

function GoogleOAuthField( { data, onChange }: DataFormControlProps< any > ) {
	const { isRevoked, dismissNotice } = useGoogleRevocationNotice();
	const handleGetToken = async ( code: string ) => {
		try {
			// 1. Invia il code al tuo endpoint REST di WordPress
			const newToken = await apiFetch< Record< string, any > >( {
				path: '/search-console/v1/token', // <-- Sostituisci con la tua rotta REST reale
				method: 'POST',
				data: {
					code,
					credentials: data?.credentials,
				},
			} );

			// 2. Aggiorna lo stato del form con il token ricevuto
			onChange( {
				token: newToken,
			} );
		} catch ( error ) {
			console.error( 'Error while exchanging the token:', error );
		}
	};

	const handleRevokeToken = async () => {
		try {
			await apiFetch( {
				path: '/search-console/v1/revoke', // <-- Sostituisci con la tua rotta REST di revoca (se presente)
				method: 'POST',
				data: {
					token: data?.token,
				},
			} );
		} catch ( error ) {
			console.error( 'Error while revoking the token:', error );
		} finally {
			// Ripristina token a false come nella struttura iniziale della tua option
			onChange( {
				token: false,
			} );
		}
	};

	return (
		<>
			<GoogleOAuth
				credentials={ data?.credentials }
				token={ data?.token || null }
				getToken={ handleGetToken }
				revokeToken={ handleRevokeToken }
			/>
			{ isRevoked && (
				<Notice.Root intent="warning">
					<Notice.Title>
						{ __( 'Google connection expired', 'search-console' ) }
					</Notice.Title>
					<Notice.Description>
						{ __(
							'The Google connection has expired or has been revoked. Reconnect your account to continue viewing data.',
							'search-console'
						) }
					</Notice.Description>
					<Notice.CloseIconButton onClick={ dismissNotice } />
				</Notice.Root>
			) }
		</>
	);
}

function PostTypesToggleField( {
	data,
	field,
	onChange,
}: DataFormControlProps< any > ) {
	const postTypes = useSelect(
		( select ) => select( coreStore ).getPostTypes( { per_page: -1 } ),
		[]
	);

	// Filtra solo i post types pertinenti
	const availablePostTypes = useMemo( () => {
		if ( ! postTypes ) {
			return [];
		}

		return postTypes.filter(
			( type ) => type.viewable && type.slug !== 'attachment'
		);
	}, [ postTypes ] );

	// Assicura che il valore corrente sia sempre un array di slug (es. ['post', 'page'])
	const selectedTypes: string[] = Array.isArray( data?.postTypes )
		? data.postTypes
		: [];

	const handleToggle = ( slug: string, isChecked: boolean ) => {
		const updatedTypes = isChecked
			? [ ...selectedTypes, slug ]
			: selectedTypes.filter( ( item ) => item !== slug );

		onChange( {
			postTypes: updatedTypes,
		} );
	};

	if ( ! postTypes ) {
		return <Spinner />;
	}

	return (
		<Stack direction="column" gap="md">
			{ field.label && (
				<span className="components-base-control__label">
					{ field.label }
				</span>
			) }
			{ availablePostTypes.map( ( type ) => (
				<ToggleControl
					key={ type.slug }
					label={ type.name }
					checked={ selectedTypes.includes( type.slug ) }
					onChange={ ( isChecked ) =>
						handleToggle( type.slug, isChecked )
					}
				/>
			) ) }
		</Stack>
	);
}

const description = createInterpolateElement(
	__(
		'Please go to <a>Developer Console</a> to obtain your credentials.',
		'search-console'
	),
	{
		a: (
			<Link href="https://console.developers.google.com/" openInNewTab>
				{ __( 'Google Developer Console' ) }
			</Link>
		),
	}
);

const fields: Field< any >[] = [
	{
		id: 'login',
		label: '',
		Edit: GoogleOAuthField,
	},
	{
		id: 'client_id',
		isValid: {
			required: true,
		},
		label: __( 'Client ID', 'search-console' ),
		getValue: ( { item } ) => item?.credentials?.client_id ?? '',
		setValue: ( { item, value } ) => ( {
			credentials: {
				...( item?.credentials ?? { redirect_uri: 'postmessage' } ),
				client_id: value,
			},
		} ),
		type: 'password',
	},
	{
		id: 'client_secret',
		isValid: {
			required: true,
		},
		label: __( 'Client Secret', 'search-console' ),
		getValue: ( { item } ) => item?.credentials?.client_secret ?? '',
		setValue: ( { item, value } ) => ( {
			credentials: {
				...( item?.credentials ?? { redirect_uri: 'postmessage' } ),
				client_secret: value,
			},
		} ),
		type: 'password',
	},
	{
		id: 'connectionNotice',
		label: __( 'Stato connessione', 'search-console' ),
		Edit: () => {
			return (
				<Notice.Root intent="info">
					<Notice.Title>
						{ __( 'Tip', 'search-console' ) }
					</Notice.Title>
					<Notice.Description>
						{ createInterpolateElement(
							__(
								"The simplest way to get your own credentials is to go to <a>Google Site Kit</a> site and follow step. Don't forget to add your site url as authorized Javascript origin.",
								'search-console'
							),
							{
								a: (
									<Link
										href="https://developers.google.com/web/site-kit"
										openInNewTab
									>
										{ __( 'Google Site Kit' ) }
									</Link>
								),
							}
						) }
					</Notice.Description>
				</Notice.Root>
			);
		},
	},
	{
		id: 'site',
		label: __( 'Search Console Property', 'search-console' ),
		Edit: SearchConsoleSiteField,
	},
	{
		id: 'siteVerification',
		label: __( 'Add Google Site Verification meta', 'search-console' ),
		description: __(
			'Check this if you want output meta verification on frontend.'
		),
		type: 'boolean',
		Edit: 'toggle',
	},
	{
		id: 'meta',
		label: __( 'Google Site Verification', 'search-console' ),
		Edit: SiteVerificationField,
		isVisible: ( item ) => Boolean( item?.siteVerification ),
	},
	{
		id: 'postTypes',
		label: __(
			'Choose on which post type you want see Search Console data.',
			'search-console'
		),
		Edit: PostTypesToggleField,
	},
];
export { fields, description };
