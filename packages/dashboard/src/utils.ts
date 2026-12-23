// Map ISO 3166-1 alpha-3 -> alpha-2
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

export function formatDimensionLabel(
	dimension: 'query' | 'page' | 'country' | 'device',
	rawValue: string
): string {
	if ( ! rawValue ) {
		return '(non impostato)';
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
			DESKTOP: 'Computer',
			MOBILE: 'Dispositivo mobile',
			TABLET: 'Tablet',
		};
		return devices[ rawValue.toUpperCase() ] || rawValue;
	}

	return rawValue;
}
