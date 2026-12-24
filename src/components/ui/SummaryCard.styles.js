import { StyleSheet } from "react-native";
import { COLORS, SHADOWS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";
import { LAYOUT } from "../../theme/layout";

export const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...LAYOUT.kpiItem,
    justifyContent: "space-between",
    cursor: "pointer",
  },
  cardPhone: {
    padding: 14,
  },
  cardHovered: {
    borderColor: COLORS.primaryBorder,
    backgroundColor: COLORS.surface,
    ...SHADOWS.md,
  },
  cardPressed: {
    backgroundColor: COLORS.surfaceHover,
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
    fontWeight: "500",
    color: COLORS.textSecondary,
    flex: 1,
    letterSpacing: 0,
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
    flexWrap: "wrap",
    gap: 6,
    marginVertical: 4,
  },
  value: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 28,
    fontWeight: "600",
    color: COLORS.textPrimary,
    letterSpacing: -0.2,
    fontVariant: ["tabular-nums"],
  },
  valuePhone: {
    fontSize: 22,
  },
  detail: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
  },
});

export const summaryCardSemanticStatus = {
  warning: {
    iconColor: COLORS.warning,
    iconBg: COLORS.warningBg,
    badgeVariant: "warning",
    valueColor: COLORS.textPrimary,
  },
  danger: {
    iconColor: COLORS.critical,
    iconBg: COLORS.dangerBg,
    badgeVariant: "danger",
    valueColor: COLORS.textPrimary,
  },
  critical: {
    iconColor: COLORS.critical,
    iconBg: COLORS.dangerBg,
    badgeVariant: "danger",
    valueColor: COLORS.textPrimary,
  },
  success: {
    iconColor: COLORS.success,
    iconBg: COLORS.successBg,
    badgeVariant: "success",
    valueColor: COLORS.textPrimary,
  },
  primary: {
    iconColor: COLORS.primary,
    iconBg: COLORS.primaryLight,
    badgeVariant: "primary",
    valueColor: COLORS.textPrimary,
  },
  neutral: {
    iconColor: COLORS.textSecondary,
    iconBg: COLORS.surfaceHover,
    badgeVariant: "neutral",
    valueColor: COLORS.textPrimary,
  },
  default: {
    iconColor: COLORS.textSecondary,
    iconBg: COLORS.surfaceHover,
    badgeVariant: "neutral",
    valueColor: COLORS.textPrimary,
  },
};

export { SHADOWS };
