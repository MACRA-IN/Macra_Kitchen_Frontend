import React from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { COLORS } from "../../theme/colors";
import { styles } from "./LoadingState.styles";

export default function LoadingState({ message = "Loading operational metrics...", style }) {
  return (
    <View style={[styles.container, style]}>
      <ActivityIndicator size="small" color={COLORS.primary} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}
