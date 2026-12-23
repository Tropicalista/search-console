import { useState } from '@wordpress/element';
import {
	Button,
	ComboboxControl,
	Popover,
	SelectControl,
	TextControl,
} from '@wordpress/components';
import { RangeCalendar } from '@wordpress/ui';
import { SearchAnalyticsQuery, SearchType } from './types';
import { COUNTRY_OPTIONS, DEVICE_OPTIONS, formatDimensionLabel } from './utils';
import styles from './style.module.css';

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
	{ label: 'Contains', value: 'contains' },
	{ label: 'Does not contain', value: 'notContains' },
	{ label: 'Exactly matches', value: 'equals' },
	{ label: 'Does not equal', value: 'notEquals' },
	{ label: 'Matching regex', value: 'includingRegex' },
	{ label: 'Not matching regex', value: 'excludingRegex' },
];

const FIXED_OPERATORS = [
	{ label: 'Is', value: 'equals' },
	{ label: 'Is not', value: 'notEquals' },
];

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
		if ( ! filterExpr.trim() ) {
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
				expression: filterExpr.trim(),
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
					{ label: 'Search type: Web', value: 'web' },
					{ label: 'Search type: Image', value: 'image' },
					{ label: 'Search type: Video', value: 'video' },
					{ label: 'Search type: News', value: 'news' },
					{ label: 'Search type: Discover', value: 'discover' },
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
							<SelectControl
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
								<ComboboxControl
									label="Country"
									value={ filterExpr }
									options={ COUNTRY_OPTIONS }
									onChange={ ( val ) =>
										setFilterExpr( val ?? '' )
									}
								/>
							) }
							{ filterDim === 'device' && (
								<SelectControl
									label="Device"
									value={ filterExpr }
									options={ DEVICE_OPTIONS }
									onChange={ setFilterExpr }
								/>
							) }
							{ ! hasFixedValues( filterDim ) && (
								<TextControl
									label="Value"
									value={ filterExpr }
									onChange={ setFilterExpr }
									placeholder="E.g. wordpress, /blog/..."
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
						aria-label="Remove filter"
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
										[ '7d', 'Last 7 days' ],
										[ '28d', 'Last 28 days' ],
										[ '3m', 'Last 3 months' ],
										[ '6m', 'Last 6 months' ],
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
