import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { COLORS } from "../../theme/colors";
import Icon from "./Icon";
import Badge from "./Badge";
import { changeUserPassword } from "../../services/auth.service";

export default function SettingsModal({
  visible,
  onClose,
  currentStaff,
  onLogout,
}) {
  const [activeTab, setActiveTab] = useState("profile"); // "profile" | "security" | "preferences"

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Preferences State
  const [audioAlerts, setAudioAlerts] = useState(true);
  const [autoRefreshRate, setAutoRefreshRate] = useState("30s");
  const [uiDensity, setUiDensity] = useState("comfortable");

  const displayName = currentStaff?.name || "Kitchen Operations";
  const displayPhone = currentStaff?.phone || "—";
  const displayRole = currentStaff?.role || "STAFF";
  const initials =
    displayName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "MK";

  const assignedStores = currentStaff?.activeStores || [];
  const assignedStoreNames =
    assignedStores.length > 0
      ? assignedStores.map((s) => s.storeName).join(", ")
      : currentStaff?.role === "SUPER_ADMIN" ||
        currentStaff?.role === "ORGANIZATION_ADMIN"
      ? "All Dark Stores (Global Operations Access)"
      : "Unassigned to active kitchen";

  const handlePasswordSubmit = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!currentPassword) {
      setErrorMsg("Please enter your current password.");
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setErrorMsg("New password must be at least 6 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("New password and confirmation do not match.");
      return;
    }

    try {
      setLoading(true);
      await changeUserPassword(currentPassword, newPassword);
      setSuccessMsg("Password updated successfully! Your credentials have been changed.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setErrorMsg(err.message || "Failed to update password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={styles.headerTitleRow}>
              <View style={styles.headerIconWrap}>
                <Icon name="settings" size={20} color={COLORS.primary} />
              </View>
              <View>
                <Text style={styles.modalTitle}>Workstation Settings</Text>
                <Text style={styles.modalSubtitle}>
                  User profile, operational role scope & terminal preferences
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close settings modal"
            >
              <Icon name="close" size={20} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* Navigation Tabs */}
          <View style={styles.tabNavRow}>
            <TouchableOpacity
              style={[styles.tabBtn, activeTab === "profile" && styles.tabBtnActive]}
              onPress={() => {
                setActiveTab("profile");
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
            >
              <Icon
                name="user"
                size={16}
                color={activeTab === "profile" ? COLORS.primary : "#64748B"}
              />
              <Text
                style={[
                  styles.tabBtnText,
                  activeTab === "profile" && styles.tabBtnTextActive,
                ]}
              >
                Profile & Access
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabBtn, activeTab === "security" && styles.tabBtnActive]}
              onPress={() => {
                setActiveTab("security");
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
            >
              <Icon
                name="lock"
                size={16}
                color={activeTab === "security" ? COLORS.primary : "#64748B"}
              />
              <Text
                style={[
                  styles.tabBtnText,
                  activeTab === "security" && styles.tabBtnTextActive,
                ]}
              >
                Change Password
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.tabBtn,
                activeTab === "preferences" && styles.tabBtnActive,
              ]}
              onPress={() => {
                setActiveTab("preferences");
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
            >
              <Icon
                name="sliders"
                size={16}
                color={activeTab === "preferences" ? COLORS.primary : "#64748B"}
              />
              <Text
                style={[
                  styles.tabBtnText,
                  activeTab === "preferences" && styles.tabBtnTextActive,
                ]}
              >
                Preferences
              </Text>
            </TouchableOpacity>
          </View>

          {/* Tab Content */}
          <ScrollView
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
          >
            {/* 1. PROFILE & ACCESS TAB */}
            {activeTab === "profile" && (
              <View style={styles.tabSection}>
                {/* User Card */}
                <View style={styles.userCard}>
                  <View style={styles.avatarLarge}>
                    <Text style={styles.avatarLargeText}>{initials}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.nameRow}>
                      <Text style={styles.profileName}>{displayName}</Text>
                      <Badge variant="primary" size="sm">
                        {displayRole.replace(/_/g, " ")}
                      </Badge>
                    </View>
                    <Text style={styles.profilePhone}>
                      Mobile: {displayPhone}
                    </Text>
                    {currentStaff?.staffCode ? (
                      <Text style={styles.profileMeta}>
                        Staff Code: {currentStaff.staffCode}
                      </Text>
                    ) : null}
                  </View>
                </View>

                {/* Role & Scoping Details */}
                <View style={styles.sectionBlock}>
                  <Text style={styles.sectionHeading}>Current Store Assignment</Text>
                  <View style={styles.infoCard}>
                    <View style={styles.infoRow}>
                      <Icon name="store" size={18} color="#2563EB" />
                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text style={styles.infoTitle}>Operational Scope</Text>
                        <Text style={styles.infoDesc}>{assignedStoreNames}</Text>
                      </View>
                    </View>
                  </View>
                </View>

                {/* Session Details */}
                <View style={styles.sectionBlock}>
                  <Text style={styles.sectionHeading}>Session & Device Status</Text>
                  <View style={styles.infoCard}>
                    <View style={styles.metaRow}>
                      <Text style={styles.metaKey}>Authentication</Text>
                      <Text style={styles.metaValueGreen}>Active • JWT Verified</Text>
                    </View>
                    <View style={styles.metaRow}>
                      <Text style={styles.metaKey}>Client</Text>
                      <Text style={styles.metaValue}>Macra Kitchen Operations Web</Text>
                    </View>
                    <View style={styles.metaRow}>
                      <Text style={styles.metaKey}>Network Telemetry</Text>
                      <Text style={styles.metaValue}>Real-Time Operational Sync</Text>
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* 2. SECURITY TAB (CHANGE PASSWORD) */}
            {activeTab === "security" && (
              <View style={styles.tabSection}>
                <Text style={styles.sectionHeading}>Update Account Credentials</Text>
                <Text style={styles.sectionSub}>
                  Change the password used to sign in to this Macra Kitchen workstation.
                </Text>

                {errorMsg ? (
                  <View style={[styles.alertBanner, styles.alertBannerError]}>
                    <Icon name="alert-circle" size={16} color={COLORS.danger} />
                    <Text style={styles.alertTextError}>{errorMsg}</Text>
                  </View>
                ) : null}

                {successMsg ? (
                  <View style={[styles.alertBanner, styles.alertBannerSuccess]}>
                    <Icon name="check-circle" size={16} color={COLORS.success} />
                    <Text style={styles.alertTextSuccess}>{successMsg}</Text>
                  </View>
                ) : null}

                <View style={styles.formField}>
                  <Text style={styles.fieldLabel}>Current Password</Text>
                  <View style={styles.inputWrapper}>
                    <Icon name="lock" size={18} color="#64748B" style={styles.fieldIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="Enter current password"
                      placeholderTextColor="#94A3B8"
                      value={currentPassword}
                      onChangeText={setCurrentPassword}
                      secureTextEntry={!showPassword}
                    />
                  </View>
                </View>

                <View style={styles.formField}>
                  <Text style={styles.fieldLabel}>New Password (min 6 characters)</Text>
                  <View style={styles.inputWrapper}>
                    <Icon name="key" size={18} color="#64748B" style={styles.fieldIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="Enter new password"
                      placeholderTextColor="#94A3B8"
                      value={newPassword}
                      onChangeText={setNewPassword}
                      secureTextEntry={!showPassword}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.eyeBtn}
                    >
                      <Icon
                        name={showPassword ? "eye-off" : "eye"}
                        size={18}
                        color="#64748B"
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.formField}>
                  <Text style={styles.fieldLabel}>Confirm New Password</Text>
                  <View style={styles.inputWrapper}>
                    <Icon name="key" size={18} color="#64748B" style={styles.fieldIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="Re-enter new password"
                      placeholderTextColor="#94A3B8"
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry={!showPassword}
                    />
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.saveBtn, loading && styles.saveBtnDisabled]}
                  onPress={handlePasswordSubmit}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <Text style={styles.saveBtnText}>Update Password</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {/* 3. PREFERENCES TAB */}
            {activeTab === "preferences" && (
              <View style={styles.tabSection}>
                <Text style={styles.sectionHeading}>Terminal & Display Preferences</Text>

                <View style={styles.prefRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.prefTitle}>Kitchen Audio Notifications</Text>
                    <Text style={styles.prefDesc}>
                      Play sound alerts on critical stock depletion and urgent kitchen issues
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.toggleTrack,
                      audioAlerts ? styles.toggleTrackActive : styles.toggleTrackInactive,
                    ]}
                    onPress={() => setAudioAlerts(!audioAlerts)}
                  >
                    <View
                      style={[
                        styles.toggleThumb,
                        audioAlerts ? styles.toggleThumbActive : styles.toggleThumbInactive,
                      ]}
                    />
                  </TouchableOpacity>
                </View>

                <View style={styles.prefRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.prefTitle}>Live Data Refresh Interval</Text>
                    <Text style={styles.prefDesc}>
                      Frequency of automated dark store telemetry background sync
                    </Text>
                  </View>
                  <View style={styles.pillGroup}>
                    {["15s", "30s", "60s"].map((rate) => (
                      <TouchableOpacity
                        key={rate}
                        style={[
                          styles.pillBtn,
                          autoRefreshRate === rate && styles.pillBtnActive,
                        ]}
                        onPress={() => setAutoRefreshRate(rate)}
                      >
                        <Text
                          style={[
                            styles.pillText,
                            autoRefreshRate === rate && styles.pillTextActive,
                          ]}
                        >
                          {rate}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.prefRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.prefTitle}>Interface Layout Density</Text>
                    <Text style={styles.prefDesc}>
                      Adjust screen element spacing for kitchen wall monitors or handheld tablets
                    </Text>
                  </View>
                  <View style={styles.pillGroup}>
                    {["comfortable", "compact"].map((mode) => (
                      <TouchableOpacity
                        key={mode}
                        style={[
                          styles.pillBtn,
                          uiDensity === mode && styles.pillBtnActive,
                        ]}
                        onPress={() => setUiDensity(mode)}
                      >
                        <Text
                          style={[
                            styles.pillText,
                            uiDensity === mode && styles.pillTextActive,
                          ]}
                        >
                          {mode.charAt(0).toUpperCase() + mode.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Footer Actions */}
          <View style={styles.modalFooter}>
            {onLogout ? (
              <TouchableOpacity
                style={styles.logoutBtn}
                onPress={() => {
                  onClose();
                  onLogout();
                }}
              >
                <Icon name="log-out" size={16} color={COLORS.danger} />
                <Text style={styles.logoutBtnText}>Log Out Session</Text>
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
              <Text style={styles.doneBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalContainer: {
    width: "100%",
    maxWidth: 580,
    maxHeight: "90%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.15,
    shadowRadius: 32,
    elevation: 8,
    overflow: "hidden",
    flexDirection: "column",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  modalSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  closeBtn: {
    padding: 8,
    borderRadius: 8,
  },
  tabNavRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 16,
    gap: 8,
  },
  tabBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabBtnActive: {
    borderBottomColor: COLORS.primary,
    backgroundColor: "#FFFFFF",
  },
  tabBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
  },
  tabBtnTextActive: {
    color: COLORS.primary,
  },
  contentContainer: {
    padding: 24,
  },
  tabSection: {
    gap: 18,
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 16,
  },
  avatarLarge: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarLargeText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
    marginBottom: 4,
  },
  profileName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },
  profilePhone: {
    fontSize: 13,
    color: "#475569",
    fontWeight: "500",
  },
  profileMeta: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 2,
  },
  sectionBlock: {
    gap: 8,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  sectionSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: -4,
  },
  infoCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    padding: 14,
    gap: 10,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0F172A",
  },
  infoDesc: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  metaKey: {
    fontSize: 12,
    color: "#64748B",
  },
  metaValue: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0F172A",
  },
  metaValueGreen: {
    fontSize: 12,
    fontWeight: "600",
    color: "#16A34A",
  },
  alertBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 8,
  },
  alertBannerError: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  alertBannerSuccess: {
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#BBF7D0",
  },
  alertTextError: {
    fontSize: 13,
    color: COLORS.danger,
    fontWeight: "500",
  },
  alertTextSuccess: {
    fontSize: 13,
    color: COLORS.success,
    fontWeight: "500",
  },
  formField: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#334155",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    height: 42,
  },
  fieldIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: "#0F172A",
  },
  eyeBtn: {
    padding: 4,
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    height: 42,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  prefRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    gap: 16,
  },
  prefTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0F172A",
  },
  prefDesc: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
    lineHeight: 16,
  },
  toggleTrack: {
    width: 44,
    height: 24,
    borderRadius: 12,
    padding: 2,
    justifyContent: "center",
  },
  toggleTrackActive: {
    backgroundColor: COLORS.primary,
  },
  toggleTrackInactive: {
    backgroundColor: "#CBD5E1",
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  toggleThumbActive: {
    alignSelf: "flex-end",
  },
  toggleThumbInactive: {
    alignSelf: "flex-start",
  },
  pillGroup: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
    padding: 2,
    gap: 2,
  },
  pillBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  pillBtnActive: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  pillText: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "500",
  },
  pillTextActive: {
    color: COLORS.primary,
    fontWeight: "700",
  },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  logoutBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.danger,
  },
  doneBtn: {
    backgroundColor: "#0F172A",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 6,
  },
  doneBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
});
