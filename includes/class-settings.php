<?php
/**
 * Plugin Settings class
 *
 * @package Search_Console
 * @since   4.0.0
 */

namespace Search_Console;

defined( 'ABSPATH' ) || exit;

/**
 * Settings class
 */
class Settings {

	private const OPTION = 'search_console';

	/**
	 * Register hooks for settings, encryption, and site verification.
	 */
	public function register(): void {
		add_action( 'init', array( $this, 'register_settings' ) );
		add_action( 'rest_api_init', array( $this, 'register_settings' ) );
		add_action( 'init', array( $this, 'maybe_upgrade_option' ), 20 );
		add_filter( 'pre_update_option_search_console', array( $this, 'encrypt_option' ), 10, 2 );
		add_filter( 'option_search_console', array( $this, 'decrypt_option' ) );
		add_action( 'wp_head', array( $this, 'add_verification_meta' ), 1 );
		add_filter( 'user_has_cap', array( $this, 'grant_view_cap' ), 10, 4 );
		add_filter( 'rest_pre_get_setting', array( $this, 'hide_refresh_token' ), 10, 2 );
	}

	/**
	 * Register the 'search_console' option and its REST schema.
	 */
	public function register_settings(): void {
		$settings = array(
			'postTypes'        => array(
				'type'  => 'array',
				'items' => array(
					'type' => 'string',
				),
			),
			'site'             => array(
				'type' => 'string',
			),
			'siteVerification' => array(
				'type' => 'boolean',
			),
			'meta'             => array(
				'type' => 'string',
			),
			'roles' => array(
				'type'  => 'array',
				'items' => array( 'type' => 'string' ),
			),
			'token'            => array(
				'type'                 => array( 'boolean', 'object' ),
				'additionalProperties' => true,
			),
			'credentials'      => array(
				'type'       => 'object',
				'properties' => array(
					'client_id'     => array(
						'type' => 'string',
					),
					'client_secret' => array(
						'type' => 'string',
					),
					'redirect_uri'  => array(
						'type' => 'string',
					),
				),
			),
		);

		register_setting(
			'search_console',
			'search_console',
			array(
				'description'       => __(
					'Settings for the Search Console plugin.',
					'search-console'
				),
				'show_in_rest'      => array(
					'schema' => array(
						'type'                 => 'object',
						'properties'           => $settings,
						'additionalProperties' => true,
					),
				),
				'sanitize_callback' => array( $this, 'sanitize_settings' ),
				'default' => self::get_defaults(),
			)
		);
	}

	/**
	 * Sanitize individual settings array fields while preserving the correct types.
	 *
	 * @param mixed $input Incoming values.
	 * @return array|string A string only when the value is already encrypted.
	 */
	public function sanitize_settings( $input ) {
		if ( is_string( $input ) && false !== ( new Encryption() )->decrypt( $input ) ) {
			return $input;
		}
		$existing  = get_option( self::OPTION, array() );
		$sanitized = is_array( $existing )
			? array_intersect_key( $existing, self::get_defaults() )
			: array();

		if ( ! is_array( $input ) ) {
			return $sanitized;
		}

		if ( isset( $input['postTypes'] ) ) {
			$sanitized['postTypes'] = is_array( $input['postTypes'] )
				? array_values( array_map( 'sanitize_key', $input['postTypes'] ) )
				: array();
		}

		if ( isset( $input['site'] ) ) {
			$site              = trim( (string) $input['site'] );
			$sanitized['site'] = str_starts_with( $site, 'sc-domain:' )
				? 'sc-domain:' . sanitize_text_field( substr( $site, 10 ) )
				: esc_url_raw( $site );
		}

		if ( isset( $input['siteVerification'] ) ) {
			$sanitized['siteVerification'] = (bool) $input['siteVerification'];
		}

		if ( isset( $input['meta'] ) ) {
			$sanitized['meta'] = wp_kses(
				(string) $input['meta'],
				array(
					'meta' => array(
						'name'    => true,
						'content' => true,
					),
				)
			);
		}

		if ( isset( $input['roles'] ) ) {
			$sanitized['roles'] = array_values( array_map( 'sanitize_key', (array) $input['roles'] ) );
		}

		if ( isset( $input['credentials'] ) && is_array( $input['credentials'] ) ) {
			$sanitized['credentials'] = array(
				'client_id'     => sanitize_text_field( $input['credentials']['client_id'] ?? '' ),
				'client_secret' => sanitize_text_field( $input['credentials']['client_secret'] ?? '' ),
				'redirect_uri'  => sanitize_text_field( $input['credentials']['redirect_uri'] ?? 'postmessage' ),
			);
		}

		if ( array_key_exists( 'token', $input ) ) {
			if ( false === $input['token'] || null === $input['token'] || '' === $input['token'] ) {
				$sanitized['token'] = false;
			} elseif ( is_array( $input['token'] ) ) {
				$sanitized['token'] = array();
				foreach ( $input['token'] as $key => $value ) {
					$clean_key = sanitize_key( (string) $key );
					if ( is_int( $value ) || is_float( $value ) || is_bool( $value ) ) {
						$sanitized['token'][ $clean_key ] = $value;
					} else {
						$sanitized['token'][ $clean_key ] = sanitize_text_field( (string) $value );
					}
				}
				if ( empty( $sanitized['token']['refresh_token'] ) && ! empty( $existing['token']['refresh_token'] ) ) {
					$sanitized['token']['refresh_token'] = $existing['token']['refresh_token'];
				}
			}
		}

		return $sanitized;
	}

