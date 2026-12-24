import { StyleSheet, Platform } from "react-native";
import { LAYOUT } from "../../theme/layout";
import { COLORS } from "../../theme/colors";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    padding: 24,
    gap: 20,
  },

  // ── Header Bar ─────────────────────────────────────────────────────────────
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flexWrap: "wrap",
    gap: 16,
  },
  headerLeft: {
    ...LAYOUT.shrinkText,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  liveSyncBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: COLORS.successBg,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    gap: 6,
  },
  liveSyncDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.success,
  },
  liveSyncText: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.successText,
  },

  // ── Summary Cards Grid ─────────────────────────────────────────────────────
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  metricCard: {
    ...LAYOUT.kpiItem,
    padding: 18,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metricCardPhone: {
    padding: 0,
    marginBottom: 0,
  },
  metricContentPhone: {
    padding: 14,
  },
  metricValuePhone: {
    fontSize: 22,
  },
  metricHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  metricIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  metricValue: {
    fontSize: 28,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  metricSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 4,
  },

  // ── Filter Card ────────────────────────────────────────────────────────────
  filterCard: {
    padding: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "visible",
    position: "relative",
    zIndex: 500,
  },
  filterCardContent: {
    overflow: "visible",
    padding: 0,
  },
  filterTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    position: "relative",
    zIndex: 200,
    marginBottom: 16,
  },
  statusTabsRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 2,
  },
  statusTabsList: {
    ...LAYOUT.wrapRow,
    alignItems: "center",
    gap: 8,
  },
  filterDivider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginBottom: 16,
  },
  filterControlsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 16,
  },
  searchInputWrap: {
    ...LAYOUT.fieldItem,
    height: 40,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.background,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 38,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  clearSearchBtn: {
    padding: 4,
  },
  slotDropdownContainer: {
    position: "relative",
    zIndex: 300,
  },
  slotDropdownTrigger: {
    flexDirection: "row",
    alignItems: "center",
    height: 40,
    paddingHorizontal: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    gap: 8,
    cursor: "pointer",
  },
  slotDropdownTriggerActive: {
    borderColor: COLORS.primary,
  },
  slotDropdownValue: {
    fontSize: 13,
    fontWeight: "500",
    color: COLORS.textPrimary,
  },
  slotBackdrop: {
    ...(Platform.OS === "web"
      ? { position: "fixed", top: 0, left: 0, right: 0, bottom: 0 }
      : { ...StyleSheet.absoluteFillObject }),
    zIndex: 9998,
  },
  slotDropdownMenu: {
    position: "absolute",
    top: 46,
    right: 0,
    minWidth: 190,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingVertical: 6,
    zIndex: 9999,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 12,
  },
  slotDropdownMenuHidden: {
    display: "none",
  },
  slotMenuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
    cursor: "pointer",
  },
  slotMenuItemActive: {
    backgroundColor: COLORS.primaryLight,
  },
  slotMenuItemText: {
    fontSize: 13,
    color: COLORS.textPrimary,
    fontWeight: "500",
  },
  slotMenuItemTextActive: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  timeSlotGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  slotChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  slotChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    cursor: "pointer",
  },
  slotChipActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  slotChipText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  slotChipTextActive: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  filterGroup: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  filterLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
    cursor: "pointer",
  },
  filterChipActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  filterChipTextActive: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  filterChipCountBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: COLORS.borderSubtle,
  },
  filterChipCountBadgeActive: {
    backgroundColor: COLORS.primary,
  },
  filterChipCountText: {
    fontSize: 10,
    fontWeight: "700",
    color: COLORS.textSecondary,
  },
  filterChipCountTextActive: {
    color: COLORS.textInverse,
  },

  // ── Orders List ────────────────────────────────────────────────────────────
  ordersContainer: {
    gap: 12,
  },
  ordersCountNotice: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  orderCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 14,
  },
  orderCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surface,
  },
  orderCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  orderIdGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  orderIdText: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.primary,
    letterSpacing: 0.2,
  },
  storeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  storeBadgeText: {
    fontSize: 11,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  orderCardTopRight: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
  },
  orderTimeText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },

  // Main order row with food image
  orderCardMiddle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    flexWrap: "wrap",
  },
  foodThumbnailWrap: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  foodThumbnailImage: {
    width: "100%",
    height: "100%",
    ...(Platform.OS === "web" ? { objectFit: "cover" } : {}),
  },
  foodThumbnailFallback: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primaryLight,
  },
  customerBlock: {
    ...LAYOUT.fieldItem,
    gap: 3,
  },
  customerNameText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  customerPhoneText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  customerAddressText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  itemsBlock: {
    ...LAYOUT.fieldItem,
    gap: 4,
  },
  dishItemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dishNameText: {
    fontSize: 13,
    fontWeight: "500",
    color: COLORS.textPrimary,
  },
  dishQtyBadge: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.primary,
  },
  moreItemsText: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.textMuted,
    fontStyle: "italic",
  },
  orderCardRightSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 16,
    marginLeft: "auto",
  },
  orderCardRightSectionPhone: {
    flexBasis: "100%",
    flexWrap: "wrap",
    marginLeft: 0,
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  priceBlockPhone: {
    alignItems: "flex-start",
  },
  priceBlock: {
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 2,
    minWidth: 100,
  },
  priceTotalText: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  paymentStatusBadge: {
    fontSize: 11,
    fontWeight: "500",
    color: COLORS.textMuted,
  },
  cardActionsBlock: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  viewDetailsBtn: {
    minHeight: 32,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },

  // ── Status Badges ──────────────────────────────────────────────────────────
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
  },

  // Specific Status Variant Badges
  statusBadge_NEW: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primaryBorder,
  },
  statusDot_NEW: {
    backgroundColor: COLORS.primary,
  },
  statusText_NEW: {
    color: COLORS.primary,
  },

  statusBadge_CONFIRMED: {
    backgroundColor: COLORS.infoBg,
    borderColor: COLORS.infoBorder,
  },
  statusDot_CONFIRMED: {
    backgroundColor: COLORS.primaryHover,
  },
  statusText_CONFIRMED: {
    color: COLORS.primaryHover,
  },

  statusBadge_PREPARING: {
    backgroundColor: COLORS.warningBg,
    borderColor: COLORS.warningBorder,
  },
  statusDot_PREPARING: {
    backgroundColor: COLORS.warning,
  },
  statusText_PREPARING: {
    color: COLORS.warningText,
  },

  statusBadge_READY: {
    backgroundColor: COLORS.successBg,
    borderColor: COLORS.successBorder,
  },
  statusDot_READY: {
    backgroundColor: COLORS.success,
  },
  statusText_READY: {
    color: COLORS.successText,
  },

  statusBadge_OUT_FOR_DELIVERY: {
    backgroundColor: COLORS.infoBg,
    borderColor: COLORS.infoBorder,
  },
  statusDot_OUT_FOR_DELIVERY: {
    backgroundColor: COLORS.primaryHover,
  },
  statusText_OUT_FOR_DELIVERY: {
    color: COLORS.primaryHover,
  },

  statusBadge_DELIVERED: {
    backgroundColor: COLORS.successBg,
    borderColor: COLORS.successBorder,
  },
  statusDot_DELIVERED: {
    backgroundColor: COLORS.success,
  },
  statusText_DELIVERED: {
    color: COLORS.successText,
  },

  statusBadge_CANCELLED: {
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
  },
  statusDot_CANCELLED: {
    backgroundColor: COLORS.danger,
  },
  statusText_CANCELLED: {
    color: COLORS.dangerText,
  },

  // ── Error & Empty Cards ────────────────────────────────────────────────────
  errorCard: {
    padding: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.dangerBorder,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.dangerText,
    marginTop: 8,
  },
  errorText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 4,
  },
  emptyCard: {
    padding: 24,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  // ── Order Details Right-Side Drawer ────────────────────────────────────────
  drawerOverlay: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: COLORS.overlayModal,
    justifyContent: "flex-end",
  },
  drawerBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  drawerContainer: {
    width: "100%",
    maxWidth: 540,
    height: "100%",
    backgroundColor: COLORS.surface,
    shadowColor: COLORS.black,
    shadowOffset: { width: -4, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 12,
    display: "flex",
    flexDirection: "column",
  },
  drawerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surfaceSubtle,
  },
  drawerHeaderLeft: {
    gap: 4,
  },
  drawerOrderId: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  drawerHeaderMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  drawerCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  drawerBody: {
    flex: 1,
  },
  drawerScrollContent: {
    padding: 20,
    gap: 20,
  },
  drawerSection: {
    gap: 10,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  drawerSectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  // Customer Card in Drawer
  customerCard: {
    padding: 14,
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  customerCardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  customerPhoneLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  customerPhoneLinkText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.primary,
  },

  // Dishes list in Drawer
  drawerDishesList: {
    gap: 10,
  },
  drawerDishItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  drawerDishThumb: {
    width: 52,
    height: 52,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  drawerDishThumbImg: {
    width: "100%",
    height: "100%",
    ...(Platform.OS === "web" ? { objectFit: "cover" } : {}),
  },
  drawerDishInfo: {
    flex: 1,
    gap: 2,
  },
  drawerDishName: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  drawerDishPricing: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  drawerDishTotal: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  // Special Instructions Callout
  instructionsCallout: {
    flexDirection: "row",
    padding: 12,
    backgroundColor: COLORS.warningBg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.warningBorder,
    gap: 10,
    alignItems: "flex-start",
  },
  instructionsText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.warningText,
    lineHeight: 18,
  },

  // Bill Summary
  billCard: {
    padding: 14,
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  billRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  billLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  billValue: {
    fontSize: 12,
    fontWeight: "500",
    color: COLORS.textPrimary,
  },
  billDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 4,
  },
  billTotalLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  billTotalValue: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.primary,
  },

  // Vertical Timeline
  timelineContainer: {
    paddingVertical: 6,
  },
  timelineStep: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 12,
  },
  timelineIndicatorBox: {
    alignItems: "center",
    width: 20,
    flexShrink: 0,
    paddingTop: 1,
  },
  timelineDotCompleted: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.success,
    alignItems: "center",
    justifyContent: "center",
  },
  timelineDotActive: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  timelineDotActiveCore: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  timelineDotCancelled: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.danger,
    alignItems: "center",
    justifyContent: "center",
  },
  timelineDotPending: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.surface,
    marginVertical: 1,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    minHeight: 16,
    marginVertical: 3,
    backgroundColor: COLORS.border,
    borderRadius: 1,
  },
  timelineLineCompleted: {
    backgroundColor: COLORS.successBorder,
  },
  timelineStepContent: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingBottom: 16,
  },
  timelineStepContentLast: {
    paddingBottom: 0,
  },
  timelineStepTextCol: {
    flex: 1,
    paddingRight: 8,
  },
  timelineStepTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  timelineStepTitleActive: {
    color: COLORS.primary,
    fontWeight: "700",
  },
  timelineStepTitlePending: {
    color: COLORS.textMuted,
    fontWeight: "500",
  },
  timelineStepTitleCancelled: {
    color: COLORS.danger,
    fontWeight: "700",
  },
  timelineStepSubActive: {
    fontSize: 11,
    color: COLORS.primary,
    marginTop: 2,
    fontWeight: "500",
  },
  timelineStepTime: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: "500",
  },

  // Drawer Footer & Action Bar
  drawerFooter: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
    gap: 10,
  },
  drawerActionRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  drawerPrimaryBtn: {
    flex: 1,
  },
  drawerCloseOutlineBtn: {
    minWidth: 100,
  },
});

export default styles;
