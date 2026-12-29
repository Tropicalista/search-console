import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const BUILD_DIR = 'build';

// Sorgenti da nascondere a make-pot: il loro codice viene tolto dalle source map.
const HIDDEN_SOURCES = [ '/node_modules/', '/packages/admin-ui/' ];

for ( const name of readdirSync( BUILD_DIR, { recursive: true } ) ) {
	if ( ! name.endsWith( '.js.map' ) ) {
		continue;
	}

	const file = join( BUILD_DIR, name );
	const map = JSON.parse( readFileSync( file, 'utf8' ) );
	let hidden = 0;

	map.sourcesContent = ( map.sourcesContent ?? [] ).map( ( content, i ) => {
		const source = map.sources[ i ] ?? '';
		if ( HIDDEN_SOURCES.some( ( part ) => source.includes( part ) ) ) {
			hidden++;
			return null;
		}
		return content;
	} );

	writeFileSync( file, JSON.stringify( map ) );
	console.log(
		`${ file }: ${ hidden } sorgenti nascosti su ${ map.sources.length }`
	);
}
