import { useMemo, useState } from '@wordpress/element';
import { Notice, Button } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import {
	GoogleOAuthProvider,
	hasGrantedAnyScopeGoogle,
	useGoogleLogin,
	type CodeResponse,
	type TokenResponse,
} from '@react-oauth/google';

interface Credentials {
	client_id?: string;
	client_secret?: string;
}

interface GoogleToken {
	id_token?: string;
	access_token?: string;
	scope?: string;
}

interface GoogleOAuthControlsProps {
	token?: GoogleToken | null;
	getToken: ( code: string ) => void;
	revokeToken: () => void;
	isScriptLoaded: boolean;
}

interface GoogleOAuthProps extends Omit<
	GoogleOAuthControlsProps,
	'isScriptLoaded'
> {
	credentials?: Credentials | null;
}

const SCOPES = [
	'https://www.googleapis.com/auth/webmasters.readonly',
	'https://www.googleapis.com/auth/siteverification',
	'email',
].join( ' ' );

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
	token,
	getToken,
	revokeToken,
	isScriptLoaded,
}: GoogleOAuthControlsProps ) => {
	const googleLogin = useGoogleLogin( {
		flow: 'auth-code',
		onSuccess: ( { code }: CodeResponse ) => getToken( code ),
		scope: SCOPES,
	} );

	const userEmail = useMemo(
		() => parseJwtEmail( token?.id_token ),
		[ token?.id_token ]
	);

	const hasRequiredScopes = useMemo( () => {
		if ( ! isScriptLoaded || ! token?.access_token || ! token?.scope ) {
			return false;
		}

		return hasGrantedAnyScopeGoogle(
			token as TokenResponse,
			'https://www.googleapis.com/auth/webmasters.readonly',
			'https://www.googleapis.com/auth/siteverification'
		);
	}, [ token, isScriptLoaded ] );

	const isAuthenticated = Boolean( token?.id_token );

	return (
		<div className="google-oauth-controls">
			{ isScriptLoaded && isAuthenticated && ! hasRequiredScopes && (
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
}: GoogleOAuthProps ) => {
	const clientId = credentials?.client_id?.trim();
	const clientSecret = credentials?.client_secret?.trim();
	const [ isScriptLoaded, setIsScriptLoaded ] = useState( false );

	if ( ! clientId || ! clientSecret ) {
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
			<GoogleOAuthControls
				token={ token }
				getToken={ getToken }
				revokeToken={ revokeToken }
				isScriptLoaded={ isScriptLoaded }
			/>
		</GoogleOAuthProvider>
	);
};
