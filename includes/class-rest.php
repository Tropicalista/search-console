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
		register_rest_route(
			$this->namespace,
			'sites',
			array(
				'methods'             => \WP_REST_Server::READABLE,
				'permission_callback' => array( $this, 'permissions_check' ),
				'callback'            => fn() => $this->google( 'https://www.googleapis.com/webmasters/v3/sites' ),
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
				'callback'            => fn( $request ) => $this->google(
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
	 * @param \WP_REST_Request $request Full data about the request.
	 * @return $token.
	 */
	public function get_token( \WP_REST_Request $request ) {

		$code  = $request->get_param( 'code' );
		$token = $this->api->generate_access_key( $code );

		if ( is_wp_error( $token ) ) {
			return $token;
		}

		$this->save_token( $token );

		return $this->public_token( $token );
	}

	/**
	 * Revoke token.
	 *
	 * @param \WP_REST_Request $request Full data about the request.
	 * @return $token.
	 */
	public function revoke_token( \WP_REST_Request $request ) {

		$option = get_option( $this->option_key );
		$revoke = $this->api->revoke_token( $option['token'] ?? '' );

		$option['token'] = false;
		update_option( $this->option_key, $option );

		return rest_ensure_response( $revoke );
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
			return new \WP_Error( 'missing_refresh_token', __( 'Token not found', 'search-console' ), array( 'status' => 401 ) );
		}

		return rest_ensure_response( $this->public_token( $token ) );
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

	/**
	 * Request to Google API
	 *
	 * @param string     $url  The url.
	 * @param array|null $body The body of request.
	 * @return array
	 */
	private function google( string $url, ?array $body = null ) {
		$token = $this->api->get_access_token();
		if ( is_wp_error( $token ) ) {
			return $token;
		}
		if ( ! $token ) {
			return new \WP_Error( 'gsc_no_token', __( 'Google account not connected.', 'search-console' ), array( 'status' => 400 ) );
		}

		$args = array(
			'method'  => null === $body ? 'GET' : 'POST',
			'timeout' => 20,
			'headers' => array(
				'Authorization' => 'Bearer ' . $token,
				'Content-Type'  => 'application/json',
			),
		);
		if ( null !== $body ) {
			$args['body'] = wp_json_encode( $body );
		}

		$response = wp_remote_request( $url, $args );
		if ( is_wp_error( $response ) ) {
			return $response;
		}

		$status = wp_remote_retrieve_response_code( $response );
		$data   = json_decode( wp_remote_retrieve_body( $response ), true );

		if ( 200 !== $status ) {
			return new \WP_Error(
				'gsc_api_error',
				$data['error']['message'] ?? __( 'Google API error.', 'search-console' ),
				array( 'status' => 502 )
			);
		}

		return rest_ensure_response( $data );
	}

	/**
	 * Campi del token che possono arrivare al browser.
	 *
	 * @param array $token The token.
	 * @return array
	 */
	private function public_token( array $token ): array {
		return array_intersect_key(
			$token,
			array_flip( array( 'access_token', 'expires_in', 'created_at', 'scope', 'id_token' ) )
		);
	}
}
