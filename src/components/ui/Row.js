import { View as _View, StyleSheet } from "react-native";

export default function Row({
  children,
  gap = 8,
  align = "center",
  justify = "flex-start",
  wrap = false,
  style,
}) {
  const custom = {
    gap,
    alignItems: align,
    justifyContent: justify,
    flexWrap: wrap ? "wrap" : "nowrap",
  };

  return <_View style={[styles.row, custom, style]}>{children}</_View>;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
  },
});
