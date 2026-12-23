<?php
/**
 * Dashboard widget class.
 *
 * @package Search_Console
 * @since 4.0.0
 */

namespace Search_Console;

/**
 * Adds the Google Search Console analytics widget to the WordPress dashboard.
 */
class Dashboard_Widget {
	/**
	 * Register the dashboard widget hook.
	 *
	 * @return void
	 */
	public function register(): void {
		add_action( 'wp_dashboard_setup', array( $this, 'add_widget' ) );
	}

	/**
	 * Add the Search Console analytics widget for administrators.
	 *
	 * @return void
	 */
	public function add_widget(): void {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}

		wp_add_dashboard_widget(
			'gsc_search_analytics_widget',
			__( 'Google Search Console — Rendimento', 'search-console' ),
			array( $this, 'render_widget' )
		);
	}

	/**
	 * Render the dashboard widget content.
	 *
	 * @return void
	 */
	public function render_widget(): void {
		$option        = get_option( 'search_console', array() );
		$dashboard_url = Admin::get_page_url();

		if ( empty( $option['token'] ) || empty( $option['site'] ) ) {
			printf(
				'<p>%s <a href="%s">%s</a></p>',
				esc_html__( 'Configura il tuo account Google Search Console per visualizzare i dati.', 'search-console' ),
				esc_url( $dashboard_url ),
				esc_html__( 'Vai alle impostazioni →', 'search-console' )
			);
			return;
		}

		// Questi dati finiscono nell'HTML: niente segreti.
		$token = $option['token'];
		unset( $token['refresh_token'] );

		$data = array(
			'token'        => $token,
			'nonce'        => wp_create_nonce( 'wp_rest' ),
			'settings'     => array( 'site' => $option['site'] ),
			'dashboardUrl' => $dashboard_url,
		);

		printf(
			'<div id="gsc-dashboard-widget-root" data-config="%s"></div>',
			esc_attr( wp_json_encode( $data ) )
		);
	}
}
