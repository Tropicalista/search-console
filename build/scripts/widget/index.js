(function(exports, _wordpress_element, _wordpress_i18n, _wordpress_components, react, _wordpress_api_fetch, react_jsx_runtime) {

"use strict";
// \0rolldown/runtime.js
	var __create = Object.create;
	var __defProp = Object.defineProperty;
	var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
	var __getOwnPropNames = Object.getOwnPropertyNames;
	var __getProtoOf = Object.getPrototypeOf;
	var __hasOwnProp = Object.prototype.hasOwnProperty;
	var __copyProps = (to, from, except, desc) => {
		if (from && typeof from === "object" || typeof from === "function") {
			for (let key of __getOwnPropNames(from)) {
				if (!__hasOwnProp.call(to, key) && key !== except) {
					desc = __getOwnPropDesc(from, key);
					__defProp(to, key, {
						get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
						enumerable: !desc || desc.enumerable
					});
				}
			}
		}
		return to;
	};
	var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
		value: mod,
		enumerable: true
	}) : target, mod));

react = __toESM(react, 1);
_wordpress_api_fetch = __toESM(_wordpress_api_fetch, 1);

// node_modules/.pnpm/react-google-charts@5.2.1_r_81aff79965f107c71647c302bbf8c0e1/node_modules/react-google-charts/dist/index.js
/**
	* Hook to load external script.
	* @param src - Source url to load.
	* @param onLoad - Success callback.
	* @param onError - Error callback.
	*/ function useLoadScript(src) {
		const [isLoading, setIsLoading] = (0, react.useState)(true);
		const [error, setError] = (0, react.useState)(null);
		const [isSuccess, setIsSuccess] = (0, react.useState)(false);
		const onLoad = () => {
			setIsLoading(false);
			setIsSuccess(true);
		};
		(0, react.useEffect)(() => {
			if (!document) {
				const error = /* @__PURE__ */ new Error(`[ScriptLoadingError] document not defined when attempting to load ${src}`);
				setError(error);
				return;
			}
			const foundScript = document.querySelector(`script[src="${src}"]`);
			if (foundScript?.dataset.loaded) {
				onLoad();
				return;
			}
			const script = foundScript || document.createElement("script");
			if (!foundScript) script.src = src;
			const onLoadWithMarker = () => {
				script.dataset.loaded = "1";
				onLoad();
			};
			script.addEventListener("load", onLoadWithMarker);
			script.addEventListener("error", (err) => {
				console.error("Failed to load script:", src, err);
				const error = /* @__PURE__ */ new Error(`[ScriptLoadingError] Failed to load script: ${src}`);
				setError(error);
			});
			if (!foundScript) document.head.append(script);
		}, []);
		return {
			isLoading,
			error,
			isSuccess
		};
	}
	const isGoogleReady = (google) => {
		return google && google.charts;
	};
	const isGoogleChartsReady = (props, google) => {
		const { controls, toolbarItems, getChartEditor } = props;
		return google && google.charts && google.visualization && google.visualization.ChartWrapper && google.visualization.Dashboard && (!controls || google.visualization.ChartWrapper) && (!getChartEditor || google.visualization.ChartEditor) && (!toolbarItems || google.visualization.drawToolbar);
	};
	const getGoogleInstanceFromWindow = (props) => {
		return window.google;
	};
	/**
	* Hook to load Google Charts JS API.
	* @param params - Load parameters.
	* @param [params.chartVersion] - Chart version to load.
	* @param [params.chartPackages] - Packages to load.
	* @param [params.chartLanguage] - Languages to load.
	* @param [params.mapsApiKey] - Google Maps api key.
	* @returns
	*/ function useLoadGoogleCharts(props) {
		const { chartVersion = "current", chartPackages = ["corechart", "controls"], chartLanguage = "en", mapsApiKey } = props;
		const [googleCharts, setGoogleCharts] = (0, react.useState)(null);
		const [scriptInitializationError, setScriptInitializationError] = (0, react.useState)(null);
		const [googleChartsInitializationError, setGoogleChartsInitializationError] = (0, react.useState)(null);
		const { isLoading, error: scriptLoadingError, isSuccess } = useLoadScript(props.chartLoaderScriptUrl || "https://www.gstatic.com/charts/loader.js");
		(0, react.useEffect)(() => {
			if (!isSuccess) return;
			const google = getGoogleInstanceFromWindow();
			if (!isGoogleReady(google)) {
				setScriptInitializationError(/* @__PURE__ */ new Error("[ScriptInitializationError] Script loaded but Google not attached to window."));
				return;
			}
			if (isGoogleChartsReady(props, google)) {
				setGoogleCharts(google);
				return;
			}
			google.charts.load(chartVersion, {
				packages: chartPackages,
				language: chartLanguage,
				mapsApiKey
			});
			google.charts.setOnLoadCallback(() => {
				if (!isGoogleChartsReady(props, google)) {
					const error = /* @__PURE__ */ new Error("[GoogleChartsInitializationError] Google Charts not ready after load callback.");
					console.error(error);
					setGoogleChartsInitializationError(error);
					return;
				}
				setGoogleCharts(google);
			});
		}, [isSuccess]);
		return {
			error: scriptLoadingError || scriptInitializationError || googleChartsInitializationError,
			isLoading,
			google: googleCharts
		};
	}
	const chartDefaultProps = {
		legend_toggle: false,
		options: {},
		legendToggle: false,
		getChartWrapper: () => {},
		spreadSheetQueryParameters: {
			headers: 1,
			gid: 1
		},
		rootProps: {},
		chartWrapperParams: {},
		chartLoaderScriptUrl: "https://www.gstatic.com/charts/loader.js"
	};
	const GoogleChartControls = (props) => {
		const { isReady, chartControls, filter } = props;
		if (!isReady || !chartControls || !chartControls?.length) return null;
		return /*#__PURE__*/ react.default.createElement(react.default.Fragment, null, chartControls.filter((param) => {
			let { controlProp, control } = param;
			return filter ? filter({
				control,
				controlProp
			}) : true;
		}).map((param) => {
			let { control } = param;
			return /*#__PURE__*/ react.default.createElement("div", {
				key: control.getContainerId(),
				id: control.getContainerId()
			});
		}));
	};
	let uniqueID = 0;
	const generateUniqueID = () => {
		uniqueID += 1;
		return `reactgooglegraph-${uniqueID}`;
	};
	/**
	* An internal helper class for creating and managing Google Charts controls.
	* Offers high-level methods to interact with the Google Chart Controls.
	*/ var GoogleChartControlsInternal = class {
		/**
		* Initialize the controls once chart is ready
		*/ static initializeControls = (googleChartControls) => {
			for (let i = 0; i < googleChartControls.length; i += 1) {
				const { controlType, options, controlWrapperParams } = googleChartControls[i].controlProp;
				if (controlWrapperParams && "state" in controlWrapperParams) googleChartControls[i].control.setState(controlWrapperParams["state"]);
				googleChartControls[i].control.setOptions(options);
				googleChartControls[i].control.setControlType(controlType);
			}
		};
		/**
		* listen to the control events (ready, statechange, error) specified in the controlEvents prop
		*/ static listenToControlEvents = (googleChartControls, props) => {
			const { google } = props;
			return googleChartControls.flatMap((chartControl) => {
				const { control, controlProp } = chartControl;
				const { controlEvents = [] } = controlProp;
				return controlEvents.map((event) => {
					const { callback, eventName } = event;
					return google.visualization.events.addListener(control, eventName, function() {
						for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) args[_key] = arguments[_key];
						callback({
							chartWrapper: null,
							controlWrapper: control,
							props,
							google,
							eventArgs: args
						});
					});
				});
			});
		};
		/**
		* If controlID is not provided, generate a unique controlID
		*/ static createControlId = (id) => {
			let controlID;
			if (typeof id === "undefined") controlID = `googlechart-control-${generateUniqueID()}`;
			else controlID = id;
			return controlID;
		};
		/**
		* Map the control props to Google Chart Controls
		*/ static createChartControls = (props) => {
			const { controls, google } = props;
			if (!controls) return null;
			return controls.map((control, i) => {
				const { controlID: controlIDMaybe, controlType, options: controlOptions, controlWrapperParams } = control;
				const controlID = this.createControlId(controlIDMaybe);
				return {
					controlProp: control,
					control: new google.visualization.ControlWrapper({
						containerId: controlID,
						controlType,
						options: controlOptions,
						...controlWrapperParams
					})
				};
			});
		};
		static addControls = (props) => {
			const { chartWrapper, chartDashboard } = props;
			const googleChartControls = this.createChartControls(props);
			if (!googleChartControls || !chartDashboard || !chartWrapper) return null;
			chartDashboard.bind(googleChartControls.map((param) => {
				let { control } = param;
				return control;
			}), chartWrapper);
			this.initializeControls(googleChartControls);
			return googleChartControls;
		};
	};
	const useCreateChartControls = (controls) => {
		const [chartControls, setChartControls] = react.useState(null);
		return [react.useMemo(() => {
			if (!chartControls || !controls) return null;
			return controls.map((controlProp, i) => {
				const control = chartControls[i];
				return control ? {
					controlProp,
					control
				} : void 0;
			}).flatMap((controlAndProp) => controlAndProp ? [controlAndProp] : []);
		}, [chartControls, controls]), setChartControls];
	};
	const useListenToControlEvents = (chartControls, props) => {
		react.useEffect(() => {
			const listeners = GoogleChartControlsInternal.listenToControlEvents(chartControls ?? [], props);
			return () => {
				listeners.forEach((listener) => {
					props.google.visualization.events.removeListener(listener);
				});
			};
		}, [chartControls, props]);
	};
	const useChartControls = (props) => {
		const [chartControls, setChartControls] = useCreateChartControls(props.controls);
		useListenToControlEvents(chartControls ?? [], props);
		/**
		* Render the container divs for the controls
		*/ const renderControl = (filter) => {
			const { chartWrapper, chartDashboard } = props;
			return /*#__PURE__*/ react.createElement(GoogleChartControls, {
				...props,
				isReady: Boolean(chartWrapper && chartDashboard),
				chartControls,
				filter
			});
		};
		return {
			addControls: (props) => {
				const controls = GoogleChartControlsInternal.addControls(props);
				setChartControls(controls?.map((control) => control.control) ?? null);
			},
			renderControl
		};
	};
	const useChartId = (props) => {
		const chartIdRef = react.useRef(null);
		const getChartId = () => {
			const { graphID, graph_id } = props;
			const chartIdFromProps = graphID || graph_id;
			let currentChartId;
			if (chartIdFromProps) currentChartId = chartIdFromProps;
			else currentChartId = chartIdRef.current || generateUniqueID();
			chartIdRef.current = currentChartId;
			return chartIdRef.current;
		};
		return { chartId: getChartId() };
	};
	const DEFAULT_CHART_COLORS = [
		"#3366CC",
		"#DC3912",
		"#FF9900",
		"#109618",
		"#990099",
		"#3B3EAC",
		"#0099C6",
		"#DD4477",
		"#66AA00",
		"#B82E2E",
		"#316395",
		"#994499",
		"#22AA99",
		"#AAAA11",
		"#6633CC",
		"#E67300",
		"#8B0707",
		"#329262",
		"#5574A6",
		"#3B3EAC"
	];
	const loadDataTableFromSpreadSheet = async function(googleViz, spreadSheetUrl) {
		let urlParams = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {};
		return new Promise((resolve, reject) => {
			const headers = `${urlParams.headers ? `headers=${urlParams.headers}` : `headers=0`}`;
			const queryString = `${urlParams.query ? `&tq=${encodeURIComponent(urlParams.query)}` : ``}`;
			const urlToSpreadSheet = `${spreadSheetUrl}/gviz/tq?${`${headers}${`${urlParams.gid ? `&gid=${urlParams.gid}` : ""}`}${`${urlParams.sheet ? `&sheet=${urlParams.sheet}` : ""}`}${queryString}${`${urlParams.access_token ? `&access_token=${urlParams.access_token}` : ""}`}`}`;
			new googleViz.visualization.Query(urlToSpreadSheet).send((response) => {
				if (response.isError()) reject(`Error in query:  ${response.getMessage()} ${response.getDetailedMessage()}`);
				else resolve(response.getDataTable());
			});
		});
	};
	const GRAY_COLOR = "#CCCCCC";
	/**
	* An internal helper class around the Google Chart API.
	* Offers high-level methods to interact with the Google Chart API.
	*/ var GoogleChartInternal = class {
		static grayOutHiddenColumnsLabel = (props, hiddenColumns) => {
			const { googleChartWrapper, options } = props;
			if (!googleChartWrapper) {
				console.error("googleChartWrapper is not defined");
				return;
			}
			const dataTable = googleChartWrapper.getDataTable();
			if (!dataTable) return;
			const columnCount = dataTable.getNumberOfColumns();
			if (hiddenColumns.length > 0 === false) return;
			const colors = Array.from({ length: columnCount - 1 }).map((_dontcare, i) => {
				const columnID = this.getColumnId(dataTable, i + 1);
				if (hiddenColumns.includes(columnID)) return GRAY_COLOR;
				else if (options && options.colors) return options.colors[i];
				else return DEFAULT_CHART_COLORS[i];
			});
			googleChartWrapper.setOptions({
				...options,
				colors
			});
			googleChartWrapper.draw();
		};
		/**
		* Listens to user clicking on the legend to toggle the visibility of a column.
		* When a user clicks on a legend item, the column id is added to / removed from the hiddenColumns state.
		*/ static listenToLegendToggle = (props, hiddenColumnsState) => {
			const [hiddenColumns, setHiddenColumns] = hiddenColumnsState;
			const { google, googleChartWrapper } = props;
			if (!googleChartWrapper) {
				console.error("googleChartWrapper is not defined");
				return;
			}
			return google.visualization.events.addListener(googleChartWrapper, "select", () => {
				const selection = googleChartWrapper.getChart().getSelection();
				const dataTable = googleChartWrapper.getDataTable();
				if (selection.length === 0 || selection[0].row !== null || !dataTable) return;
				const columnIndex = selection[0].column;
				const columnID = this.getColumnId(dataTable, columnIndex);
				if (hiddenColumns?.includes(columnID)) setHiddenColumns((state) => [...state.filter((colID) => colID !== columnID)]);
				else setHiddenColumns((state) => [...state, columnID]);
			});
		};
		/**
		* (Re-)Draw a Google Chart with the given data, options, and chart type.
		*/ static draw = async (props) => {
			const { data, diffdata, rows, columns, options, chartType, formatters, spreadSheetUrl, spreadSheetQueryParameters, googleChartDashboard, googleChartWrapper, google, hiddenColumns, legendToggle, legend_toggle } = props;
			if (!googleChartWrapper) {
				console.error("draw was called with googleChartWrapper = null");
				return;
			}
			let dataTable;
			let chartDiff = null;
			if (diffdata) {
				const oldData = google.visualization.arrayToDataTable(diffdata.old);
				const newData = google.visualization.arrayToDataTable(diffdata.new);
				chartDiff = google.visualization[chartType].prototype.computeDiff(oldData, newData);
			}
			if (data) {
				if (data instanceof google.visualization.DataTable) dataTable = data;
				else if (Array.isArray(data)) dataTable = google.visualization.arrayToDataTable(data);
				else dataTable = new google.visualization.DataTable(data);
			} else if (rows && columns) dataTable = google.visualization.arrayToDataTable([columns, ...rows]);
			else if (spreadSheetUrl) dataTable = await loadDataTableFromSpreadSheet(google, spreadSheetUrl, spreadSheetQueryParameters);
			else dataTable = google.visualization.arrayToDataTable([]);
			const columnCount = dataTable.getNumberOfColumns();
			const viewColumns = Array(columnCount).fill(0).map((_c, i) => {
				const columnID = this.getColumnId(dataTable, i);
				if (hiddenColumns.includes(columnID)) return {
					label: dataTable.getColumnLabel(i),
					type: dataTable.getColumnType(i),
					calc: () => null
				};
				else return i;
			});
			const chart = googleChartWrapper.getChart();
			if (googleChartWrapper.getChartType() === "Timeline") chart && chart.clearChart();
			googleChartWrapper.setChartType(chartType);
			googleChartWrapper.setOptions(options || {});
			const viewTable = new google.visualization.DataView(dataTable);
			viewTable.setColumns(viewColumns);
			googleChartWrapper.setDataTable(viewTable);
			googleChartWrapper.draw();
			if (googleChartDashboard) googleChartDashboard.draw(dataTable);
			if (chartDiff) {
				googleChartWrapper.setDataTable(chartDiff);
				googleChartWrapper.draw();
			}
			if (formatters) {
				this.applyFormatters({
					dataTable,
					formatters,
					google
				});
				googleChartWrapper.setDataTable(dataTable);
				googleChartWrapper.draw();
			}
			if (legendToggle === true || legend_toggle === true) this.grayOutHiddenColumnsLabel(props, hiddenColumns);
		};
		/**
		* Get the column ID of a column in a GoogleDataTable.
		* If the column has an ID, return the ID, otherwise return the label.
		*/ static getColumnId = (dataTable, columnIndex) => {
			return dataTable.getColumnId(columnIndex) || dataTable.getColumnLabel(columnIndex);
		};
		/**
		* Apply Chart Formatters passed under the formatters prop to the GoogleDataTable
		*/ static applyFormatters = (param) => {
			let { dataTable, formatters, google } = param;
			for (let formatter of formatters) switch (formatter.type) {
				case "ArrowFormat":
					new google.visualization.ArrowFormat(formatter.options).format(dataTable, formatter.column);
					return;
				case "BarFormat":
					new google.visualization.BarFormat(formatter.options).format(dataTable, formatter.column);
					return;
				case "ColorFormat": {
					const vizFormatter = new google.visualization.ColorFormat(formatter.options);
					const { ranges } = formatter;
					if (ranges) for (let range of ranges) vizFormatter.addRange(...range);
					vizFormatter.format(dataTable, formatter.column);
					return;
				}
				case "DateFormat":
					new google.visualization.DateFormat(formatter.options).format(dataTable, formatter.column);
					return;
				case "NumberFormat":
					new google.visualization.NumberFormat(formatter.options).format(dataTable, formatter.column);
					return;
				case "PatternFormat":
					new google.visualization.PatternFormat(formatter.options).format(dataTable, formatter.column);
					return;
				default:
					console.warn(`Unknown formatter type: ${formatter.type}`);
					return;
			}
		};
	};
	const useGoogleChartDataTable = (props) => {
		const { google, googleChartWrapper, googleChartDashboard } = props;
		const [hiddenColumns, setHiddenColumns] = react.useState([]);
		react.useEffect(() => {
			if (!googleChartWrapper) return;
			GoogleChartInternal.draw({
				...props,
				hiddenColumns,
				googleChartWrapper,
				googleChartDashboard,
				google
			});
		}, [
			hiddenColumns,
			props.data,
			props.rows,
			props.columns,
			props.options,
			props.chartLoaderScriptUrl,
			props.chartType,
			props.formatters,
			props.spreadSheetUrl,
			props.spreadSheetQueryParameters,
			props.legendToggle,
			props.legend_toggle
		]);
		const onResize = () => {
			const { googleChartWrapper } = props;
			if (!googleChartWrapper) return;
			googleChartWrapper.draw();
		};
		const initialize = (googleChartWrapper) => {
			const listeners = [];
			const { legendToggle, legend_toggle } = props;
			GoogleChartInternal.draw({
				...props,
				hiddenColumns,
				googleChartWrapper,
				googleChartDashboard,
				google
			});
			window.addEventListener("resize", onResize);
			if (legend_toggle || legendToggle) {
				const listener = GoogleChartInternal.listenToLegendToggle(props, [hiddenColumns, setHiddenColumns]);
				if (listener) listeners.push(listener);
			}
			return listeners;
		};
		const destroy = (googleChartWrapper, listeners) => {
			window.removeEventListener("resize", onResize);
			listeners.forEach((listener) => {
				google.visualization.events.removeListener(listener);
			});
			if (googleChartWrapper.getChartType() === "Timeline") googleChartWrapper.getChart() && googleChartWrapper.getChart().clearChart();
		};
		react.useEffect(() => {
			if (!googleChartWrapper) return;
			const listeners = initialize(googleChartWrapper);
			return () => {
				destroy(googleChartWrapper, listeners);
			};
		}, [
			googleChartWrapper,
			initialize,
			destroy
		]);
	};
	const listenToEvents = (props) => {
		const { chartEvents, google, googleChartWrapper } = props;
		if (!chartEvents) return;
		if (!googleChartWrapper) {
			console.warn("listenToEvents was called before chart wrapper ready.");
			return;
		}
		return chartEvents.map((param) => {
			let { eventName, callback } = param;
			return google.visualization.events.addListener(googleChartWrapper, eventName, function() {
				for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) args[_key] = arguments[_key];
				callback({
					chartWrapper: googleChartWrapper,
					props,
					google,
					eventArgs: args
				});
			});
		});
	};
	const useGoogleChartEvents = (props) => {
		(0, react.useEffect)(() => {
			if (!props.googleChartWrapper) return;
			const listeners = listenToEvents(props);
			return () => {
				listeners?.forEach((listener) => {
					props.google.visualization.events.removeListener(listener);
				});
			};
		}, [props]);
	};
	const GoogleChart = (props) => {
		const [googleChartWrapper, setGoogleChartWrapper] = react.useState(null);
		const [googleChartDashboard, setGoogleChartDashboard] = react.useState(null);
		const { addControls, renderControl } = useChartControls({
			...props,
			chartDashboard: googleChartDashboard,
			chartWrapper: googleChartWrapper
		});
		useGoogleChartEvents({
			...props,
			googleChartWrapper
		});
		const { chartId } = useChartId(props);
		const dashboardRef = react.useRef(null);
		const toolbarRef = react.useRef(null);
		react.useEffect(() => {
			const { options, google, chartType, chartWrapperParams, toolbarItems, getChartEditor, getChartWrapper, onLoad } = props;
			const chartConfig = {
				chartType,
				options,
				containerId: chartId,
				...chartWrapperParams
			};
			const chartWrapper = new google.visualization.ChartWrapper(chartConfig);
			chartWrapper.setOptions(options || {});
			getChartWrapper?.(chartWrapper, google);
			const chartDashboard = new google.visualization.Dashboard(dashboardRef.current);
			if (toolbarItems) google.visualization.drawToolbar(toolbarRef.current, toolbarItems);
			let chartEditor = null;
			if (getChartEditor) {
				chartEditor = new google.visualization.ChartEditor();
				getChartEditor({
					chartEditor,
					chartWrapper,
					google
				});
			}
			addControls({
				...props,
				chartDashboard,
				chartWrapper
			});
			setGoogleChartWrapper(chartWrapper);
			setGoogleChartDashboard(chartDashboard);
			onLoad?.(google, {
				google,
				chartWrapper,
				chartEditor,
				chartDashboard
			});
		}, []);
		useGoogleChartDataTable({
			...props,
			googleChartWrapper,
			googleChartDashboard
		});
		const renderChart = () => {
			const { width, height, options, style, className, rootProps, google } = props;
			const divStyle = {
				height: height || options && options.height,
				width: width || options && options.width,
				...style
			};
			return /*#__PURE__*/ react.createElement("div", {
				id: chartId,
				style: divStyle,
				className,
				...rootProps
			});
		};
		const renderToolBar = () => {
			if (!props.toolbarItems) return null;
			return /*#__PURE__*/ react.createElement("div", { ref: toolbarRef });
		};
		const { width, height, options, style } = props;
		const divStyle = {
			height: height || options && options.height,
			width: width || options && options.width,
			...style
		};
		if (props.render) return /*#__PURE__*/ react.createElement("div", {
			ref: dashboardRef,
			style: divStyle
		}, /*#__PURE__*/ react.createElement("div", {
			ref: toolbarRef,
			id: "toolbar"
		}), props.render({
			renderChart,
			renderControl,
			renderToolbar: renderToolBar
		}));
		else return /*#__PURE__*/ react.createElement("div", {
			ref: dashboardRef,
			style: divStyle
		}, renderControl((param) => {
			let { controlProp } = param;
			return controlProp.controlPosition !== "bottom";
		}), renderChart(), renderControl((param) => {
			let { controlProp } = param;
			return controlProp.controlPosition === "bottom";
		}), renderToolBar());
	};
	const ChartContext = /*#__PURE__*/ react.createContext(chartDefaultProps);
	const ContextProvider = (param) => {
		let { children, value } = param;
		return /*#__PURE__*/ react.createElement(ChartContext.Provider, { value }, children);
	};
	/**
	* Loads Google Charts JS and renders the GoogleChart component.
	*/ const ChartView = (props) => {
		const { google, isLoading, error } = useLoadGoogleCharts(props);
		if (isLoading) return props.loader ?? null;
		if (error) return props.errorElement ?? null;
		if (google) return /*#__PURE__*/ react.default.createElement(GoogleChart, {
			google,
			...props
		});
		return null;
	};
	/**
	* Updates the context with the props and renders ChartView.
	*/ const Chart = (userProps) => {
		const props = {
			...chartDefaultProps,
			...userProps
		};
		return /*#__PURE__*/ react.default.createElement(ContextProvider, { value: props }, /*#__PURE__*/ react.default.createElement(ChartView, props));
	};
	var GoogleDataTableColumnRoleType;
	(function(GoogleDataTableColumnRoleType) {
		GoogleDataTableColumnRoleType["annotation"] = "annotation";
		GoogleDataTableColumnRoleType["annotationText"] = "annotationText";
		GoogleDataTableColumnRoleType["certainty"] = "certainty";
		GoogleDataTableColumnRoleType["emphasis"] = "emphasis";
		GoogleDataTableColumnRoleType["interval"] = "interval";
		GoogleDataTableColumnRoleType["scope"] = "scope";
		GoogleDataTableColumnRoleType["style"] = "style";
		GoogleDataTableColumnRoleType["tooltip"] = "tooltip";
		GoogleDataTableColumnRoleType["domain"] = "domain";
	})(GoogleDataTableColumnRoleType || (GoogleDataTableColumnRoleType = {}));

