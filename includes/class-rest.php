<?php
/**
 * Rest class
 *
 * @package Search_Console
 * @since 4.0.0
 */

namespace Search_Console;

/**
 * REST_SETTINGS Handler
 */
class Rest {

	/**
	 * Namespace.
	 *
	 * @var $namespace string.
	 */
	private $namespace = 'search-console/v1';

	/**
	 * Option key.
	 *
	 * @var $option_key  string.
	 */
	private $option_key = 'search_console';

	/**
	 * Api SDK.
	 *
	 * @var $api Search_Console\Api.
	 */
	private Api $api;

	/**
	 * Constructor.
	 */
	public function __construct() {
		$this->api = new Api();
	}

	/**
	 * Register the REST and OAuth hooks.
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
			'config',
			array(
				'methods'             => \WP_REST_Server::READABLE,
				'permission_callback' => fn() => current_user_can( 'search_console' ),
				'callback'            => function () {
					$token = $this->api->get_access_token( true );
					if ( is_wp_error( $token ) ) {
						return $token;
					}
					$option = get_option( $this->option_key, array() );

					return array(
						'site'  => $option['site'] ?? '',
						// Mai il refresh_token.
						'token' => $token
							? array_intersect_key( $token, array_flip( array( 'access_token', 'expires_in', 'created_at' ) ) )
							: null,
					);
				},
			)
		);
		register_rest_route(
			$this->namespace,
			'revoke',
			array(
				'methods'             => \WP_REST_Server::CREATABLE,
				'permission_callback' => array( $this, 'permissions_check' ),
				'callback'            => array( $this, 'revoke_token' ),
			)
		);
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
			'token',
			array(
				'methods'             => \WP_REST_Server::CREATABLE,
				'permission_callback' => array( $this, 'permissions_check' ),
				'callback'            => array( $this, 'get_token' ),
			)
		);
		register_rest_route(
			$this->namespace,
			'tokeninfo',
			array(
				'methods'             => \WP_REST_Server::CREATABLE,
				'permission_callback' => array( $this, 'permissions_check' ),
				'callback'            => array( $this, 'get_tokeninfo' ),
			)
		);
	}

	/**
	 * Get token.
	 *
	 * @param \WP_REST_Request $request Full data about the request.
	 * @return $token.
	 */
	public function get_token( \WP_REST_Request $request ) {

		$code  = $request->get_param( 'code' );
		$token = $this->api->generate_access_key( $code );

		if ( ! is_wp_error( $token ) ) {
			$this->save_token( $token );
			return $token;
		}
		return $token;
	}

	/**
	 * Revoke token.
	 *
	 * @param \WP_REST_Request $request Full data about the request.
	 * @return $token.
	 */
	public function revoke_token( \WP_REST_Request $request ) {

		$token = $request->get_param( 'token' );
		$revoke = $this->api->revoke_token( $token );

		$option = get_option( $this->option_key );
		$option['token'] = false;
		update_option( 'search_console', $option );

		return new \WP_REST_Response( $revoke );
	}

	/**
	 * Get token.
	 *
	 * @return $token.
	 */
	public function refresh_token() {
		$token = $this->api->get_access_token( true );

		if ( is_wp_error( $token ) ) {
			return $token; // Automatically returns 401 with 'google_token_revoked' to React.
		}

		if ( ! $token ) {
			return new \WP_Error( 'missing_refresh_token', 'Token non trovato', array( 'status' => 401 ) );
		}

		return rest_ensure_response(
			array_intersect_key(
				$token,
				array_flip( array( 'access_token', 'expires_in', 'created_at' ) )
			)
		);
	}


	/**
	 * Store token in DB.
	 *
	 * @param array $token The token.
	 */
	private function save_token( $token ) {

		$token['created_at'] = time();
		$option = get_option( $this->option_key );

		$option['token'] = $token;

		update_option( $this->option_key, $option );
	}


	/**
	 * Store token in DB.
	 *
	 * @param \WP_REST_Request $request Full data about the request.
	 */
	public function get_tokeninfo( $request ) {

		$token = $request->get_param( 'token' );

		return $this->api->token_info( $token['access_token'] );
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
