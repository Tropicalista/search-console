import {
	SettingsProvider,
	SettingsHeaderActionsSlot,
	useMenuNavigation,
} from '@formello-forms/admin-ui';
import { Page } from '@wordpress/admin-ui';
import { useParams, Link } from '@wordpress/route';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import { __ } from '@wordpress/i18n';
import { SearchConsoleDashboard } from './dashboard';
import { SearchConsoleSettings } from './settings';

// @ts-expect-error SVG assets are resolved by the build tool.
import logo from '../../assets/logo.svg';

function Stage() {
	const { tab = 'dashboard' } = useParams( { strict: false } ) as {
		tab?: string;
	};

	const canManage = useSelect(
		( select ) =>
			select( coreStore ).canUser( 'update', {
				kind: 'root',
				name: 'site',
			} ),
		[]
	);

	useMenuNavigation( tab === 'settings' ? '/settings' : '/' );

	return (
		<SettingsProvider>
			<Page
				title="Search Console"
				hasPadding={ true }
				visual={ <img src={ logo } alt="" /> }
				components={ {
					link: ( { href, children, ...props } ) => (
						<Link { ...props } to={ href }>
							{ children }
						</Link>
					),
				} }
				navigation={ {
					currentHref: `/${ tab }`,
					items: [
						{
							label: __( 'Dashboard', 'search-console' ),
							href: '/dashboard',
						},
						...( canManage
							? [
									{
										label: __(
											'Settings',
											'search-console'
										),
										href: '/settings',
									},
								]
							: [] ),
					],
				} }
				actions={ <SettingsHeaderActionsSlot /> }
			>
				{ tab === 'dashboard' && <SearchConsoleDashboard /> }
				{ tab === 'settings' && <SearchConsoleSettings /> }
			</Page>
		</SettingsProvider>
	);
}

export { Stage as stage };