// packages/dashboard/build-module/chart-config.mjs
	const METRICS = [
		{
			key: "clicks",
			label: "Clic totali",
			color: "#4285F4"
		},
		{
			key: "impressions",
			label: "Impressioni totali",
			color: "#5E35B1"
		},
		{
			key: "ctr",
			label: "CTR medio",
			color: "#00897B",
			format: "#.##'%'"
		},
		{
			key: "position",
			label: "Posizione media",
			color: "#E65100",
			format: "#.#"
		}
	];
	function buildChartOptions(activeMetrics) {
		const series = {};
		const vAxes = {};
		activeMetrics.forEach((metric, index) => {
			series[index] = {
				targetAxisIndex: index,
				color: metric.color
			};
			vAxes[index] = {
				format: metric.format,
				direction: metric.key === "position" ? -1 : 1,
				minValue: metric.key === "position" ? 1 : 0,
				textPosition: index < 2 ? "out" : "none",
				textStyle: {
					color: metric.color,
					fontSize: 11
				},
				gridlines: { color: index === 0 ? "#e0e0e0" : "transparent" },
				minorGridlines: { count: 0 }
			};
		});
		return {
			curveType: "function",
			legend: { position: "bottom" },
			series,
			vAxes,
			hAxis: {
				format: "dd/MM",
				slantedText: false,
				gridlines: {
					count: 6,
					color: "transparent"
				},
				minorGridlines: { count: 0 },
				textStyle: {
					color: "#5f6368",
					fontSize: 11
				}
			},
			chartArea: {
				width: "90%",
				height: "72%"
			},
			focusTarget: "category"
		};
	}
	function buildChartData(rows, activeMetrics) {
		return [[{
			type: "date",
			label: "Data"
		}, ...activeMetrics.map((m) => m.label)], ...rows.map((row) => {
			const [year, month, day] = (row.keys?.[0] || "").split("-").map(Number);
			return [year && month && day ? new Date(year, month - 1, day) : /* @__PURE__ */ new Date(), ...activeMetrics.map((metric) => {
				if (metric.key === "ctr") return Number(((row.ctr ?? 0) * 100).toFixed(2));
				if (metric.key === "position") return Number((row.position ?? 0).toFixed(1));
				return row[metric.key] ?? 0;
			})];
		})];
	}
	function calculateSummary(rows) {
		const totalClicks = rows.reduce((acc, row) => acc + (row.clicks ?? 0), 0);
		const totalImpressions = rows.reduce((acc, row) => acc + (row.impressions ?? 0), 0);
		const avgCtr = totalImpressions > 0 ? totalClicks / totalImpressions * 100 : 0;
		const weightedPositionSum = rows.reduce((acc, row) => acc + (row.position ?? 0) * (row.impressions ?? 0), 0);
		const avgPosition = totalImpressions > 0 ? weightedPositionSum / totalImpressions : 0;
		return {
			clicks: totalClicks.toLocaleString("it-IT"),
			impressions: totalImpressions.toLocaleString("it-IT"),
			ctr: `${avgCtr.toFixed(2).replace(".", ",")}%`,
			position: avgPosition > 0 ? avgPosition.toFixed(1).replace(".", ",") : "-"
		};
	}

