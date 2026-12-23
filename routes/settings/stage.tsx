import {
	SettingsProvider,
	SettingsHeaderActionsSlot,
} from '@pdf-embed/admin-ui';
import { Page } from '@wordpress/admin-ui';
import { useParams, Link, useNavigate } from '@wordpress/route';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import { __ } from '@wordpress/i18n';
import { useEffect } from '@wordpress/element';
import { SearchConsoleDashboard } from './dashboard';
import { SearchConsoleSettings } from './settings';

// @ts-expect-error SVG assets are resolved by the build tool.
import logo from '../../assets/logo.svg';

function Stage() {
	const navigate = useNavigate();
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

	useEffect( () => {
		const submenu = document.querySelector(
			'#toplevel_page_search-console-dashboard-wp-admin .wp-submenu'
		);
		if ( ! submenu ) {
			return;
		}

		const links = submenu.querySelectorAll< HTMLAnchorElement >( 'a' );
		const cleanupFns: Array< () => void > = [];

		links.forEach( ( link ) => {
			const href = link.getAttribute( 'href' ) || '';
			if ( ! href.includes( 'page=search-console-dashboard-wp-admin' ) ) {
				return;
			}

			const isSettings =
				href.includes( 'p=%2Fsettings' ) ||
				href.includes( 'p=/settings' );
			const targetRoute = isSettings ? '/settings' : '/dashboard';

			// 1. Aggiorna subito lo stato attivo
			const isActive =
				( tab === 'dashboard' && ! isSettings ) ||
				( tab === 'settings' && isSettings );

			link.classList.toggle( 'current', isActive );
			link.parentElement?.classList.toggle( 'current', isActive );

			if ( isActive ) {
				link.setAttribute( 'aria-current', 'page' );
			} else {
				link.removeAttribute( 'aria-current' );
			}

			// 2. Intercetta il clic per navigare istantaneamente senza ricaricare la pagina
			const handleClick = ( event: MouseEvent ) => {
				// Lascia funzionare Cmd/Ctrl+Click per aprire in una nuova scheda
				if (
					event.metaKey ||
					event.ctrlKey ||
					event.shiftKey ||
					event.button !== 0
				) {
					return;
				}

				event.preventDefault();
				navigate( { to: targetRoute } );
			};

			link.addEventListener( 'click', handleClick );
			cleanupFns.push( () =>
				link.removeEventListener( 'click', handleClick )
			);
		} );

		return () => {
			cleanupFns.forEach( ( cleanup ) => cleanup() );
		};
	}, [ tab, navigate ] );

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
