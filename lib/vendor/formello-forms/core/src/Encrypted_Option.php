<?php
/**
 * An option saved encrypted in the database.
 *
 * @package FormelloForms\Core
 */

namespace Search_Console\FormelloForms\Core;

defined( 'ABSPATH' ) || exit;

/**
 * Encrypts an option when it is saved, and decrypts it when it is read: the
 * plugin always works with its array.
 */
class Encrypted_Option {

	/**
	 * Name of the option.
	 *
	 * @var string
	 */
	private $name;

	/**
	 * Constructor.
	 *
	 * @param string $name Name of the option.
	 */
	public function __construct( $name ) {
		$this->name = $name;
	}

	/**
	 * Register the filters of the option.
	 *
	 * @return void
	 */
	public function hook() {
		add_filter( "pre_update_option_{$this->name}", array( $this, 'encrypt' ), 10, 2 );
		add_filter( "option_{$this->name}", array( $this, 'decrypt' ) );
	}

	/**
	 * Encrypt the complete serialized array before saving it to the database.
	 *
	 * @param mixed $value     Option value to save.
	 * @param mixed $old_value Old value saved.
	 * @return mixed
	 */
	public function encrypt( $value, $old_value ) {
		if ( ! is_array( $value ) ) {
			return $value;
		}

		$encrypted = ( new Encryption() )->encrypt( maybe_serialize( $value ) );

		return false !== $encrypted ? $encrypted : $old_value;
	}

	/**
	 * Decrypt the option when it is read from the database.
	 *
	 * @param mixed $value Raw value from the database.
	 * @return array Empty if it can not be decrypted.
	 */
	public function decrypt( $value ) {
		if ( is_array( $value ) ) {
			return $value;
		}

		if ( ! is_string( $value ) || '' === $value ) {
			return array();
		}

		$decrypted = maybe_unserialize( ( new Encryption() )->decrypt( $value ) );

		return is_array( $decrypted ) ? $decrypted : array();
	}

	/**
	 * Whether a value is already encrypted.
	 *
	 * @param mixed $value Value.
	 * @return bool
	 */
	public static function is_encrypted( $value ) {
		return is_string( $value ) && '' !== $value && false !== ( new Encryption() )->decrypt( $value );
	}
}
