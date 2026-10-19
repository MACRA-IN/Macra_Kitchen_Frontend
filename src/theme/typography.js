import { Platform } from "react-native";
import { COLORS } from "./colors";

/**
 * Enterprise SaaS Typography Tokens
 * Clean, restrained, legible type scale with clear font weights.
 */

const FONT_FAMILY = Platform.select({
  web: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  ios: "System",
  android: "Roboto",
  default: "System",
});

export const TYPOGRAPHY = {
  fontFamily: FONT_FAMILY,

  weights: {
    regular: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
  },

  // Consistent Type Scale
  pageTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 20,
    fontWeight: "700",
    lineHeight: 26,
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  sectionTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 22,
    color: COLORS.textPrimary,
    letterSpacing: -0.2,
  },
  cardTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
    color: COLORS.textPrimary,
  },
  metricValue: {
    fontFamily: FONT_FAMILY,
    fontSize: 26,
    fontWeight: "700",
    lineHeight: 32,
    color: COLORS.textPrimary,
    fontVariant: ["tabular-nums"],
    letterSpacing: -0.5,
  },
  body: {
    fontFamily: FONT_FAMILY,
    fontSize: 13,
    fontWeight: "400",
    lineHeight: 18,
    color: COLORS.textPrimary,
  },
  bodySecondary: {
    fontFamily: FONT_FAMILY,
    fontSize: 13,
    fontWeight: "400",
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  label: {
    fontFamily: FONT_FAMILY,
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 16,
    color: COLORS.textSecondary,
  },
  caption: {
    fontFamily: FONT_FAMILY,
    fontSize: 11,
    fontWeight: "500",
    lineHeight: 14,
    color: COLORS.textMuted,
  },
  badge: {
    fontFamily: FONT_FAMILY,
    fontSize: 11,
    fontWeight: "600",
    lineHeight: 14,
  },
};
