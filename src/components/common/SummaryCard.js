import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { COLORS, SHADOWS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";
import Icon from "./Icon";
import Badge from "./Badge";

/**
 * Enterprise SummaryCard / MetricCard Component
 * Displays key operational metrics with title, value, subtitle, icon, and semantic badge.
 * Supports both property conventions (title/subtitle/status & label/detail/urgency).
 */
export default function SummaryCard({
  title,
  label,
  value,
  subtitle,
  detail,
  badgeText,
  badge,
  status,
  urgency = "default", // default | primary | warning | danger | success | neutral
  icon,
  onPress,
  style,
}) {
  const cardTitle = title || label || "";
  const cardSubtitle = subtitle || detail || "";
  const cardBadge = badgeText || badge || null;
  const effectiveStatus = (status || urgency || "default").toLowerCase();

  const getSemanticConfig = () => {
    switch (effectiveStatus) {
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
      case "primary":
        return {
          iconColor: COLORS.primary,
          iconBg: COLORS.primaryLight,
          badgeVariant: "primary",
          valueColor: COLORS.textPrimary,
        };
      case "neutral":
      default:
        return {
          iconColor: "#64748B",
          iconBg: "#F1F5F9",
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
        <Text style={styles.label} numberOfLines={1}>
          {cardTitle}
        </Text>
        {icon ? (
          <View style={[styles.iconWrapper, { backgroundColor: config.iconBg }]}>
            <Icon name={icon} size={16} color={config.iconColor} strokeWidth={2} />
          </View>
        ) : null}
      </View>

      <View style={styles.valueRow}>
        <Text style={[styles.value, { color: config.valueColor }]}>
          {value !== undefined && value !== null ? value : "—"}
        </Text>
        {cardBadge ? (
          <Badge variant={config.badgeVariant} size="sm">
            {cardBadge}
          </Badge>
        ) : null}
      </View>

      {cardSubtitle ? (
        <Text style={styles.detail} numberOfLines={1}>
          {cardSubtitle}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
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
    transform: [{ translateY: -2 }],
    ...SHADOWS.md,
  },
  cardPressed: {
    backgroundColor: COLORS.surfaceHover,
    transform: [{ translateY: 0 }],
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
    gap: 8,
  },
  label: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
    flex: 1,
    letterSpacing: 0.1,
  },
  iconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginVertical: 4,
  },
  value: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 26,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.5,
  },
  detail: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 4,
  },
});
