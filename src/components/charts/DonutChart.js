import React, { useState } from "react";
import { View as _View, Text as _Text, Pressable as _Pressable, Platform } from "react-native";
import { COLORS } from "../../theme/colors";
import styles from "./DonutChart.styles";

export const DEFAULT_PIE_COLORS = [
  COLORS.primary,
  COLORS.warning,
  COLORS.success,
  COLORS.blue400,
  COLORS.emerald500,
  COLORS.amber400,
  COLORS.critical,
  COLORS.slate600,
];

function polarToCartesian(cx, cy, r, angleInDegrees) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(angleInRadians),
    y: cy + r * Math.sin(angleInRadians),
  };
}

function describeDonutSlice(cx, cy, R, r, startAngle, endAngle) {
  const span = Math.min(359.99, Math.max(0.01, endAngle - startAngle));
  const actualEnd = startAngle + span;
  const outerStart = polarToCartesian(cx, cy, R, startAngle);
  const outerEnd = polarToCartesian(cx, cy, R, actualEnd);
  const innerStart = polarToCartesian(cx, cy, r, actualEnd);
  const innerEnd = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = span <= 180 ? 0 : 1;

  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${R} ${R} 0 ${largeArcFlag} 1 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerStart.x} ${innerStart.y}`,
    `A ${r} ${r} 0 ${largeArcFlag} 0 ${innerEnd.x} ${innerEnd.y}`,
    "Z",
  ].join(" ");
}

export default function DonutChart({
  data = [],
  size = 200,
  innerRadiusRatio = 0.65,
  centerLabel = "Total",
  centerValue,
  formatValue,
  showLegend = true,
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const validItems = (data || []).filter((d) => (Number(d.value) || 0) > 0);
  const total = validItems.reduce((acc, curr) => acc + (Number(curr.value) || 0), 0);

  if (total <= 0 || validItems.length === 0) {
    return (
      <_View style={styles.emptyContainer}>
        <_Text style={styles.emptyText}>No distribution data recorded</_Text>
      </_View>
    );
  }

  const R = size / 2;
  const r = R * innerRadiusRatio;
  const cx = R;
  const cy = R;

  let currentAngle = 0;
  const slices = validItems.map((item, index) => {
    const value = Number(item.value) || 0;
    const sliceAngle = (value / total) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sliceAngle;
    currentAngle = endAngle;

    const isHovered = hoveredIndex === index;
    const effectiveR = isHovered ? R : R - 4;
    const color = item.color || DEFAULT_PIE_COLORS[index % DEFAULT_PIE_COLORS.length];
    const path = describeDonutSlice(cx, cy, effectiveR, r, startAngle, endAngle);
    const percentage = Math.round((value / total) * 100);

    return {
      ...item,
      index,
      value,
      percentage,
      color,
      path,
      isHovered,
    };
  });

  const activeItem = hoveredIndex !== null ? slices[hoveredIndex] : null;
  const displayValue = activeItem
    ? formatValue
      ? formatValue(activeItem.value)
      : activeItem.value
    : centerValue !== undefined
      ? centerValue
      : formatValue
        ? formatValue(total)
        : total;

  const displayLabel = activeItem ? activeItem.label : centerLabel;

  return (
    <_View style={styles.container}>
      <_View style={[styles.chartWrapper, { width: size, height: size }]}>
        {Platform.OS === "web" ? (
          React.createElement(
            "svg",
            {
              width: size,
              height: size,
              viewBox: `0 0 ${size} ${size}`,
              style: { overflow: "visible" },
            },
            slices.map((slice) =>
              React.createElement("path", {
                key: slice.index,
                d: slice.path,
                fill: slice.color,
                opacity: hoveredIndex !== null && !slice.isHovered ? 0.45 : 1,
                cursor: "pointer",
                onMouseEnter: () => setHoveredIndex(slice.index),
                onMouseLeave: () => setHoveredIndex(null),
                style: {
                  transition: "opacity 0.2s ease, transform 0.2s ease",
                },
              })
            )
          )
        ) : (
          <_View style={[styles.chartWrapper, { width: size, height: size }]} />
        )}

        <_View style={styles.centerOverlay}>
          <_Text style={styles.centerValue} numberOfLines={1}>
            {displayValue}
          </_Text>
          <_Text style={styles.centerLabel} numberOfLines={1}>
            {displayLabel}
          </_Text>
        </_View>
      </_View>

      {showLegend && (
        <_View style={styles.legendContainer}>
          {slices.map((slice) => {
            const isHovered = hoveredIndex === slice.index;
            return (
              <_Pressable
                key={slice.index}
                style={[styles.legendItem, isHovered && styles.legendItemActive]}
                onPress={() => setHoveredIndex(isHovered ? null : slice.index)}
              >
                <_View style={[styles.legendDot, { backgroundColor: slice.color }]} />
                <_Text style={styles.legendLabel} numberOfLines={1}>
                  {slice.label}
                </_Text>
                <_Text style={styles.legendValue}>
                  {slice.percentage}% ({formatValue ? formatValue(slice.value) : slice.value})
                </_Text>
              </_Pressable>
            );
          })}
        </_View>
      )}
    </_View>
  );
}
