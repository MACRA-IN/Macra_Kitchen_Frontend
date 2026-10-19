import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";

/**
 * Enterprise StatusBadge Component
 * Clean, restrained pill badges with clear semantic states.
 */
export default function Badge({
  children,
  variant = "neutral",
  size = "md",
  style,
  textStyle,
}) {
  const getBadgeStyle = () => {
    switch (variant) {
      case "success":
        return {
          backgroundColor: COLORS.successBg,
          borderColor: COLORS.successBorder,
        };
      case "warning":
        return {
          backgroundColor: COLORS.warningBg,
          borderColor: COLORS.warningBorder,
        };
      case "danger":
      case "critical":
        return {
          backgroundColor: COLORS.dangerBg,
          borderColor: COLORS.dangerBorder,
        };
      case "info":
        return {
          backgroundColor: COLORS.infoBg,
          borderColor: COLORS.infoBorder,
        };
      case "primary":
        return {
          backgroundColor: COLORS.primaryLight,
          borderColor: COLORS.primaryBorder,
        };
      default:
        return {
          backgroundColor: COLORS.neutralStatusBg,
          borderColor: COLORS.neutralStatusBorder,
        };
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case "success":
        return { color: COLORS.successText };
      case "warning":
        return { color: COLORS.warningText };
      case "danger":
      case "critical":
        return { color: COLORS.dangerText };
      case "info":
        return { color: COLORS.infoText };
      case "primary":
        return { color: COLORS.primary };
      default:
        return { color: COLORS.neutralStatus };
    }
  };

  const isSmall = size === "sm";

  return (
    <View
      style={[
        styles.badge,
        getBadgeStyle(),
        isSmall ? styles.badgeSm : styles.badgeMd,
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          getTextStyle(),
          isSmall ? styles.textSm : styles.textMd,
          textStyle,
        ]}
      >
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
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
