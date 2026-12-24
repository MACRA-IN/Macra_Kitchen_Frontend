import { StyleSheet } from "react-native";
import { COLORS, SHADOWS } from "../../theme/colors";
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
  heroCard: {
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
    marginBottom: 24,
  },
  heroTextGroup: {
    ...LAYOUT.shrinkText,
  },
  heroTagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  heroAccentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },
  heroEyebrow: {
    ...TYPOGRAPHY.labelSmall,
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  heroDivider: {
    color: COLORS.textMuted,
  },
  heroLocation: {
    ...TYPOGRAPHY.labelSmall,
    color: COLORS.textSecondary,
  },
  heroTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  heroSubtitle: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    maxWidth: 680,
  },
  liveSyncBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 6,
    backgroundColor: COLORS.successBg,
    borderWidth: 1,
    borderColor: COLORS.success,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: COLORS.success,
  },
  liveSyncText: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.successText,
    fontWeight: "600",
  },
  syncTime: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.successText,
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 24,
  },
  kpiGridDesktop: {
    flexDirection: "row",
  },
  kpiGridTablet: {
    flexDirection: "row",
  },
  kpiGridMobile: {
    flexDirection: "column",
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  quickActionCard: {
    ...LAYOUT.kpiItem,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    ...SHADOWS.sm,
  },
  quickActionCardHovered: {
    borderColor: COLORS.primaryBorder,
    backgroundColor: COLORS.surfaceSubtle,
  },
  quickActionCardPressed: {
    backgroundColor: COLORS.primaryLight,
  },
  quickActionIconBox: {
    width: 32,
    height: 32,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  quickActionTextGroup: {
    flex: 1,
  },
  quickActionTitle: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  quickActionDesc: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  quickActionChevron: {
    marginLeft: 4,
  },
  kitchensGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 24,
  },
  kitchensGridDesktop: {
    marginHorizontal: 0,
  },
  kitchensGridTablet: {
    marginHorizontal: 0,
  },
  kitchenCard: {
    ...LAYOUT.gridItem,
    maxWidth: "100%",
  },
  kitchenCardSelected: {
    borderColor: COLORS.primary,
    borderWidth: 1.5,
  },
  kitchenCardHeader: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    paddingBottom: 12,
  },
  healthMeter: {
    marginVertical: 12,
  },
  unstockedNotice: {
    padding: 10,
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginVertical: 12,
  },
  unstockedText: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
    fontStyle: "italic",
  },
  kitchenMetaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    marginBottom: 12,
  },
  kitchenMetaItem: {
    width: "46%",
  },
  kitchenMetaLabel: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
    marginBottom: 2,
    textTransform: "uppercase",
  },
  kitchenMetaVal: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textPrimary,
  },
  kitchenCardActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  kitchenActionBtn: {
    flex: 1,
  },
  twoColContainer: {
    flexDirection: "column",
    gap: 16,
    marginBottom: 24,
  },
  twoColDesktop: {
    flexDirection: "row",
  },
  columnArea: {
    flex: 1,
    minWidth: 0,
    gap: 16,
  },
  tableItemName: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  tableItemSub: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  tableQtyVal: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  tableReorderVal: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
  },
  movementsList: {
    paddingVertical: 4,
  },
  movementRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingVertical: 8,
  },
  movementTypeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
  },
  movementInfo: {
    flex: 1,
  },
  movementTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  movementItemName: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  qtyDeltaBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  qtyDeltaText: {
    ...TYPOGRAPHY.captionSmall,
    fontWeight: "600",
  },
  movementMeta: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  movementReason: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
    fontStyle: "italic",
    marginTop: 2,
  },
  movementTimeAgo: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
  },
  movementDivider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginVertical: 4,
  },
  emptyMovements: {
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyMovementsTitle: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    fontWeight: "600",
    marginTop: 8,
  },
  emptyMovementsSubtitle: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 4,
    maxWidth: 300,
  },
  emptyCard: {
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  emptyCardTitle: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  emptyCardSubtitle: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  mobileCard: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  mobileCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  mobileCardTitle: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  mobileCardMeta: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    marginVertical: 2,
  },
  mobileStatRow: {
    flexDirection: "row",
    gap: 4,
  },
  mobileStatLabel: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
  },
  mobileStatValue: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  footerNote: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    alignItems: "center",
  },
  footerText: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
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
