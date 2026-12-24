import React from "react";
import { Pressable, Text, ActivityIndicator, View } from "react-native";
import { COLORS } from "../../theme/colors";
import Icon from "./Icon";
import { styles, buttonVariants } from "./Button.styles";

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
  accessibilityLabel,
}) {
  const v = buttonVariants[variant] || buttonVariants.primary;

  const getButtonStyles = ({ pressed, hovered }) => {
    let bg = v.base;
    let border = v.border;

    if (pressed) {
      bg = v.active;
    } else if (hovered) {
      bg = v.hover;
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

  const textColor = disabled ? COLORS.textMuted : v.textColor;
  const iconSize = size === "sm" ? 14 : size === "lg" ? 18 : 16;

  return (
    <Pressable
      onPress={disabled || loading ? null : onPress}
      style={getButtonStyles}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || (typeof title === "string" ? title : undefined)}
      accessibilityState={{ disabled: disabled || loading }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} style={styles.spinner} />
      ) : (
        <View style={styles.contentRow}>
          {iconLeft ? (
            <Icon
              name={iconLeft}
              size={iconSize}
              color={textColor}
              style={title ? styles.iconLeft : null}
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
            <Icon name={iconRight} size={iconSize} color={textColor} style={styles.iconRight} />
          ) : null}
        </View>
      )}
    </Pressable>
  );
}
