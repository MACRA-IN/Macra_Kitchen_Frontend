import React from "react";
import { View, Text } from "react-native";
import { styles, badgeVariants } from "./Badge.styles";

/**
 * Enterprise StatusBadge Component
 * Clean, restrained pill badges with clear semantic states.
 */
export default function Badge({
  children,
  label,
  variant = "neutral",
  size = "md",
  style,
  textStyle,
}) {
  const content = children ?? label;
  const selectedVariant = badgeVariants[variant] || badgeVariants.neutral;
  const isSmall = size === "sm";

  return (
    <View
      style={[
        styles.badge,
        selectedVariant.container,
        isSmall ? styles.badgeSm : styles.badgeMd,
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          selectedVariant.text,
          isSmall ? styles.textSm : styles.textMd,
          textStyle,
        ]}
      >
        {content}
      </Text>
    </View>
  );
}
