import { StyleSheet } from "react-native";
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
    padding: 6,
    borderRadius: 6,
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
});

export { SHADOWS };
