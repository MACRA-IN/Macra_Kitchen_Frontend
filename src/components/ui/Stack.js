import { View as _View, StyleSheet } from "react-native";

export default function Stack({ children, gap = 8, align, justify, style }) {
  const custom = {};
  if (gap !== undefined) custom.gap = gap;
  if (align) custom.alignItems = align;
  if (justify) custom.justifyContent = justify;

  return <_View style={[styles.stack, custom, style]}>{children}</_View>;
}

const styles = StyleSheet.create({
  stack: {
    flexDirection: "column",
  },
});
