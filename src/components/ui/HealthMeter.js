import React from "react";
import { View, Text } from "react-native";
import { COLORS } from "../../theme/colors";
import { styles } from "./HealthMeter.styles";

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
