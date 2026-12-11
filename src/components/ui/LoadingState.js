import React from "react";
import { View } from "react-native";
import KitchenSkeleton from "./Skeleton";

export default function LoadingState({ message = "Loading...", variant = "dashboard", style }) {
  return (
    <View accessibilityLabel={message} style={style}>
      <KitchenSkeleton variant={variant} />
    </View>
  );
}
