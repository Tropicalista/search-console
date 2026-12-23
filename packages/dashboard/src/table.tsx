import { useEffect, useMemo, useState } from '@wordpress/element';
import { Notice, Spinner, TabPanel } from '@wordpress/components';
import {
	DataViews,
	filterSortAndPaginate,
	Field,
	View,
} from '@wordpress/dataviews';
import { __ } from '@wordpress/i18n';
// import '@wordpress/dataviews/build-style/style.css';
import { useGapiClient } from '@search-console/gapi';
import { SEARCH_CONSOLE_DOCS, SearchAnalyticsProps } from './types';
import { formatDimensionLabel } from './utils';
import styles from './style.module.css';

type DimensionKey = 'query' | 'page' | 'country' | 'device';

interface DimensionTab {
	name: DimensionKey;
	title: string;
	columnLabel: string;
}

const DIMENSION_TABS: DimensionTab[] = [
	{ name: 'query', title: 'Query', columnLabel: 'Most frequent queries' },
	{ name: 'page', title: 'Pages', columnLabel: 'Main pages' },
	{ name: 'country', title: 'Countries', columnLabel: 'Countries' },
	{ name: 'device', title: 'Devices', columnLabel: 'Devices' },
];

interface TableRowItem {
	id: string;
	dimensionValue: string;
	clicks: number;
	impressions: number;
	ctr: number;
	position: number;
}

export function SearchAnalyticsTable( {
	token,
	nonce,
	settings,
	query,
}: SearchAnalyticsProps ) {
	const [ activeDimension, setActiveDimension ] =
		useState< DimensionKey >( 'query' );
	const [ rawRows, setRawRows ] = useState< TableRowItem[] >( [] );
	const [ isLoading, setIsLoading ] = useState( false );
	const [ apiError, setApiError ] = useState< string | null >( null );

	// DataViews view state (default sorting by descending clicks)
	const [ view, setView ] = useState< View >( {
		type: 'table',
		search: '',
		page: 1,
		perPage: 10,
		fields: [
			'dimensionValue',
			'clicks',
			'impressions',
			'ctr',
			'position',
		],
		sort: {
			field: 'clicks',
			direction: 'desc',
		},
		layout: {},
		filters: [],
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

		async function fetchDimensionData() {
			setIsLoading( true );
			setApiError( null );

			try {
				const response = await executeRequest( () =>
					gapi.client.webmasters.searchanalytics.query( {
						...parsedQuery,
						siteUrl: settings.site,
						dimensions: [ activeDimension ],
						rowLimit: parsedQuery.rowLimit ?? 1000,
						fields: 'rows',
					} )
				);

				if ( isMounted ) {
					const mapped: TableRowItem[] = (
						response.result.rows || []
					).map( ( row, idx ) => {
						const rawKey = row.keys?.[ 0 ] || '';
						const formattedValue = formatDimensionLabel(
							activeDimension,
							rawKey
						);

						return {
							id: `${ activeDimension }-${ idx }-${ rawKey }`,
							dimensionValue: formattedValue,
							clicks: row.clicks ?? 0,
							impressions: row.impressions ?? 0,
							ctr: Number(
								( ( row.ctr ?? 0 ) * 100 ).toFixed( 2 )
							),
							position: Number(
								( row.position ?? 0 ).toFixed( 1 )
							),
						};
					} );

					setRawRows( mapped );
					// Return to page 1 when changing tabs or filters
					setView( ( prev ) => ( { ...prev, page: 1 } ) );
				}
			} catch ( err: any ) {
				if ( isMounted ) {
					setApiError(
						err?.result?.error?.message ||
							'Error while retrieving the Search Analytics table.'
					);
				}
			} finally {
				if ( isMounted ) {
					setIsLoading( false );
				}
			}
		}

		fetchDimensionData();

		return () => {
			isMounted = false;
		};
	}, [ isReady, settings?.site, queryKey, activeDimension, executeRequest ] );

	const currentTabConfig = useMemo(
		() =>
			DIMENSION_TABS.find( ( t ) => t.name === activeDimension ) ||
			DIMENSION_TABS[ 0 ],
		[ activeDimension ]
	);

	// DataViews column definitions
	const fields = useMemo< Field< TableRowItem >[] >(
		() => [
			{
				id: 'dimensionValue',
				label: currentTabConfig.columnLabel,
				enableGlobalSearch: true,
				enableHiding: false,
				render: ( { item } ) => {
					if ( activeDimension === 'page' ) {
						return (
							<a
								href={ item.dimensionValue }
								target="_blank"
								rel="noopener noreferrer"
								className={ styles.pageLink }
							>
								{ item.dimensionValue }
							</a>
						);
					}
					return <strong>{ item.dimensionValue }</strong>;
				},
			},
			{
				id: 'clicks',
				label: __( 'Clicks', 'search-console' ),
				type: 'integer',
				render: ( { item } ) => item.clicks.toLocaleString( 'it-IT' ),
			},
			{
				id: 'impressions',
				label: __( 'Impressions', 'search-console' ),
				type: 'integer',
				render: ( { item } ) =>
					item.impressions.toLocaleString( 'it-IT' ),
			},
			{
				id: 'ctr',
				label: 'CTR',
				type: 'number',
				render: ( { item } ) =>
					`${ item.ctr.toFixed( 2 ).replace( '.', ',' ) }%`,
			},
			{
				id: 'position',
				label: __( 'Position', 'search-console' ),
				type: 'number',
				render: ( { item } ) =>
					item.position > 0
						? item.position.toFixed( 1 ).replace( '.', ',' )
						: '-',
			},
		],
		[ currentTabConfig.columnLabel, activeDimension ]
	);

	// Apply search, sorting, and pagination on the client
	const { data: processedData, paginationInfo } = useMemo( () => {
		return filterSortAndPaginate( rawRows, view, fields );
	}, [ rawRows, view, fields ] );

	if ( initError || apiError ) {
		return (
			<Notice status="error" isDismissible={ false }>
				{ apiError || 'Google API initialization error.' }
			</Notice>
		);
	}

	return (
		<div className={ styles.tableWrapper }>
			<TabPanel
				tabs={ DIMENSION_TABS }
				onSelect={ ( tabName ) =>
					setActiveDimension( tabName as DimensionKey )
				}
			>
				{ () => {
					if ( ! isReady || isLoading ) {
						return (
							<div className={ styles.tableLoading }>
								<Spinner />
							</div>
						);
					}

					return (
						<DataViews
							data={ processedData }
							fields={ fields }
							view={ view }
							onChangeView={ setView }
							paginationInfo={ paginationInfo }
							defaultLayouts={ { table: {} } }
						/>
					);
				} }
			</TabPanel>
		</div>
	);
}
