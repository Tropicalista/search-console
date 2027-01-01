<?php

declare(strict_types=1);

use Isolated\Symfony\Component\Finder\Finder;

// Puts the packages of vendor/ in lib/, with the namespace of the plugin: "composer run lib".
return array(
	'prefix'             => 'Search_Console',
	'finders'            => array(
		Finder::create()
			->files()
			->ignoreVCS( true )
			->notName( '/.*\\.md|\\.gitignore|\\.editorconfig|.*\\.dist|composer\\.lock/' )
			->notPath( '/\\.github/' )
			->exclude( 'formello-forms' )
			->in( 'vendor' ),
		// Of core, only the parts that the plugin needs: never the paid code, in src/Pro.
		Finder::create()
			->files()
			->path( '/^formello-forms\/core\/(composer\.json|src\/(Encryption|Encrypted_Option|Google\/.*)\.php)$/' )
			->in( 'vendor' ),
		Finder::create()->append( array( 'composer.json' ) ),
	),
	'patchers'           => array(
		function ( string $filePath, string $prefix, string $contents ): string {
			// From lib/, the files of the plugin are one folder up.
			if ( realpath( $filePath ) === __DIR__ . DIRECTORY_SEPARATOR . 'composer.json' ) {
				return str_replace( '"includes\/', '"../includes\/', $contents );
			}

			// The text domain of the library, for the translations.
			return str_replace( "'formello-forms-core'", "'search-console'", $contents );
		},
	),
	'exclude-namespaces' => array( 'Search_Console' ),
	// The classes of WordPress keep their name.
	'exclude-classes'    => array( '/^WP_/' ),
);
