import React from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { COLORS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";
import Icon from "../ui/Icon";
import Button from "../ui/Button";

export default function Header({
  activeTitle = "Dashboard",
  selectedStore = "ALL",
  onSelectStore,
  onOpenMobileMenu,
  onRefresh,
  onOpenQuickAction,
  isMobile = false,
  stores = [],
  currentStaff = null,
}) {
  const isSuperOrOrgAdmin =
    !currentStaff ||
    currentStaff.role === "SUPER_ADMIN" ||
    currentStaff.role === "ORGANIZATION_ADMIN";

  // Filter available stores based on user's authorized scope
  const availableStores = isSuperOrOrgAdmin ? stores : currentStaff?.activeStores || [];

  const storeFilterOptions = isSuperOrOrgAdmin
    ? [
        { label: `All Kitchens (${stores.length})`, value: "ALL" },
        ...availableStores.map((s) => ({
          label: s.storeName.replace(/^Macra\s+/i, ""),
          value: String(s.id),
          code: s.storeCode,
        })),
      ]
    : availableStores.map((s) => ({
        label: s.storeName.replace(/^Macra\s+/i, ""),
        value: String(s.id),
        code: s.storeCode,
      }));

  return (
    <View style={styles.headerContainer}>
      {/* Compact Top Bar */}
      <View style={styles.topRow}>
        <View style={styles.leftArea}>
          {isMobile ? (
            <Pressable
              onPress={onOpenMobileMenu}
              style={styles.menuButton}
              accessibilityRole="button"
              accessibilityLabel="Open Navigation Menu"
            >
              <Icon name="menu" size={20} color={COLORS.textPrimary} />
            </Pressable>
          ) : null}

          <View style={styles.titleInfo}>
            {!isMobile ? (
              <View style={styles.breadcrumb}>
                <Text style={styles.breadcrumbRoot}>Operations</Text>
                <Text style={styles.breadcrumbDivider}>/</Text>
                <Text style={styles.breadcrumbCurrent}>{activeTitle}</Text>
              </View>
            ) : null}
            <Text style={styles.screenHeading} numberOfLines={1}>
              {activeTitle}
            </Text>
          </View>
        </View>

        {/* Right Actions */}
        <View style={styles.rightArea}>
          {/* Active Kitchen / Live Sync status chip */}
          {!isMobile ? (
            <View style={styles.syncStatusChip}>
              <View style={styles.syncPulseDot} />
              <Text style={styles.syncStatusText}>
                {!isSuperOrOrgAdmin && availableStores.length > 0
                  ? availableStores[0].storeName
                  : "Live Sync"}
              </Text>
            </View>
          ) : null}

          {/* Quick Action Button */}
          {onOpenQuickAction ? (
            <Button
              title={isMobile ? undefined : "Quick Action"}
              accessibilityLabel="Quick Action"
              variant="primary"
              size="sm"
              iconLeft="plus"
              onPress={onOpenQuickAction}
              style={[styles.quickActionBtn, isMobile && styles.quickActionBtnIcon]}
            />
          ) : null}

          {/* Refresh Data Icon Button */}
          <Pressable
            onPress={onRefresh}
            style={({ hovered, pressed }) => [
              styles.iconBtn,
              hovered && styles.iconBtnHovered,
              pressed && styles.iconBtnPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Refresh Data"
          >
            <Icon name="refresh" size={15} color={COLORS.textSecondary} />
          </Pressable>
        </View>
      </View>

      {/* Kitchen Selector Filter Chips / Assigned Branch Indicator */}
      <View style={styles.filterRow}>
        <Text style={styles.filterLabel}>
          {isSuperOrOrgAdmin ? "Store Filter:" : "Assigned Kitchen:"}
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {storeFilterOptions.length > 0 ? (
            storeFilterOptions.map((opt) => {
              const isSelected = selectedStore === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => onSelectStore && onSelectStore(opt.value)}
                  style={({ hovered }) => [
                    styles.filterPill,
                    hovered && !isSelected && styles.filterPillHovered,
                    isSelected && styles.filterPillSelected,
                  ]}
                  accessibilityRole="button"
                >
                  <Text
                    style={[styles.filterPillText, isSelected && styles.filterPillTextSelected]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })
          ) : (
            <View style={styles.filterPillSelected}>
              <Text style={styles.filterPillTextSelected}>No assigned kitchen</Text>
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingTop: 12,
    paddingBottom: 8,
    paddingHorizontal: 20,
    zIndex: 10,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  leftArea: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  menuButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    flexShrink: 0,
  },
  titleInfo: {
    justifyContent: "center",
    flex: 1,
    minWidth: 0,
  },
  breadcrumb: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 2,
  },
  breadcrumbRoot: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  breadcrumbDivider: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: COLORS.textMuted,
    marginHorizontal: 5,
  },
  breadcrumbCurrent: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    fontWeight: "500",
    color: COLORS.textPrimary,
  },
  screenHeading: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textPrimary,
    letterSpacing: -0.2,
  },
  rightArea: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  syncStatusChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.successLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 4,
  },
  syncPulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.success,
    marginRight: 5,
  },
  syncStatusText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.success,
  },
  quickActionBtn: {
    minHeight: 44,
    paddingHorizontal: 12,
  },
  quickActionBtnIcon: {
    width: 44,
    paddingHorizontal: 0,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtnHovered: {
    backgroundColor: COLORS.sidebarBackground,
    borderColor: COLORS.borderHover,
  },
  iconBtnPressed: {
    backgroundColor: COLORS.border,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  filterLabel: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.textSecondary,
    marginRight: 8,
  },
  filterScroll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  filterPill: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: COLORS.sidebarBackground,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterPillHovered: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.borderHover,
  },
  filterPillSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primaryBorder,
  },
  filterPillText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  filterPillTextSelected: {
    color: COLORS.primary,
    fontWeight: "600",
  },
});
