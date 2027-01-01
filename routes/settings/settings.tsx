import {
	SettingsContent,
	useSettingsForm,
	Help,
	LoadingSpinner,
	SettingsHeaderActionsFill,
} from '@formello-forms/admin-ui';
import { fields, description } from './constants';
import type { Form } from '@wordpress/dataviews';
import { __ } from '@wordpress/i18n';
import { Button } from '@wordpress/ui';
import { database } from '@wordpress/icons';

const form: Form = {
	fields: [
		{
			id: 'permalinks',
			layout: {
				type: 'card' as const,
				isCollapsible: false,
				headingLevel: 1,
			},
			children: [ 'login' ],
		},
		{
			id: 'options',
			label: __( 'Options', 'search-console' ),
			layout: {
				type: 'card' as const,
				isCollapsible: false,
				headingLevel: 1,
			},
			children: [
				'site',
				'siteVerification',
				'meta',
				'postTypes',
				'roles',
			],
		},
		{
			id: 'google_credentials',
			label: __( 'Google Credentials', 'search-console' ),
			description,
			layout: {
				type: 'card' as const,
				isCollapsible: false,
				headingLevel: 1,
			},
			children: [ 'connectionNotice', 'client_id', 'client_secret' ],
		},
	],
};

function SearchConsoleSettings() {
	const formState = useSettingsForm( {
		optionName: 'search_console',
		fields,
		form,
	} );

	if ( ! formState.hasResolved ) {
		return <LoadingSpinner />;
	}

	return (
		<>
			<SettingsHeaderActionsFill>
				<Button
					variant="solid"
					size="compact"
					loading={ formState.isSaving }
					disabled={ formState.isSaving || ! formState.hasEdits }
					onClick={ formState.save }
				>
					<Button.Icon icon={ database } />
					{ __( 'Save settings', 'search-console' ) }
				</Button>
			</SettingsHeaderActionsFill>
			<SettingsContent
				optionName="search_console"
				formState={ formState }
				sidebar={ <Help wpSlug="search-console" /> }
			/>
		</>
	);
}

export { SearchConsoleSettings };
