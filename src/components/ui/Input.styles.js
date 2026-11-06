import { StyleSheet, Platform } from "react-native";
import { COLORS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";

export const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  label: {
    ...TYPOGRAPHY.label,
    fontSize: 12,
    fontWeight: "500",
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  requiredStar: {
    color: COLORS.danger,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    fontFamily: TYPOGRAPHY.fontFamily,
    color: COLORS.textPrimary,
    minHeight: 38,
    outlineStyle: "none",
    ...(Platform.OS === "web" ? { outlineWidth: 0 } : {}),
  },
  inputFocused: {
    borderColor: COLORS.primary,
    borderWidth: 1.5,
  },
  inputError: {
    borderColor: COLORS.danger,
  },
  errorText: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.danger,
    marginTop: 4,
  },
  helperText: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
    marginTop: 4,
  },
});
