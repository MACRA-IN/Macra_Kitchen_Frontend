import { StyleSheet } from "react-native";
import { COLORS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";

export const styles = StyleSheet.create({
  base: {
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    cursor: "pointer",
  },
  btnHovered: {},
  btnPressed: {
    transform: [{ scale: 0.98 }],
  },
  sm: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 44,
  },
  md: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 44,
  },
  lg: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    minHeight: 48,
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  textBase: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontWeight: "500",
    letterSpacing: 0,
  },
  text_sm: {
    fontSize: 12,
    lineHeight: 16,
  },
  text_md: {
    fontSize: 13,
    lineHeight: 18,
  },
  text_lg: {
    fontSize: 14,
    lineHeight: 20,
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
  spinner: {
    marginVertical: 1,
  },
});

export const buttonVariants = {
  primary: {
    base: COLORS.primary,
    hover: COLORS.primaryHover,
    active: COLORS.primaryActive,
    border: "transparent",
    textColor: COLORS.textInverse,
  },
  secondary: {
    base: COLORS.surface,
    hover: COLORS.surfaceSubtle,
    active: COLORS.surfaceHover,
    border: COLORS.border,
    textColor: COLORS.textPrimary,
  },
  outline: {
    base: "transparent",
    hover: COLORS.primaryLight,
    active: COLORS.primaryLight,
    border: COLORS.primary,
    textColor: COLORS.primary,
  },
  ghost: {
    base: "transparent",
    hover: COLORS.surfaceHover,
    active: COLORS.surfaceActive,
    border: "transparent",
    textColor: COLORS.textSecondary,
  },
  danger: {
    base: COLORS.danger,
    hover: COLORS.danger,
    active: "#B91C1C",
    border: "transparent",
    textColor: COLORS.textInverse,
  },
};
