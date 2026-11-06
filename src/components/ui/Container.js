import { View as _View, StyleSheet } from "react-native";

export default function Container({ children, maxWidth = 1200, style }) {
  return <_View style={[styles.container, { maxWidth }, style]}>{children}</_View>;
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignSelf: "center",
  },
});
