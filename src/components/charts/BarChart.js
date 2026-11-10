import React, { useState } from "react";
import { View as _View, Text as _Text, Platform } from "react-native";
import { COLORS } from "../../theme/colors";
import styles from "./BarChart.styles";

export default function BarChart({
  data = [],
  series = [{ key: "value", label: "Value", color: COLORS.primary }],
  height = 220,
  horizontal = false,
  formatValue,
  title,
}) {
  const [hoveredData, setHoveredData] = useState(null);

  if (!data || data.length === 0) {
    return (
      <_View style={styles.emptyContainer}>
        <_Text style={styles.emptyText}>No data available for chart</_Text>
      </_View>
    );
  }

  // Calculate maximum value across all series
  let maxValue = 0;
  data.forEach((d) => {
    series.forEach((s) => {
      const val = Number(d[s.key]) || 0;
      if (val > maxValue) maxValue = val;
    });
  });
  if (maxValue === 0) maxValue = 1;

  const paddingLeft = horizontal ? 120 : 40;
  const paddingRight = 20;
  const paddingTop = 15;
  const paddingBottom = horizontal ? 25 : 35;

  const svgWidth = 600;
  const innerWidth = svgWidth - paddingLeft - paddingRight;
  const innerHeight = height - paddingTop - paddingBottom;

  return (
    <_View style={styles.container}>
      {(title || series.length > 1) && (
        <_View style={styles.headerRow}>
          {title ? <_Text style={styles.title}>{title}</_Text> : <_View />}
          {series.length > 1 && (
            <_View style={styles.legend}>
              {series.map((s) => (
                <_View key={s.key} style={styles.legendItem}>
                  <_View style={[styles.legendDot, { backgroundColor: s.color }]} />
                  <_Text style={styles.legendText}>{s.label}</_Text>
                </_View>
              ))}
            </_View>
          )}
        </_View>
      )}

      {Platform.OS === "web" ? (
        <_View style={styles.chartSvgWrapper}>
          {React.createElement(
            "svg",
            {
              width: "100%",
              height: height,
              viewBox: `0 0 ${svgWidth} ${height}`,
              style: { display: "block" },
            },
            // Background Grid Lines
            [0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
              if (horizontal) {
                const x = paddingLeft + pct * innerWidth;
                return React.createElement(
                  "g",
                  { key: `grid-${idx}` },
                  React.createElement("line", {
                    x1: x,
                    y1: paddingTop,
                    x2: x,
                    y2: paddingTop + innerHeight,
                    stroke: COLORS.borderSubtle,
                    strokeDasharray: "3 3",
                  }),
                  React.createElement(
                    "text",
                    {
                      x,
                      y: height - 6,
                      fontSize: 10,
                      fill: COLORS.textMuted,
                      textAnchor: "middle",
                    },
                    formatValue
                      ? formatValue(Math.round(pct * maxValue))
                      : Math.round(pct * maxValue)
                  )
                );
              }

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
                  formatValue ? formatValue(Math.round(pct * maxValue)) : Math.round(pct * maxValue)
                )
              );
            }),

            // Bars Rendering
            data.map((item, itemIdx) => {
              const count = data.length;
              if (horizontal) {
                const slotHeight = innerHeight / count;
                const barSpacing = slotHeight * 0.2;
                const totalBarHeight = slotHeight - barSpacing;
                const singleBarHeight = totalBarHeight / series.length;
                const slotY = paddingTop + itemIdx * slotHeight + barSpacing / 2;

                return React.createElement(
                  "g",
                  { key: `item-${itemIdx}` },
                  // Y-Axis Label
                  React.createElement(
                    "text",
                    {
                      x: paddingLeft - 10,
                      y: slotY + totalBarHeight / 2 + 4,
                      fontSize: 11,
                      fontWeight: 500,
                      fill: COLORS.textPrimary,
                      textAnchor: "end",
                    },
                    item.label || item.itemName || `Item ${itemIdx + 1}`
                  ),
                  // Series Bars
                  series.map((s, sIdx) => {
                    const val = Number(item[s.key]) || 0;
                    const barW = Math.max(2, (val / maxValue) * innerWidth);
                    const barY = slotY + sIdx * singleBarHeight;

                    return React.createElement("rect", {
                      key: `bar-${itemIdx}-${s.key}`,
                      x: paddingLeft,
                      y: barY + 1,
                      width: barW,
                      height: Math.max(4, singleBarHeight - 2),
                      rx: 3,
                      fill: s.color,
                      cursor: "pointer",
                      onMouseEnter: () =>
                        setHoveredData({
                          label: item.label || item.itemName,
                          seriesName: s.label,
                          value: val,
                        }),
                      onMouseLeave: () => setHoveredData(null),
                      style: {
                        transition: "width 0.3s ease, opacity 0.2s ease",
                      },
                    });
                  })
                );
              }

              // Vertical Bars
              const slotWidth = innerWidth / count;
              const barSpacing = slotWidth * 0.25;
              const totalBarWidth = slotWidth - barSpacing;
              const singleBarWidth = totalBarWidth / series.length;
              const slotX = paddingLeft + itemIdx * slotWidth + barSpacing / 2;

              return React.createElement(
                "g",
                { key: `item-${itemIdx}` },
                // X-Axis Label
                React.createElement(
                  "text",
                  {
                    x: slotX + totalBarWidth / 2,
                    y: height - 10,
                    fontSize: 10,
                    fill: COLORS.textSecondary,
                    textAnchor: "middle",
                  },
                  item.label || item.itemCode || `I${itemIdx + 1}`
                ),
                // Series Bars
                series.map((s, sIdx) => {
                  const val = Number(item[s.key]) || 0;
                  const barH = Math.max(2, (val / maxValue) * innerHeight);
                  const barX = slotX + sIdx * singleBarWidth;
                  const barY = paddingTop + (innerHeight - barH);

                  return React.createElement("rect", {
                    key: `bar-${itemIdx}-${s.key}`,
                    x: barX + 1,
                    y: barY,
                    width: Math.max(4, singleBarWidth - 2),
                    height: barH,
                    rx: 3,
                    fill: s.color,
                    cursor: "pointer",
                    onMouseEnter: () =>
                      setHoveredData({
                        label: item.label || item.itemName,
                        seriesName: s.label,
                        value: val,
                      }),
                    onMouseLeave: () => setHoveredData(null),
                    style: {
                      transition: "height 0.3s ease, opacity 0.2s ease",
                    },
                  });
                })
              );
            })
          )}
        </_View>
      ) : (
        <_View style={styles.chartSvgWrapper} />
      )}

      {hoveredData && (
        <_View style={styles.tooltipCard}>
          <_Text style={styles.tooltipLabel}>
            {hoveredData.label} ({hoveredData.seriesName}):
          </_Text>
          <_Text style={styles.tooltipValue}>
            {formatValue ? formatValue(hoveredData.value) : hoveredData.value}
          </_Text>
        </_View>
      )}
    </_View>
  );
}
