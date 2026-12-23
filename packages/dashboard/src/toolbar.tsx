import { useState } from '@wordpress/element';
import {
	Button,
	Popover,
	SelectControl,
	TextControl,
} from '@wordpress/components';
import { Autocomplete, RangeCalendar } from '@wordpress/ui';
import { SearchAnalyticsQuery, SearchType } from './types';
import { COUNTRY_OPTIONS, DEVICE_OPTIONS, formatDimensionLabel } from './utils';
import styles from './style.module.css';
import { __ } from '@wordpress/i18n';

interface ToolbarProps {
	query: SearchAnalyticsQuery;
	onChangeQuery: ( newQuery: SearchAnalyticsQuery ) => void;
}

type DatePreset = '7d' | '28d' | '3m' | '6m' | 'custom';

function formatLocalDate( date: Date ): string {
	const year = date.getFullYear();
	const month = String( date.getMonth() + 1 ).padStart( 2, '0' );
	const day = String( date.getDate() ).padStart( 2, '0' );
	return `${ year }-${ month }-${ day }`;
}

function parseLocalDate( dateStr: string ): Date {
	const [ y, m, d ] = dateStr.split( '-' ).map( Number );
	return new Date( y, m - 1, d );
}

function getPastDate( daysAgo: number ): string {
	const d = new Date();
	d.setDate( d.getDate() - daysAgo );
	return formatLocalDate( d );
}

// Country e device hanno valori fissi: ha senso solo "uguale" o "diverso".
const hasFixedValues = ( dimension: string ) =>
	dimension === 'country' || dimension === 'device';

const TEXT_OPERATORS = [
	{ label: __( 'Contains', 'search-console' ), value: 'contains' },
	{
		label: __( 'Does not contain', 'search-console' ),
		value: 'notContains',
	},
	{ label: __( 'Exactly matches', 'search-console' ), value: 'equals' },
	{ label: __( 'Does not equal', 'search-console' ), value: 'notEquals' },
	{
		label: __( 'Matching regex', 'search-console' ),
		value: 'includingRegex',
	},
	{
		label: __( 'Not matching regex', 'search-console' ),
		value: 'excludingRegex',
	},
];

const FIXED_OPERATORS = [
	{ label: __( 'Is', 'search-console' ), value: 'equals' },
	{ label: __( 'Is not', 'search-console' ), value: 'notEquals' },
];

// Autocomplete accetta testo libero: qui lo traduciamo nel codice del paese.
const findCountry = ( text: string ) => {
	const needle = text.trim().toLowerCase();
	return COUNTRY_OPTIONS.find(
		( { value, label } ) =>
			value === needle || label.toLowerCase() === needle
	);
};

