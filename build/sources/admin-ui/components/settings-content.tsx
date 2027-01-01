// src/components/settings-content.tsx
import type { ReactNode } from 'react';
import { DataForm } from '@wordpress/dataviews';
import {
	SettingsBeforeFormSlot,
	SettingsAfterFormSlot,
} from './slots';
import type { useSettingsForm } from './use-settings-form';
import { SettingsLayout } from './settings-layout';
import { ResetButton } from './resetButton';

export type SettingsFormState = ReturnType< typeof useSettingsForm >;

export interface SettingsContentProps {
	optionName: string;
	formState: SettingsFormState;
	showReset?: boolean;
	sidebar?: ReactNode;
}

export function SettingsContent( {
	optionName,
	formState,
	showReset = true,
	sidebar,
}: SettingsContentProps ) {
	const { formRef, dataFormProps } = formState;

	return (
		<SettingsLayout
			sidebar={ sidebar }
			fillProps={ formState }
			render={
				<form
					ref={ formRef }
					onSubmit={ ( e ) => {
						e.preventDefault();
					} }
				/>
			}
		>
			<SettingsBeforeFormSlot fillProps={ formState } />

			<DataForm { ...dataFormProps } />

			<SettingsAfterFormSlot fillProps={ formState }>
				{ showReset && <ResetButton optionName={ optionName } /> }
			</SettingsAfterFormSlot>
		</SettingsLayout>
	);
}
