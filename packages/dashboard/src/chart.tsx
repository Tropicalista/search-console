import { useEffect, useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { Notice, Spinner } from '@wordpress/components';
import { Chart } from 'react-google-charts';
import apiFetch from '@wordpress/api-fetch';
import { SearchAnalyticsProps, SearchAnalyticsRow } from './types';
import {
	METRICS,
	MetricKey,
	buildChartData,
	buildChartOptions,
	calculateSummary,
} from './chart-config';
import styles from './style.module.css';

export function SearchAnalyticsChart( {
	query,
	onError,
}: SearchAnalyticsProps & { onError?: ( code: string ) => void } ) {
	const [ rows, setRows ] = useState< SearchAnalyticsRow[] >( [] );
	const [ isLoading, setIsLoading ] = useState( true );
	const [ apiError, setApiError ] = useState< string | null >( null );

	const [ visibleMetrics, setVisibleMetrics ] = useState<
		Record< MetricKey, boolean >
	>( {
		clicks: true,
		impressions: true,
		ctr: false,
		position: false,
	} );

	const queryKey = JSON.stringify( query );

	useEffect( () => {
		let isMounted = true;
		const parsedQuery = JSON.parse( queryKey );

		async function fetchAnalytics() {
			setIsLoading( true );
			setApiError( null );

			try {
				const response = await apiFetch< {
					rows?: SearchAnalyticsRow[];
				} >( {
					path: '/search-console/v1/query',
					method: 'POST',
					data: {
						...parsedQuery,
						dimensions: [ 'date' ],
					},
				} );

				if ( isMounted ) {
					setRows( response.rows || [] );
				}
			} catch ( err: any ) {
				if ( isMounted ) {
					onError?.( err?.code );

					setApiError(
						err?.message ||
							__(
								'Error while retrieving Search Analytics data.',
								'search-console'
							)
					);
				}
			} finally {
				if ( isMounted ) {
					setIsLoading( false );
				}
			}
		}

		fetchAnalytics();

		return () => {
			isMounted = false;
		};
	}, [ queryKey ] );

	const toggleMetric = ( key: MetricKey ) => {
		const activeCount =
			Object.values( visibleMetrics ).filter( Boolean ).length;
		if ( visibleMetrics[ key ] && activeCount <= 1 ) {
			return;
		}
		setVisibleMetrics( ( prev ) => ( {
			...prev,
			[ key ]: ! prev[ key ],
		} ) );
	};

	const activeMetrics = useMemo(
		() => METRICS.filter( ( m ) => visibleMetrics[ m.key ] ),
		[ visibleMetrics ]
	);

	const summaryValues = useMemo( () => calculateSummary( rows ), [ rows ] );
	const chartData = useMemo(
		() => buildChartData( rows, activeMetrics ),
		[ rows, activeMetrics ]
	);
	const chartOptions = useMemo(
		() => buildChartOptions( activeMetrics ),
		[ activeMetrics ]
	);

	if ( apiError ) {
		return (
			<Notice status="error" isDismissible={ false }>
				{ apiError }
			</Notice>
		);
	}

	if ( isLoading ) {
		return <Spinner />;
	}

	if ( rows.length === 0 ) {
		return (
			<p>
				{ __(
					'No data available for the selected period.',
					'search-console'
				) }
			</p>
		);
	}

	return (
		<div className={ styles.chart }>
			<div className={ styles.metricsGrid }>
				{ METRICS.map( ( metric ) => {
					const isActive = visibleMetrics[ metric.key ];
					return (
						<button
							key={ metric.key }
							type="button"
							onClick={ () => toggleMetric( metric.key ) }
							className={ `${ styles.metricCard } ${
								isActive ? styles.metricCardActive : ''
							}` }
							style={
								{
									'--metric-color': metric.color,
								} as React.CSSProperties
							}
						>
							<div className={ styles.metricLabel }>
								{ metric.label }
							</div>
							<div className={ styles.metricValue }>
								{ summaryValues[ metric.key ] }
							</div>
						</button>
					);
				} ) }
			</div>

			<Chart
				chartType="LineChart"
				width="100%"
				height="400px"
				data={ chartData }
				options={ chartOptions }
			/>
		</div>
	);
}
