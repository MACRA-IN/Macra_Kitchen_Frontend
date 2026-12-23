import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { COLORS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";
import Icon from "../ui/Icon";
import Badge from "../ui/Badge";
import SettingsModal from "../ui/SettingsModal";
import HelpModal from "../ui/HelpModal";
import { getNavigationModules } from "../../services/dashboard.service";
import { getActiveStaffProfile } from "../../services/auth.service";
import { getPathForModule } from "../../navigation/router";

export default function Sidebar({
  activeModuleId = "dashboard",
  onSelectModule,
  onCloseMobile,
  openIssuesCount = 0,
  style,
  onLogout,
  currentStaff = null,
}) {
  const staff = currentStaff || getActiveStaffProfile();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  // Navigation organized into the 6 enterprise categories
  const categories = [
    { title: "Overview", items: [] },
    { title: "Stores & Inventory", items: [] },
    { title: "Procurement & People", items: [] },
    { title: "Kitchen Production", items: [] },
    { title: "Operations & Compliance", items: [] },
    { title: "Reports & Analytics", items: [] },
  ];

  getNavigationModules(staff).forEach((mod) => {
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
                    href={getPathForModule(item.id)}
                    onPress={(e) => {
                      if (e && e.preventDefault) e.preventDefault();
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
                        style={[styles.navLabel, isActive && styles.navLabelActive]}
                        numberOfLines={1}
                      >
                        {item.title}
                      </Text>
                    </View>

                    {/* Operational Indicator Badges - Dynamic from live DB */}
                    {item.id === "kitchen-issues" && openIssuesCount > 0 ? (
                      <Badge variant="danger" size="sm">
                        {openIssuesCount}
                      </Badge>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          );
        })}
      </ScrollView>

      {/* User profile / session footer with Settings, Help, and Logout */}
      {(() => {
        const displayName = staff?.name || "Kitchen Operations";
        const roleLabels = {
          SUPER_ADMIN: "Super Admin",
          ORGANIZATION_ADMIN: "Org Admin",
          KITCHEN_MANAGER: "Kitchen Manager",
          CHEF: "Head Chef",
          INVENTORY_STAFF: "Inventory Staff",
          MANAGER: "Kitchen Manager",
          KITCHEN_STAFF: "Kitchen Staff",
        };
        const displayRole = roleLabels[staff?.role] || "Authorized Staff";
        const initials =
          displayName
            .split(" ")
            .map((n) => n[0])
            .join("")
            .slice(0, 2)
            .toUpperCase() || "MK";

        return (
          <View style={styles.footerRow}>
            <View style={styles.userAvatar}>
              <Text style={styles.avatarLetter}>{initials}</Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName} numberOfLines={1}>
                {displayName}
              </Text>
              <Text style={styles.userRole} numberOfLines={1}>
                {displayRole}
              </Text>
            </View>
            <View style={styles.footerActions}>
              <Pressable
                style={styles.iconActionButton}
                onPress={() => setSettingsOpen(true)}
                accessibilityRole="button"
                accessibilityLabel="Open settings modal"
              >
                <Icon name="settings" size={15} color={COLORS.textSecondary} />
              </Pressable>

              <Pressable
                style={styles.iconActionButton}
                onPress={() => setHelpOpen(true)}
                accessibilityRole="button"
                accessibilityLabel="Open help and support modal"
              >
                <Icon name="help-circle" size={15} color={COLORS.textSecondary} />
              </Pressable>

              {onLogout ? (
                <Pressable
                  style={[styles.iconActionButton, styles.logoutButton]}
                  onPress={onLogout}
                  accessibilityRole="button"
                  accessibilityLabel="Log out of session"
                >
                  <Icon name="log-out" size={15} color={COLORS.danger} />
                </Pressable>
              ) : null}
            </View>
          </View>
        );
      })()}

      {/* Settings Modal */}
      <SettingsModal
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        currentStaff={staff}
        onLogout={onLogout}
      />

      {/* Help & Support Modal */}
      <HelpModal
        visible={helpOpen}
        onClose={() => setHelpOpen(false)}
        onSelectModule={(modId) => {
          if (onSelectModule) onSelectModule(modId);
          if (onCloseMobile) onCloseMobile();
        }}
      />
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
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  logoText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  brandTitles: {
    flex: 1,
  },
  brandName: {
    fontFamily: TYPOGRAPHY.fontFamily,
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: -0.1,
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
    fontWeight: "500",
    textTransform: "none",
    letterSpacing: 0.1,
    paddingHorizontal: 10,
    marginBottom: 4,
    marginTop: 8,
  },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 2,
    position: "relative",
    minHeight: 36,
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
  },
  navItemPressed: {
    backgroundColor: COLORS.surfaceActive,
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
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: "500",
  },
  navLabelActive: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
    gap: 8,
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    flexShrink: 0,
  },
  avatarLetter: {
    fontFamily: TYPOGRAPHY.fontFamily,
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
  },
  userInfo: {
    flex: 1,
    minWidth: 0,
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
  footerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flexShrink: 0,
  },
  iconActionButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  logoutButton: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
  },
});
