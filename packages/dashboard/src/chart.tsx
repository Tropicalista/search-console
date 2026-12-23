import { useEffect, useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { Notice, Spinner } from '@wordpress/components';
import { Chart } from 'react-google-charts';
import { useGapiClient } from '@search-console/gapi';
import { SEARCH_CONSOLE_DOCS, SearchAnalyticsProps } from './types';
import {
	METRICS,
	MetricKey,
	buildChartData,
	buildChartOptions,
	calculateSummary,
} from './chart-config';
import styles from './style.module.css';

export function SearchAnalyticsChart( {
	token,
	nonce,
	settings,
	query,
}: SearchAnalyticsProps ) {
	console.log( token, settings );

	const [ rows, setRows ] = useState< gapi.client.webmasters.ApiDataRow[] >(
		[]
	);
	const [ isLoading, setIsLoading ] = useState( false );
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

	const {
		isReady,
		error: initError,
		executeRequest,
	} = useGapiClient( {
		token,
		discoveryDocs: SEARCH_CONSOLE_DOCS,
		nonce,
	} );

	useEffect( () => {
		if ( ! isReady || ! settings?.site ) {
			return;
		}

		let isMounted = true;
		const parsedQuery = JSON.parse( queryKey );

		async function fetchAnalytics() {
			setIsLoading( true );
			setApiError( null );

			try {
				const response = await executeRequest( () =>
					gapi.client.webmasters.searchanalytics.query( {
						...parsedQuery,
						siteUrl: settings.site,
						dimensions: [ 'date' ],
						fields: 'rows',
					} )
				);

				if ( isMounted ) {
					setRows( response.result.rows || [] );
				}
			} catch ( err: any ) {
				if ( isMounted ) {
					setApiError(
						err?.result?.error?.message ||
							'Errore durante il recupero dei dati di Search Analytics.'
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
	}, [ isReady, settings?.site, queryKey, executeRequest ] );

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

	if ( initError || apiError ) {
		return (
			<Notice status="error" isDismissible={ false }>
				{ apiError || 'Errore di inizializzazione Google API.' }
			</Notice>
		);
	}

	if ( ! token?.access_token || ! settings?.site ) {
		return (
			<Notice status="warning" isDismissible={ false }>
				{ __(
					'Collega il tuo account Google e seleziona una proprietà nelleimpostazioni per visualizzare i dati.',
					'search-console'
				) }
			</Notice>
		);
	}

	if ( ! isReady || isLoading ) {
		return <Spinner />;
	}

	if ( rows.length === 0 ) {
		return <p>Nessun dato disponibile per il periodo selezionato.</p>;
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
