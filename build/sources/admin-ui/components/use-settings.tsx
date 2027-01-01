import { useCallback, useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { store as coreDataStore, useEntityRecord } from '@wordpress/core-data';
import { store as noticesStore } from '@wordpress/notices';
import { useDispatch, useSelect } from '@wordpress/data';

const EMPTY_SETTINGS: Record< string, any > = {};

export interface UseSettingsOptions {
	optionName: string;
	savedNotice?: string;
	onSaveSuccess?: ( savedData: Record< string, any > ) => void;
	onSaveError?: ( error: unknown ) => void;
}

/**
 * Legge, modifica e salva un'opzione di WordPress.
 */
export function useSettings( {
	optionName,
	savedNotice,
	onSaveSuccess,
	onSaveError,
}: UseSettingsOptions ) {
	const { record, editedRecord, hasEdits, hasResolved, edit, save } =
		useEntityRecord< Record< string, any > >(
			'root',
			'site',
			undefined as unknown as string
		);

	const isSaving = useSelect(
		( select ) =>
			select( coreDataStore ).isSavingEntityRecord(
				'root',
				'site',
				undefined
			),
		[]
	);

	const settings = useMemo(
		() => editedRecord?.[ optionName ] ?? EMPTY_SETTINGS,
		[ editedRecord, optionName ]
	);
	const { createNotice } = useDispatch( noticesStore );

	const handleChange = useCallback(
		( edits: Partial< typeof settings > ) => {
			edit( {
				[ optionName ]: {
					...( typeof settings === 'object' && settings !== null
						? settings
						: {} ),
					...edits,
				},
			} );
		},
		[ edit, optionName, settings ]
	);

	const saveSettings = useCallback( async () => {
		try {
			const saved = await save();
			createNotice(
				'info',
				savedNotice ??
					'🎯 ' + __( 'Settings saved.', 'formello-forms-core' ),
				{ type: 'snackbar' }
			);
			onSaveSuccess?.( saved?.[ optionName ] ?? settings );
			return true;
		} catch ( error ) {
			const message =
				error instanceof Error ? error.message : String( error );
			createNotice( 'error', '⚠️ ' + message, {
				type: 'snackbar',
				explicitDismiss: true,
			} );
			onSaveError?.( error );
			return false;
		}
	}, [
		save,
		createNotice,
		savedNotice,
		onSaveSuccess,
		onSaveError,
		optionName,
		settings,
	] );

	return {
		data: settings,
		record: record?.[ optionName ] ?? {},
		hasEdits,
		hasResolved,
		isSaving,
		onChange: handleChange,
		save: saveSettings,
	};
}
