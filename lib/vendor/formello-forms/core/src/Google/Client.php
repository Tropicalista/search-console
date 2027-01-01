<?php
/**
 * The Google account connected to the plugin.
 *
 * @package FormelloForms\Core
 */

namespace Search_Console\FormelloForms\Core\Google;

defined( 'ABSPATH' ) || exit;

/**
 * Gets, renews and revokes the token, and makes the requests to Google with it.
 */
class Client {

	/**
	 * Option of the plugin: an array with `credentials` (`client_id` and
	 * `client_secret`) and `token`.
	 *
	 * @var string
	 */
	private $option;

	/**
	 * Constructor.
	 *
	 * @param string $option Name of the option.
	 */
	public function __construct( $option ) {
		$this->option = $option;
	}

	/**
	 * Exchange the code of the login for a token, and save it.
	 *
	 * @param string $code Code given by Google.
	 * @return array|\WP_Error The token.
	 */
	public function connect( $code ) {
		$token = $this->post(
			'https://oauth2.googleapis.com/token',
			$this->get_credentials() + array(
				'code'         => $code,
				'grant_type'   => 'authorization_code',
				'redirect_uri' => 'postmessage',
			)
		);

		if ( ! is_wp_error( $token ) ) {
			$token['created_at'] = time();
			$this->save_token( $token );
		}

		return $token;
	}

	/**
	 * Revoke the token and delete it, also if Google answers with an error.
	 *
	 * @return array|\WP_Error
	 */
	public function disconnect() {
		$token = $this->get_option()['token'] ?? '';
		if ( is_array( $token ) ) {
			$token = $token['refresh_token'] ?? $token['access_token'] ?? '';
		}

		$response = $this->post( 'https://oauth2.googleapis.com/revoke', array( 'token' => $token ) );
		$this->save_token( false );

		return $response;
	}

	/**
	 * Get a valid token, renewed if it has expired.
	 *
	 * @return array|\WP_Error|false False if there is no account.
	 */
	public function get_token() {
		$token = $this->get_option()['token'] ?? false;

		if ( empty( $token ) || ! is_array( $token ) ) {
			return false;
		}

		$expires = ( $token['created_at'] ?? 0 ) + ( $token['expires_in'] ?? 3600 );
		if ( $expires - 60 >= time() ) {
			return $token;
		}

		$new = $this->renew( $token );

		if ( is_wp_error( $new ) ) {
			// The user has removed the access from the Google account.
			if ( 'invalid_grant' === $new->get_error_code() ) {
				$this->save_token( false );

				return new \WP_Error(
					'google_token_revoked',
					__( 'Access to Google has been revoked. Please reconnect your account.', 'search-console' ),
					array( 'status' => 401 )
				);
			}

			return $new;
		}

		$token['access_token'] = $new['access_token'];
		$token['expires_in']   = $new['expires_in'];
		$token['created_at']   = time();
		$this->save_token( $token );

		return $token;
	}

	/**
	 * Make a request to an API of Google.
	 *
	 * @param string     $url  Address.
	 * @param array|null $body Data to send. Without, it is a GET.
	 * @return array|\WP_Error
	 */
	public function request( $url, $body = null ) {
		$token = $this->get_token();
		if ( is_wp_error( $token ) ) {
			return $token;
		}
		if ( ! $token ) {
			return new \WP_Error(
				'google_no_token',
				__( 'Google account not connected.', 'search-console' ),
				array( 'status' => 400 )
			);
		}

		$args = array(
			'method'  => null === $body ? 'GET' : 'POST',
			'timeout' => 20,
			'headers' => array(
				'Authorization' => 'Bearer ' . $token['access_token'],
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
				'google_api_error',
				$data['error']['message'] ?? __( 'Google API error.', 'search-console' ),
				array( 'status' => 429 === $status ? 429 : 502 )
			);
		}

		return is_array( $data ) ? $data : array();
	}

	/**
	 * Ask a new access token.
	 *
	 * @param array $token The saved token.
	 * @return array|\WP_Error
	 */
	private function renew( $token ) {
		if ( empty( $token['refresh_token'] ) ) {
			return new \WP_Error(
				'missing_refresh_token',
				__( 'Missing refresh token.', 'search-console' ),
				array( 'status' => 401 )
			);
		}

		return $this->post(
			'https://oauth2.googleapis.com/token',
			$this->get_credentials() + array(
				'refresh_token' => $token['refresh_token'],
				'grant_type'    => 'refresh_token',
			)
		);
	}

	/**
	 * Send a request about the token.
	 *
	 * @param string $url  Address.
	 * @param array  $body Data to send.
	 * @return array|\WP_Error
	 */
	private function post( $url, $body ) {
		$response = wp_remote_post( $url, array( 'body' => $body ) );

		if ( is_wp_error( $response ) ) {
			return new \WP_Error( 'http_request_failed', $response->get_error_message(), array( 'status' => 500 ) );
		}

		$status = wp_remote_retrieve_response_code( $response );
		$data   = json_decode( wp_remote_retrieve_body( $response ), true );

		if ( $status >= 400 ) {
			return new \WP_Error(
				$data['error'] ?? 'google_api_error',
				$data['error_description'] ?? __( 'Error communicating with Google.', 'search-console' ),
				array(
					'status' => $status,
					'body'   => $data,
				)
			);
		}

		return is_array( $data ) ? $data : array();
	}

	/**
	 * Get the credentials of the app.
	 *
	 * @return array
	 */
	private function get_credentials() {
		$credentials = $this->get_option()['credentials'] ?? array();

		return array(
			'client_id'     => $credentials['client_id'] ?? '',
			'client_secret' => $credentials['client_secret'] ?? '',
		);
	}

	/**
	 * Get the option of the plugin.
	 *
	 * @return array
	 */
	private function get_option() {
		$option = get_option( $this->option );

		return is_array( $option ) ? $option : array();
	}

	/**
	 * Save the token, or false to delete it.
	 *
	 * @param array|false $token The token.
	 * @return void
	 */
	private function save_token( $token ) {
		$option          = $this->get_option();
		$option['token'] = $token;

		update_option( $this->option, $option );
	}
}
