import React from "react";
import {
  View as _View,
  Text as _Text,
  TextInput as _TextInput,
  TouchableOpacity as _TouchableOpacity,
  ActivityIndicator as _ActivityIndicator,
  Modal as _Modal,
  ScrollView as _ScrollView,
} from "react-native";
import { COLORS } from "../../theme/colors";
import _Icon from "../../components/ui/Icon";
import styles from "./LoginScreen.styles";
import useLogin from "./hooks/useLogin";

export default function LoginScreen(props) {
  const { onLoginSuccess } = props;
  const {
    authMethod,
    errorMessage,
    forgotError,
    forgotLoading,
    forgotModalVisible,
    forgotOtp,
    forgotPhone,
    forgotStep,
    forgotSuccess,
    handleForgotRequestOtp,
    handleForgotResetPassword,
    handlePasswordLogin,
    handleRequestOtp,
    handleVerifyOtp,
    isDesktop,
    loading,
    newPassword,
    otp,
    otpFocused,
    password,
    passwordFocused,
    phone,
    phoneFocused,
    setAuthMethod,
    setErrorMessage,
    setForgotError,
    setForgotModalVisible,
    setForgotOtp,
    setForgotPhone,
    setForgotStep,
    setForgotSuccess,
    setNewPassword,
    setOtp,
    setOtpFocused,
    setPassword,
    setPasswordFocused,
    setPhone,
    setPhoneFocused,
    setShowPassword,
    showPassword,
  } = useLogin(props);

  return (
    <_View style={styles.fullPageContainer}>
      {/* LEFT HERO PANEL (DESKTOP) */}
      {isDesktop ? (
        <_View style={styles.heroPanel}>
          <_View style={styles.heroContent}>
            {/* Brand Header */}
            <_View style={styles.heroBrandRow}>
              <_View style={styles.heroLogoBadge}>
                <_Text style={styles.heroLogoText}>MK</_Text>
              </_View>
              <_View>
                <_Text style={styles.heroBrandTitle}>Macra Kitchen</_Text>
                <_Text style={styles.heroBrandSub}>Enterprise Cloud Kitchen Platform</_Text>
              </_View>
            </_View>

            {/* Pitch Text */}
            <_View style={styles.heroPitch}>
              <_Text style={styles.heroPitchHeading}>
                Centralized Operations, Multi-Branch Agility
              </_Text>
              <_Text style={styles.heroPitchBody}>
                Real-time kitchen telemetry, dynamic branch roster reassignments, standardized Bill
                of Materials (BOM) costing, and digital HACCP food safety checklists across dark
                stores.
              </_Text>
            </_View>

            {/* Feature Highlight Cards */}
            <_View style={styles.featureList}>
              <_View style={styles.featureItem}>
                <_View style={styles.featureIconWrap}>
                  <_Icon name="store" size={18} color="#60A5FA" />
                </_View>
                <_View style={{ flex: 1 }}>
                  <_Text style={styles.featureTitle}>Dynamic Branch Scoping</_Text>
                  <_Text style={styles.featureDesc}>
                    Chefs and kitchen managers instantly access assigned outlets with automated
                    permission gating.
                  </_Text>
                </_View>
              </_View>

              <_View style={styles.featureItem}>
                <_View style={styles.featureIconWrap}>
                  <_Icon name="check-square" size={18} color="#34D399" />
                </_View>
                <_View style={{ flex: 1 }}>
                  <_Text style={styles.featureTitle}>Digital Compliance & Audits</_Text>
                  <_Text style={styles.featureDesc}>
                    Live opening, prep, and closing hygiene checklists with photo verification.
                  </_Text>
                </_View>
              </_View>

              <_View style={styles.featureItem}>
                <_View style={styles.featureIconWrap}>
                  <_Icon name="activity" size={18} color="#FBBF24" />
                </_View>
                <_View style={{ flex: 1 }}>
                  <_Text style={styles.featureTitle}>Atomic Stock Tracking</_Text>
                  <_Text style={styles.featureDesc}>
                    Automatic ingredient deduction on batch prep, real-time wastage logs, and
                    shelf-life monitoring.
                  </_Text>
                </_View>
              </_View>
            </_View>

            {/* Footer Trust Indicators */}
            <_View style={styles.heroFooter}>
              <_View style={styles.liveIndicator}>
                <_View style={styles.liveDot} />
                <_Text style={styles.liveText}>Cloud Kitchen Network Active</_Text>
              </_View>
              <_Text style={styles.heroCopyright}>v2.4.0 • Enterprise Edition</_Text>
            </_View>
          </_View>
        </_View>
      ) : null}

      {/* RIGHT LOGIN FORM PANEL */}
      <_View style={styles.formPanel}>
        <_ScrollView
          contentContainerStyle={styles.formScrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <_View style={styles.formCard}>
            {/* Header / Title */}
            <_View style={styles.formHeader}>
              <_View style={styles.brandBadgeHeader}>
                <_View style={styles.heroLogoBadgeSmall}>
                  <_Text style={styles.heroLogoTextSmall}>MK</_Text>
                </_View>
                <_View>
                  <_Text style={styles.brandTitleText}>Macra Kitchen</_Text>
                  <_Text style={styles.brandSubtitleText}>Kitchen Terminal Workstation</_Text>
                </_View>
              </_View>

              <_Text style={styles.welcomeHeading}>Sign In</_Text>
              <_Text style={styles.welcomeSubtitle}>
                Authenticate with your registered workstation mobile number to manage kitchen
                inventory, batches, and checklists.
              </_Text>
            </_View>

            {/* Tab Selector: Password vs OTP */}
            <_View style={styles.tabContainer}>
              <_TouchableOpacity
                style={[styles.tabButton, authMethod === "password" && styles.tabButtonActive]}
                onPress={() => {
                  setAuthMethod("password");
                  setErrorMessage(null);
                }}
                activeOpacity={0.8}
              >
                <_Icon
                  name="lock"
                  size={14}
                  color={authMethod === "password" ? COLORS.primary : "#64748B"}
                  style={{ marginRight: 6 }}
                />
                <_Text
                  style={[
                    styles.tabButtonText,
                    authMethod === "password" && styles.tabButtonTextActive,
                  ]}
                >
                  Password Login
                </_Text>
              </_TouchableOpacity>
              <_TouchableOpacity
                style={[styles.tabButton, authMethod === "otp" && styles.tabButtonActive]}
                onPress={() => {
                  setAuthMethod("otp");
                  setErrorMessage(null);
                }}
                activeOpacity={0.8}
              >
                <_Icon
                  name="key"
                  size={14}
                  color={authMethod === "otp" ? COLORS.primary : "#64748B"}
                  style={{ marginRight: 6 }}
                />
                <_Text
                  style={[styles.tabButtonText, authMethod === "otp" && styles.tabButtonTextActive]}
                >
                  Quick OTP Login
                </_Text>
              </_TouchableOpacity>
            </_View>

            {/* Error / Notice Banner */}
            {errorMessage ? (
              <_View
                style={[
                  styles.noticeBanner,
                  errorMessage.startsWith("Verification") ? styles.infoNotice : styles.errorNotice,
                ]}
              >
                <_Icon
                  name={errorMessage.startsWith("Verification") ? "info" : "alert-circle"}
                  size={16}
                  color={errorMessage.startsWith("Verification") ? COLORS.primary : COLORS.danger}
                />
                <_Text
                  style={[
                    styles.noticeText,
                    errorMessage.startsWith("Verification")
                      ? styles.infoNoticeText
                      : styles.errorNoticeText,
                  ]}
                >
                  {errorMessage}
                </_Text>
              </_View>
            ) : null}

            {/* Field 1: Registered Mobile Number */}
            <_View style={styles.formGroup}>
              <_View style={styles.labelRow}>
                <_Text style={styles.fieldLabel}>Registered Mobile Number</_Text>
                <_Text style={styles.fieldHint}>10 Digits</_Text>
              </_View>
              <_View style={[styles.inputWrapper, phoneFocused && styles.inputWrapperFocused]}>
                {/* Country Code Prefix Pill */}
                <_View style={styles.countryCodePill}>
                  <_Text style={styles.countryCodeText}>+91</_Text>
                </_View>
                <_View style={styles.verticalDivider} />
                <_Icon
                  name="phone"
                  size={17}
                  color={phoneFocused ? COLORS.primary : "#64748B"}
                  style={styles.inputIcon}
                />
                <_TextInput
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
                  <_View style={styles.validCheckBadge}>
                    <_Icon name="check" size={13} color="#16A34A" />
                  </_View>
                ) : phone.length > 0 ? (
                  <_Text style={styles.charCountBadge}>{phone.length}/10</_Text>
                ) : null}
              </_View>
            </_View>

            {/* Field 2: Password vs OTP */}
            {authMethod === "password" ? (
              <_View style={styles.formGroup}>
                <_View style={styles.passwordLabelRow}>
                  <_Text style={styles.fieldLabel}>Account Password</_Text>
                  <_TouchableOpacity
                    onPress={() => {
                      setForgotPhone(phone);
                      setForgotStep(1);
                      setForgotError(null);
                      setForgotSuccess(null);
                      setForgotModalVisible(true);
                    }}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <_Text style={styles.forgotLink}>Forgot Password?</_Text>
                  </_TouchableOpacity>
                </_View>
                <_View style={[styles.inputWrapper, passwordFocused && styles.inputWrapperFocused]}>
                  <_Icon
                    name="lock"
                    size={17}
                    color={passwordFocused ? COLORS.primary : "#64748B"}
                    style={styles.inputIcon}
                  />
                  <_TextInput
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
                  <_TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeButton}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <_Icon name={showPassword ? "eye-off" : "eye"} size={18} color="#64748B" />
                  </_TouchableOpacity>
                </_View>
              </_View>
            ) : (
              <_View style={styles.formGroup}>
                <_View style={styles.labelRow}>
                  <_Text style={styles.fieldLabel}>4-Digit Verification Code</_Text>
                  <_View style={styles.devOtpTag}>
                    <_Text style={styles.devOtpTagText}>Dev OTP: 0000</_Text>
                  </_View>
                </_View>
                <_View style={styles.otpRow}>
                  <_View
                    style={[
                      styles.inputWrapper,
                      { flex: 1 },
                      otpFocused && styles.inputWrapperFocused,
                    ]}
                  >
                    <_Icon
                      name="key"
                      size={17}
                      color={otpFocused ? COLORS.primary : "#64748B"}
                      style={styles.inputIcon}
                    />
                    <_TextInput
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
                  </_View>
                  <_TouchableOpacity
                    style={styles.otpRequestBtn}
                    onPress={handleRequestOtp}
                    disabled={loading}
                    activeOpacity={0.8}
                  >
                    <_Text style={styles.otpRequestBtnText}>Send Code</_Text>
                  </_TouchableOpacity>
                </_View>
              </_View>
            )}

            {/* Submit Button */}
            <_TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={authMethod === "password" ? handlePasswordLogin : handleVerifyOtp}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <_ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <_View style={styles.submitBtnContent}>
                  <_Text style={styles.submitButtonText}>Sign In</_Text>
                  <_Icon name="arrow-right" size={16} color="#FFFFFF" style={{ marginLeft: 8 }} />
                </_View>
              )}
            </_TouchableOpacity>

            {/* Security Guarantee Note */}
            <_View style={styles.securityNote}>
              <_Icon name="shield" size={13} color="#64748B" />
              <_Text style={styles.securityNoteText}>
                Encrypted terminal connection • Authorized staff access only
              </_Text>
            </_View>
          </_View>
        </_ScrollView>
      </_View>

      {/* FORGOT PASSWORD MODAL */}
      <_Modal
        visible={forgotModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setForgotModalVisible(false)}
      >
        <_View style={styles.modalOverlay}>
          <_View style={styles.modalCard}>
            <_View style={styles.modalHeader}>
              <_Text style={styles.modalTitle}>Reset Kitchen Password</_Text>
              <_TouchableOpacity
                onPress={() => setForgotModalVisible(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <_Icon name="x" size={20} color="#64748B" />
              </_TouchableOpacity>
            </_View>

            {forgotError ? (
              <_View style={[styles.noticeBanner, styles.errorNotice]}>
                <_Icon name="alert-circle" size={16} color={COLORS.danger} />
                <_Text style={[styles.noticeText, styles.errorNoticeText]}>{forgotError}</_Text>
              </_View>
            ) : null}

            {forgotSuccess ? (
              <_View style={[styles.noticeBanner, styles.infoNotice]}>
                <_Icon name="check-circle" size={16} color={COLORS.success} />
                <_Text style={[styles.noticeText, styles.infoNoticeText]}>{forgotSuccess}</_Text>
              </_View>
            ) : null}

            {forgotStep === 1 ? (
              <_View>
                <_Text style={styles.modalSubtitle}>
                  Enter your registered mobile number to receive a one-time verification code.
                </_Text>
                <_View style={styles.formGroup}>
                  <_Text style={styles.fieldLabel}>Registered Mobile Number</_Text>
                  <_View style={styles.inputWrapper}>
                    <_Icon name="phone" size={17} color="#64748B" style={styles.inputIcon} />
                    <_TextInput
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
                  </_View>
                </_View>
                <_TouchableOpacity
                  style={[styles.submitButton, forgotLoading && styles.submitButtonDisabled]}
                  onPress={handleForgotRequestOtp}
                  disabled={forgotLoading}
                >
                  {forgotLoading ? (
                    <_ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <_Text style={styles.submitButtonText}>Send Verification Code</_Text>
                  )}
                </_TouchableOpacity>
              </_View>
            ) : (
              <_View>
                <_Text style={styles.modalSubtitle}>
                  Enter the 4-digit verification code and your new account password.
                </_Text>
                <_View style={styles.formGroup}>
                  <_Text style={styles.fieldLabel}>4-Digit Code (Dev OTP: 0000)</_Text>
                  <_View style={styles.inputWrapper}>
                    <_Icon name="key" size={17} color="#64748B" style={styles.inputIcon} />
                    <_TextInput
                      style={[styles.textInput, styles.otpTextInput]}
                      value={forgotOtp}
                      onChangeText={setForgotOtp}
                      keyboardType="number-pad"
                      placeholder="0000"
                      placeholderTextColor="#CBD5E1"
                      maxLength={4}
                    />
                  </_View>
                </_View>

                <_View style={styles.formGroup}>
                  <_Text style={styles.fieldLabel}>New Password (min 6 characters)</_Text>
                  <_View style={styles.inputWrapper}>
                    <_Icon name="lock" size={17} color="#64748B" style={styles.inputIcon} />
                    <_TextInput
                      style={styles.textInput}
                      value={newPassword}
                      onChangeText={setNewPassword}
                      secureTextEntry
                      placeholder="Enter new secure password"
                      placeholderTextColor="#94A3B8"
                    />
                  </_View>
                </_View>

                <_TouchableOpacity
                  style={[styles.submitButton, forgotLoading && styles.submitButtonDisabled]}
                  onPress={handleForgotResetPassword}
                  disabled={forgotLoading}
                >
                  {forgotLoading ? (
                    <_ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <_Text style={styles.submitButtonText}>Reset Password & Sign In</_Text>
                  )}
                </_TouchableOpacity>
              </_View>
            )}
          </_View>
        </_View>
      </_Modal>
    </_View>
  );
}
