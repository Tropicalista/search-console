import { useRef, useCallback } from '@wordpress/element';
import { useFormValidity, type Form, type Field } from '@wordpress/dataviews';
import { useSettings, type UseSettingsOptions } from './use-settings';

export interface UseSettingsFormOptions extends UseSettingsOptions {
	form: Form;
	fields: Field<any>[];
}

export function useSettingsForm({
	form,
	fields,
	...options
}: UseSettingsFormOptions) {
	const formRef = useRef<HTMLFormElement | null>(null);
	const state = useSettings(options);
	const { data: settings, save } = state;

	const { validity, isValid } = useFormValidity(
		settings || {},
		fields,
		form
	);

	const saveSettings = useCallback(async () => {
		if (formRef.current && !formRef.current.checkValidity()) {
			return false;
		}
		return save();
	}, [save]);

	// Triggera i messaggi di validazione nativi al caricamento
	/*useEffect(() => {
		if (validity && formRef.current) {
			const inputs =
				formRef.current.querySelectorAll<HTMLInputElement>('input');
			inputs.forEach((input) => {
				input.dispatchEvent(new Event('invalid', { bubbles: false }));
			});
		}
	}, [validity]);*/

	return {
		// Dati & Stato
		...state,
		isValid,
		validity,

		// Azioni & Ref
		formRef,
		save: saveSettings,

		// Props pronte da passare direttamente a <DataForm />
		dataFormProps: {
			data: settings,
			fields,
			form,
			validity,
			onChange: state.onChange,
		},
	};
}
