import { GoogleTokenData } from '@search-console/gapi';

export interface SearchConsoleSettings {
	site: string;
}

export type SearchType =
	| 'web'
	| 'image'
	| 'video'
	| 'news'
	| 'discover'
	| 'googleNews'
	| 'webMultimodal';

export interface SearchAnalyticsQuery {
	startDate: string;
	endDate: string;
	rowLimit?: number;
	type?: SearchType;
	dimensionFilterGroups?: gapi.client.webmasters.ApiDimensionFilterGroup[];
}

export interface SearchAnalyticsProps {
	token: GoogleTokenData | null;
	nonce?: string;
	settings: SearchConsoleSettings;
	query: SearchAnalyticsQuery;
}

export const SEARCH_CONSOLE_DOCS = [
	'https://www.googleapis.com/discovery/v1/apis/searchconsole/v1/rest',
];
