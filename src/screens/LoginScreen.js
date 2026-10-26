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

  // Focus states for enhanced UI rings
  const [phoneFocused, setPhoneFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [otpFocused, setOtpFocused] = useState(false);

  // Forgot Password Modal State
  const [forgotModalVisible, setForgotModalVisible] = useState(false);
  const [forgotPhone, setForgotPhone] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState(null);
  const [forgotSuccess, setForgotSuccess] = useState(null);

  // Quick Demo Fill helper
  const handleQuickFill = (demoPhone, demoMethod = "otp") => {
    setPhone(demoPhone);
    setAuthMethod(demoMethod);
    setErrorMessage(null);
    if (demoMethod === "otp") {
      setOtp("0000");
    }
  };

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
      setErrorMessage("Please enter a valid 10-digit mobile number first.");
      return;
    }

    try {
      setLoading(true);
      await requestStaffOtp(cleanedPhone);
      setErrorMessage("Verification code sent to your registered mobile (Test OTP: 0000).");
    } catch (err) {
      setErrorMessage(err.message || "Failed to send verification code.");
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
      setErrorMessage("Please enter the 4-digit verification code.");
      return;
    }

    try {
      setLoading(true);
      const res = await verifyStaffOtp(cleanedPhone, otp.trim());
      if (onLoginSuccess) {
        onLoginSuccess(res.staff);
      }
    } catch (err) {
      setErrorMessage(err.message || "Invalid verification code.");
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
      setForgotSuccess("Verification code sent! (Dev OTP: 0000)");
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
            {/* Brand Header */}
            <View style={styles.heroBrandRow}>
              <View style={styles.heroLogoBadge}>
                <Text style={styles.heroLogoText}>MK</Text>
              </View>
              <View>
                <Text style={styles.heroBrandTitle}>Macra Kitchen</Text>
                <Text style={styles.heroBrandSub}>Enterprise Cloud Kitchen Platform</Text>
              </View>
            </View>

            {/* Pitch Text */}
            <View style={styles.heroPitch}>
              <Text style={styles.heroPitchHeading}>
                Centralized Operations, Multi-Branch Agility
              </Text>
              <Text style={styles.heroPitchBody}>
                Real-time kitchen telemetry, dynamic branch roster reassignments, standardized Bill of Materials (BOM) costing, and digital HACCP food safety checklists across dark stores.
              </Text>
            </View>

            {/* Feature Highlight Cards */}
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

            {/* Footer Trust Indicators */}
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
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.formCard}>
            {/* Header / Title */}
            <View style={styles.formHeader}>
              <View style={styles.brandBadgeHeader}>
                <View style={styles.heroLogoBadgeSmall}>
                  <Text style={styles.heroLogoTextSmall}>MK</Text>
                </View>
                <View>
                  <Text style={styles.brandTitleText}>Macra Kitchen</Text>
                  <Text style={styles.brandSubtitleText}>Kitchen Terminal Workstation</Text>
                </View>
              </View>

              <Text style={styles.welcomeHeading}>Sign In to Operations</Text>
              <Text style={styles.welcomeSubtitle}>
                Authenticate with your registered workstation mobile number to manage kitchen inventory, batches, and checklists.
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
                activeOpacity={0.8}
              >
                <Icon
                  name="lock"
                  size={14}
                  color={authMethod === "password" ? COLORS.primary : "#64748B"}
                  style={{ marginRight: 6 }}
                />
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
                activeOpacity={0.8}
              >
                <Icon
                  name="key"
                  size={14}
                  color={authMethod === "otp" ? COLORS.primary : "#64748B"}
                  style={{ marginRight: 6 }}
                />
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

            {/* Field 1: Registered Mobile Number */}
            <View style={styles.formGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.fieldLabel}>Registered Mobile Number</Text>
                <Text style={styles.fieldHint}>10 Digits</Text>
              </View>
              <View
                style={[
                  styles.inputWrapper,
                  phoneFocused && styles.inputWrapperFocused,
                ]}
              >
                {/* Country Code Prefix Pill */}
                <View style={styles.countryCodePill}>
                  <Text style={styles.countryCodeText}>+91</Text>
                </View>
                <View style={styles.verticalDivider} />
                <Icon name="phone" size={17} color={phoneFocused ? COLORS.primary : "#64748B"} style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter 10-digit mobile number"
                  placeholderTextColor="#94A3B8"
                  value={phone}
                  onChangeText={(val) => {
                    const digits = val.replace(/[^0-9]/g, "").slice(0, 10);
                    setPhone(digits);
                  }}
                  onFocus={() => setPhoneFocused(true)}
                  onBlur={() => setPhoneFocused(false)}
                  keyboardType="phone-pad"
                  maxLength={10}
                  autoCapitalize="none"
                />
                {phone.length === 10 ? (
                  <View style={styles.validCheckBadge}>
                    <Icon name="check" size={13} color="#16A34A" />
                  </View>
                ) : phone.length > 0 ? (
                  <Text style={styles.charCountBadge}>
                    {phone.length}/10
                  </Text>
                ) : null}
              </View>
            </View>

            {/* Field 2: Password vs OTP */}
            {authMethod === "password" ? (
              <View style={styles.formGroup}>
                <View style={styles.passwordLabelRow}>
                  <Text style={styles.fieldLabel}>Account Password</Text>
                  <TouchableOpacity
                    onPress={() => {
                      setForgotPhone(phone);
                      setForgotStep(1);
                      setForgotError(null);
                      setForgotSuccess(null);
                      setForgotModalVisible(true);
                    }}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Text style={styles.forgotLink}>Forgot Password?</Text>
                  </TouchableOpacity>
                </View>
                <View
                  style={[
                    styles.inputWrapper,
                    passwordFocused && styles.inputWrapperFocused,
                  ]}
                >
                  <Icon name="lock" size={17} color={passwordFocused ? COLORS.primary : "#64748B"} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.textInput, { flex: 1 }]}
                    placeholder="Enter your account password"
                    placeholderTextColor="#94A3B8"
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setPasswordFocused(true)}
                    onBlur={() => setPasswordFocused(false)}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeButton}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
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
                <View style={styles.labelRow}>
                  <Text style={styles.fieldLabel}>4-Digit Verification Code</Text>
                  <View style={styles.devOtpTag}>
                    <Text style={styles.devOtpTagText}>Dev OTP: 0000</Text>
                  </View>
                </View>
                <View style={styles.otpRow}>
                  <View
                    style={[
                      styles.inputWrapper,
                      { flex: 1 },
                      otpFocused && styles.inputWrapperFocused,
                    ]}
                  >
                    <Icon name="key" size={17} color={otpFocused ? COLORS.primary : "#64748B"} style={styles.inputIcon} />
                    <TextInput
                      style={[styles.textInput, styles.otpTextInput]}
                      placeholder="0000"
                      placeholderTextColor="#CBD5E1"
                      value={otp}
                      onChangeText={(val) => {
                        const digits = val.replace(/[^0-9]/g, "").slice(0, 4);
                        setOtp(digits);
                      }}
                      onFocus={() => setOtpFocused(true)}
                      onBlur={() => setOtpFocused(false)}
                      keyboardType="number-pad"
                      maxLength={4}
                    />
                  </View>
                  <TouchableOpacity
                    style={styles.otpRequestBtn}
                    onPress={handleRequestOtp}
                    disabled={loading}
                    activeOpacity={0.8}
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
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <View style={styles.submitBtnContent}>
                  <Text style={styles.submitButtonText}>
                    {authMethod === "password" ? "Sign In to Operations" : "Verify & Open Console"}
                  </Text>
                  <Icon name="arrow-right" size={16} color="#FFFFFF" style={{ marginLeft: 8 }} />
                </View>
              )}
            </TouchableOpacity>

            {/* Quick Demo Pre-fill Chips */}
            <View style={styles.demoFillSection}>
              <Text style={styles.demoFillTitle}>Fast Demo Sign-In (Click to pre-fill):</Text>
              <View style={styles.demoChipsRow}>
                <TouchableOpacity
                  style={styles.demoChip}
                  onPress={() => handleQuickFill("9999999999", "otp")}
                  activeOpacity={0.7}
                >
                  <Text style={styles.demoChipText}>👑 Super Admin</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.demoChip}
                  onPress={() => handleQuickFill("9999999994", "otp")}
                  activeOpacity={0.7}
                >
                  <Text style={styles.demoChipText}>👨‍🍳 Manager</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.demoChip}
                  onPress={() => handleQuickFill("9876543210", "otp")}
                  activeOpacity={0.7}
                >
                  <Text style={styles.demoChipText}>📦 Inventory</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Security Guarantee Note */}
            <View style={styles.securityNote}>
              <Icon name="shield" size={13} color="#64748B" />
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
              <TouchableOpacity
                onPress={() => setForgotModalVisible(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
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
                  Enter your registered mobile number to receive a one-time verification code.
                </Text>
                <View style={styles.formGroup}>
                  <Text style={styles.fieldLabel}>Registered Mobile Number</Text>
                  <View style={styles.inputWrapper}>
                    <Icon name="phone" size={17} color="#64748B" style={styles.inputIcon} />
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
                  Enter the 4-digit verification code and your new account password.
                </Text>
                <View style={styles.formGroup}>
                  <Text style={styles.fieldLabel}>4-Digit Code (Dev OTP: 0000)</Text>
                  <View style={styles.inputWrapper}>
                    <Icon name="key" size={17} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                      style={[styles.textInput, styles.otpTextInput]}
                      value={forgotOtp}
                      onChangeText={setForgotOtp}
                      keyboardType="number-pad"
                      placeholder="0000"
                      placeholderTextColor="#CBD5E1"
                      maxLength={4}
                    />
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.fieldLabel}>New Password (min 6 characters)</Text>
                  <View style={styles.inputWrapper}>
                    <Icon name="lock" size={17} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      value={newPassword}
                      onChangeText={setNewPassword}
                      secureTextEntry
                      placeholder="Enter new secure password"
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
    maxWidth: 460,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 36,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.07,
    shadowRadius: 32,
    elevation: 4,
  },
  formHeader: {
    marginBottom: 24,
  },
  brandBadgeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  heroLogoBadgeSmall: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  heroLogoTextSmall: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  brandTitleText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0F172A",
  },
  brandSubtitleText: {
    fontSize: 12,
    color: "#64748B",
  },
  welcomeHeading: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.4,
  },
  welcomeSubtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 6,
    lineHeight: 19,
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    padding: 4,
    marginBottom: 22,
  },
  tabButton: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: 9,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },
  tabButtonActive: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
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
    padding: 12,
    borderRadius: 10,
    marginBottom: 18,
    gap: 10,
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
    lineHeight: 18,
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
    lineHeight: 18,
  },
  formGroup: {
    marginBottom: 18,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 7,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1E293B",
  },
  fieldHint: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "500",
  },
  devOtpTag: {
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  devOtpTagText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#059669",
  },
  passwordLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 7,
  },
  forgotLink: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: "600",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    height: 48,
    transition: "border-color 0.2s ease, box-shadow 0.2s ease",
  },
  inputWrapperFocused: {
    borderColor: COLORS.primary,
    backgroundColor: "#FFFFFF",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  countryCodePill: {
    paddingRight: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  countryCodeText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#475569",
  },
  verticalDivider: {
    width: 1,
    height: 20,
    backgroundColor: "#E2E8F0",
    marginRight: 10,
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
  otpTextInput: {
    fontSize: 16,
    letterSpacing: 4,
    fontWeight: "700",
    color: "#0F172A",
  },
  validCheckBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#DCFCE7",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 6,
  },
  charCountBadge: {
    fontSize: 11,
    fontWeight: "600",
    color: "#94A3B8",
    marginLeft: 8,
    flexShrink: 0,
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
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  otpRequestBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primary,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    height: 48,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 6,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 3,
  },
  submitButtonDisabled: {
    opacity: 0.65,
  },
  submitBtnContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  demoFillSection: {
    marginTop: 22,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  demoFillTitle: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  demoChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  demoChip: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  demoChipText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#334155",
  },
  securityNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
    gap: 6,
  },
  securityNoteText: {
    fontSize: 11,
    color: "#94A3B8",
    textAlign: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalCard: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 28,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.3,
  },
  modalSubtitle: {
    fontSize: 13,
    color: "#64748B",
    marginBottom: 18,
    lineHeight: 19,
  },
});
