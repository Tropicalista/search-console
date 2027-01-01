<?php
/**
 * Rest class
 *
 * @package Search_Console
 * @since 4.0.0
 */

namespace Search_Console;

use Search_Console\FormelloForms\Core\Google\Client;
use Search_Console\FormelloForms\Core\Google\Rest as Google_Rest;

/**
 * REST routes of the settings. The ones to connect the account are in Google_Rest.
 */
class Rest {

	/**
	 * Namespace.
	 *
	 * @var $namespace string.
	 */
	private $namespace = 'search-console/v1';

	/**
	 * The Google account.
	 *
	 * @var Client
	 */
	private Client $google;

	/**
	 * Constructor.
	 *
	 * @param Client $google The Google account.
	 */
	public function __construct( Client $google ) {
		$this->google = $google;
	}

	/**
	 * Register the REST hooks.
	 */
	public function register(): void {
		add_action( 'rest_api_init', array( $this, 'register_routes' ) );
	}

	/**
	 * Register the routes for the objects of the controller.
	 */
	public function register_routes() {
		register_rest_route(
			$this->namespace,
			'refresh',
			array(
				'methods'             => \WP_REST_Server::CREATABLE,
				'permission_callback' => array( $this, 'permissions_check' ),
				'callback'            => array( $this, 'refresh_token' ),
			)
		);
		register_rest_route(
			$this->namespace,
			'sites',
			array(
				'methods'             => \WP_REST_Server::READABLE,
				'permission_callback' => array( $this, 'permissions_check' ),
				'callback'            => fn() => $this->google->request( 'https://www.googleapis.com/webmasters/v3/sites' ),
			)
		);
		register_rest_route(
			$this->namespace,
			'verification-token',
			array(
				'methods'             => \WP_REST_Server::CREATABLE,
				'permission_callback' => array( $this, 'permissions_check' ),
				'args'                => array(
					'site' => array(
						'type'     => 'object',
						'required' => true,
					),
				),
				'callback'            => fn( $request ) => $this->google->request(
					'https://www.googleapis.com/siteVerification/v1/token',
					array(
						'verificationMethod' => 'META',
						'site'               => $request['site'],
					)
				),
			)
		);
		register_rest_route(
			$this->namespace,
			'roles',
			array(
				'methods'             => \WP_REST_Server::READABLE,
				'permission_callback' => array( $this, 'permissions_check' ),
				'callback'            => function () {
					$roles = array();
					foreach ( wp_roles()->get_names() as $slug => $name ) {
						// Gli amministratori hanno sempre accesso.
						if ( 'administrator' !== $slug ) {
							$roles[] = array(
								'slug' => $slug,
								'name' => translate_user_role( $name ),
							);
						}
					}
					return $roles;
				},
			)
		);
	}

	/**
	 * Get token.
	 *
	 * @return $token.
	 */
	public function refresh_token() {
		$token = $this->google->get_token();

		if ( is_wp_error( $token ) ) {
			return $token; // Automatically returns 401 with 'google_token_revoked' to React.
		}

		if ( ! $token ) {
			return new \WP_Error( 'missing_refresh_token', __( 'Token not found', 'search-console' ), array( 'status' => 401 ) );
		}

		return rest_ensure_response( Google_Rest::hide_secrets( $token ) );
	}

	/**
	 * Check if a given request has access to get items
	 *
	 * @return WP_Error|bool
	 */
	public function permissions_check() {
		return current_user_can( 'manage_options' );
	}
}
