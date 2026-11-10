import React, { useState } from "react";
import { View as _View, Text as _Text, Platform } from "react-native";
import { COLORS } from "../../theme/colors";
import styles from "./AreaChart.styles";

export default function AreaChart({
  id = "area-gradient-default",
  data = [],
  height = 200,
  color = COLORS.primary,
  title,
  formatValue,
  badgeText,
}) {
  const [hoveredPoint, setHoveredPoint] = useState(null);

  if (!data || data.length === 0) {
    return (
      <_View style={styles.emptyContainer}>
        <_Text style={styles.emptyText}>No trend data recorded</_Text>
      </_View>
    );
  }

  const svgWidth = 600;
  const paddingLeft = 45;
  const paddingRight = 20;
  const paddingTop = 15;
  const paddingBottom = 30;

  const innerWidth = svgWidth - paddingLeft - paddingRight;
  const innerHeight = height - paddingTop - paddingBottom;

  const values = data.map((d) => Number(d.value) || 0);
  let maxVal = Math.max(...values, 0);
  if (maxVal === 0) maxVal = 1;

  // Compute (x, y) coordinates for each data point
  const points = data.map((d, idx) => {
    const x =
      data.length > 1
        ? paddingLeft + (idx / (data.length - 1)) * innerWidth
        : paddingLeft + innerWidth / 2;
    const val = Number(d.value) || 0;
    const y = paddingTop + innerHeight - (val / maxVal) * innerHeight;
    return { x, y, val, label: d.label };
  });

  // Construct SVG path for stroke and area fill
  const linePath = points.reduce((acc, pt, idx) => {
    return idx === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`;
  }, "");

  const firstPt = points[0];
  const lastPt = points[points.length - 1];
  const areaPath = `${linePath} L ${lastPt.x} ${paddingTop + innerHeight} L ${firstPt.x} ${paddingTop + innerHeight} Z`;

  const gradientId = id;

  return (
    <_View style={styles.container}>
      {(title || badgeText) && (
        <_View style={styles.headerRow}>
          {title ? <_Text style={styles.title}>{title}</_Text> : <_View />}
          {badgeText && <_Text style={styles.badgeText}>{badgeText}</_Text>}
        </_View>
      )}

      {Platform.OS === "web" ? (
        <_View style={styles.chartWrapper}>
          {React.createElement(
            "svg",
            {
              width: "100%",
              height: height,
              viewBox: `0 0 ${svgWidth} ${height}`,
              style: { display: "block" },
            },
            // Linear Gradient Definition
            React.createElement(
              "defs",
              null,
              React.createElement(
                "linearGradient",
                {
                  id: gradientId,
                  x1: "0",
                  y1: "0",
                  x2: "0",
                  y2: "1",
                },
                React.createElement("stop", {
                  offset: "0%",
                  stopColor: color,
                  stopOpacity: 0.35,
                }),
                React.createElement("stop", {
                  offset: "100%",
                  stopColor: color,
                  stopOpacity: 0.02,
                })
              )
            ),

            // Horizontal Grid Lines
            [0, 0.5, 1].map((pct, idx) => {
              const y = paddingTop + (1 - pct) * innerHeight;
              return React.createElement(
                "g",
                { key: `grid-${idx}` },
                React.createElement("line", {
                  x1: paddingLeft,
                  y1: y,
                  x2: paddingLeft + innerWidth,
                  y2: y,
                  stroke: COLORS.borderSubtle,
                  strokeDasharray: "3 3",
                }),
                React.createElement(
                  "text",
                  {
                    x: paddingLeft - 8,
                    y: y + 3,
                    fontSize: 10,
                    fill: COLORS.textMuted,
                    textAnchor: "end",
                  },
                  formatValue ? formatValue(Math.round(pct * maxVal)) : Math.round(pct * maxVal)
                )
              );
            }),

            // Gradient Filled Area
            React.createElement("path", {
              d: areaPath,
              fill: `url(#${gradientId})`,
            }),

            // Top Contour Stroke Line
            React.createElement("path", {
              d: linePath,
              fill: "none",
              stroke: color,
              strokeWidth: 2.5,
              strokeLinecap: "round",
              strokeLinejoin: "round",
            }),

            // Data Points & Hover Targets
            points.map((pt, idx) =>
              React.createElement(
                "g",
                { key: `pt-${idx}` },
                React.createElement("circle", {
                  cx: pt.x,
                  cy: pt.y,
                  r: hoveredPoint === idx ? 5 : 3.5,
                  fill: COLORS.surface,
                  stroke: color,
                  strokeWidth: 2,
                  cursor: "pointer",
                  onMouseEnter: () => setHoveredPoint(idx),
                  onMouseLeave: () => setHoveredPoint(null),
                }),
                // X-Axis Date / Label
                React.createElement(
                  "text",
                  {
                    x: pt.x,
                    y: height - 10,
                    fontSize: 10,
                    fill: COLORS.textSecondary,
                    textAnchor: "middle",
                  },
                  pt.label
                )
              )
            )
          )}
        </_View>
      ) : (
        <_View style={styles.chartWrapper} />
      )}

      {hoveredPoint !== null && points[hoveredPoint] && (
        <_View style={styles.hoverDetailCard}>
          <_Text style={styles.hoverLabel}>{points[hoveredPoint].label}:</_Text>
          <_Text style={styles.hoverValue}>
            {formatValue ? formatValue(points[hoveredPoint].val) : points[hoveredPoint].val}
          </_Text>
        </_View>
      )}
    </_View>
  );
}
