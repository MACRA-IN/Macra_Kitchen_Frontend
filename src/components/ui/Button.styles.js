import { StyleSheet } from "react-native";
import { COLORS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";

export const styles = StyleSheet.create({
  base: {
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    cursor: "pointer",
  },
  btnHovered: {
    transform: [{ translateY: -1 }],
  },
  btnPressed: {
    transform: [{ scale: 0.98 }],
  },
  sm: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    minHeight: 30,
  },
  md: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 36,
  },
  lg: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    minHeight: 42,
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  textBase: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontWeight: "500",
    letterSpacing: 0.1,
  },
  text_sm: {
    fontSize: 12,
  },
  text_md: {
    fontSize: 13,
  },
  text_lg: {
    fontSize: 14,
  },
  iconLeft: {
    marginRight: 6,
  },
  iconRight: {
    marginLeft: 6,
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
