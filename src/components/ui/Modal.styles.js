import { Platform, StyleSheet } from "react-native";
import { COLORS, SHADOWS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";

export const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: COLORS.overlayModal,
    backdropFilter: "blur(6px)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  // Phones: bottom sheet that uses the full width and nearly all of the visible height.
  overlayPhone: {
    justifyContent: "flex-end",
    padding: 0,
    paddingTop: 24,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  dialog: {
    width: "100%",
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
    maxHeight: "92%",
  },
  dialogPhone: {
    maxHeight: "100%",
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderBottomWidth: 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  titleArea: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    ...TYPOGRAPHY.sectionTitle,
    fontSize: 16,
    fontWeight: "600",
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
    color: COLORS.textSecondary,
  },
  closeBtn: {
    width: 44,
    height: 44,
    marginTop: -10,
    marginRight: -12,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  body: {
    padding: 20,
    flexShrink: 1,
    overflow: "auto",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: COLORS.surfaceSubtle,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  // Phones: actions stack full-width and clear the home indicator.
  footerPhone: {
    flexDirection: "column-reverse",
    alignItems: "stretch",
    paddingHorizontal: 16,
    ...Platform.select({
      web: { paddingBottom: "max(14px, env(safe-area-inset-bottom))" },
      default: {},
    }),
  },
  footerGroupPhone: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginLeft: 0,
    width: "100%",
  },
  destructiveArea: {
    flexDirection: "row",
    alignItems: "center",
  },
  footerActionsRight: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 10,
    marginLeft: "auto",
  },
  actionBtn: {
    minWidth: 84,
  },
  actionBtnPhone: {
    flexGrow: 1,
    flexBasis: 120,
  },
});

export { SHADOWS };
