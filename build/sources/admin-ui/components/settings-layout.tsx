import type { ReactElement, ReactNode } from 'react';
import { Stack } from '@wordpress/ui';
import { AdminSidebarSlot } from './slots';
import styles from './style.module.css';

export interface SettingsLayoutProps {
	children: ReactNode;
	sidebar?: ReactNode;
	/** L'elemento della colonna principale, se non è un `div`. */
	render?: ReactElement< Record< string, unknown > >;
	fillProps?: Record< string, any >;
}

/**
 * Il contenuto della pagina, con la barra laterale.
 */
export function SettingsLayout( {
	children,
	sidebar,
	render,
	fillProps,
}: SettingsLayoutProps ) {
	return (
		<div className={ styles.form }>
			<Stack gap="lg" align="flex-start" className={ styles.content }>
				<Stack
					gap="lg"
					direction="column"
					className={ styles.mainContent }
					render={ render }
				>
					{ children }
				</Stack>

				<AdminSidebarSlot fillProps={ fillProps }>
					{ sidebar }
				</AdminSidebarSlot>
			</Stack>
		</div>
	);
}
