import { __ } from '@wordpress/i18n';
const ALPHA3_TO_ALPHA2: Record< string, string > = {
	ita: 'IT',
	usa: 'US',
	gbr: 'GB',
	fra: 'FR',
	deu: 'DE',
	esp: 'ES',
	che: 'CH',
	aut: 'AT',
	bel: 'BE',
	nld: 'NL',
	prt: 'PT',
	pol: 'PL',
	rou: 'RO',
	grc: 'GR',
	swe: 'SE',
	nor: 'NO',
	dnk: 'DK',
	fin: 'FI',
	irl: 'IE',
	can: 'CA',
	aus: 'AU',
	bra: 'BR',
	arg: 'AR',
	mex: 'MX',
	jpn: 'JP',
	chn: 'CN',
	ind: 'IN',
	rus: 'RU',
	tur: 'TR',
	zaf: 'ZA',
	are: 'AE',
	sau: 'SA',
	egy: 'EG',
	mar: 'MA',
	tun: 'TN',
	alb: 'AL',
	hrv: 'HR',
	svn: 'SI',
	srb: 'RS',
	bgr: 'BG',
	hun: 'HU',
	cze: 'CZ',
	svk: 'SK',
	ukr: 'UA',
	mlt: 'MT',
	cyp: 'CY',
	lux: 'LU',
	smr: 'SM',
	vat: 'VA',
};

const regionNames = new Intl.DisplayNames( [ 'it' ], { type: 'region' } );

export const COUNTRY_OPTIONS = Object.keys( ALPHA3_TO_ALPHA2 )
	.map( ( code ) => ( {
		value: code,
		label: regionNames.of( ALPHA3_TO_ALPHA2[ code ] ) || code.toUpperCase(),
	} ) )
	.sort( ( a, b ) => a.label.localeCompare( b.label, 'it' ) );

export const DEVICE_OPTIONS = [ 'DESKTOP', 'MOBILE', 'TABLET' ].map(
	( value ) => ( {
		value,
		label: formatDimensionLabel( 'device', value ),
	} )
);

export function formatDimensionLabel(
	dimension: 'query' | 'page' | 'country' | 'device',
	rawValue: string
): string {
	if ( ! rawValue ) {
		return __( '(not set)', 'search-console' );
	}

	if ( dimension === 'country' ) {
		const code2 = ALPHA3_TO_ALPHA2[ rawValue.toLowerCase() ];
		if ( code2 ) {
			return regionNames.of( code2 ) || rawValue.toUpperCase();
		}
		return rawValue.toUpperCase();
	}

	if ( dimension === 'device' ) {
		const devices: Record< string, string > = {
			DESKTOP: __( 'Desktop', 'search-console' ),
			MOBILE: __( 'Mobile', 'search-console' ),
			TABLET: __( 'Tablet', 'search-console' ),
		};
		return devices[ rawValue.toUpperCase() ] || rawValue;
	}

	return rawValue;
}
