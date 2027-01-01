import { useState } from '@wordpress/element';
import {
	SearchAnalyticsChart,
	SearchAnalyticsTable,
	SearchAnalyticsToolbar,
	SearchAnalyticsQuery,
} from '@search-console/dashboard';
import { __ } from '@wordpress/i18n';
import { Notice, Spinner } from '@wordpress/ui';
import { Link } from '@wordpress/route';

export function SearchConsoleDashboard() {
	const [ errorCode, setErrorCode ] = useState( '' );

	const notConfigured = [
		'gsc_no_site',
		'google_no_token',
		'google_token_revoked',
		'missing_refresh_token',
	].includes( errorCode );

	const [ query, setQuery ] = useState< SearchAnalyticsQuery >( () => {
		const end = new Date();
		end.setDate( end.getDate() - 2 );
		const start = new Date();
		start.setDate( start.getDate() - 30 );

		return {
			startDate: start.toISOString().split( 'T' )[ 0 ],
			endDate: end.toISOString().split( 'T' )[ 0 ],
			type: 'web',
		};
	} );

	if ( notConfigured ) {
		return (
			<Notice.Root intent="warning">
				<Notice.Title>
					{ __( 'Account not configured', 'search-console' ) }
				</Notice.Title>
				<Notice.Description>
					{ __(
						'Collega il tuo account Google e seleziona una proprietà nelle impostazioni per visualizzare i dati.',
						'search-console'
					) }
				</Notice.Description>
				<Notice.Actions>
					<Notice.ActionLink render={ <Link to="/settings" /> }>
						{ __( 'Go to settings', 'search-console' ) }
					</Notice.ActionLink>
				</Notice.Actions>
			</Notice.Root>
		);
	}

	return (
		<div className="wrap">
			<SearchAnalyticsChart query={ query } onError={ setErrorCode } />

			<SearchAnalyticsToolbar
				query={ query }
				onChangeQuery={ setQuery }
			/>

			<SearchAnalyticsTable query={ query } />
		</div>
	);
}
