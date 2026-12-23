import { __ } from '@wordpress/i18n';
import { escapeHTML } from '@wordpress/escape-html';
import { useEffect } from '@wordpress/element';
import { dateI18n } from '@wordpress/date'; // [NUOVO]
import { useGapiClient } from '@search-console/gapi';

const SEARCH_CONSOLE_DOCS = [
	'https://www.googleapis.com/discovery/v1/apis/searchconsole/v1/rest',
];

// >>> [NUOVO] costanti per la regex
const MAX_REGEX_LENGTH = 4096;
const PREFIX = '(?i)^https?://(?:';
const SUFFIX = ')/?$';
// <<<

// [MODIFICATO] sostituisce getLast28DaysRange()
function daysAgo( days: number ): string {
	const date = new Date();
	date.setDate( date.getDate() - days );
	return dateI18n( 'Y-m-d', date );
}

function normalizeUrl( url: string ): string {
	return url
		.replace( /^https?:\/\//, '' )
		.replace( /\/$/, '' )
		.toLowerCase();
}

// >>> [NUOVO] costruzione delle regex dagli URL della tabella
function escapeRegex( value: string ): string {
	return value.replace( /[.*+?^${}()|[\]\\]/g, '\\$&' );
}

function buildUrlRegexes( urls: string[] ): string[] {
	const regexes: string[] = [];
	let parts: string[] = [];
	const build = () => PREFIX + parts.join( '|' ) + SUFFIX;

	for ( const url of new Set( urls.map( normalizeUrl ).filter( Boolean ) ) ) {
		parts.push( escapeRegex( url ) );

		if ( parts.length > 1 && build().length > MAX_REGEX_LENGTH ) {
			const last = parts.pop()!;
			regexes.push( build() );
			parts = [ last ];
		}
	}

	if ( parts.length ) {
		regexes.push( build() );
	}

	return regexes;
}
// <<<

// >>> [NUOVO] formattazione e variazioni
function formatNumber( value: number, decimals = 0 ): string {
	return value.toLocaleString( 'it-IT', {
		minimumFractionDigits: decimals,
		maximumFractionDigits: decimals,
	} );
}

function formatDelta(
	diff: number,
	decimals: number,
	suffix = '',
	lowerIsBetter = false
): string {
	const rounded = Number( diff.toFixed( decimals ) );
	if ( rounded === 0 ) {
		return '';
	}
	const improved = lowerIsBetter ? rounded < 0 : rounded > 0;
	const color = improved ? '#008a20' : '#d63638';
	const sign = rounded > 0 ? '+' : '';

	return ` <span style="color:${ color };">(${ sign }${ formatNumber( rounded, decimals ) }${ suffix })</span>`;
}

function PostsColumns() {
	const { isReady, executeRequest } = useGapiClient( {
		token: gscPostsData.token,
		discoveryDocs: SEARCH_CONSOLE_DOCS,
		nonce: gscPostsData.nonce,
	} );

	useEffect( () => {
		if ( ! isReady || ! gscPostsData.site ) {
			return;
		}

		const cells = document.querySelectorAll< HTMLElement >(
			'.gsc-post-cell[data-url]'
		);
		if ( cells.length === 0 ) {
			return;
		}

		// >>> [NUOVO] scarica le metriche di un periodo
		async function fetchMetrics(
			regexes: string[],
			startDate: string,
			endDate: string
		) {
			const responses = await Promise.all(
				regexes.map( ( expression ) =>
					executeRequest( () =>
						gapi.client.webmasters.searchanalytics.query( {
							siteUrl: gscPostsData.site,
							startDate,
							endDate,
							dimensions: [ 'page' ],
							dimensionFilterGroups: [
								{
									filters: [
										{
											dimension: 'page',
											operator: 'includingRegex',
											expression,
										},
									],
								},
							],
							rowLimit: 5000,
							fields: 'rows',
						} )
					)
				)
			);

			const metrics = new Map<
				string,
				gapi.client.webmasters.ApiDataRow
			>();

			responses
				.flatMap( ( response ) => response.result.rows || [] )
				.forEach( ( row ) => {
					const key = normalizeUrl( row.keys?.[ 0 ] || '' );
					// Righe ordinate per clic: tiene la prima variante.
					if ( key && ! metrics.has( key ) ) {
						metrics.set( key, row );
					}
				} );

			return metrics;
		}

		async function fetchAndPopulate() {
			try {
				const regexes = buildUrlRegexes(
					Array.from( cells, ( cell ) => cell.dataset.url || '' )
				);

				const [ current, previous ] = await Promise.all( [
					fetchMetrics( regexes, daysAgo( 29 ), daysAgo( 2 ) ),
					fetchMetrics( regexes, daysAgo( 57 ), daysAgo( 30 ) ),
				] );
				// <<<

				cells.forEach( ( cell ) => {
					const key = normalizeUrl( cell.dataset.url || '' );
					const stats = current.get( key ); // [MODIFICATO]
					const old = previous.get( key ); // [NUOVO]

					if ( ! stats ) {
						cell.innerHTML =
							'<span style="color:#8c8f94;">No data</span>';
						return;
					}

					const clicks = formatNumber( stats.clicks ?? 0 );
					const impressions = formatNumber( stats.impressions ?? 0 );
					const ctr = `${ formatNumber( ( stats.ctr ?? 0 ) * 100, 1 ) }%`;
					const position = stats.position
						? formatNumber( stats.position, 1 )
						: '-';

					// >>> [NUOVO] variazioni sul periodo precedente
					const delta = {
						clicks: old
							? formatDelta(
									( stats.clicks ?? 0 ) - ( old.clicks ?? 0 ),
									0
								)
							: '',
						impressions: old
							? formatDelta(
									( stats.impressions ?? 0 ) -
										( old.impressions ?? 0 ),
									0
								)
							: '',
						ctr: old
							? formatDelta(
									( ( stats.ctr ?? 0 ) - ( old.ctr ?? 0 ) ) *
										100,
									1,
									' pt'
								)
							: '',
						position:
							stats.position && old?.position
								? formatDelta(
										stats.position - old.position,
										1,
										'',
										true
									)
								: '',
					};
					// <<<

					const labels = {
						clicks: escapeHTML( __( 'Clicks:', 'search-console' ) ),
						impressions: escapeHTML(
							__( 'Impr:', 'search-console' )
						),
						ctr: escapeHTML( __( 'CTR:', 'search-console' ) ),
						position: escapeHTML( __( 'Pos:', 'search-console' ) ),
					};

					cell.innerHTML = `
                        <div style="font-size:12px;line-height:1.5;">
                            <div><strong>${ labels.clicks }</strong> ${ clicks }${ delta.clicks } &nbsp;|&nbsp; <strong>${ labels.impressions }</strong> ${ impressions }${ delta.impressions }</div>
                            <div style="color:#646970;"><strong>${ labels.ctr }</strong> ${ ctr }${ delta.ctr } &nbsp;|&nbsp; <strong>${ labels.position }</strong> ${ position }${ delta.position }</div>
                        </div>
                    `;
				} );
			} catch {
				cells.forEach( ( cell ) => {
					cell.innerHTML =
						'<span style="color:#d63638;">Loading error</span>';
				} );
			}
		}

		fetchAndPopulate();
	}, [ isReady, executeRequest ] );

	return null;
}

export { PostsColumns };
