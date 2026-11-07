import React from "react";
import {
  View as _View,
  Text as _Text,
  TextInput as _TextInput,
  TouchableOpacity as _TouchableOpacity,
  ActivityIndicator as _ActivityIndicator,
  ScrollView as _ScrollView,
} from "react-native";
import { COLORS } from "../../theme/colors";
import _Icon from "../../components/ui/Icon";
import styles from "./LoginScreen.styles";
import useLogin from "./hooks/useLogin";

export default function LoginScreen(props) {
  const {
    errorMessage,
    handleRequestOtp,
    handleVerifyOtp,
    isDesktop,
    loading,
    otp,
    otpFocused,
    phone,
    phoneFocused,
    setOtp,
    setOtpFocused,
    setPhone,
    setPhoneFocused,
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

            {/* Field 2: 4-Digit Verification Code */}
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

            {/* Submit Button */}
            <_TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleVerifyOtp}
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
    </_View>
  );
}
