import { StyleSheet } from "react-native";
import { COLORS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";

export const styles = StyleSheet.create({
  badge: {
    borderRadius: 6,
    borderWidth: 1,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeSm: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeMd: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  text: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontWeight: "600",
    letterSpacing: 0.1,
  },
  textSm: {
    fontSize: 11,
    lineHeight: 14,
  },
  textMd: {
    fontSize: 12,
    lineHeight: 16,
  },
});

export const badgeVariants = {
  success: {
    container: {
      backgroundColor: COLORS.successBg,
      borderColor: COLORS.successBorder,
    },
    text: { color: COLORS.successText },
  },
  warning: {
    container: {
      backgroundColor: COLORS.warningBg,
      borderColor: COLORS.warningBorder,
    },
    text: { color: COLORS.warningText },
  },
  danger: {
    container: {
      backgroundColor: COLORS.dangerBg,
      borderColor: COLORS.dangerBorder,
    },
    text: { color: COLORS.dangerText },
  },
  critical: {
    container: {
      backgroundColor: COLORS.dangerBg,
      borderColor: COLORS.dangerBorder,
    },
    text: { color: COLORS.dangerText },
  },
  info: {
    container: {
      backgroundColor: COLORS.infoBg,
      borderColor: COLORS.infoBorder,
    },
    text: { color: COLORS.infoText },
  },
  primary: {
    container: {
      backgroundColor: COLORS.primaryLight,
      borderColor: COLORS.primaryBorder,
    },
    text: { color: COLORS.primary },
  },
  neutral: {
    container: {
      backgroundColor: COLORS.neutralStatusBg,
      borderColor: COLORS.neutralStatusBorder,
    },
    text: { color: COLORS.neutralStatus },
  },
};
