import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from "react-native";
import { COLORS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";
import Icon from "../common/Icon";
import Button from "../common/Button";
import { MOCK_STORES } from "../../data/mockKitchenData";

export default function Header({
  activeTitle = "Dashboard",
  selectedStore = "ALL",
  onSelectStore,
  onOpenMobileMenu,
  onRefresh,
  onOpenQuickAction,
  isMobile = false,
}) {
  const storeFilterOptions = [
    { label: "All Kitchens (4)", value: "ALL" },
    ...MOCK_STORES.map((s) => ({
      label: s.storeName.replace("Macra ", ""),
      value: s.storeCode,
    })),
  ];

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
            <View style={styles.breadcrumb}>
              <Text style={styles.breadcrumbRoot}>Operations</Text>
              <Text style={styles.breadcrumbDivider}>/</Text>
              <Text style={styles.breadcrumbCurrent}>{activeTitle}</Text>
            </View>
            <Text style={styles.screenHeading}>{activeTitle}</Text>
          </View>
        </View>

        {/* Right Actions */}
        <View style={styles.rightArea}>
          {/* Subtle Sync status chip */}
          <View style={styles.syncChip}>
            <View style={styles.syncDot} />
            <Text style={styles.syncText}>Live Sync</Text>
          </View>

          {/* Quick Action Button */}
          <Button
            title={isMobile ? "Action" : "+ Quick Action"}
            variant="primary"
            size="sm"
            onPress={onOpenQuickAction}
            style={styles.actionBtn}
          />

          {/* Refresh Button */}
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

      {/* Compact Kitchen Selector Filter Chips */}
      <View style={styles.filterRow}>
        <Text style={styles.filterLabel}>Store Filter:</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {storeFilterOptions.map((opt) => {
            const isSelected = selectedStore === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => onSelectStore(opt.value)}
                style={({ hovered }) => [
                  styles.filterPill,
                  hovered && !isSelected && styles.filterPillHovered,
                  isSelected && styles.filterPillSelected,
                ]}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.filterPillText,
                    isSelected && styles.filterPillTextSelected,
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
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
    padding: 6,
    marginRight: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  titleInfo: {
    justifyContent: "center",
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
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.textPrimary,
    letterSpacing: -0.2,
  },
  rightArea: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  syncChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surfaceSubtle,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  syncDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.success,
    marginRight: 6,
  },
  syncText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  actionBtn: {
    marginLeft: 2,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtnHovered: {
    backgroundColor: COLORS.surfaceHover,
  },
  iconBtnPressed: {
    backgroundColor: COLORS.surfaceActive,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  filterLabel: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.textMuted,
    marginRight: 8,
  },
  filterScroll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  filterPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 4,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterPillHovered: {
    backgroundColor: COLORS.surfaceHover,
  },
  filterPillSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primaryBorder,
  },
  filterPillText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 12,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  filterPillTextSelected: {
    color: COLORS.primary,
    fontWeight: "600",
  },
});
