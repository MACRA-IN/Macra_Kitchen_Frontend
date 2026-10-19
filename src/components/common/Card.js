import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS, SHADOWS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";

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

  return (
    <View style={[styles.card, SHADOWS.sm, style]}>
      {hasHeader ? (
        <View style={[styles.header, headerStyle]}>
          <View style={styles.titleArea}>
            {title ? <Text style={styles.title}>{title}</Text> : null}
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          {rightAction ? (
            <View style={styles.actionArea}>{rightAction}</View>
          ) : null}
        </View>
      ) : null}
      <View style={[styles.content, contentStyle]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
    marginBottom: 16,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.surface,
  },
  titleArea: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    ...TYPOGRAPHY.sectionTitle,
    fontSize: 14,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
  },
  actionArea: {
    flexDirection: "row",
    alignItems: "center",
  },
  content: {
    padding: 16,
  },
});
