import { redirect } from '@wordpress/route';
import { resolveSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';

export const route = {
	beforeLoad: async ( { params }: { params: { tab?: string } } ) => {
		if ( params.tab !== 'settings' ) {
			return;
		}

		const canManage = await resolveSelect( coreStore ).canUser( 'update', {
			kind: 'root',
			name: 'site',
		} );
		console.log( canManage );
		if ( ! canManage ) {
			throw redirect( { to: '/dashboard' } );
		}
	},
};
