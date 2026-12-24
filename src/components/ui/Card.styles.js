import { StyleSheet } from "react-native";
import { COLORS, SHADOWS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";

export const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
    marginBottom: 16,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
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
    fontSize: 15,
    fontWeight: "600",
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
    padding: 20,
  },
  // Phones: less inset so card content keeps its width.
  headerPhone: {
    paddingHorizontal: 14,
  },
  contentPhone: {
    padding: 14,
  },
});

export { SHADOWS };
