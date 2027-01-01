import { useEffect } from '@wordpress/element';
import { useNavigate } from '@wordpress/route';

// The route is in the parameter "p" of the address: without it, it is the first page.
const getRoute = ( { searchParams }: URL ) => searchParams.get( 'p' ) || '/';

const isInside = ( route: string, parent: string ) =>
	route === parent || ( parent !== '/' && route.startsWith( parent + '/' ) );

/**
 * Opens the pages of the plugin from the menu of WordPress without loading the
 * whole admin again. To be used in the stage of each route.
 *
 * @param currentRoute The route of the item to highlight. Needed only when it is
 *                     not the one in the address, or when it changes inside the same stage.
 */
export function useMenuNavigation( currentRoute?: string ) {
	const navigate = useNavigate();

	useEffect( () => {
		const here = new URL( window.location.href );
		const page = here.searchParams.get( 'page' );
		const menu = document.getElementById( `toplevel_page_${ page }` );

		if ( ! menu ) {
			return;
		}

		// WordPress highlights the menu only when it loads the page.
		const links =
			menu.querySelectorAll< HTMLAnchorElement >( '.wp-submenu a' );
		for ( const link of links ) {
			const url = new URL( link.href );
			const isCurrent =
				page === url.searchParams.get( 'page' ) &&
				isInside( currentRoute ?? getRoute( here ), getRoute( url ) );

			link.classList.toggle( 'current', isCurrent );
			link.parentElement?.classList.toggle( 'current', isCurrent );
			if ( isCurrent ) {
				link.setAttribute( 'aria-current', 'page' );
			} else {
				link.removeAttribute( 'aria-current' );
			}
		}

		const openRoute = ( event: MouseEvent ) => {
			const link = ( event.target as Element ).closest( 'a' );

			// With these keys the link opens in another tab or window.
			if (
				! link ||
				event.defaultPrevented ||
				event.metaKey ||
				event.ctrlKey ||
				event.shiftKey ||
				event.altKey
			) {
				return;
			}

			const url = new URL( link.href );
			if ( page !== url.searchParams.get( 'page' ) ) {
				return;
			}

			event.preventDefault();
			navigate( { to: getRoute( url ) } );

			// On a phone the menu covers the page.
			if ( document.querySelector( '#wpwrap.wp-responsive-open' ) ) {
				document
					.querySelector< HTMLAnchorElement >(
						'#wp-admin-bar-menu-toggle a'
					)
					?.click();
			}
		};

		menu.addEventListener( 'click', openRoute );
		return () => menu.removeEventListener( 'click', openRoute );
	}, [ navigate, currentRoute ] );
}
