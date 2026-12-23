<?php
/**
 * Proxy REST per Search Analytics: il token Google resta sul server.
 *
 * @package Search_Console
 * @since 4.0.0
 */

namespace Search_Console;

defined( 'ABSPATH' ) || exit;

/**
 * Espone POST /search-console/v1/query.
 */
class Query {

	/**
	 * Registra gli hook.
	 */
	public function register(): void {
		add_action( 'rest_api_init', array( $this, 'register_route' ) );
	}

	/**
	 * Registra la rotta. Il sito non è un parametro: si usa solo quello salvato.
	 */
	public function register_route(): void {
		$date = array(
			'type'     => 'string',
			'pattern'  => '^\d{4}-\d{2}-\d{2}$',
			'required' => true,
		);

		register_rest_route(
			'search-console/v1',
			'/query',
			array(
				'methods'             => \WP_REST_Server::CREATABLE,
				'permission_callback' => fn() => current_user_can( 'search_console' ),
				'callback'            => array( $this, 'query' ),
				'args'                => array(
					'startDate'             => $date,
					'endDate'               => $date,
					'type'                  => array(
						'type'    => 'string',
						'default' => 'web',
						'enum'    => array( 'web', 'image', 'video', 'news', 'discover', 'googleNews', 'webMultimodal' ),
					),
					'dimensions'            => array(
						'type'    => 'array',
						'default' => array(),
						'items'   => array(
							'type' => 'string',
							'enum' => array( 'date', 'page', 'query', 'country', 'device' ),
						),
					),
					'dimensionFilterGroups' => array(
						'type'    => 'array',
						'default' => array(),
						'items'   => array(
							'type'                 => 'object',
							'additionalProperties' => false,
							'properties'           => array(
								'groupType' => array(
									'type' => 'string',
									'enum' => array( 'and' ),
								),
								'filters' => array(
									'type'  => 'array',
									'items' => array(
										'type'                 => 'object',
										'additionalProperties' => false,
										'properties'           => array(
											'dimension'  => array(
												'type' => 'string',
												'enum' => array( 'page', 'query', 'country', 'device' ),
											),
											'operator'   => array(
												'type' => 'string',
												'enum' => array( 'equals', 'notEquals', 'contains', 'notContains', 'includingRegex', 'excludingRegex' ),
											),
											'expression' => array(
												'type'      => 'string',
												'maxLength' => 4096,
											),
										),
									),
								),
							),
						),
					),
					'rowLimit'              => array(
						'type'    => 'integer',
						'default' => 1000,
						'minimum' => 1,
						'maximum' => 5000,
					),
				),
			)
		);
	}

	/**
	 * Inoltra la richiesta a Google.
	 *
	 * @param \WP_REST_Request $request Richiesta.
	 * @return \WP_REST_Response|\WP_Error
	 */
	public function query( \WP_REST_Request $request ) {
		$option = get_option( 'search_console', array() );
		$site   = $option['site'] ?? '';

		if ( '' === $site ) {
			return new \WP_Error( 'gsc_no_site', __( 'No property selected.', 'search-console' ), array( 'status' => 400 ) );
		}

		$body = array();
		foreach ( array( 'startDate', 'endDate', 'type', 'dimensions', 'dimensionFilterGroups', 'rowLimit' ) as $key ) {
			$body[ $key ] = $request->get_param( $key );
		}

		// Cache breve: meno chiamate e meno consumo di quota.
		$cache_key = 'gsc_q_' . md5( $site . wp_json_encode( $body ) );
		$cached    = get_transient( $cache_key );
		if ( false !== $cached ) {
			return rest_ensure_response( $cached );
		}

		$token = ( new Api() )->get_access_token();
		if ( is_wp_error( $token ) ) {
			return $token;
		}
		if ( ! $token ) {
			return new \WP_Error( 'gsc_no_token', __( 'Google account not connected.', 'search-console' ), array( 'status' => 400 ) );
		}

		$response = wp_remote_post(
			'https://www.googleapis.com/webmasters/v3/sites/' . rawurlencode( $site ) . '/searchAnalytics/query',
			array(
				'timeout' => 20,
				'headers' => array(
					'Authorization' => 'Bearer ' . $token,
					'Content-Type'  => 'application/json',
				),
				'body'    => wp_json_encode( $body ),
			)
		);

		if ( is_wp_error( $response ) ) {
			return $response;
		}

		$status = wp_remote_retrieve_response_code( $response );
		$data   = json_decode( wp_remote_retrieve_body( $response ), true );

		if ( 200 !== $status ) {
			return new \WP_Error(
				'gsc_api_error',
				$data['error']['message'] ?? __( 'Google API error.', 'search-console' ),
				array( 'status' => 429 === $status ? 429 : 502 )
			);
		}

		$result = array( 'rows' => $data['rows'] ?? array() );
		set_transient( $cache_key, $result, 15 * MINUTE_IN_SECONDS );

		return rest_ensure_response( $result );
	}
}
