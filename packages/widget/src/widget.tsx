import { useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import {
	SearchAnalyticsChart,
	type SearchConsoleSettings,
} from '@search-console/dashboard';
import { GoogleTokenData } from '@search-console/gapi';

interface DashboardWidgetProps {
	token: GoogleTokenData | null;
	nonce?: string;
	settings: SearchConsoleSettings;
	dashboardUrl: string; // Link alla pagina completa del plugin
}

export function SearchAnalyticsWidget( {
	token,
	nonce,
	settings,
	dashboardUrl,
}: DashboardWidgetProps ) {
	const defaultQuery = useMemo( () => {
		const end = new Date();
		end.setDate( end.getDate() - 2 );
		const start = new Date();
		start.setDate( start.getDate() - 30 );

		return {
			startDate: start.toISOString().split( 'T' )[ 0 ],
			endDate: end.toISOString().split( 'T' )[ 0 ],
			type: 'web' as const,
		};
	}, [] );

	return (
		<div className="gsc-wp-dashboard-widget">
			<SearchAnalyticsChart
				token={ token }
				nonce={ nonce }
				settings={ settings }
				query={ defaultQuery }
			/>

			<div
				style={ {
					marginTop: '12px',
					paddingTop: '10px',
					borderTop: '1px solid #dcdcde',
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center',
					fontSize: '12px',
				} }
			>
				<span>{ __( 'Last 28 days', 'search-console' ) }</span>
				<a href={ dashboardUrl }>
					{ __( 'View complete report →', 'search-console' ) }
				</a>
			</div>
		</div>
	);
}
