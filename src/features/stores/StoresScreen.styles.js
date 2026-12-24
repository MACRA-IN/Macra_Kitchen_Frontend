import { StyleSheet } from "react-native";
import { COLORS } from "../../theme/colors";
import { SHADOWS } from "../../theme/shadows";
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
  headerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 20,
  },
  headerTextGroup: {
    ...LAYOUT.shrinkText,
  },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  accentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },
  eyebrow: {
    ...TYPOGRAPHY.labelSmall,
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  divider: {
    color: COLORS.textMuted,
  },
  location: {
    ...TYPOGRAPHY.labelSmall,
    color: COLORS.textSecondary,
  },
  title: {
    ...TYPOGRAPHY.h2,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    maxWidth: 620,
  },
  headerActionRow: {
    ...LAYOUT.wrapRow,
    alignItems: "center",
    gap: 10,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtnHovered: {
    backgroundColor: COLORS.surfaceSubtle,
    borderColor: COLORS.primaryBorder,
  },
  iconBtnPressed: {
    backgroundColor: COLORS.primaryLight,
  },
  filterBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },
  searchBox: {
    ...LAYOUT.fieldItem,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 12,
    height: 38,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    outlineWidth: 0,
  },
  statusChips: {
    flexDirection: "row",
    gap: 6,
  },
  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statusChipSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primaryBorder,
  },
  statusChipSelectedActive: {
    backgroundColor: COLORS.successBg,
    borderColor: COLORS.successBorder,
  },
  statusChipTextActive: {
    color: COLORS.successText,
    fontWeight: "600",
  },
  statusChipSelectedInactive: {
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
  },
  statusChipTextInactive: {
    color: COLORS.dangerText,
    fontWeight: "600",
  },
  statusChipText: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textSecondary,
  },
  statusChipTextSelected: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  storesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  storesGridDesktop: {
    marginHorizontal: 0,
  },
  storesGridTablet: {
    marginHorizontal: 0,
  },
  storeCard: {
    ...LAYOUT.gridItem,
    maxWidth: "100%",
    backgroundColor: COLORS.surface,
  },
  storeCardSelected: {
    borderColor: COLORS.primary,
    borderWidth: 1.5,
  },
  storeCardHeader: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    paddingBottom: 12,
  },
  storeMetaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    marginBottom: 12,
  },
  storeMetaItem: {
    width: "46%",
  },
  metaLabel: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
    marginBottom: 2,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  metaVal: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textPrimary,
  },
  cardActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  cardBtn: {
    flex: 1,
  },
  emptyCard: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  modalForm: {
    gap: 12,
  },
  inputLabel: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textPrimary,
    fontWeight: "500",
  },
  requiredStar: {
    color: COLORS.critical,
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
    outlineWidth: 0,
  },
  textArea: {
    minHeight: 60,
    textAlignVertical: "top",
  },
  coordsRow: {
    flexDirection: "row",
    gap: 12,
  },
  coordCol: {
    flex: 1,
  },
  formErrorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.dangerBg,
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.critical,
  },
  formErrorText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.dangerText,
    flex: 1,
  },
  detailContainer: {
    gap: 8,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  detailLabel: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  detailValue: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    fontWeight: "600",
    maxWidth: "60%",
    textAlign: "right",
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    backgroundColor: COLORS.background,
  },
  errorTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
    marginTop: 12,
    marginBottom: 6,
  },
  errorMessage: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textSecondary,
    textAlign: "center",
    maxWidth: 500,
    marginBottom: 20,
  },
  retryBtn: {
    minWidth: 160,
  },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.success,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
    ...SHADOWS.sm,
  },
  toastText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    flex: 1,
  },
});