// packages/dashboard/build-module/chart.mjs
	const STYLE_HASH_ATTRIBUTE$2 = "data-wp-hash";
	/**
	* Returns the shared style runtime registry.
	*
	* The registry is stored on `globalThis` so separately bundled copies of this
	* package can coordinate through the same document and style maps.
	*
	* @return The shared runtime registry.
	*/
	function getRuntime$2() {
		const globalScope = globalThis;
		if (globalScope.__wpStyleRuntime) return globalScope.__wpStyleRuntime;
		globalScope.__wpStyleRuntime = {
			documents: /* @__PURE__ */ new Map(),
			styles: /* @__PURE__ */ new Map(),
			injectedStyles: /* @__PURE__ */ new WeakMap()
		};
		if (typeof document !== "undefined") registerDocument$2(document);
		return globalScope.__wpStyleRuntime;
	}
	/**
	* Checks whether a document already contains a style tag for a hash.
	*
	* @param targetDocument Document to inspect.
	* @param hash           Stable hash for the transformed CSS.
	*
	* @return Whether the style hash already exists in the document.
	*/
	function documentContainsStyleHash$2(targetDocument, hash) {
		if (!targetDocument.head) return false;
		for (const style of targetDocument.head.querySelectorAll(`style[${STYLE_HASH_ATTRIBUTE$2}]`)) if (style.getAttribute(STYLE_HASH_ATTRIBUTE$2) === hash) return true;
		return false;
	}
	/**
	* Injects a registered style into a document, unless that document already
	* contains a style tag for the same hash.
	*
	* @param targetDocument Document to inject the style into.
	* @param hash           Stable hash for the transformed CSS.
	* @param css            CSS text to inject.
	*/
	function injectStyle$2(targetDocument, hash, css) {
		if (!targetDocument.head) return;
		const runtime = getRuntime$2();
		let injectedStyles = runtime.injectedStyles.get(targetDocument);
		if (!injectedStyles) {
			injectedStyles = /* @__PURE__ */ new Set();
			runtime.injectedStyles.set(targetDocument, injectedStyles);
		}
		if (injectedStyles.has(hash)) return;
		if (documentContainsStyleHash$2(targetDocument, hash)) {
			injectedStyles.add(hash);
			return;
		}
		const style = targetDocument.createElement("style");
		style.setAttribute(STYLE_HASH_ATTRIBUTE$2, hash);
		style.appendChild(targetDocument.createTextNode(css));
		targetDocument.head.appendChild(style);
		injectedStyles.add(hash);
	}
	/**
	* Registers a document as a style injection target.
	*
	* Existing registered styles are replayed into the document immediately.
	* Documents are reference-counted so multiple providers can safely register the
	* same document without one cleanup removing it while another registration is
	* still active.
	*
	* @param targetDocument Document to receive registered styles.
	* @return Cleanup function that unregisters this document registration.
	*/
	function registerDocument$2(targetDocument) {
		const runtime = getRuntime$2();
		runtime.documents.set(targetDocument, (runtime.documents.get(targetDocument) ?? 0) + 1);
		for (const [hash, css] of runtime.styles) injectStyle$2(targetDocument, hash, css);
		return () => {
			const count = runtime.documents.get(targetDocument);
			if (count === void 0) return;
			if (count <= 1) {
				runtime.documents.delete(targetDocument);
				return;
			}
			runtime.documents.set(targetDocument, count - 1);
		};
	}
	/**
	* Registers a style and injects it into all registered documents.
	*
	* The hash is used as the deduplication key, so calling this repeatedly with
	* the same hash will not add duplicate style tags to a document.
	* Registered styles are retained for the lifetime of the page so they can be
	* replayed into documents that are registered later.
	*
	* @param hash Stable hash for the transformed CSS.
	* @param css  CSS text to inject.
	*/
	function registerStyle$2(hash, css) {
		const runtime = getRuntime$2();
		runtime.styles.set(hash, css);
		for (const targetDocument of runtime.documents.keys()) injectStyle$2(targetDocument, hash, css);
	}
	registerStyle$2("1330e2c039", ".a9aa2350b366438b__chart{margin-bottom:16px}._0fff33e3994ea4f9__toolbar{align-items:center;background-color:#fff;border:1px solid #dcdcde;border-radius:4px;display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;padding:12px 16px}._2866a0985a04fb24__popoverWrapper{position:relative}.e014ce5b81d060dc__dateWrapper{margin-left:auto;position:relative}.a5052cf3b51ff861__datePopoverContent{min-width:300px;padding:16px}.e74db058e192c84d__presetButtons{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px}._15aa4eaf0736527d__filterPopoverContent{display:flex;flex-direction:column;gap:12px;padding:16px;width:280px}._2a849ac362e25785__filterPopoverActions{display:flex;gap:8px;justify-content:flex-end}.c7b4fbddc97776f2__filterChip{align-items:center;background-color:#e8f0fe;border-radius:16px;color:#1967d2;display:inline-flex;font-size:12px;font-weight:500;gap:6px;padding:4px 10px}.b7b9a2884c5ee61a__filterChipRemove{background:transparent;border:none;color:#1967d2;cursor:pointer;font-weight:700;line-height:1;padding:0}.b7b9a2884c5ee61a__filterChipRemove:hover{color:#174ea6}._2f1ae2bb294436d5__metricsGrid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));margin-bottom:20px}._794554008548e6f8__metricCard{background-color:#f6f7f7;border:1px solid #dcdcde;border-radius:4px;border-top:4px solid transparent;color:#646970;cursor:pointer;padding:14px 16px;text-align:left;transition:background-color .15s ease,box-shadow .15s ease}._794554008548e6f8__metricCard:hover{background-color:#fff;box-shadow:0 1px 3px rgba(0,0,0,.08)}._8617b3ae657b73d1__metricCardActive{background-color:#fff;border-top-color:var(--metric-color,#4285f4);color:#1d2327}.cf567da476482b69__metricLabel{font-size:12px;font-weight:500;margin-bottom:6px}.e221ab1e8e2ba222__metricValue{color:#50575e;font-size:24px;font-weight:600}._8617b3ae657b73d1__metricCardActive .e221ab1e8e2ba222__metricValue{color:var(--metric-color,#4285f4)}._67b3ad8966d011b9__tableWrapper{margin-top:24px}.ca892fdaf127246f__tableLoading{padding:24px;text-align:center}._2199b0268cc0f752__pageLink{word-break:break-all}");
	var style_module_default = {
		"chart": "a9aa2350b366438b__chart",
		"toolbar": "_0fff33e3994ea4f9__toolbar",
		"popoverWrapper": "_2866a0985a04fb24__popoverWrapper",
		"dateWrapper": "e014ce5b81d060dc__dateWrapper",
		"datePopoverContent": "a5052cf3b51ff861__datePopoverContent",
		"presetButtons": "e74db058e192c84d__presetButtons",
		"filterPopoverContent": "_15aa4eaf0736527d__filterPopoverContent",
		"filterPopoverActions": "_2a849ac362e25785__filterPopoverActions",
		"filterChip": "c7b4fbddc97776f2__filterChip",
		"filterChipRemove": "b7b9a2884c5ee61a__filterChipRemove",
		"metricsGrid": "_2f1ae2bb294436d5__metricsGrid",
		"metricCard": "_794554008548e6f8__metricCard",
		"metricCardActive": "_8617b3ae657b73d1__metricCardActive",
		"metricLabel": "cf567da476482b69__metricLabel",
		"metricValue": "e221ab1e8e2ba222__metricValue",
		"tableWrapper": "_67b3ad8966d011b9__tableWrapper",
		"tableLoading": "ca892fdaf127246f__tableLoading",
		"pageLink": "_2199b0268cc0f752__pageLink"
	};
	function SearchAnalyticsChart({ query, onError }) {
		const [rows, setRows] = (0, _wordpress_element.useState)([]);
		const [isLoading, setIsLoading] = (0, _wordpress_element.useState)(true);
		const [apiError, setApiError] = (0, _wordpress_element.useState)(null);
		const [visibleMetrics, setVisibleMetrics] = (0, _wordpress_element.useState)({
			clicks: true,
			impressions: true,
			ctr: false,
			position: false
		});
		const queryKey = JSON.stringify(query);
		(0, _wordpress_element.useEffect)(() => {
			let isMounted = true;
			const parsedQuery = JSON.parse(queryKey);
			async function fetchAnalytics() {
				setIsLoading(true);
				setApiError(null);
				try {
					const response = await (0, _wordpress_api_fetch.default)({
						path: "/search-console/v1/query",
						method: "POST",
						data: {
							...parsedQuery,
							dimensions: ["date"]
						}
					});
					if (isMounted) setRows(response.rows || []);
				} catch (err) {
					if (isMounted) {
						onError?.(err?.code);
						setApiError(err?.message || (0, _wordpress_i18n.__)("Error while retrieving Search Analytics data.", "search-console"));
					}
				} finally {
					if (isMounted) setIsLoading(false);
				}
			}
			fetchAnalytics();
			return () => {
				isMounted = false;
			};
		}, [queryKey]);
		const toggleMetric = (key) => {
			const activeCount = Object.values(visibleMetrics).filter(Boolean).length;
			if (visibleMetrics[key] && activeCount <= 1) return;
			setVisibleMetrics((prev) => ({
				...prev,
				[key]: !prev[key]
			}));
		};
		const activeMetrics = (0, _wordpress_element.useMemo)(() => METRICS.filter((m) => visibleMetrics[m.key]), [visibleMetrics]);
		const summaryValues = (0, _wordpress_element.useMemo)(() => calculateSummary(rows), [rows]);
		const chartData = (0, _wordpress_element.useMemo)(() => buildChartData(rows, activeMetrics), [rows, activeMetrics]);
		const chartOptions = (0, _wordpress_element.useMemo)(() => buildChartOptions(activeMetrics), [activeMetrics]);
		if (apiError) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.Notice, {
			status: "error",
			isDismissible: false,
			children: apiError
		});
		if (isLoading) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_components.Spinner, {});
		if (rows.length === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: (0, _wordpress_i18n.__)("No data available for the selected period.", "search-console") });
		return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			className: style_module_default.chart,
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: style_module_default.metricsGrid,
				children: METRICS.map((metric) => {
					const isActive = visibleMetrics[metric.key];
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => toggleMetric(metric.key),
						className: `${style_module_default.metricCard} ${isActive ? style_module_default.metricCardActive : ""}`,
						style: { "--metric-color": metric.color },
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: style_module_default.metricLabel,
							children: metric.label
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: style_module_default.metricValue,
							children: summaryValues[metric.key]
						})]
					}, metric.key);
				})
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Chart, {
				chartType: "LineChart",
				width: "100%",
				height: "400px",
				data: chartData,
				options: chartOptions
			})]
		});
	}

