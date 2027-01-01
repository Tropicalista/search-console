<?php
/**
 * REST routes to connect the Google account.
 *
 * @package FormelloForms\Core
 */

namespace Search_Console\FormelloForms\Core\Google;

defined( 'ABSPATH' ) || exit;

/**
 * `token` connects the account, `revoke` disconnects it. They are used by the
 * package `google-login`.
 */
class Rest {

	/**
	 * The account.
	 *
	 * @var Client
	 */
	private $client;

	/**
	 * Namespace of the routes.
	 *
	 * @var string
	 */
	private $namespace;

	/**
	 * Constructor.
	 *
	 * @param Client $client         The account.
	 * @param string $rest_namespace Namespace of the routes, like `search-console/v1`.
	 */
	public function __construct( Client $client, $rest_namespace ) {
		$this->client    = $client;
		$this->namespace = $rest_namespace;
	}

	/**
	 * Register the hooks.
	 *
	 * @return void
	 */
	public function hook() {
		add_action( 'rest_api_init', array( $this, 'register_routes' ) );
	}

	/**
	 * Register the routes.
	 *
	 * @return void
	 */
	public function register_routes() {
		$permission = function () {
			return current_user_can( 'manage_options' );
		};

		register_rest_route(
			$this->namespace,
			'token',
			array(
				'methods'             => \WP_REST_Server::CREATABLE,
				'permission_callback' => $permission,
				'args'                => array(
					'code' => array(
						'type'     => 'string',
						'required' => true,
					),
				),
				'callback'            => function ( $request ) {
					$token = $this->client->connect( $request['code'] );

					return is_wp_error( $token ) ? $token : self::hide_secrets( $token );
				},
			)
		);

		register_rest_route(
			$this->namespace,
			'revoke',
			array(
				'methods'             => \WP_REST_Server::CREATABLE,
				'permission_callback' => $permission,
				'callback'            => function () {
					return rest_ensure_response( $this->client->disconnect() );
				},
			)
		);
	}

	/**
	 * Keep only what the browser can know of the token.
	 *
	 * @param array $token The token.
	 * @return array
	 */
	public static function hide_secrets( $token ) {
		return array_intersect_key(
			$token,
			array_flip( array( 'access_token', 'expires_in', 'created_at', 'scope', 'id_token' ) )
		);
	}
}
