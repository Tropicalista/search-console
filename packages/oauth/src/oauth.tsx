import { useMemo, useState } from '@wordpress/element';
import { Notice, Button } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import {
	GoogleOAuthProvider,
	hasGrantedAllScopesGoogle,
	hasGrantedAnyScopeGoogle,
	useGoogleLogin,
	type CodeResponse,
	type TokenResponse,
} from '@react-oauth/google';

interface Credentials {
	client_id?: string;
}

interface GoogleToken {
	id_token?: string;
	access_token?: string;
	scope?: string;
}

interface GoogleOAuthControlsProps {
	/** Google OAuth scopes to request, e.g. `[ 'email' ]`. */
	scopes: readonly string[];
	token?: GoogleToken | null;
	getToken: ( code: string ) => void;
	revokeToken: () => void;
}

interface GoogleOAuthProps extends GoogleOAuthControlsProps {
	credentials?: Credentials | null;
}

// Google accetta questi alias nella richiesta, ma nel token restituisce l'URL completo.
const SCOPE_ALIASES: Record< string, string > = {
	email: 'https://www.googleapis.com/auth/userinfo.email',
	profile: 'https://www.googleapis.com/auth/userinfo.profile',
};

/**
 * Decodifica in modo sicuro il payload del JWT (id_token)
 * gestendo correttamente la codifica base64url.
 * @param idToken
 */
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

const GoogleOAuthControls = ( {
	scopes,
	token,
	getToken,
	revokeToken,
}: GoogleOAuthControlsProps ) => {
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
			token as TokenResponse,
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
						'Permissions missing. Please login again and grant all requested Google Search Console permissions.',
						'search-console'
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
								__( 'Connected as %s', 'search-console' ),
								userEmail
							)
						: __( 'Login with Google', 'search-console' ) }
				</Button>

				{ isAuthenticated && (
					<Button
						variant="tertiary"
						onClick={ revokeToken }
						isDestructive
						size="small"
					>
						{ __( 'Revoke token', 'search-console' ) }
					</Button>
				) }
			</div>
		</div>
	);
};

export const GoogleOAuth = ( {
	credentials,
	token,
	getToken,
	revokeToken,
	scopes,
}: GoogleOAuthProps ) => {
	const clientId = credentials?.client_id?.trim();
	const [ isScriptLoaded, setIsScriptLoaded ] = useState( false );

	if ( ! clientId ) {
		return (
			<Notice status="warning" isDismissible={ false }>
				{ __(
					'You must insert a Client Id and a Client secret to correctly request your authentication token.',
					'search-console'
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
				<GoogleOAuthControls
					token={ token }
					getToken={ getToken }
					revokeToken={ revokeToken }
					scopes={ scopes }
				/>
			) }
		</GoogleOAuthProvider>
	);
};
