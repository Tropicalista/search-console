"use strict";
// packages/dashboard/src/chart-options.ts
useMemo(() => {
	const series = {};
	const vAxes = {};
	activeMetrics.forEach((metric, index) => {
		const axisIndex = index === 0 ? 0 : 1;
		series[index] = {
			targetAxisIndex: axisIndex,
			color: metric.color
		};
		if (index < 2) vAxes[axisIndex] = {
			format: metric.format,
			direction: metric.key === "position" ? -1 : 1,
			minValue: metric.key === "position" ? 1 : 0,
			textStyle: {
				color: metric.color,
				fontSize: 11
			},
			gridlines: { color: axisIndex === 0 ? "#e0e0e0" : "transparent" }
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
			left: 65,
			right: 65,
			top: 20,
			bottom: 50
		},
		focusTarget: "category"
	};
}, [activeMetrics]);

//# sourceMappingURL=chart-options.cjs.map