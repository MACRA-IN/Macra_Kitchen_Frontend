import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from "react-native";
import { COLORS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";
import Icon from "../common/Icon";
import Badge from "../common/Badge";
import { getNavigationModules } from "../../services/dashboardService";
import { getActiveStaffProfile } from "../../services/auth.service";

export default function Sidebar({
  activeModuleId = "dashboard",
  onSelectModule,
  onCloseMobile,
  style,
}) {
  // Navigation organized into the 6 enterprise categories
  const categories = [
    { title: "Overview", items: [] },
    { title: "Stores & Inventory", items: [] },
    { title: "Procurement & People", items: [] },
    { title: "Kitchen Production", items: [] },
    { title: "Operations & Compliance", items: [] },
    { title: "Reports & Analytics", items: [] },
  ];

  getNavigationModules().forEach((mod) => {
    const group = categories.find((c) => c.title === mod.category);
    if (group) {
      group.items.push(mod);
    }
  });

  return (
    <View style={[styles.container, style]}>
      {/* Brand Header */}
      <View style={styles.brandHeader}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoText}>MK</Text>
        </View>
        <View style={styles.brandTitles}>
          <Text style={styles.brandName}>Macra Kitchen</Text>
          <Text style={styles.brandTagline}>Operations Console</Text>
        </View>
      </View>

      {/* Navigation List */}
      <ScrollView
        style={styles.navScroll}
        contentContainerStyle={styles.navContent}
        showsVerticalScrollIndicator={false}
      >
        {categories.map((cat) => {
          if (!cat.items || cat.items.length === 0) return null;
          return (
            <View key={cat.title} style={styles.section}>
              <Text style={styles.sectionHeader}>{cat.title}</Text>
              {cat.items.map((item) => {
                const isActive = activeModuleId === item.id;
                const iconColor = isActive ? COLORS.primary : COLORS.textSecondary;

                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      onSelectModule(item.id);
                      if (onCloseMobile) onCloseMobile();
                    }}
                    style={({ hovered, pressed }) => [
                      styles.navItem,
                      hovered && !isActive && styles.navItemHovered,
                      pressed && styles.navItemPressed,
                      isActive && styles.navItemActive,
                    ]}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: isActive }}
                  >
                    {/* Active Selected-State Indicator */}
                    {isActive ? <View style={styles.activeBar} /> : null}

                    <View style={styles.navItemLeft}>
                      <Icon
                        name={item.icon}
                        size={17}
                        color={iconColor}
                        strokeWidth={isActive ? 2.25 : 1.75}
                        style={styles.navIcon}
                      />
                      <Text
                        style={[
                          styles.navLabel,
                          isActive && styles.navLabelActive,
                        ]}
                        numberOfLines={1}
                      >
                        {item.title}
                      </Text>
                    </View>

                    {/* Operational Indicator Badges */}
                    {item.id === "kitchen-issues" ? (
                      <Badge variant="danger" size="sm">
                        4
                      </Badge>
                    ) : item.id === "inventory" ? (
                      <Badge variant="warning" size="sm">
                        9
                      </Badge>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          );
        })}
      </ScrollView>

      {/* User profile / session footer */}
      {(() => {
        const staff = getActiveStaffProfile();
        const displayName = staff?.name || "Kitchen Operations";
        const displayRole =
          staff?.role === "MANAGER"
            ? "Kitchen Manager"
            : staff?.role === "CHEF"
            ? "Head Chef"
            : staff?.role === "KITCHEN_STAFF"
            ? "Kitchen Staff"
            : "Authorized Staff";
        const initials = displayName
          .split(" ")
          .map((n) => n[0])
          .join("")
          .slice(0, 2)
          .toUpperCase() || "MK";

        return (
          <Pressable
            style={styles.footer}
            onPress={() => onSelectModule && onSelectModule("staff")}
            accessibilityRole="button"
            accessibilityLabel="Staff profile and settings"
          >
            <View style={styles.userAvatar}>
              <Text style={styles.avatarLetter}>{initials}</Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName} numberOfLines={1}>{displayName}</Text>
              <Text style={styles.userRole} numberOfLines={1}>{displayRole}</Text>
            </View>
          </Pressable>
        );
      })()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 250,
    backgroundColor: COLORS.sidebarBackground,
    height: "100%",
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
    flexDirection: "column",
  },
  brandHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  logoText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  brandTitles: {
    flex: 1,
  },
  brandName: {
    fontFamily: TYPOGRAPHY.fontFamily,
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  brandTagline: {
    fontFamily: TYPOGRAPHY.fontFamily,
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: "400",
  },
  navScroll: {
    flex: 1,
  },
  navContent: {
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    fontFamily: TYPOGRAPHY.fontFamily,
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    paddingHorizontal: 10,
    marginBottom: 4,
  },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginBottom: 2,
    position: "relative",
    minHeight: 34,
  },
  navItemActive: {
    backgroundColor: COLORS.primaryLight,
  },
  activeBar: {
    position: "absolute",
    left: 0,
    top: 6,
    bottom: 6,
    width: 3,
    borderRadius: 2,
    backgroundColor: COLORS.primary,
  },
  navItemHovered: {
    backgroundColor: COLORS.surfaceHover,
    transform: [{ translateX: 4 }],
  },
  navItemPressed: {
    backgroundColor: COLORS.surfaceActive,
    transform: [{ translateX: 2 }],
  },
  navItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 6,
  },
  navIcon: {
    marginRight: 10,
  },
  navLabel: {
    fontFamily: TYPOGRAPHY.fontFamily,
    color: "#475569",
    fontSize: 13,
    fontWeight: "500",
  },
  navLabelActive: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  userAvatar: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  avatarLetter: {
    fontFamily: TYPOGRAPHY.fontFamily,
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "700",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontFamily: TYPOGRAPHY.fontFamily,
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: "600",
  },
  userRole: {
    fontFamily: TYPOGRAPHY.fontFamily,
    color: COLORS.textSecondary,
    fontSize: 11,
  },
});
