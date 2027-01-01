<?php
/**
 * Plugin main file.
 *
 * Plugin Name:    Search Console
 * Plugin URI:     https://www.francescopepe.com/
 * Description:    This plugin displays your Google Search Console Analytics data inside your WordPress.
 * Version:        4.0.4
 * Author:         Tropicalista
 * Author URI:     https://www.francescopepe.com
 * License:        GPL-2.0+
 * License URI:    http://www.gnu.org/licenses/gpl-2.0.txt
 * Text Domain:    search-console
 *
 * @package        search-console
 */

require_once plugin_dir_path( __FILE__ ) . 'lib/vendor/autoload.php';
require_once plugin_dir_path( __FILE__ ) . 'build/build.php';

add_action(
	'plugins_loaded',
	function () {
		$google = new \Search_Console\FormelloForms\Core\Google\Client( 'search_console' );

		( new \Search_Console\FormelloForms\Core\Encrypted_Option( 'search_console' ) )->hook();
		( new \Search_Console\FormelloForms\Core\Google\Rest( $google, 'search-console/v1' ) )->hook();

		( new \Search_Console\Settings() )->register();
		( new \Search_Console\Rest( $google ) )->register();
		( new \Search_Console\Query( $google ) )->register();
		( new \Search_Console\Admin() )->register();
		( new \Search_Console\Dashboard_Widget() )->register();
		( new \Search_Console\Posts_Columns() )->register();
	}
);

/**
 * Updating the role
 */
function search_console_activate() {

	$plugin_data    = get_plugin_data( __FILE__ );
	$version        = get_option( 'search_console_version', false );
	$plugin_version = $version ? $version : $plugin_data['Version'];

	if ( version_compare( $plugin_version, '2.6.0', '<' ) ) {
		delete_option( 'search_console' );
		delete_option( 'search_console_token' );
		delete_option( 'searchconsole_token' );
	}

	update_option( 'search_console_version', $plugin_data['Version'] );

	$administrator_role = get_role( 'administrator' );

	// Adding a new capability to role.
	$administrator_role->add_cap( 'search_console' );
}
register_activation_hook( __FILE__, 'search_console_activate' );

/**
 * Fires after tracking permission allowed (optin)
 *
 * @param array $data The Appsero data.
 *
 * @return void
 */
function search_console_tracker_optin( $data ) {
	$data['project'] = 'search-console';
	$response = wp_remote_post(
		'https://hook.eu1.make.com/dplrdfggemll51whv3b21yjabuk8po0b',
		array(
			'headers'     => array( 'Content-Type' => 'application/json; charset=utf-8' ),
			'body'        => wp_json_encode( $data ),
			'method'      => 'POST',
			'data_format' => 'body',
		)
	);
}
add_action( 'search-console_tracker_optin', 'search_console_tracker_optin', 10 );

/**
 * Initialize the plugin tracker
 *
 * @return void
 */
function search_console_init_tracker() {

	$client = new Search_Console\Appsero\Client( '3db07d4b-1867-49ea-8338-be9adc5fa614', 'Search Console', __FILE__ );

	// Active insights.
	$client->insights()
		->add_plugin_data()
		->init();
}
search_console_init_tracker();
