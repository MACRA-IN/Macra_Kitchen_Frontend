import React from "react";
import {
  Pressable,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from "react-native";
import { COLORS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";
import Icon from "./Icon";

export default function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  iconLeft,
  iconRight,
  disabled = false,
  loading = false,
  style,
  textStyle,
}) {
  const getButtonStyles = ({ pressed, hovered }) => {
    let bg = COLORS.primary;
    let border = "transparent";

    switch (variant) {
      case "primary":
        bg = pressed
          ? COLORS.primaryActive
          : hovered
          ? COLORS.primaryHover
          : COLORS.primary;
        break;
      case "secondary":
        bg = pressed
          ? COLORS.surfaceHover
          : hovered
          ? COLORS.surfaceSubtle
          : COLORS.surface;
        border = COLORS.border;
        break;
      case "outline":
        bg = hovered ? COLORS.primaryLight : "transparent";
        border = COLORS.primary;
        break;
      case "ghost":
        bg = pressed
          ? COLORS.surfaceActive
          : hovered
          ? COLORS.surfaceHover
          : "transparent";
        break;
      case "danger":
        bg = pressed ? "#B91C1C" : COLORS.danger;
        break;
      default:
        bg = COLORS.primary;
    }

    if (disabled) {
      bg = COLORS.surfaceSubtle;
      border = COLORS.border;
    }

    return [
      styles.base,
      styles[size] || styles.md,
      { backgroundColor: bg, borderColor: border },
      hovered && !disabled && styles.btnHovered,
      pressed && !disabled && styles.btnPressed,
      style,
    ];
  };

  const getTextColor = () => {
    if (disabled) return COLORS.textMuted;
    if (variant === "secondary") return COLORS.textPrimary;
    if (variant === "ghost") return COLORS.textSecondary;
    if (variant === "outline") return COLORS.primary;
    return COLORS.textInverse;
  };

  const textColor = getTextColor();
  const iconSize = size === "sm" ? 14 : size === "lg" ? 18 : 16;

  return (
    <Pressable
      onPress={disabled || loading ? null : onPress}
      style={getButtonStyles}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={textColor}
          style={styles.spinner}
        />
      ) : (
        <View style={styles.contentRow}>
          {iconLeft ? (
            <Icon
              name={iconLeft}
              size={iconSize}
              color={textColor}
              style={styles.iconLeft}
            />
          ) : null}
          {title ? (
            <Text
              style={[
                styles.textBase,
                styles[`text_${size}`] || styles.text_md,
                { color: textColor },
                textStyle,
              ]}
            >
              {title}
            </Text>
          ) : null}
          {iconRight ? (
            <Icon
              name={iconRight}
              size={iconSize}
              color={textColor}
              style={styles.iconRight}
            />
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
