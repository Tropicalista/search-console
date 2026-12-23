<?php
/**
 * Api class.
 *
 * @package Search_Console
 * @since 4.0.0
 */

namespace Search_Console;

defined( 'ABSPATH' ) || exit;

/**
 * Class to perform oAuth request.
 */
class Api {

	/**
	 * Default client id.
	 *
	 * @var $client_id string.
	 */
	private $client_id = '';

	/**
	 * Default client secret.
	 *
	 * @var $client_secret string.
	 */
	private $client_secret = '';

	/**
	 * Default redirect uri.
	 *
	 * @var $redirect_uri string.
	 */
	private $redirect_uri = '';

	/**
	 * The option.
	 */
	private const OPTION = 'search_console';

	/**
	 * Constructor
	 */
	public function __construct() {
		$options = get_option( self::OPTION );
		if ( is_array( $options ) ) {
			$this->client_id     = $options['credentials']['client_id'] ?? '';
			$this->client_secret = $options['credentials']['client_secret'] ?? '';
			$this->redirect_uri  = get_site_url();
		}
	}

	/**
	 * Make request to api.
	 *
	 * @param string      $url      The url posting to.
	 * @param array|false $bodyArgs Array of body arguments.
	 * @param string      $type     Type of request.
	 * @param array|false $headers  Array of headers to pass.
	 * @return array|\WP_Error
	 */
	public function make_request( $url, $bodyArgs = false, $type = 'GET', $headers = false ) {
		if ( ! $headers ) {
			$headers = array(
				'Content-Type' => 'application/x-www-form-urlencoded',
			);
		}

		$args = array(
			'headers' => $headers,
			'method'  => $type,
		);

		if ( $bodyArgs ) {
			$args['body'] = $bodyArgs;
		}

		$response = wp_remote_request( $url, $args );

		if ( is_wp_error( $response ) ) {
			return new \WP_Error( 'http_request_failed', $response->get_error_message(), array( 'status' => 500 ) );
		}

		$status_code = wp_remote_retrieve_response_code( $response );
		$body        = json_decode( wp_remote_retrieve_body( $response ), true );

		// Intercept HTTP errors (es. 400 invalid_grant o 401).
		if ( $status_code >= 400 ) {
			$error_code    = $body['error'] ?? 'google_api_error';
			$error_message = $body['error_description'] ?? __( 'Errore nella comunicazione con Google.', 'search-console' );

			return new \WP_Error(
				$error_code,
				$error_message,
				array(
					'status' => $status_code,
					'body'   => $body,
				)
			);
		}

		return is_array( $body ) ? $body : array();
	}

	/**
	 * Exchange authorization code for access & refresh tokens.
	 *
	 * @param string $code Code to send.
	 * @return array|\WP_Error
	 */
	public function generate_access_key( $code ) {
		$body = array(
			'code'          => $code,
			'grant_type'    => 'authorization_code',
			'redirect_uri'  => 'postmessage',
			'client_id'     => $this->client_id,
			'client_secret' => $this->client_secret,
		);

		$response = $this->make_request( 'https://oauth2.googleapis.com/token', $body, 'POST' );

		if ( ! is_wp_error( $response ) ) {
			$response['created_at'] = time();
		}

		return $response;
	}

	/**
	 * Retrieve a valid token array (or access_token), refreshing if expired.
	 *
	 * @param bool $return_full_token Whether to return the full token array or just the access_token string.
	 * @return array|string|\WP_Error|false
	 */
	public function get_access_token( $return_full_token = false ) {
		$option = get_option( self::OPTION );

		if ( empty( $option['token'] ) || ! is_array( $option['token'] ) ) {
			return false;
		}

		$token      = $option['token'];
		$created_at = $token['created_at'] ?? 0;
		$expires_in = $token['expires_in'] ?? 3600;

		if ( ( $created_at + $expires_in - 60 ) < time() ) {
			$refreshed = $this->refresh_token( $token );

			if ( is_wp_error( $refreshed ) ) {
				// Se Google risponde invalid_grant, i permessi sono stati revocati: pulisci l'option!
				if ( 'invalid_grant' === $refreshed->get_error_code() ) {
					$option['token'] = false;
					update_option( self::OPTION, $option );

					return new \WP_Error(
						'google_token_revoked',
						__( 'L\'accesso a Google è stato revocato. Ricollega il tuo account.', 'search-console' ),
						array( 'status' => 401 )
					);
				}

				return $refreshed;
			}

			$token['access_token'] = $refreshed['access_token'];
			$token['expires_in']   = $refreshed['expires_in'];
			$token['created_at']   = time();

			$option['token'] = $token;
			update_option( self::OPTION, $option );
		}

		return $return_full_token ? $token : $token['access_token'];
	}

	/**
	 * Refresh access token.
	 *
	 * @param array $token The stored token array.
	 * @return array|\WP_Error
	 */
	public function refresh_token( $token ) {
		if ( empty( $token['refresh_token'] ) ) {
			return new \WP_Error(
				'missing_refresh_token',
				__( 'Refresh token mancante.', 'search-console' ),
				array( 'status' => 401 )
			);
		}

		$args = array(
			'client_id'     => $this->client_id,
			'client_secret' => $this->client_secret,
			'refresh_token' => $token['refresh_token'],
			'grant_type'    => 'refresh_token',
		);

		return $this->make_request( 'https://oauth2.googleapis.com/token', $args, 'POST' );
	}

	/**
	 * Revoke token on Google.
	 *
	 * @param string|array $token Access or refresh token string (or token array).
	 * @return array|\WP_Error
	 */
	public function revoke_token( $token ) {
		$token_string = is_array( $token )
			? ( $token['refresh_token'] ?? $token['access_token'] ?? '' )
			: $token;

		return $this->make_request(
			'https://oauth2.googleapis.com/revoke',
			array( 'token' => $token_string ),
			'POST'
		);
	}

	/**
	 * Get token info.
	 *
	 * @param string $token Access token string.
	 * @return array|\WP_Error
	 */
	public function token_info( $token ) {
		return $this->make_request(
			'https://oauth2.googleapis.com/tokeninfo?access_token=' . rawurlencode( $token ),
			false,
			'GET'
		);
	}
}
