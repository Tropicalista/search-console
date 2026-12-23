import { useEffect, useState } from '@wordpress/element';
import { subscribeToToken } from './gapiTokenManager';

export function useGoogleRevocationNotice() {
	const [ isRevoked, setIsRevoked ] = useState( false );

	useEffect( () => {
		return subscribeToToken( ( newToken, revoked ) => {
			if ( revoked ) {
				setIsRevoked( true );
			} else if ( newToken?.access_token ) {
				setIsRevoked( false );
			}
		} );
	}, [] );

	const dismissNotice = () => setIsRevoked( false );

	return { isRevoked, dismissNotice };
}
