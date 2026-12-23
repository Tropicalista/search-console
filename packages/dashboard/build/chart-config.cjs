"use strict";
Object.defineProperties(exports, {
	__esModule: { value: true },
	[Symbol.toStringTag]: { value: "Module" }
});
// packages/dashboard/src/chart-config.ts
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
exports.METRICS = METRICS;
exports.buildChartData = buildChartData;
exports.buildChartOptions = buildChartOptions;
exports.calculateSummary = calculateSummary;

//# sourceMappingURL=chart-config.cjs.map