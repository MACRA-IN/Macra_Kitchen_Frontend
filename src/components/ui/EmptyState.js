import React from "react";
import { View, Text } from "react-native";
import { COLORS } from "../../theme/colors";
import Icon from "./Icon";
import Button from "./Button";
import { styles } from "./EmptyState.styles";

export default function EmptyState({
  title = "No Data Available",
  subtitle = "There are no records matching your criteria.",
  icon = "archive",
  actionTitle,
  onAction,
  style,
}) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.iconCircle}>
        <Icon name={icon} size={22} color={COLORS.textSecondary} strokeWidth={1.75} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      {actionTitle && onAction ? (
        <Button
          title={actionTitle}
          onPress={onAction}
          variant="secondary"
          size="sm"
          style={styles.actionBtn}
        />
      ) : null}
    </View>
  );
}
