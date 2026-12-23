import { useState } from '@wordpress/element';
import {
	SearchAnalyticsChart,
	SearchAnalyticsTable,
	SearchAnalyticsToolbar,
	SearchAnalyticsQuery,
} from '@search-console/dashboard';
import { __ } from '@wordpress/i18n';
import { Notice } from '@wordpress/ui';
import { Link } from '@wordpress/route';

export function SearchConsoleDashboard( { data, nonce } ) {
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

	if ( ! data.token || ! data.site ) {
		return (
			<Notice.Root intent="warning">
				<Notice.Title>Account non configurato</Notice.Title>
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
			<SearchAnalyticsChart
				token={ data.token }
				nonce={ nonce }
				settings={ {
					site: data.site, // es. 'sc-domain:esempio.it' o 'https://esempio.it'
				} }
				query={ query }
			/>

			<SearchAnalyticsToolbar
				query={ query }
				onChangeQuery={ setQuery }
			/>

			<SearchAnalyticsTable
				token={ data.token }
				nonce={ nonce }
				settings={ {
					site: data.site, // es. 'sc-domain:esempio.it' o 'https://esempio.it'
				} }
				query={ query }
			/>
		</div>
	);
}
