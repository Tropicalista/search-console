import apiFetch from '@wordpress/api-fetch';
import { useEffect, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { SelectControl, Spinner, Notice } from '@wordpress/components';
import type { DataFormControlProps } from '@wordpress/dataviews';

interface SiteEntry {
	siteUrl: string;
	permissionLevel: string;
}

export function SearchConsoleSiteField( {
	data,
	field,
	onChange,
}: DataFormControlProps< any > ) {
	const isConnected = Boolean( data?.token?.access_token );
	const [ sites, setSites ] = useState< SiteEntry[] | null >( null );
	const [ error, setError ] = useState( '' );

	useEffect( () => {
		setSites( null );
		setError( '' );

		if ( ! isConnected ) {
			return;
		}

		let isMounted = true;

		apiFetch< { siteEntry?: SiteEntry[] } >( {
			path: '/search-console/v1/sites',
		} )
			.then( ( response ) => {
				if ( isMounted ) {
					setSites( response.siteEntry || [] );
				}
			} )
			.catch( ( err ) => {
				if ( isMounted ) {
					setError(
						err?.message ||
							__(
								'Error retrieving sites from Search Console.',
								'search-console'
							)
					);
				}
			} );

		return () => {
			isMounted = false;
		};
	}, [ isConnected ] );

	if ( ! isConnected ) {
		return (
			<p className="description">
				{ __(
					'Connect your Google account to select a property.',
					'search-console'
				) }
			</p>
		);
	}

	if ( error ) {
		return (
			<Notice status="error" isDismissible={ false }>
				{ error }
			</Notice>
		);
	}

	if ( ! sites ) {
		return <Spinner />;
	}

	return (
		<SelectControl
			label={ field.label }
			value={ data?.site ?? '' }
			options={ [
				{
					value: '',
					label: __( 'Select a property', 'search-console' ),
				},
				...sites.map( ( site ) => ( {
					value: site.siteUrl,
					label: `${ site.siteUrl } (${ site.permissionLevel })`,
				} ) ),
			] }
			onChange={ ( value ) => onChange( { site: value } ) }
			__nextHasNoMarginBottom
		/>
	);
}
