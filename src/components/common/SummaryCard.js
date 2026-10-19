import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { COLORS, SHADOWS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";
import Icon from "./Icon";
import Badge from "./Badge";

/**
 * Enterprise MetricCard Component
 * Refined white card with neutral icon container, clear tabular numbers,
 * consistent padding, and restrained semantic badges.
 */
export default function SummaryCard({
  label,
  value,
  detail,
  badgeText,
  urgency = "default", // default | warning | danger | success
  icon,
  onPress,
  style,
}) {
  const getSemanticConfig = () => {
    switch (urgency) {
      case "warning":
        return {
          iconColor: COLORS.warning,
          iconBg: COLORS.warningBg,
          badgeVariant: "warning",
          valueColor: COLORS.textPrimary,
        };
      case "danger":
      case "critical":
        return {
          iconColor: COLORS.critical,
          iconBg: COLORS.dangerBg,
          badgeVariant: "danger",
          valueColor: COLORS.textPrimary,
        };
      case "success":
        return {
          iconColor: COLORS.success,
          iconBg: COLORS.successBg,
          badgeVariant: "success",
          valueColor: COLORS.textPrimary,
        };
      default:
        return {
          iconColor: COLORS.primary,
          iconBg: COLORS.primaryLight,
          badgeVariant: "neutral",
          valueColor: COLORS.textPrimary,
        };
    }
  };

  const config = getSemanticConfig();

  return (
    <Pressable
      onPress={onPress}
      style={({ hovered, pressed }) => [
        styles.card,
        SHADOWS.sm,
        hovered && styles.cardHovered,
        pressed && styles.cardPressed,
        style,
      ]}
      accessibilityRole="summary"
    >
      <View style={styles.topRow}>
        <Text style={styles.label}>{label}</Text>
        {icon ? (
          <View style={[styles.iconWrapper, { backgroundColor: config.iconBg }]}>
            <Icon name={icon} size={16} color={config.iconColor} strokeWidth={2} />
          </View>
        ) : null}
      </View>

      <View style={styles.valueRow}>
        <Text style={[styles.value, { color: config.valueColor }]}>
          {value}
        </Text>
        {badgeText ? (
          <Badge variant={config.badgeVariant} size="sm">
            {badgeText}
          </Badge>
        ) : null}
      </View>

      {detail ? <Text style={styles.detail} numberOfLines={1}>{detail}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    flex: 1,
    minWidth: 200,
    justifyContent: "space-between",
    cursor: "pointer",
  },
  cardHovered: {
    borderColor: "#93C5FD",
    backgroundColor: "#FFFFFF",
    transform: [{ translateY: -3 }],
    ...SHADOWS.md,
  },
  cardPressed: {
    backgroundColor: COLORS.surfaceHover,
    transform: [{ translateY: -1 }],
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  label: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  iconWrapper: {
    width: 28,
    height: 28,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginVertical: 2,
  },
  value: {
    ...TYPOGRAPHY.metricValue,
  },
  detail: {
    ...TYPOGRAPHY.caption,
    marginTop: 4,
  },
});
