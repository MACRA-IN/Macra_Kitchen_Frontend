import { StyleSheet } from "react-native";
import { TYPOGRAPHY } from "../../theme/typography";
import { COLORS } from "../../theme/colors";

export const styles = StyleSheet.create({
  base: {
    fontFamily: TYPOGRAPHY.fontFamily,
    color: COLORS.textPrimary,
  },
  h1: TYPOGRAPHY.h1,
  h2: TYPOGRAPHY.h2,
  h3: TYPOGRAPHY.h3,
  h4: TYPOGRAPHY.h4,
  h5: TYPOGRAPHY.h5,
  h6: TYPOGRAPHY.h6,
  title: TYPOGRAPHY.title,
  subtitle: TYPOGRAPHY.subtitle,
  pageTitle: TYPOGRAPHY.pageTitle,
  sectionTitle: TYPOGRAPHY.sectionTitle,
  cardTitle: TYPOGRAPHY.cardTitle,
  body: TYPOGRAPHY.body,
  bodySmall: TYPOGRAPHY.bodySmall,
  caption: TYPOGRAPHY.caption,
  label: TYPOGRAPHY.label,
  button: TYPOGRAPHY.button,
  code: TYPOGRAPHY.code,
});
