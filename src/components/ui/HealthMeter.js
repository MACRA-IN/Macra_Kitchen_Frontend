import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";

export default function HealthMeter({
  percentage = 100,
  label = "Stock Health",
  showLabel = true,
  height = 6,
  style,
}) {
  const clamped = Math.max(0, Math.min(100, percentage));

  const getMeterColor = () => {
    if (clamped >= 75) return COLORS.success;
    if (clamped >= 50) return COLORS.warning;
    return COLORS.critical;
  };

  const color = getMeterColor();

  return (
    <View style={[styles.container, style]}>
      {showLabel ? (
        <View style={styles.labelRow}>
          <Text style={styles.label}>{label}</Text>
          <Text style={[styles.percentage, { color }]}>{clamped}%</Text>
        </View>
      ) : null}
      <View style={[styles.track, { height }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${clamped}%`,
              backgroundColor: color,
              height,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  label: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  percentage: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 12,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  track: {
    backgroundColor: COLORS.borderSubtle,
    borderRadius: 4,
    overflow: "hidden",
    width: "100%",
  },
  fill: {
    borderRadius: 4,
  },
});
