import { StyleSheet } from "react-native";
import { COLORS } from "../../theme/colors";
import { LAYOUT } from "../../theme/layout";
import { TYPOGRAPHY } from "../../theme/typography";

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
    position: "relative",
    zIndex: 100,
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
  dateFilterContainer: {
    width: 190,
    position: "relative",
    zIndex: 1000,
  },
  dateFilterBox: {
    width: 190,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 10,
    height: 38,
    gap: 6,
  },
  dateFilterInput: {
    flex: 1,
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    outlineWidth: 0,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    outlineWidth: 0,
  },
  typeChips: {
    ...LAYOUT.wrapRow,
    gap: 6,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primaryBorder,
  },
  chipText: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textSecondary,
  },
  chipTextSelected: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  tableCard: {
    padding: 0,
    overflow: "hidden",
  },
  tableCode: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textPrimary,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  tableDate: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  tableItemName: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  tableStoreName: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  tableDelta: {
    ...TYPOGRAPHY.bodyMedium,
    fontWeight: "700",
  },
  tableTransition: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textSecondary,
  },
  tableReason: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
  },
  mobileCard: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  mobileTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  mobileCode: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textPrimary,
    fontWeight: "700",
  },
  mobileItem: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  mobileStore: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  mobileDeltaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  mobileDeltaText: {
    ...TYPOGRAPHY.bodyMedium,
    fontWeight: "700",
  },
  mobileTransitionText: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
  },
  mobileReasonText: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    fontStyle: "italic",
    marginBottom: 4,
  },
  mobileTimeText: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
  },
  modalDetailGrid: {
    gap: 8,
  },
  modalDetailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  modalLabel: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  modalValue: {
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
});
