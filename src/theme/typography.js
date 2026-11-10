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

  fonts: {
    regular: FONT_FAMILY,
    medium: FONT_FAMILY,
    semibold: FONT_FAMILY,
    bold: FONT_FAMILY,
  },

  weights: {
    regular: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
  },

  // Font family mappings (compatible with screens referencing TYPOGRAPHY.fonts.*)
  fonts: {
    regular: FONT_FAMILY,
    medium: FONT_FAMILY,
    semibold: FONT_FAMILY,
    bold: FONT_FAMILY,
  },

  // Headings
  h1: {
    fontFamily: FONT_FAMILY,
    fontSize: 24,
    fontWeight: "600",
    lineHeight: 30,
    color: COLORS.textPrimary,
    letterSpacing: -0.2,
  },
  h2: {
    fontFamily: FONT_FAMILY,
    fontSize: 20,
    fontWeight: "600",
    lineHeight: 26,
    color: COLORS.textPrimary,
    letterSpacing: -0.1,
  },
  h3: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 22,
    color: COLORS.textPrimary,
  },
  h4: {
    fontFamily: FONT_FAMILY,
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 20,
    color: COLORS.textPrimary,
  },
  h5: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 18,
    color: COLORS.textPrimary,
  },
  h6: {
    fontFamily: FONT_FAMILY,
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 16,
    color: COLORS.textPrimary,
  },
  title: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    fontWeight: "600",
    lineHeight: 24,
    color: COLORS.textPrimary,
    letterSpacing: -0.1,
  },
  subtitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    fontWeight: "400",
    lineHeight: 20,
    color: COLORS.textSecondary,
  },
  button: {
    fontFamily: FONT_FAMILY,
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 18,
  },
  buttonSmall: {
    fontFamily: FONT_FAMILY,
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 16,
  },
  fontSizes: {
    xs: 10,
    sm: 11,
    md: 12,
    base: 13,
    lg: 14,
    xl: 15,
    xxl: 16,
    "2xl": 20,
    "3xl": 24,
    "4xl": 26,
    "5xl": 32,
  },
  lineHeights: {
    xs: 13,
    sm: 14,
    md: 16,
    base: 18,
    lg: 20,
    xl: 22,
    xxl: 26,
    "3xl": 30,
    "4xl": 32,
  },
  subheading: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
    color: COLORS.textSecondary,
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
  bodySmall: {
    fontFamily: FONT_FAMILY,
    fontSize: 12,
    fontWeight: "400",
    lineHeight: 16,
    color: COLORS.textPrimary,
  },
  bodyMedium: {
    fontFamily: FONT_FAMILY,
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 18,
    color: COLORS.textPrimary,
  },
  labelSmall: {
    fontFamily: FONT_FAMILY,
    fontSize: 11,
    fontWeight: "500",
    lineHeight: 14,
    color: COLORS.textSecondary,
  },
  captionSmall: {
    fontFamily: FONT_FAMILY,
    fontSize: 10,
    fontWeight: "400",
    lineHeight: 13,
    color: COLORS.textMuted,
  },
  captionMedium: {
    fontFamily: FONT_FAMILY,
    fontSize: 11,
    fontWeight: "500",
    lineHeight: 15,
    color: COLORS.textSecondary,
  },
  code: {
    fontFamily: Platform.select({
      web: "monospace",
      ios: "Menlo",
      android: "monospace",
      default: "monospace",
    }),
    fontSize: 12,
    fontWeight: "400",
    color: COLORS.textPrimary,
  },
};
