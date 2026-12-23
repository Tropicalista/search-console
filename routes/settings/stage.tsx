import {
	SettingsContent,
	useSettingsForm,
	Help,
	LoadingSpinner,
} from '@pdf-embed/admin-ui';
import { Page } from '@wordpress/admin-ui';
import { Button } from '@wordpress/ui';
import { fields, description } from './constants';
import type { Form } from '@wordpress/dataviews';
import { useParams, Link, useNavigate } from '@wordpress/route';
import { __ } from '@wordpress/i18n';
import { database } from '@wordpress/icons';
import { useEffect } from '@wordpress/element';
import { SearchConsoleDashboard } from './search-console-dashboard';

// @ts-expect-error SVG assets are resolved by the build tool.
import logo from '../../assets/logo.svg';

const form: Form = {
	fields: [
		{
			id: 'permalinks',
			layout: {
				type: 'card' as const,
				isCollapsible: false,
				headingLevel: 1,
			},
			children: [ 'login' ],
		},
		{
			id: 'options',
			label: __( 'Options' ),
			layout: {
				type: 'card' as const,
				isCollapsible: false,
				headingLevel: 1,
			},
			children: [ 'site', 'siteVerification', 'meta', 'postTypes' ],
		},
		{
			id: 'google_credentials',
			label: __( 'Google Credentials', 'search-console' ),
			description,
			layout: {
				type: 'card' as const,
				isCollapsible: false,
				headingLevel: 1,
			},
			children: [ 'connectionNotice', 'client_id', 'client_secret' ],
		},
	],
};

function Stage() {
	const formState = useSettingsForm( {
		optionName: 'search_console',
		fields,
		form,
	} );

	const { data } = formState;

	const navigate = useNavigate();
	const { tab = 'dashboard' } = useParams( { strict: false } ) as {
		tab?: string;
	};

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

	if ( ! formState.hasResolved ) {
		return <LoadingSpinner />;
	}

	return (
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
					{
						label: __( 'Settings', 'search-console' ),
						href: '/settings',
					},
				],
			} }
			actions={
				tab === 'settings' && (
					<Button
						type="submit"
						variant="solid"
						size="compact"
						loading={ formState.isSaving }
						disabled={ formState.isSaving || ! formState.hasEdits }
						onClick={ formState.save }
					>
						<Button.Icon icon={ database } />
						{ __( 'Salva impostazioni', 'search-console' ) }
					</Button>
				)
			}
		>
			{ tab === 'dashboard' && <SearchConsoleDashboard data={ data } /> }
			{ tab === 'settings' && (
				<SettingsContent
					optionName="search_console"
					formState={ formState }
					sidebar={ <Help wpSlug="search-console" /> }
				/>
			) }
		</Page>
	);
}

export { Stage as stage };