// packages/dashboard/build-module/utils.mjs
	const ALPHA3_TO_ALPHA2 = Object.fromEntries(`abw:AW afg:AF ago:AO aia:AI ala:AX alb:AL and:AD are:AE arg:AR arm:AM
	asm:AS ata:AQ atf:TF atg:AG aus:AU aut:AT aze:AZ bdi:BI bel:BE ben:BJ
	bes:BQ bfa:BF bgd:BD bgr:BG bhr:BH bhs:BS bih:BA blm:BL blr:BY blz:BZ
	bmu:BM bol:BO bra:BR brb:BB brn:BN btn:BT bvt:BV bwa:BW caf:CF can:CA
	cck:CC che:CH chl:CL chn:CN civ:CI cmr:CM cod:CD cog:CG cok:CK col:CO
	com:KM cpv:CV cri:CR cub:CU cuw:CW cxr:CX cym:KY cyp:CY cze:CZ deu:DE
	dji:DJ dma:DM dnk:DK dom:DO dza:DZ ecu:EC egy:EG eri:ER esh:EH esp:ES
	est:EE eth:ET fin:FI fji:FJ flk:FK fra:FR fro:FO fsm:FM gab:GA gbr:GB
	geo:GE ggy:GG gha:GH gib:GI gin:GN glp:GP gmb:GM gnb:GW gnq:GQ grc:GR
	grd:GD grl:GL gtm:GT guf:GF gum:GU guy:GY hkg:HK hmd:HM hnd:HN hrv:HR
	hti:HT hun:HU idn:ID imn:IM ind:IN iot:IO irl:IE irn:IR irq:IQ isl:IS
	isr:IL ita:IT jam:JM jey:JE jor:JO jpn:JP kaz:KZ ken:KE kgz:KG khm:KH
	kir:KI kna:KN kor:KR kwt:KW lao:LA lbn:LB lbr:LR lby:LY lca:LC lie:LI
	lka:LK lso:LS ltu:LT lux:LU lva:LV mac:MO maf:MF mar:MA mco:MC mda:MD
	mdg:MG mdv:MV mex:MX mhl:MH mkd:MK mli:ML mlt:MT mmr:MM mne:ME mng:MN
	mnp:MP moz:MZ mrt:MR msr:MS mtq:MQ mus:MU mwi:MW mys:MY myt:YT nam:NA
	ncl:NC ner:NE nfk:NF nga:NG nic:NI niu:NU nld:NL nor:NO npl:NP nru:NR
	nzl:NZ omn:OM pak:PK pan:PA pcn:PN per:PE phl:PH plw:PW png:PG pol:PL
	pri:PR prk:KP prt:PT pry:PY pse:PS pyf:PF qat:QA reu:RE rou:RO rus:RU
	rwa:RW sau:SA sdn:SD sen:SN sgp:SG sgs:GS shn:SH sjm:SJ slb:SB sle:SL
	slv:SV smr:SM som:SO spm:PM srb:RS ssd:SS stp:ST sur:SR svk:SK svn:SI
	swe:SE swz:SZ sxm:SX syc:SC syr:SY tca:TC tcd:TD tgo:TG tha:TH tjk:TJ
	tkl:TK tkm:TM tls:TL ton:TO tto:TT tun:TN tur:TR tuv:TV twn:TW tza:TZ
	uga:UG ukr:UA umi:UM ury:UY usa:US uzb:UZ vat:VA vct:VC ven:VE vgb:VG
	vir:VI vnm:VN vut:VU wlf:WF wsm:WS xkk:XK yem:YE zaf:ZA zmb:ZM zwe:ZW`.split(/\s+/).map((pair) => pair.split(":")));
	const regionNames = new Intl.DisplayNames(["it"], { type: "region" });
	const COUNTRY_OPTIONS = Object.keys(ALPHA3_TO_ALPHA2).map((code) => ({
		value: code,
		label: regionNames.of(ALPHA3_TO_ALPHA2[code]) || code.toUpperCase()
	})).sort((a, b) => a.label.localeCompare(b.label, "it"));
	const DEVICE_OPTIONS = [
		"DESKTOP",
		"MOBILE",
		"TABLET"
	].map((value) => ({
		value,
		label: formatDimensionLabel("device", value)
	}));
	function formatDimensionLabel(dimension, rawValue) {
		if (!rawValue) return "(non impostato)";
		if (dimension === "country") {
			const code2 = ALPHA3_TO_ALPHA2[rawValue.toLowerCase()];
			if (code2) return regionNames.of(code2) || rawValue.toUpperCase();
			return rawValue.toUpperCase();
		}
		if (dimension === "device") return {
			DESKTOP: "Computer",
			MOBILE: "Dispositivo mobile",
			TABLET: "Tablet"
		}[rawValue.toUpperCase()] || rawValue;
		return rawValue;
	}

