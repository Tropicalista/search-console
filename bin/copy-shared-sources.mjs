/**
 * Copia in build/sources i sorgenti dei package condivisi: il loro repository è
 * privato e WordPress.org chiede che siano consultabili. Non vengono mai caricati.
 */
import { cpSync } from 'node:fs';

for ( const name of [ 'admin-ui', 'google-login' ] ) {
	cpSync(
		`node_modules/@formello-forms/${ name }/src`,
		`build/sources/${ name }`,
		{ recursive: true, dereference: true }
	);
}
