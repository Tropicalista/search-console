import apiFetch from '@wordpress/api-fetch';
import { useMemo, useState } from '@wordpress/element';
import { Notice, Button } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import {
	GoogleOAuthProvider,
	hasGrantedAllScopesGoogle,
	useGoogleLogin,
	type CodeResponse,
	type TokenResponse,
} from '@react-oauth/google';

interface Credentials {
	client_id?: string;
}

export interface GoogleToken {
	id_token?: string;
	access_token?: string;
	scope?: string;
	[ key: string ]: unknown;
}

interface ControlsProps {
	/** Google OAuth scopes to request, e.g. `[ 'email' ]`. Without `email` the account is not shown. */
	scopes: readonly string[];
	token?: GoogleToken | null;
	getToken: ( code: string ) => void;
	revokeToken: () => void;
}

export interface GoogleLoginProps {
	/** Namespace of the routes of `Google\Rest`, e.g. `search-console/v1`. */
	restNamespace: string;
	scopes: readonly string[];
	credentials?: Credentials | null;
	token?: GoogleToken | null;
	/** Called with the new token, or with `false` when it is revoked. The server has already saved it. */
	onChange: ( token: GoogleToken | false ) => void;
}

// Google accepts these names in the request, but the token has the whole address.
const SCOPE_ALIASES: Record< string, string > = {
	email: 'https://www.googleapis.com/auth/userinfo.email',
	profile: 'https://www.googleapis.com/auth/userinfo.profile',
};

// The email is in the payload of the id_token, encoded as base64url.
const parseJwtEmail = ( idToken?: string | null ): string | null => {
	if ( ! idToken ) {
		return null;
	}
	try {
		const base64Url = idToken.split( '.' )[ 1 ];
		if ( ! base64Url ) {
			return null;
		}
		const base64 = base64Url.replace( /-/g, '+' ).replace( /_/g, '/' );
		const jsonPayload = decodeURIComponent(
			atob( base64 )
				.split( '' )
				.map(
					( c ) =>
						'%' +
						( '00' + c.charCodeAt( 0 ).toString( 16 ) ).slice( -2 )
				)
				.join( '' )
		);
		return ( JSON.parse( jsonPayload )?.email as string ) || null;
	} catch {
		return null;
	}
};

const Controls = ( {
	scopes,
	token,
	getToken,
	revokeToken,
}: ControlsProps ) => {
	const googleLogin = useGoogleLogin( {
		flow: 'auth-code',
		onSuccess: ( { code }: CodeResponse ) => getToken( code ),
		scope: scopes.join( ' ' ),
	} );

	const userEmail = useMemo(
		() => parseJwtEmail( token?.id_token ),
		[ token?.id_token ]
	);

	const hasRequiredScopes = useMemo( () => {
		const normalizedScopes = scopes.map(
			( scope ) => SCOPE_ALIASES[ scope ] ?? scope
		);

		return hasGrantedAllScopesGoogle(
			token as unknown as TokenResponse,
			normalizedScopes[ 0 ],
			...normalizedScopes.slice( 1 )
		);
	}, [ token, scopes ] );

	const isAuthenticated = Boolean( token?.id_token );

	return (
		<div className="google-oauth-controls">
			{ isAuthenticated && ! hasRequiredScopes && (
				<Notice status="error" isDismissible={ false }>
					{ __(
						'Permissions missing. Please login again and grant all the requested permissions.',
						'formello-forms-core'
					) }
				</Notice>
			) }

			<div
				style={ {
					display: 'flex',
					gap: '12px',
					alignItems: 'center',
					marginTop: '12px',
				} }
			>
				<Button
					variant={ isAuthenticated ? 'secondary' : 'primary' }
					onClick={ () => googleLogin() }
					icon="google"
				>
					{ userEmail
						? sprintf(
								/* translators: %s: Google account email */
								__( 'Connected as %s', 'formello-forms-core' ),
								userEmail
							)
						: __( 'Login with Google', 'formello-forms-core' ) }
				</Button>

				{ isAuthenticated && (
					<Button
						variant="tertiary"
						onClick={ revokeToken }
						isDestructive
						size="small"
					>
						{ __( 'Revoke token', 'formello-forms-core' ) }
					</Button>
				) }
			</div>
		</div>
	);
};

/**
 * The button to connect the plugin to a Google account, and to disconnect it.
 */
export const GoogleLogin = ( {
	restNamespace,
	scopes,
	credentials,
	token,
	onChange,
}: GoogleLoginProps ) => {
	const clientId = credentials?.client_id?.trim();
	const [ isScriptLoaded, setIsScriptLoaded ] = useState( false );

	const getToken = async ( code: string ) => {
		try {
			onChange(
				await apiFetch< GoogleToken >( {
					path: `/${ restNamespace }/token`,
					method: 'POST',
					data: { code },
				} )
			);
		} catch ( error ) {
			// eslint-disable-next-line no-console
			console.error( 'Error while exchanging the token:', error );
		}
	};

	const revokeToken = async () => {
		try {
			await apiFetch( {
				path: `/${ restNamespace }/revoke`,
				method: 'POST',
			} );
		} catch ( error ) {
			// eslint-disable-next-line no-console
			console.error( 'Error while revoking the token:', error );
		} finally {
			onChange( false );
		}
	};

	if ( ! clientId ) {
		return (
			<Notice status="warning" isDismissible={ false }>
				{ __(
					'You must insert a Client Id and a Client secret to correctly request your authentication token.',
					'formello-forms-core'
				) }
			</Notice>
		);
	}

	return (
		<GoogleOAuthProvider
			clientId={ clientId }
			onScriptLoadSuccess={ () => setIsScriptLoaded( true ) }
		>
			{ isScriptLoaded && (
				<Controls
					token={ token }
					getToken={ getToken }
					revokeToken={ revokeToken }
					scopes={ scopes }
				/>
			) }
		</GoogleOAuthProvider>
	);
};
