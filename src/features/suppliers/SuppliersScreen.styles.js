import { StyleSheet } from "react-native";
import { COLORS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";
import { LAYOUT } from "../../theme/layout";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    padding: 24,
    paddingBottom: 48,
  },
  pageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
    flexWrap: "wrap",
    gap: 16,
  },
  pageHeaderText: {
    ...LAYOUT.shrinkText,
  },
  pageTitle: {
    ...TYPOGRAPHY.pageTitle,
    color: COLORS.text,
  },
  pageSubtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  headerActions: {
    ...LAYOUT.wrapRow,
    alignItems: "center",
    gap: 10,
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
    marginBottom: 22,
  },
  kpiCard: {
    ...LAYOUT.kpiItem,
  },
  tableCard: {
    padding: 0,
    overflow: "hidden",
  },
  filterBar: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    backgroundColor: COLORS.surfaceSubtle,
    gap: 12,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 10,
    height: 38,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    outlineStyle: "none",
  },
  statusFilterRow: {
    ...LAYOUT.wrapRow,
    gap: 6,
  },
  filterPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterPillText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  filterPillTextActive: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  codeText: {
    ...TYPOGRAPHY.caption,
    fontFamily: "monospace",
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  cellPrimaryText: {
    ...TYPOGRAPHY.body,
    fontWeight: "600",
    color: COLORS.text,
  },
  cellSubText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  contactNameText: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    fontSize: 13,
  },
  phoneText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.text,
  },
  emailText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  unspecifiedText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    fontStyle: "italic",
  },
  addressText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  rowActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 6,
  },
  actionBtnGroup: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 6,
  },
  actionTextBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  actionTextBtnLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.primary,
  },
  actionDeleteBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  actionDeleteBtnLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.danger,
  },
  confirmModalBody: {
    padding: 8,
    gap: 12,
  },
  confirmModalText: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 20,
  },
  confirmModalSubtext: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  actionIconBtn: {
    padding: 6,
    borderRadius: 4,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  formContainer: {
    gap: 14,
  },
  formAlertDanger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    backgroundColor: COLORS.dangerBg,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.red300,
  },
  formAlertTextDanger: {
    ...TYPOGRAPHY.caption,
    color: COLORS.danger,
    fontWeight: "500",
    flex: 1,
  },
  formAlertSuccess: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    backgroundColor: COLORS.successBg,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.green300,
  },
  formAlertTextSuccess: {
    ...TYPOGRAPHY.caption,
    color: COLORS.success,
    fontWeight: "500",
    flex: 1,
  },
  formField: {
    gap: 6,
  },
  label: {
    ...TYPOGRAPHY.caption,
    fontWeight: "600",
    color: COLORS.text,
  },
  required: {
    color: COLORS.danger,
  },
  input: {
    height: 40,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 12,
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    backgroundColor: COLORS.surface,
  },
  detailContainer: {
    gap: 12,
  },
  detailHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatarLarge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLargeText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  detailName: {
    ...TYPOGRAPHY.sectionTitle,
    fontSize: 16,
  },
  detailDivider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginVertical: 4,
  },
  detailFieldGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  detailFieldItem: {
    width: "47%",
  },
  detailFieldLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
  },
  detailFieldValue: {
    ...TYPOGRAPHY.body,
    fontWeight: "500",
    color: COLORS.text,
    marginTop: 1,
  },
  detailSectionTitle: {
    ...TYPOGRAPHY.caption,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  detailAddressText: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    fontSize: 13,
  },
  statusToggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    backgroundColor: COLORS.surface,
  },
  statusToggleBtnActive: {
    borderColor: "#86EFAC",
    backgroundColor: "#F0FDF4",
  },
  statusToggleBtnInactive: {
    borderColor: "#FECACA",
    backgroundColor: "#FEF2F2",
  },
  statusTogglePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusToggleText: {
    ...TYPOGRAPHY.body,
    fontSize: 13,
    fontWeight: "600",
  },
  statusToggleTextActive: {
    color: "#166534",
  },
  statusToggleTextInactive: {
    color: "#991B1B",
  },
  toggleTrack: {
    width: 40,
    height: 22,
    borderRadius: 11,
    padding: 2,
    justifyContent: "center",
  },
  toggleTrackActive: {
    backgroundColor: "#22C55E",
  },
  toggleTrackInactive: {
    backgroundColor: "#EF4444",
  },
  toggleThumb: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#FFFFFF",
  },
  toggleThumbActive: {
    transform: [{ translateX: 18 }],
  },
  toggleThumbInactive: {
    transform: [{ translateX: 0 }],
  },
});
