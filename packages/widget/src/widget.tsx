import { useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { SearchAnalyticsChart } from '@search-console/dashboard';

export function SearchAnalyticsWidget( {
	dashboardUrl,
}: {
	dashboardUrl: string;
} ) {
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
			<SearchAnalyticsChart query={ defaultQuery } />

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
