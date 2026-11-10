import React from "react";
import { View as _View, Text as _Text, Platform } from "react-native";
import { COLORS } from "../../theme/colors";
import styles from "./GaugeChart.styles";

function polarToCartesian(cx, cy, r, angleInDegrees) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(angleInRadians),
    y: cy + r * Math.sin(angleInRadians),
  };
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

export default function GaugeChart({
  value = 100,
  min = 0,
  max = 100,
  size = 150,
  strokeWidth = 12,
  label = "Health Score",
  tier,
}) {
  const clamped = Math.max(min, Math.min(max, Number(value) || 0));
  const percentage = (clamped - min) / (max - min);

  // 240 degree sweep from -120 to +120
  const startAngle = -120;
  const totalSweep = 240;
  const endAngle = startAngle + totalSweep;
  const progressEndAngle = startAngle + percentage * totalSweep;

  const R = size / 2;
  const r = R - strokeWidth;
  const cx = R;
  const cy = R;

  // Track arc and value arc
  const trackPath = describeArc(cx, cy, r, startAngle, endAngle);
  const valuePath = percentage > 0.01 ? describeArc(cx, cy, r, startAngle, progressEndAngle) : null;

  // Determine operational color zone
  let gaugeColor = COLORS.success;
  let defaultTier = "OPTIMAL";
  if (clamped < 70) {
    gaugeColor = COLORS.critical;
    defaultTier = "CRITICAL";
  } else if (clamped < 85) {
    gaugeColor = COLORS.warning;
    defaultTier = "MONITORED";
  }

  const effectiveTier = tier || defaultTier;

  return (
    <_View style={styles.container}>
      <_View style={[styles.gaugeWrapper, { width: size, height: size * 0.85 }]}>
        {Platform.OS === "web" ? (
          React.createElement(
            "svg",
            {
              width: size,
              height: size * 0.85,
              viewBox: `0 0 ${size} ${size * 0.85}`,
              style: { overflow: "visible" },
            },
            // Background Track Arc
            React.createElement("path", {
              d: trackPath,
              fill: "none",
              stroke: COLORS.borderSubtle,
              strokeWidth: strokeWidth,
              strokeLinecap: "round",
            }),
            // Progress Arc
            valuePath
              ? React.createElement("path", {
                  d: valuePath,
                  fill: "none",
                  stroke: gaugeColor,
                  strokeWidth: strokeWidth,
                  strokeLinecap: "round",
                  style: {
                    transition: "stroke-dasharray 0.5s ease",
                  },
                })
              : null
          )
        ) : (
          <_View style={[styles.gaugeWrapper, { width: size, height: size * 0.85 }]} />
        )}

        <_View style={styles.centerOverlay}>
          <_Text style={styles.scoreText}>{clamped}%</_Text>
          <_Text style={styles.labelText}>{label}</_Text>
          <_View style={styles.tierBadge}>
            <_Text style={[styles.tierText, { color: gaugeColor }]}>{effectiveTier}</_Text>
          </_View>
        </_View>
      </_View>
    </_View>
  );
}
