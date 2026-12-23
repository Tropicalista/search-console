import apiFetch from '@wordpress/api-fetch';
import { useEffect, useState } from '@wordpress/element';
import { ToggleControl } from '@wordpress/components';
import { Stack, Spinner } from '@wordpress/ui';
import type { DataFormControlProps } from '@wordpress/dataviews';

interface Role {
	slug: string;
	name: string;
}

export function RolesField( {
	data,
	field,
	onChange,
}: DataFormControlProps< any > ) {
	const [ roles, setRoles ] = useState< Role[] | null >( null );
	const selected: string[] = data?.roles ?? [];

	useEffect( () => {
		apiFetch< Role[] >( { path: '/search-console/v1/roles' } )
			.then( setRoles )
			.catch( () => setRoles( [] ) );
	}, [] );

	if ( ! roles ) {
		return <Spinner />;
	}

	return (
		<Stack direction="column" gap="md">
			<span className="components-base-control__label">
				{ field.label }
			</span>
			{ roles.map( ( role ) => (
				<ToggleControl
					key={ role.slug }
					label={ role.name }
					checked={ selected.includes( role.slug ) }
					onChange={ ( checked ) =>
						onChange( {
							roles: checked
								? [ ...selected, role.slug ]
								: selected.filter( ( r ) => r !== role.slug ),
						} )
					}
				/>
			) ) }
		</Stack>
	);
}