// packages/dashboard/build-module/table.mjs
	const STYLE_HASH_ATTRIBUTE$1 = "data-wp-hash";
	/**
	* Returns the shared style runtime registry.
	*
	* The registry is stored on `globalThis` so separately bundled copies of this
	* package can coordinate through the same document and style maps.
	*
	* @return The shared runtime registry.
	*/
	function getRuntime$1() {
		const globalScope = globalThis;
		if (globalScope.__wpStyleRuntime) return globalScope.__wpStyleRuntime;
		globalScope.__wpStyleRuntime = {
			documents: /* @__PURE__ */ new Map(),
			styles: /* @__PURE__ */ new Map(),
			injectedStyles: /* @__PURE__ */ new WeakMap()
		};
		if (typeof document !== "undefined") registerDocument$1(document);
		return globalScope.__wpStyleRuntime;
	}
	/**
	* Checks whether a document already contains a style tag for a hash.
	*
	* @param targetDocument Document to inspect.
	* @param hash           Stable hash for the transformed CSS.
	*
	* @return Whether the style hash already exists in the document.
	*/
	function documentContainsStyleHash$1(targetDocument, hash) {
		if (!targetDocument.head) return false;
		for (const style of targetDocument.head.querySelectorAll(`style[${STYLE_HASH_ATTRIBUTE$1}]`)) if (style.getAttribute(STYLE_HASH_ATTRIBUTE$1) === hash) return true;
		return false;
	}
	/**
	* Injects a registered style into a document, unless that document already
	* contains a style tag for the same hash.
	*
	* @param targetDocument Document to inject the style into.
	* @param hash           Stable hash for the transformed CSS.
	* @param css            CSS text to inject.
	*/
	function injectStyle$1(targetDocument, hash, css) {
		if (!targetDocument.head) return;
		const runtime = getRuntime$1();
		let injectedStyles = runtime.injectedStyles.get(targetDocument);
		if (!injectedStyles) {
			injectedStyles = /* @__PURE__ */ new Set();
			runtime.injectedStyles.set(targetDocument, injectedStyles);
		}
		if (injectedStyles.has(hash)) return;
		if (documentContainsStyleHash$1(targetDocument, hash)) {
			injectedStyles.add(hash);
			return;
		}
		const style = targetDocument.createElement("style");
		style.setAttribute(STYLE_HASH_ATTRIBUTE$1, hash);
		style.appendChild(targetDocument.createTextNode(css));
		targetDocument.head.appendChild(style);
		injectedStyles.add(hash);
	}
	/**
	* Registers a document as a style injection target.
	*
	* Existing registered styles are replayed into the document immediately.
	* Documents are reference-counted so multiple providers can safely register the
	* same document without one cleanup removing it while another registration is
	* still active.
	*
	* @param targetDocument Document to receive registered styles.
	* @return Cleanup function that unregisters this document registration.
	*/
	function registerDocument$1(targetDocument) {
		const runtime = getRuntime$1();
		runtime.documents.set(targetDocument, (runtime.documents.get(targetDocument) ?? 0) + 1);
		for (const [hash, css] of runtime.styles) injectStyle$1(targetDocument, hash, css);
		return () => {
			const count = runtime.documents.get(targetDocument);
			if (count === void 0) return;
			if (count <= 1) {
				runtime.documents.delete(targetDocument);
				return;
			}
			runtime.documents.set(targetDocument, count - 1);
		};
	}
	/**
	* Registers a style and injects it into all registered documents.
	*
	* The hash is used as the deduplication key, so calling this repeatedly with
	* the same hash will not add duplicate style tags to a document.
	* Registered styles are retained for the lifetime of the page so they can be
	* replayed into documents that are registered later.
	*
	* @param hash Stable hash for the transformed CSS.
	* @param css  CSS text to inject.
	*/
	function registerStyle$1(hash, css) {
		const runtime = getRuntime$1();
		runtime.styles.set(hash, css);
		for (const targetDocument of runtime.documents.keys()) injectStyle$1(targetDocument, hash, css);
	}
	registerStyle$1("1330e2c039", ".a9aa2350b366438b__chart{margin-bottom:16px}._0fff33e3994ea4f9__toolbar{align-items:center;background-color:#fff;border:1px solid #dcdcde;border-radius:4px;display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;padding:12px 16px}._2866a0985a04fb24__popoverWrapper{position:relative}.e014ce5b81d060dc__dateWrapper{margin-left:auto;position:relative}.a5052cf3b51ff861__datePopoverContent{min-width:300px;padding:16px}.e74db058e192c84d__presetButtons{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px}._15aa4eaf0736527d__filterPopoverContent{display:flex;flex-direction:column;gap:12px;padding:16px;width:280px}._2a849ac362e25785__filterPopoverActions{display:flex;gap:8px;justify-content:flex-end}.c7b4fbddc97776f2__filterChip{align-items:center;background-color:#e8f0fe;border-radius:16px;color:#1967d2;display:inline-flex;font-size:12px;font-weight:500;gap:6px;padding:4px 10px}.b7b9a2884c5ee61a__filterChipRemove{background:transparent;border:none;color:#1967d2;cursor:pointer;font-weight:700;line-height:1;padding:0}.b7b9a2884c5ee61a__filterChipRemove:hover{color:#174ea6}._2f1ae2bb294436d5__metricsGrid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));margin-bottom:20px}._794554008548e6f8__metricCard{background-color:#f6f7f7;border:1px solid #dcdcde;border-radius:4px;border-top:4px solid transparent;color:#646970;cursor:pointer;padding:14px 16px;text-align:left;transition:background-color .15s ease,box-shadow .15s ease}._794554008548e6f8__metricCard:hover{background-color:#fff;box-shadow:0 1px 3px rgba(0,0,0,.08)}._8617b3ae657b73d1__metricCardActive{background-color:#fff;border-top-color:var(--metric-color,#4285f4);color:#1d2327}.cf567da476482b69__metricLabel{font-size:12px;font-weight:500;margin-bottom:6px}.e221ab1e8e2ba222__metricValue{color:#50575e;font-size:24px;font-weight:600}._8617b3ae657b73d1__metricCardActive .e221ab1e8e2ba222__metricValue{color:var(--metric-color,#4285f4)}._67b3ad8966d011b9__tableWrapper{margin-top:24px}.ca892fdaf127246f__tableLoading{padding:24px;text-align:center}._2199b0268cc0f752__pageLink{word-break:break-all}");

