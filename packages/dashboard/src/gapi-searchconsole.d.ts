declare namespace gapi.client {
	namespace webmasters {
		interface ApiDataRow {
			clicks?: number;
			ctr?: number;
			impressions?: number;
			keys?: string[];
			position?: number;
		}

		interface Metadata {
			firstIncompleteDate?: string;
			firstIncompleteHour?: string;
		}

		interface SearchAnalyticsQueryResponse {
			metadata?: Metadata;
			responseAggregationType?: string;
			rows?: ApiDataRow[];
		}

		interface ApiDimensionFilter {
			dimension?:
				| 'query'
				| 'page'
				| 'country'
				| 'device'
				| 'searchAppearance'
				| 'brandedClassification'
				| string;
			expression?: string;
			operator?:
				| 'equals'
				| 'notEquals'
				| 'contains'
				| 'notContains'
				| 'includingRegex'
				| 'excludingRegex'
				| string;
		}

		interface ApiDimensionFilterList {
			dimension?: 'query' | 'page' | 'country' | 'device' | string;
			expressions?: string[];
		}

		interface ApiDimensionFilterGroup {
			filterLists?: ApiDimensionFilterList[];
			filters?: ApiDimensionFilter[];
			groupType?: 'and' | 'AND' | string;
		}

		interface SearchAnalyticsQueryRequest {
			aggregationType?:
				| 'auto'
				| 'byProperty'
				| 'byPage'
				| 'byNewsShowcasePanel'
				| string;
			dataState?: 'final' | 'all' | 'hourly_all' | string;
			dimensionFilterGroups?: ApiDimensionFilterGroup[];
			dimensions?: string[];
			endDate: string;
			rowLimit?: number;
			scope?: 'overall' | 'generativeAi' | string;
			searchType?: string;
			startDate: string;
			startRow?: number;
			type?:
				| 'web'
				| 'image'
				| 'video'
				| 'news'
				| 'discover'
				| 'googleNews'
				| 'webMultimodal'
				| string;
		}

		const searchanalytics: {
			query: (
				params: SearchAnalyticsQueryRequest & {
					siteUrl: string;
					fields?: string;
				}
			) => gapi.client.Request< SearchAnalyticsQueryResponse >;
		};
	}
}
