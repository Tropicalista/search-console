import { createRoot } from '@wordpress/element';
import { SearchAnalyticsWidget } from './widget';

function initWidget() {
	const container = document.getElementById( 'gsc-dashboard-widget-root' );
	if ( ! container ) {
		return;
	}

	createRoot( container ).render(
		<SearchAnalyticsWidget
			dashboardUrl={ container.dataset.dashboardUrl || '' }
		/>
	);
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', initWidget );
} else {
	initWidget();
}

export { SearchAnalyticsWidget };
