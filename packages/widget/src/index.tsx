import { createRoot } from '@wordpress/element';
import { SearchConsoleSettings } from '@search-console/dashboard';
import { GoogleTokenData } from '@search-console/gapi';
import { SearchAnalyticsWidget } from './widget';

interface WidgetConfig {
	token: GoogleTokenData | null;
	nonce: string;
	settings: SearchConsoleSettings;
	dashboardUrl: string;
}

function initWidget() {
	const container = document.getElementById( 'gsc-dashboard-widget-root' );
	if ( ! container?.dataset.config ) {
		return;
	}

	try {
		const data: WidgetConfig = JSON.parse( container.dataset.config );
		console.log( data );
		createRoot( container ).render(
			<SearchAnalyticsWidget
				token={ data.token }
				nonce={ data.nonce }
				settings={ data.settings }
				dashboardUrl={ data.dashboardUrl }
			/>
		);
	} catch ( err ) {
		console.error(
			'Errore parsing configurazione widget Search Console:',
			err
		);
	}
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', initWidget );
} else {
	initWidget();
}

export { SearchAnalyticsWidget };