// packages/dashboard/build-module/toolbar.mjs
	const STYLE_HASH_ATTRIBUTE = "data-wp-hash";
	/**
	* Returns the shared style runtime registry.
	*
	* The registry is stored on `globalThis` so separately bundled copies of this
	* package can coordinate through the same document and style maps.
	*
	* @return The shared runtime registry.
	*/
	function getRuntime() {
		const globalScope = globalThis;
		if (globalScope.__wpStyleRuntime) return globalScope.__wpStyleRuntime;
		globalScope.__wpStyleRuntime = {
			documents: /* @__PURE__ */ new Map(),
			styles: /* @__PURE__ */ new Map(),
			injectedStyles: /* @__PURE__ */ new WeakMap()
		};
		if (typeof document !== "undefined") registerDocument(document);
		return globalScope.__wpStyleRuntime;
	}
	/**
	* Checks whether a document already contains a style tag for a hash.
	*
	* @param targetDocument Document to inspect.
	* @param hash           Stable hash for the transformed CSS.
	*
	* @return Whether the style hash already exists in the document.
	*/
	function documentContainsStyleHash(targetDocument, hash) {
		if (!targetDocument.head) return false;
		for (const style of targetDocument.head.querySelectorAll(`style[${STYLE_HASH_ATTRIBUTE}]`)) if (style.getAttribute(STYLE_HASH_ATTRIBUTE) === hash) return true;
		return false;
	}
	/**
	* Injects a registered style into a document, unless that document already
	* contains a style tag for the same hash.
	*
	* @param targetDocument Document to inject the style into.
	* @param hash           Stable hash for the transformed CSS.
	* @param css            CSS text to inject.
	*/
	function injectStyle(targetDocument, hash, css) {
		if (!targetDocument.head) return;
		const runtime = getRuntime();
		let injectedStyles = runtime.injectedStyles.get(targetDocument);
		if (!injectedStyles) {
			injectedStyles = /* @__PURE__ */ new Set();
			runtime.injectedStyles.set(targetDocument, injectedStyles);
		}
		if (injectedStyles.has(hash)) return;
		if (documentContainsStyleHash(targetDocument, hash)) {
			injectedStyles.add(hash);
			return;
		}
		const style = targetDocument.createElement("style");
		style.setAttribute(STYLE_HASH_ATTRIBUTE, hash);
		style.appendChild(targetDocument.createTextNode(css));
		targetDocument.head.appendChild(style);
		injectedStyles.add(hash);
	}
	/**
	* Registers a document as a style injection target.
	*
	* Existing registered styles are replayed into the document immediately.
	* Documents are reference-counted so multiple providers can safely register the
	* same document without one cleanup removing it while another registration is
	* still active.
	*
	* @param targetDocument Document to receive registered styles.
	* @return Cleanup function that unregisters this document registration.
	*/
	function registerDocument(targetDocument) {
		const runtime = getRuntime();
		runtime.documents.set(targetDocument, (runtime.documents.get(targetDocument) ?? 0) + 1);
		for (const [hash, css] of runtime.styles) injectStyle(targetDocument, hash, css);
		return () => {
			const count = runtime.documents.get(targetDocument);
			if (count === void 0) return;
			if (count <= 1) {
				runtime.documents.delete(targetDocument);
				return;
			}
			runtime.documents.set(targetDocument, count - 1);
		};
	}
	/**
	* Registers a style and injects it into all registered documents.
	*
	* The hash is used as the deduplication key, so calling this repeatedly with
	* the same hash will not add duplicate style tags to a document.
	* Registered styles are retained for the lifetime of the page so they can be
	* replayed into documents that are registered later.
	*
	* @param hash Stable hash for the transformed CSS.
	* @param css  CSS text to inject.
	*/
	function registerStyle(hash, css) {
		const runtime = getRuntime();
		runtime.styles.set(hash, css);
		for (const targetDocument of runtime.documents.keys()) injectStyle(targetDocument, hash, css);
	}
	registerStyle("1330e2c039", ".a9aa2350b366438b__chart{margin-bottom:16px}._0fff33e3994ea4f9__toolbar{align-items:center;background-color:#fff;border:1px solid #dcdcde;border-radius:4px;display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;padding:12px 16px}._2866a0985a04fb24__popoverWrapper{position:relative}.e014ce5b81d060dc__dateWrapper{margin-left:auto;position:relative}.a5052cf3b51ff861__datePopoverContent{min-width:300px;padding:16px}.e74db058e192c84d__presetButtons{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px}._15aa4eaf0736527d__filterPopoverContent{display:flex;flex-direction:column;gap:12px;padding:16px;width:280px}._2a849ac362e25785__filterPopoverActions{display:flex;gap:8px;justify-content:flex-end}.c7b4fbddc97776f2__filterChip{align-items:center;background-color:#e8f0fe;border-radius:16px;color:#1967d2;display:inline-flex;font-size:12px;font-weight:500;gap:6px;padding:4px 10px}.b7b9a2884c5ee61a__filterChipRemove{background:transparent;border:none;color:#1967d2;cursor:pointer;font-weight:700;line-height:1;padding:0}.b7b9a2884c5ee61a__filterChipRemove:hover{color:#174ea6}._2f1ae2bb294436d5__metricsGrid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));margin-bottom:20px}._794554008548e6f8__metricCard{background-color:#f6f7f7;border:1px solid #dcdcde;border-radius:4px;border-top:4px solid transparent;color:#646970;cursor:pointer;padding:14px 16px;text-align:left;transition:background-color .15s ease,box-shadow .15s ease}._794554008548e6f8__metricCard:hover{background-color:#fff;box-shadow:0 1px 3px rgba(0,0,0,.08)}._8617b3ae657b73d1__metricCardActive{background-color:#fff;border-top-color:var(--metric-color,#4285f4);color:#1d2327}.cf567da476482b69__metricLabel{font-size:12px;font-weight:500;margin-bottom:6px}.e221ab1e8e2ba222__metricValue{color:#50575e;font-size:24px;font-weight:600}._8617b3ae657b73d1__metricCardActive .e221ab1e8e2ba222__metricValue{color:var(--metric-color,#4285f4)}._67b3ad8966d011b9__tableWrapper{margin-top:24px}.ca892fdaf127246f__tableLoading{padding:24px;text-align:center}._2199b0268cc0f752__pageLink{word-break:break-all}");
	const TEXT_OPERATORS = [
		{
			label: (0, _wordpress_i18n.__)("Contains", "search-console"),
			value: "contains"
		},
		{
			label: (0, _wordpress_i18n.__)("Does not contain", "search-console"),
			value: "notContains"
		},
		{
			label: (0, _wordpress_i18n.__)("Exactly matches", "search-console"),
			value: "equals"
		},
		{
			label: (0, _wordpress_i18n.__)("Does not equal", "search-console"),
			value: "notEquals"
		},
		{
			label: (0, _wordpress_i18n.__)("Matching regex", "search-console"),
			value: "includingRegex"
		},
		{
			label: (0, _wordpress_i18n.__)("Not matching regex", "search-console"),
			value: "excludingRegex"
		}
	];
	const FIXED_OPERATORS = [{
		label: (0, _wordpress_i18n.__)("Is", "search-console"),
		value: "equals"
	}, {
		label: (0, _wordpress_i18n.__)("Is not", "search-console"),
		value: "notEquals"
	}];