export function SearchAnalyticsToolbar( {
	query,
	onChangeQuery,
}: ToolbarProps ) {
	const [ activePreset, setActivePreset ] = useState< DatePreset >( '28d' );
	const [ isDatePopoverOpen, setIsDatePopoverOpen ] = useState( false );
	const [ isFilterPopoverOpen, setIsFilterPopoverOpen ] = useState( false );

	// Local state for creating a new filter
	const [ filterDim, setFilterDim ] = useState( 'query' );
	const [ filterOp, setFilterOp ] = useState( 'contains' );
	const [ filterExpr, setFilterExpr ] = useState( '' );

	// Autocomplete non ha uno stato "selezionato": lo ricaviamo dal testo.
	const selectedCountry = findCountry( filterExpr )?.value;

	// 1. Date preset handling (Search Console is roughly 2 days behind the final data)
	const applyDatePreset = ( preset: DatePreset ) => {
		setActivePreset( preset );
		if ( preset === 'custom' ) {
			setIsDatePopoverOpen( true );
			return;
		}

		const daysMap: Record< Exclude< DatePreset, 'custom' >, number > = {
			'7d': 9,
			'28d': 30,
			'3m': 92,
			'6m': 182,
		};

		onChangeQuery( {
			...query,
			startDate: getPastDate( daysMap[ preset ] ),
			endDate: getPastDate( 2 ),
		} );
	};

	// Cambiando dimensione, operatore e valore precedenti non valgono più.
	const changeFilterDim = ( dimension: string ) => {
		setFilterDim( dimension );
		setFilterOp( hasFixedValues( dimension ) ? 'equals' : 'contains' );
		setFilterExpr( dimension === 'device' ? 'DESKTOP' : '' );
	};

	// 2. Add a new filter to dimensionFilterGroups
	const handleAddFilter = () => {
		const expression =
			filterDim === 'country'
				? findCountry( filterExpr )?.value
				: filterExpr.trim();

		if ( ! expression ) {
			return;
		}

		const existingFilters =
			query.dimensionFilterGroups?.[ 0 ]?.filters || [];
		// Due "Is" sulla stessa dimensione in AND non darebbero risultati.
		const updatedFilters = [
			...existingFilters.filter(
				( f ) =>
					! (
						hasFixedValues( filterDim ) &&
						filterOp === 'equals' &&
						f.dimension === filterDim
					)
			),
			{
				dimension: filterDim,
				operator: filterOp,
				expression,
			},
		];

		onChangeQuery( {
			...query,
			dimensionFilterGroups: [
				{
					groupType: 'and',
					filters: updatedFilters,
				},
			],
		} );

		changeFilterDim( 'query' );
		setIsFilterPopoverOpen( false );
	};

	// 3. Remove an active filter (click on the chip "X")
	const handleRemoveFilter = ( indexToRemove: number ) => {
		const existingFilters =
			query.dimensionFilterGroups?.[ 0 ]?.filters || [];
		const updatedFilters = existingFilters.filter(
			( _, idx ) => idx !== indexToRemove
		);

		onChangeQuery( {
			...query,
			dimensionFilterGroups:
				updatedFilters.length > 0
					? [ { groupType: 'and', filters: updatedFilters } ]
					: undefined,
		} );
	};

	const activeFilters = query.dimensionFilterGroups?.[ 0 ]?.filters || [];

	return (
		<div className={ styles.toolbar }>
			{ /* Search type (Web, Images, Video, News, Discover) */ }
			<SelectControl< SearchType >
				value={ query.type || 'web' }
				options={ [
					{
						label: __( 'Search type: Web', 'search-console' ),
						value: 'web',
					},
					{
						label: __( 'Search type: Image', 'search-console' ),
						value: 'image',
					},
					{
						label: __( 'Search type: Video', 'search-console' ),
						value: 'video',
					},
					{
						label: __( 'Search type: News', 'search-console' ),
						value: 'news',
					},
					{
						label: __( 'Search type: Discover', 'search-console' ),
						value: 'discover',
					},
				] }
				onChange={ ( val ) => onChangeQuery( { ...query, type: val } ) }
			/>

			{ /* "+ New filter" button */ }
			<div className={ styles.popoverWrapper }>
				<Button
					variant="secondary"
					onClick={ () =>
						setIsFilterPopoverOpen( ( prev ) => ! prev )
					}
				>
					+ New filter
				</Button>

				{ isFilterPopoverOpen && (
					<Popover
						position="bottom right"
						onClose={ () => setIsFilterPopoverOpen( false ) }
					>
						<div className={ styles.filterPopoverContent }>
							<SelectControl< string >
								label="Dimension"
								value={ filterDim }
								options={ [
									{ label: 'Query', value: 'query' },
									{ label: 'Page', value: 'page' },
									{
										label: 'Country',
										value: 'country',
									},
									{
										label: 'Device',
										value: 'device',
									},
								] }
								onChange={ changeFilterDim }
							/>
							<SelectControl
								label="Condition"
								value={ filterOp }
								options={
									hasFixedValues( filterDim )
										? FIXED_OPERATORS
										: TEXT_OPERATORS
								}
								onChange={ setFilterOp }
							/>
							{ filterDim === 'country' && (
								<Autocomplete.Root
									inline
									open
									items={ COUNTRY_OPTIONS }
									itemToStringValue={ ( item ) => item.label }
									value={ filterExpr }
									onValueChange={ setFilterExpr }
								>
									<Autocomplete.Input
										aria-label="Country"
										placeholder="Cerca un paese..."
									/>
									<Autocomplete.Empty>
										Nessun paese trovato.
									</Autocomplete.Empty>
									<Autocomplete.List
										style={ {
											maxHeight: 200,
											overflowY: 'auto',
										} }
									>
										<Autocomplete.ListBody>
											<Autocomplete.Collection>
												{ ( item: {
													value: string;
													label: string;
												} ) => (
													<Autocomplete.Item
														key={ item.value }
														value={ item }
														// Senza Popup l'input non si compila da solo.
														onClick={ () =>
															setFilterExpr(
																item.label
															)
														}
														aria-current={
															item.value ===
															selectedCountry
														}
														style={
															item.value ===
															selectedCountry
																? {
																		background:
																			'color-mix(in srgb, var(--wp-admin-theme-color, #3858e9) 12%, transparent)',
																		fontWeight: 600,
																	}
																: undefined
														}
													>
														<Autocomplete.ItemLabel>
															{ item.value ===
																selectedCountry &&
																'✓ ' }
															{ item.label }
														</Autocomplete.ItemLabel>
													</Autocomplete.Item>
												) }
											</Autocomplete.Collection>
										</Autocomplete.ListBody>
									</Autocomplete.List>
								</Autocomplete.Root>
							) }
							{ filterDim === 'device' && (
								<SelectControl
									label={ __( 'Device', 'search-console' ) }
									value={ filterExpr }
									options={ DEVICE_OPTIONS }
									onChange={ setFilterExpr }
								/>
							) }
							{ ! hasFixedValues( filterDim ) && (
								<TextControl
									label={ __( 'Value', 'search-console' ) }
									value={ filterExpr }
									onChange={ setFilterExpr }
									placeholder={ __(
										'E.g. wordpress, /blog/…',
										'search-console'
									) }
								/>
							) }
							<div className={ styles.filterPopoverActions }>
								<Button
									variant="tertiary"
									onClick={ () =>
										setIsFilterPopoverOpen( false )
									}
								>
									Cancel
								</Button>
								<Button
									variant="primary"
									onClick={ handleAddFilter }
									disabled={
										filterDim === 'country'
											? ! findCountry( filterExpr )
											: ! filterExpr.trim()
									}
									accessibleWhenDisabled
								>
									Apply
								</Button>
							</div>
						</div>
					</Popover>
				) }
			</div>
			{ /* Active filter chips */ }
			{ activeFilters.map( ( filter, index ) => (
				<span
					key={ `${ filter.dimension }-${ filter.expression }-${ index }` }
					className={ styles.filterChip }
				>
					<span>
						{ filter.dimension }: { filter.operator } &ldquo;
						{ hasFixedValues( filter.dimension )
							? formatDimensionLabel(
									filter.dimension as 'country' | 'device',
									filter.expression
								)
							: filter.expression }
						&rdquo;
					</span>
					<button
						type="button"
						onClick={ () => handleRemoveFilter( index ) }
						className={ styles.filterChipRemove }
						aria-label={ __( 'Remove filter', 'search-console' ) }
					>
						×
					</button>
				</span>
			) ) }

			{ /* Date range selector with RangeCalendar */ }
			<div className={ styles.dateWrapper }>
				<Button
					variant="secondary"
					onClick={ () => setIsDatePopoverOpen( ( prev ) => ! prev ) }
				>
					Date: { query.startDate } → { query.endDate }
				</Button>

				{ isDatePopoverOpen && (
					<Popover
						position="bottom left"
						onClose={ () => setIsDatePopoverOpen( false ) }
					>
						<div className={ styles.datePopoverContent }>
							<div className={ styles.presetButtons }>
								{ (
									[
										[
											'7d',
											__(
												'Last 7 days',
												'search-console'
											),
										],
										[
											'28d',
											__(
												'Last 28 days',
												'search-console'
											),
										],
										[
											'3m',
											__(
												'Last 3 months',
												'search-console'
											),
										],
										[
											'6m',
											__(
												'Last 6 months',
												'search-console'
											),
										],
									] as const
								 ).map( ( [ key, label ] ) => (
									<Button
										key={ key }
										variant={
											activePreset === key
												? 'primary'
												: 'secondary'
										}
										size="small"
										onClick={ () => {
											applyDatePreset( key );
											setIsDatePopoverOpen( false );
										} }
									>
										{ label }
									</Button>
								) ) }
							</div>

							<RangeCalendar
								key={ `${ query.startDate }-${ query.endDate }` }
								defaultValue={ {
									from: parseLocalDate( query.startDate ),
									to: parseLocalDate( query.endDate ),
								} }
								onValueChange={ ( range ) => {
									if ( range?.from && range?.to ) {
										setActivePreset( 'custom' );
										onChangeQuery( {
											...query,
											startDate: formatLocalDate(
												range.from
											),
											endDate: formatLocalDate(
												range.to
											),
										} );
									}
								} }
								disabled={ {
									after: parseLocalDate( getPastDate( 2 ) ),
								} }
							/>
						</div>
					</Popover>
				) }
			</div>
		</div>
	);
}
