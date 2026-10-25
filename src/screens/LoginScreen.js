import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Modal,
  ScrollView,
  Platform,
  useWindowDimensions,
} from "react-native";
import { COLORS } from "../theme/colors";
import { TYPOGRAPHY } from "../theme/typography";
import Icon from "../components/common/Icon";
import {
  loginWithPhoneAndPassword,
  requestStaffOtp,
  resetPasswordWithOtp,
  verifyStaffOtp,
} from "../services/auth.service";

export default function LoginScreen({ onLoginSuccess }) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  // Form State
  const [authMethod, setAuthMethod] = useState("password"); // "password" | "otp"
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Forgot Password Modal State
  const [forgotModalVisible, setForgotModalVisible] = useState(false);
  const [forgotPhone, setForgotPhone] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState(null);
  const [forgotSuccess, setForgotSuccess] = useState(null);

  // Handle Password Login
  const handlePasswordLogin = async () => {
    setErrorMessage(null);
    const cleanedPhone = phone.trim().replace(/[^0-9]/g, "");
    if (!cleanedPhone) {
      setErrorMessage("Please enter your registered 10-digit mobile number.");
      return;
    }
    if (cleanedPhone.length !== 10) {
      setErrorMessage("Mobile number must be exactly 10 digits.");
      return;
    }
    if (!password) {
      setErrorMessage("Please enter your password.");
      return;
    }

    try {
      setLoading(true);
      const res = await loginWithPhoneAndPassword(cleanedPhone, password);
      if (onLoginSuccess) {
        onLoginSuccess(res.staff);
      }
    } catch (err) {
      setErrorMessage(err.message || "Invalid credentials. Please verify your mobile number and password.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Quick OTP Request
  const handleRequestOtp = async () => {
    setErrorMessage(null);
    const cleanedPhone = phone.trim().replace(/[^0-9]/g, "");
    if (!cleanedPhone || cleanedPhone.length !== 10) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setLoading(true);
      await requestStaffOtp(cleanedPhone);
      setErrorMessage("Verification OTP sent to your mobile. (Default: 0000)");
    } catch (err) {
      setErrorMessage(err.message || "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Quick OTP Verify
  const handleVerifyOtp = async () => {
    setErrorMessage(null);
    const cleanedPhone = phone.trim().replace(/[^0-9]/g, "");
    if (!cleanedPhone || cleanedPhone.length !== 10) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!otp.trim()) {
      setErrorMessage("Please enter the 4-digit OTP.");
      return;
    }

    try {
      setLoading(true);
      const res = await verifyStaffOtp(cleanedPhone, otp.trim());
      if (onLoginSuccess) {
        onLoginSuccess(res.staff);
      }
    } catch (err) {
      setErrorMessage(err.message || "Invalid OTP code.");
    } finally {
      setLoading(false);
    }
  };

  // Forgot Password: Step 1 Request
  const handleForgotRequestOtp = async () => {
    setForgotError(null);
    const cleanedForgotPhone = forgotPhone.trim().replace(/[^0-9]/g, "");
    if (!cleanedForgotPhone || cleanedForgotPhone.length !== 10) {
      setForgotError("Please enter a valid 10-digit registered mobile number.");
      return;
    }

    try {
      setForgotLoading(true);
      await requestStaffOtp(cleanedForgotPhone);
      setForgotSuccess("Verification code sent! (OTP: 0000)");
      setForgotStep(2);
    } catch (err) {
      setForgotError(err.message || "Failed to verify phone number.");
    } finally {
      setForgotLoading(false);
    }
  };

  // Forgot Password: Step 2 Reset & Auto Login
  const handleForgotResetPassword = async () => {
    setForgotError(null);
    if (!forgotOtp.trim()) {
      setForgotError("Please enter the 4-digit verification code.");
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setForgotError("New password must be at least 6 characters.");
      return;
    }

    try {
      setForgotLoading(true);
      const res = await resetPasswordWithOtp(forgotPhone.trim(), forgotOtp.trim(), newPassword);
      setForgotModalVisible(false);
      if (onLoginSuccess && res.staff) {
        onLoginSuccess(res.staff);
      }
    } catch (err) {
      setForgotError(err.message || "Password reset failed.");
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <View style={styles.fullPageContainer}>
      {/* LEFT HERO PANEL (DESKTOP) */}
      {isDesktop ? (
        <View style={styles.heroPanel}>
          <View style={styles.heroContent}>
            <View style={styles.heroBrandRow}>
              <View style={styles.heroLogoBadge}>
                <Text style={styles.heroLogoText}>MK</Text>
              </View>
              <View>
                <Text style={styles.heroBrandTitle}>Macra Kitchen</Text>
                <Text style={styles.heroBrandSub}>Enterprise Cloud Kitchen Platform</Text>
              </View>
            </View>

            <View style={styles.heroPitch}>
              <Text style={styles.heroPitchHeading}>
                Centralized Operations, Multi-Branch Agility
              </Text>
              <Text style={styles.heroPitchBody}>
                Real-time kitchen telemetry, dynamic branch roster reassignments, standardized Bill of Materials (BOM) costing, and digital HACCP food safety checklists across dark stores.
              </Text>
            </View>

            {/* Feature Highlight Pills */}
            <View style={styles.featureList}>
              <View style={styles.featureItem}>
                <View style={styles.featureIconWrap}>
                  <Icon name="store" size={18} color="#60A5FA" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.featureTitle}>Dynamic Branch Scoping</Text>
                  <Text style={styles.featureDesc}>
                    Chefs and kitchen managers instantly access assigned outlets with automated permission gating.
                  </Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <View style={styles.featureIconWrap}>
                  <Icon name="check-square" size={18} color="#34D399" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.featureTitle}>Digital Compliance & Audits</Text>
                  <Text style={styles.featureDesc}>
                    Live opening, prep, and closing hygiene checklists with photo verification.
                  </Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <View style={styles.featureIconWrap}>
                  <Icon name="activity" size={18} color="#FBBF24" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.featureTitle}>Atomic Stock Tracking</Text>
                  <Text style={styles.featureDesc}>
                    Automatic ingredient deduction on batch prep, real-time wastage logs, and shelf-life monitoring.
                  </Text>
                </View>
              </View>
            </View>

            {/* Footer Trust Badges */}
            <View style={styles.heroFooter}>
              <View style={styles.liveIndicator}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>Cloud Kitchen Network Active</Text>
              </View>
              <Text style={styles.heroCopyright}>v2.4.0 • Enterprise Edition</Text>
            </View>
          </View>
        </View>
      ) : null}

      {/* RIGHT LOGIN FORM PANEL */}
      <View style={styles.formPanel}>
        <ScrollView
          contentContainerStyle={styles.formScrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formCard}>
            {/* Header / Title */}
            <View style={styles.formHeader}>
              {!isDesktop ? (
                <View style={styles.mobileLogoRow}>
                  <View style={styles.heroLogoBadge}>
                    <Text style={styles.heroLogoText}>MK</Text>
                  </View>
                  <Text style={styles.mobileBrandTitle}>Macra Kitchen</Text>
                </View>
              ) : null}
              <Text style={styles.welcomeHeading}>Sign In to Workstation</Text>
              <Text style={styles.welcomeSubtitle}>
                Enter your registered mobile credentials to access your authorized kitchen operations.
              </Text>
            </View>

            {/* Tab Selector: Password vs OTP */}
            <View style={styles.tabContainer}>
              <TouchableOpacity
                style={[styles.tabButton, authMethod === "password" && styles.tabButtonActive]}
                onPress={() => {
                  setAuthMethod("password");
                  setErrorMessage(null);
                }}
              >
                <Text
                  style={[
                    styles.tabButtonText,
                    authMethod === "password" && styles.tabButtonTextActive,
                  ]}
                >
                  Password Login
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tabButton, authMethod === "otp" && styles.tabButtonActive]}
                onPress={() => {
                  setAuthMethod("otp");
                  setErrorMessage(null);
                }}
              >
                <Text
                  style={[
                    styles.tabButtonText,
                    authMethod === "otp" && styles.tabButtonTextActive,
                  ]}
                >
                  Quick OTP Login
                </Text>
              </TouchableOpacity>
            </View>

            {/* Error / Notice Banner */}
            {errorMessage ? (
              <View
                style={[
                  styles.noticeBanner,
                  errorMessage.startsWith("Verification") ? styles.infoNotice : styles.errorNotice,
                ]}
              >
                <Icon
                  name={errorMessage.startsWith("Verification") ? "info" : "alert-circle"}
                  size={16}
                  color={errorMessage.startsWith("Verification") ? COLORS.primary : COLORS.danger}
                />
                <Text
                  style={[
                    styles.noticeText,
                    errorMessage.startsWith("Verification")
                      ? styles.infoNoticeText
                      : styles.errorNoticeText,
                  ]}
                >
                  {errorMessage}
                </Text>
              </View>
            ) : null}

            {/* Form Fields */}
            <View style={styles.formGroup}>
              <Text style={styles.fieldLabel}>Registered Mobile Number</Text>
              <View style={styles.inputWrapper}>
                <Icon name="phone" size={18} color="#64748B" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter 10-digit mobile number"
                  placeholderTextColor="#94A3B8"
                  value={phone}
                  onChangeText={(val) => {
                    const digits = val.replace(/[^0-9]/g, "").slice(0, 10);
                    setPhone(digits);
                  }}
                  keyboardType="phone-pad"
                  maxLength={10}
                  autoCapitalize="none"
                />
                {phone.length > 0 ? (
                  <Text
                    style={[
                      styles.charCountBadge,
                      phone.length === 10 && styles.charCountBadgeActive,
                    ]}
                  >
                    {phone.length}/10
                  </Text>
                ) : null}
              </View>
            </View>

            {authMethod === "password" ? (
              <View style={styles.formGroup}>
                <View style={styles.passwordLabelRow}>
                  <Text style={styles.fieldLabel}>Password</Text>
                  <TouchableOpacity
                    onPress={() => {
                      setForgotPhone(phone);
                      setForgotStep(1);
                      setForgotError(null);
                      setForgotSuccess(null);
                      setForgotModalVisible(true);
                    }}
                  >
                    <Text style={styles.forgotLink}>Forgot Password?</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.inputWrapper}>
                  <Icon name="lock" size={18} color="#64748B" style={styles.inputIcon} />
                  <TextInput
                    style={[styles.textInput, { flex: 1 }]}
                    placeholder="Enter your password"
                    placeholderTextColor="#94A3B8"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeButton}
                  >
                    <Icon
                      name={showPassword ? "eye-off" : "eye"}
                      size={18}
                      color="#64748B"
                    />
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={styles.formGroup}>
                <Text style={styles.fieldLabel}>4-Digit OTP Code</Text>
                <View style={styles.otpRow}>
                  <View style={[styles.inputWrapper, { flex: 1 }]}>
                    <Icon name="key" size={18} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="0000"
                      placeholderTextColor="#94A3B8"
                      value={otp}
                      onChangeText={setOtp}
                      keyboardType="number-pad"
                      maxLength={4}
                    />
                  </View>
                  <TouchableOpacity
                    style={styles.otpRequestBtn}
                    onPress={handleRequestOtp}
                    disabled={loading}
                  >
                    <Text style={styles.otpRequestBtnText}>Send Code</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={authMethod === "password" ? handlePasswordLogin : handleVerifyOtp}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.submitButtonText}>
                  {authMethod === "password" ? "Sign In to Operations" : "Verify & Sign In"}
                </Text>
              )}
            </TouchableOpacity>

            {/* Security Guarantee Note */}
            <View style={styles.securityNote}>
              <Icon name="shield" size={14} color="#64748B" />
              <Text style={styles.securityNoteText}>
                Encrypted terminal connection • Authorized staff access only
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>

      {/* FORGOT PASSWORD MODAL */}
      <Modal
        visible={forgotModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setForgotModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Reset Kitchen Password</Text>
              <TouchableOpacity onPress={() => setForgotModalVisible(false)}>
                <Icon name="x" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            {forgotError ? (
              <View style={[styles.noticeBanner, styles.errorNotice]}>
                <Icon name="alert-circle" size={16} color={COLORS.danger} />
                <Text style={[styles.noticeText, styles.errorNoticeText]}>{forgotError}</Text>
              </View>
            ) : null}

            {forgotSuccess ? (
              <View style={[styles.noticeBanner, styles.infoNotice]}>
                <Icon name="check-circle" size={16} color={COLORS.success} />
                <Text style={[styles.noticeText, styles.infoNoticeText]}>{forgotSuccess}</Text>
              </View>
            ) : null}

            {forgotStep === 1 ? (
              <View>
                <Text style={styles.modalSubtitle}>
                  Enter your registered mobile number to receive a verification code.
                </Text>
                <View style={styles.formGroup}>
                  <Text style={styles.fieldLabel}>Mobile Number</Text>
                  <View style={styles.inputWrapper}>
                    <Icon name="phone" size={18} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      value={forgotPhone}
                      onChangeText={(val) => {
                        const digits = val.replace(/[^0-9]/g, "").slice(0, 10);
                        setForgotPhone(digits);
                      }}
                      keyboardType="phone-pad"
                      placeholder="Enter 10-digit mobile number"
                      placeholderTextColor="#94A3B8"
                      maxLength={10}
                    />
                    {forgotPhone.length > 0 ? (
                      <Text
                        style={[
                          styles.charCountBadge,
                          forgotPhone.length === 10 && styles.charCountBadgeActive,
                        ]}
                      >
                        {forgotPhone.length}/10
                      </Text>
                    ) : null}
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.submitButton, forgotLoading && styles.submitButtonDisabled]}
                  onPress={handleForgotRequestOtp}
                  disabled={forgotLoading}
                >
                  {forgotLoading ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <Text style={styles.submitButtonText}>Send Verification Code</Text>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              <View>
                <Text style={styles.modalSubtitle}>
                  Enter the 4-digit verification code and your new password.
                </Text>
                <View style={styles.formGroup}>
                  <Text style={styles.fieldLabel}>4-Digit Code (Dev: 0000)</Text>
                  <View style={styles.inputWrapper}>
                    <Icon name="key" size={18} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      value={forgotOtp}
                      onChangeText={setForgotOtp}
                      keyboardType="number-pad"
                      placeholder="0000"
                      placeholderTextColor="#94A3B8"
                      maxLength={4}
                    />
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.fieldLabel}>New Password (min 6 characters)</Text>
                  <View style={styles.inputWrapper}>
                    <Icon name="lock" size={18} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      value={newPassword}
                      onChangeText={setNewPassword}
                      secureTextEntry
                      placeholder="Enter new password"
                      placeholderTextColor="#94A3B8"
                    />
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.submitButton, forgotLoading && styles.submitButtonDisabled]}
                  onPress={handleForgotResetPassword}
                  disabled={forgotLoading}
                >
                  {forgotLoading ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <Text style={styles.submitButtonText}>Reset Password & Sign In</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  fullPageContainer: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#F8FAFC",
    width: "100%",
    height: Platform.OS === "web" ? "100vh" : "100%",
    minHeight: Platform.OS === "web" ? "100vh" : "100%",
    overflow: "hidden",
  },
  // HERO PANEL STYLES
  heroPanel: {
    flex: 1,
    backgroundColor: "#0B1329",
    padding: 56,
    justifyContent: "center",
    borderRightWidth: 1,
    borderRightColor: "#1E293B",
  },
  heroContent: {
    maxWidth: 520,
    alignSelf: "center",
    width: "100%",
  },
  heroBrandRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 40,
    gap: 16,
  },
  heroLogoBadge: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  heroLogoText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  heroBrandTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: -0.3,
  },
  heroBrandSub: {
    fontSize: 13,
    color: "#94A3B8",
    marginTop: 2,
  },
  heroPitch: {
    marginBottom: 36,
  },
  heroPitchHeading: {
    fontSize: 28,
    fontWeight: "800",
    color: "#F1F5F9",
    lineHeight: 36,
    letterSpacing: -0.5,
    marginBottom: 14,
  },
  heroPitchBody: {
    fontSize: 15,
    lineHeight: 24,
    color: "#94A3B8",
  },
  featureList: {
    gap: 20,
    marginBottom: 48,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
  },
  featureIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 2,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#F8FAFC",
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: 12,
    color: "#64748B",
    lineHeight: 18,
  },
  heroFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.08)",
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
  },
  liveText: {
    fontSize: 12,
    color: "#10B981",
    fontWeight: "500",
  },
  heroCopyright: {
    fontSize: 12,
    color: "#475569",
  },

  // FORM PANEL STYLES
  formPanel: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },
  formScrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
    width: "100%",
  },
  formCard: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 36,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 4,
  },
  formHeader: {
    marginBottom: 24,
  },
  mobileLogoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  mobileBrandTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  welcomeHeading: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0F172A",
    letterSpacing: -0.3,
  },
  welcomeSubtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 6,
    lineHeight: 18,
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
    padding: 4,
    marginBottom: 20,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 6,
  },
  tabButtonActive: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  tabButtonText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#64748B",
  },
  tabButtonTextActive: {
    color: COLORS.primary,
    fontWeight: "700",
  },
  noticeBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  errorNotice: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FCA5A5",
    borderWidth: 1,
  },
  errorNoticeText: {
    color: COLORS.danger,
    fontSize: 13,
    flex: 1,
  },
  infoNotice: {
    backgroundColor: "#EFF6FF",
    borderColor: "#BFDBFE",
    borderWidth: 1,
  },
  infoNoticeText: {
    color: COLORS.primary,
    fontSize: 13,
    flex: 1,
  },
  formGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 6,
  },
  passwordLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  forgotLink: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: "600",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    height: 46,
  },
  inputIcon: {
    marginRight: 10,
    flexShrink: 0,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: "#0F172A",
    height: "100%",
    paddingVertical: Platform.OS === "web" ? 0 : 4,
    paddingHorizontal: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    ...(Platform.OS === "web" ? { outlineStyle: "none" } : {}),
  },
  charCountBadge: {
    fontSize: 11,
    fontWeight: "600",
    color: "#94A3B8",
    marginLeft: 8,
    flexShrink: 0,
  },
  charCountBadgeActive: {
    color: "#16A34A",
  },
  eyeButton: {
    padding: 6,
  },
  otpRow: {
    flexDirection: "row",
    gap: 8,
  },
  otpRequestBtn: {
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  otpRequestBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.primary,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    height: 46,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  securityNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    gap: 6,
  },
  securityNoteText: {
    fontSize: 11,
    color: "#94A3B8",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 24,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0F172A",
  },
  modalSubtitle: {
    fontSize: 13,
    color: "#64748B",
    marginBottom: 16,
    lineHeight: 18,
  },
});
