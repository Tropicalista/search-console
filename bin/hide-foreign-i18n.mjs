import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'acorn';
import { simple } from 'acorn-walk';

const TEXT_DOMAIN = 'search-console';
const BUILD_DIR = 'build';

// Posizione del text domain negli argomenti di ogni funzione.
const DOMAIN_INDEX = { __: 1, _x: 2, _n: 3, _nx: 4 };

const files = readdirSync( BUILD_DIR, { recursive: true } )
	.filter( ( f ) => f.endsWith( '.js' ) && ! f.endsWith( '.min.js' ) )
	.map( ( f ) => join( BUILD_DIR, f ) );

for ( const file of files ) {
	let code = readFileSync( file, 'utf8' );
	const ast = parse( code, { ecmaVersion: 'latest', sourceType: 'module' } );
	const edits = [];
	let kept = 0;

	simple( ast, {
		CallExpression( node ) {
			// (0, import_i18n.__)( … ) oppure import_i18n.__( … )
			const callee =
				node.callee.type === 'SequenceExpression'
					? node.callee.expressions.at( -1 )
					: node.callee;
			const name =
				callee.type === 'MemberExpression' && ! callee.computed
					? callee.property.name
					: callee.name;

			if ( ! Object.hasOwn( DOMAIN_INDEX, name ?? '' ) ) {
				return;
			}
			if (
				node.arguments[ DOMAIN_INDEX[ name ] ]?.value === TEXT_DOMAIN
			) {
				kept++;
				return;
			}
			if ( callee.type !== 'MemberExpression' ) {
				console.warn(
					`${ file }: ${ name }() non modificata (offset ${ node.start })`
				);
				return;
			}
			edits.push( { start: callee.object.end, end: callee.end, name } );
		},
	} );

	// Dal fondo, così gli offset restano validi.
	edits.sort( ( a, b ) => b.start - a.start );
	for ( const { start, end, name } of edits ) {
		code = code.slice( 0, start ) + `["${ name }"]` + code.slice( end );
	}
	if ( edits.length ) {
		writeFileSync( file, code );
	}
	console.log(
		`${ file }: ${ kept } stringhe del plugin, ${ edits.length } nascoste`
	);
}
