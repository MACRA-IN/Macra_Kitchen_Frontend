/**
 * Macra sign-in design tokens (shared with Macra Admin's --auth-* CSS variables).
 *
 * Brand pink #FF2B85 is used for accents and large text. White text on it is below WCAG AA
 * for 15px labels, so filled buttons and small pink text use the darker accessible pink.
 */
export const AUTH_COLORS = {
  // Brand
  brand: "#FF2B85",
  brandHover: "#E91E73",
  brandPressed: "#D81B60",
  // Accessible pinks: filled buttons (white text >= 4.5:1) and small pink text on white.
  action: "#D81B60",
  actionHover: "#C2185B",
  actionPressed: "#AD1457",
  petal: "#FFCAE4",
  blush: "#FFF2F7",
  pinkSurface: "#FFF0F5",
  snow: "#FFFBFC",
  white: "#FFFFFF",
  cardBorder: "#F1E5EB",

  // Neutrals
  text: "#18181B",
  textSecondary: "#71717A",
  textOnBlush: "#6B6B74", // #71717A is 4.4:1 on blush; this is 4.85:1 (AA)
  textMuted: "#A1A1AA",
  placeholder: "#9CA3AF",
  border: "#E4E4E7",
  countryCodeBg: "#F4F4F5",
  divider: "#EDEDEF",

  // Functional
  success: "#16A34A",
  error: "#DC2626",
  errorBg: "#FEF2F2",
  warning: "#D97706",
  info: "#2563EB",
  disabledBg: "#F4F4F5",
  disabledText: "#A1A1AA",
};

export const AUTH_FONT =
  "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export const AUTH_TYPE = {
  brandHeadline: { fontSize: 44, lineHeight: 52, fontWeight: "700", letterSpacing: -0.8 },
  brandHeadlineTablet: { fontSize: 36, lineHeight: 44, fontWeight: "700", letterSpacing: -0.6 },
  heading: { fontSize: 30, lineHeight: 38, fontWeight: "600", letterSpacing: -0.4 },
  headingMobile: { fontSize: 26, lineHeight: 34, fontWeight: "600", letterSpacing: -0.3 },
  body: { fontSize: 15, lineHeight: 22, fontWeight: "400" },
  bodyLarge: { fontSize: 17, lineHeight: 26, fontWeight: "400" },
  label: { fontSize: 14, lineHeight: 20, fontWeight: "500" },
  input: { fontSize: 16, lineHeight: 22, fontWeight: "400" },
  button: { fontSize: 15, lineHeight: 20, fontWeight: "600" },
  helper: { fontSize: 13, lineHeight: 18, fontWeight: "400" },
  footer: { fontSize: 12, lineHeight: 16, fontWeight: "400" },
};