// packages/widget/build-module/widget.mjs
	function SearchAnalyticsWidget({ dashboardUrl }) {
		const defaultQuery = (0, _wordpress_element.useMemo)(() => {
			const end = /* @__PURE__ */ new Date();
			end.setDate(end.getDate() - 2);
			const start = /* @__PURE__ */ new Date();
			start.setDate(start.getDate() - 30);
			return {
				startDate: start.toISOString().split("T")[0],
				endDate: end.toISOString().split("T")[0],
				type: "web"
			};
		}, []);
		return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			className: "gsc-wp-dashboard-widget",
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SearchAnalyticsChart, { query: defaultQuery }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					marginTop: "12px",
					paddingTop: "10px",
					borderTop: "1px solid #dcdcde",
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					fontSize: "12px"
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: (0, _wordpress_i18n.__)("Last 28 days", "search-console") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
					href: dashboardUrl,
					children: (0, _wordpress_i18n.__)("View complete report →", "search-console")
				})]
			})]
		});
	}

// packages/widget/build-module/index.mjs
	function initWidget() {
		const container = document.getElementById("gsc-dashboard-widget-root");
		if (!container) return;
		(0, _wordpress_element.createRoot)(container).render(/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SearchAnalyticsWidget, { dashboardUrl: container.dataset.dashboardUrl || "" }));
	}
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initWidget);
	else initWidget();

exports.SearchAnalyticsWidget = SearchAnalyticsWidget;
Object.defineProperty(exports, '__esModule', { value: true });
(window.searchConsole ||= {}).widget = exports;
return exports;
})({}, window.wp.element, window.wp.i18n, window.wp.components, window.React, window.wp.apiFetch, window.ReactJSXRuntime);
//# sourceMappingURL=index.js.map