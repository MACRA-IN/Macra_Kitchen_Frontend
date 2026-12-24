import React from "react";
import { View, Text } from "react-native";
import { useBreakpoint } from "../../theme/breakpoints";
import { styles, SHADOWS } from "./Card.styles";

export default function Card({
  children,
  title,
  subtitle,
  rightAction,
  style,
  headerStyle,
  contentStyle,
}) {
  const hasHeader = Boolean(title || subtitle || rightAction);
  const { isPhone } = useBreakpoint();

  return (
    <View style={[styles.card, SHADOWS.sm, style]}>
      {hasHeader ? (
        <View style={[styles.header, isPhone && styles.headerPhone, headerStyle]}>
          <View style={styles.titleArea}>
            {title ? <Text style={styles.title}>{title}</Text> : null}
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          {rightAction ? <View style={styles.actionArea}>{rightAction}</View> : null}
        </View>
      ) : null}
      <View style={[styles.content, isPhone && styles.contentPhone, contentStyle]}>{children}</View>
    </View>
  );
}