	/**
	 * Upgrade settings if needed
	 *
	 * @return void
	 */
	public function maybe_upgrade_option(): void {
		if ( (int) get_option( 'search_console_db_version', 1 ) >= 2 ) {
			return;
		}

		// Explicit false: if the option does not exist, do not return the registered default.
		$saved = get_option( self::OPTION, false );

		// Empty array means decryption failed: do not overwrite the data.
		if ( array() === $saved ) {
			return;
		}

		if ( is_array( $saved ) ) {
			update_option( self::OPTION, array_merge( self::get_defaults(), $saved ) );
		}

		update_option( 'search_console_db_version', 2 );
	}

	/**
	 * Encrypt the complete serialized array before saving it to the database.
	 *
	 * @param mixed $value Option value to save.
	 * @param mixed $old_value Old value saved.
	 * @return mixed
	 */
	public function encrypt_option( $value, $old_value ) {
		if ( ! is_array( $value ) ) {
			return $value;
		}

		$encrypted = ( new Encryption() )->encrypt( maybe_serialize( $value ) );

		return false !== $encrypted ? $encrypted : $old_value;
	}

	/**
	 * Decrypt the option when it is read from the database.
	 *
	 * @param mixed $settings Raw value from the database.
	 * @return array
	 */
	public function decrypt_option( $settings ): array {
		if ( is_array( $settings ) ) {
			return $settings;
		}

		if ( ! is_string( $settings ) || '' === $settings ) {
			return array();
		}

		$crypto    = new Encryption();
		$decrypted = $crypto->decrypt( $settings );

		if ( false === $decrypted ) {
			return array();
		}

		$unserialized = maybe_unserialize( $decrypted );
		return is_array( $unserialized ) ? $unserialized : array();
	}

	/**
	 * Toglie il refresh_token dalla risposta di /wp/v2/settings.
	 *
	 * @param mixed  $result Valore già filtrato, o null.
	 * @param string $name   Nome dell'impostazione.
	 * @return mixed
	 */
	public function hide_refresh_token( $result, $name ) {
		if ( self::OPTION !== $name ) {
			return $result;
		}

		$value = get_option( self::OPTION, self::get_defaults() );

		if ( is_array( $value['token'] ?? null ) ) {
			unset( $value['token']['refresh_token'] );
		}

		return $value;
	}

	public function grant_view_cap( $allcaps, $caps, $args, $user ) {
		if ( ! in_array( 'search_console', $caps, true ) ) {
			return $allcaps;
		}

		$option = get_option( self::OPTION, array() );

		if ( ! empty( $allcaps['manage_options'] ) || array_intersect( $user->roles, $option['roles'] ?? array() ) ) {
			$allcaps['search_console'] = true;
		}

		return $allcaps;
	}

	/**
	 * Print the Google Search Console verification meta tag on the homepage.
	 */
	public function add_verification_meta(): void {
		if ( ! is_front_page() && ! is_home() ) {
			return;
		}

		$options = get_option( 'search_console', array() );

		if ( empty( $options['siteVerification'] ) || empty( $options['meta'] ) ) {
			return;
		}

		echo wp_kses(
			$options['meta'],
			array(
				'meta' => array(
					'name'    => true,
					'content' => true,
				),
			)
		) . "\n";
	}

	/**
	 * Get default settings
	 *
	 * @return array
	 */
	private static function get_defaults(): array {
		return array(
			'postTypes'        => array(),
			'site'             => '',
			'siteVerification' => false,
			'meta'             => '',
			'roles'            => array(),
			'token'            => false,
			'credentials'      => array(
				'client_id'     => '',
				'client_secret' => '',
				'redirect_uri'  => 'postmessage',
			),
		);
	}
}
