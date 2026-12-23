export type SearchType =
	| 'web'
	| 'image'
	| 'video'
	| 'news'
	| 'discover'
	| 'googleNews'
	| 'webMultimodal';

export interface SearchAnalyticsFilter {
	dimension: string;
	operator: string;
	expression: string;
}

export interface SearchAnalyticsQuery {
	startDate: string;
	endDate: string;
	rowLimit?: number;
	type?: SearchType;
	dimensionFilterGroups?: {
		groupType?: 'and';
		filters: SearchAnalyticsFilter[];
	}[];
}

export interface SearchAnalyticsRow {
	keys?: string[];
	clicks?: number;
	impressions?: number;
	ctr?: number;
	position?: number;
}

export interface SearchAnalyticsProps {
	query: SearchAnalyticsQuery;
}
