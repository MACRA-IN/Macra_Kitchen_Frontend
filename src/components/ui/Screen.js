import { View as _View, StyleSheet, ScrollView as _ScrollView } from "react-native";
import { COLORS } from "../../theme/colors";

export default function Screen({ children, scrollable = true, style, contentContainerStyle }) {
  if (scrollable) {
    return (
      <_ScrollView
        style={[styles.screen, style]}
        contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
        showsVerticalScrollIndicator={true}
      >
        {children}
      </_ScrollView>
    );
  }

  return <_View style={[styles.screen, style]}>{children}</_View>;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 48,
  },
});
