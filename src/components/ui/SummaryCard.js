import React from "react";
import { View, Text, Pressable } from "react-native";
import { useBreakpoint } from "../../theme/breakpoints";
import Icon from "./Icon";
import Badge from "./Badge";
import { styles, summaryCardSemanticStatus, SHADOWS } from "./SummaryCard.styles";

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

  const { isPhone } = useBreakpoint();
  const config = summaryCardSemanticStatus[effectiveStatus] || summaryCardSemanticStatus.default;

  return (
    <Pressable
      onPress={onPress}
      style={({ hovered, pressed }) => [
        styles.card,
        isPhone && styles.cardPhone,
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
        <Text style={[styles.value, isPhone && styles.valuePhone, { color: config.valueColor }]}>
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
