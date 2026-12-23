<?php
/**
 * Posts columns class
 *
 * @package Search_Console
 * @since 4.0.0
 */

namespace Search_Console;

/**
 * Class to add search console column on posts/pages
 */
class Posts_Columns {

	/**
	 * Register the hooks used to configure post type columns.
	 *
	 * @return void
	 */
	public function register(): void {
		add_action( 'admin_init', array( $this, 'setup_post_types' ) );
	}

	/**
	 * Get the post types where the Search Console column should be displayed.
	 *
	 * @return array<string> List of enabled post type names.
	 */
	public static function get_enabled_post_types(): array {
		$option = get_option( 'search_console', array() );

		if ( isset( $option['postTypes'] ) && is_array( $option['postTypes'] ) ) {
			return $option['postTypes'];
		}

		return array( 'post', 'page' );
	}

	/**
	 * Register column filters and actions for each enabled post type.
	 *
	 * @return void
	 */
	public function setup_post_types(): void {
		$post_types = self::get_enabled_post_types();

		if ( empty( $post_types ) || ! current_user_can( 'search_console' ) ) {
			return;
		}

		foreach ( $post_types as $post_type ) {
			add_filter( "manage_{$post_type}_posts_columns", array( $this, 'add_column' ) );
			add_action( "manage_{$post_type}_posts_custom_column", array( $this, 'render_column' ), 10, 2 );
		}
	}

	/**
	 * Add the Search Console analytics column to the post table.
	 *
	 * @param array<string, string> $columns Existing post table columns.
	 * @return array<string, string> Updated post table columns.
	 */
	public function add_column( array $columns ): array {
		$new_columns = array();
		foreach ( $columns as $key => $title ) {
			if ( 'date' === $key ) {
				$new_columns['gsc_analytics'] = __( 'Search Console (28d)', 'search-console' );
			}
			$new_columns[ $key ] = $title;
		}

		if ( ! isset( $new_columns['gsc_analytics'] ) ) {
			$new_columns['gsc_analytics'] = __( 'Search Console (28d)', 'search-console' );
		}

		return $new_columns;
	}

	/**
	 * Render the Search Console analytics cell for a post.
	 *
	 * @param string $column_name Column identifier.
	 * @param int    $post_id     Post ID.
	 * @return void
	 */
	public function render_column( string $column_name, int $post_id ): void {
		if ( 'gsc_analytics' !== $column_name ) {
			return;
		}

		if ( 'publish' !== get_post_status( $post_id ) ) {
			echo '<span style="color:#8c8f94;">—</span>';
			return;
		}

		printf(
			'<div class="gsc-post-cell" data-url="%s"><span class="spinner is-active" style="float:none;margin:0;"></span></div>',
			esc_url( get_permalink( $post_id ) )
		);
	}
}
