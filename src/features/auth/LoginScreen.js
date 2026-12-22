import React from "react";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import BrandPanel, { ChefHatIcon, LogoMark } from "./components/BrandPanel";
import {
  AuthButton,
  InlineError,
  OtpInput,
  PhoneNumberInput,
  TextAction,
} from "./components/AuthControls";
import styles from "./LoginScreen.styles";
import useLogin, { OTP_LENGTH } from "./hooks/useLogin";

const maskPhone = (phone) =>
  `+91\u00A0${"•".repeat(Math.max(0, phone.length - 4))}${phone.slice(-4)}`;

/** Macra Kitchen staff sign-in: mobile number, then the 4-digit code. */
export default function LoginScreen(props) {
  const login = useLogin(props);
  const { layout, step } = login;
  const isMobile = layout === "mobile";

  return (
    <View style={styles.page}>
      {!isMobile ? <BrandPanel compact={layout === "tablet"} /> : null}

      <View style={styles.authSide}>
        <ScrollView
          contentContainerStyle={[styles.scroll, isMobile && styles.scrollMobile]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {isMobile ? (
            <View style={styles.mobileBrand}>
              <LogoMark size={40} />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.mobileBrandName}>Macra Kitchen</Text>
                <Text style={styles.mobileBrandTagline}>Kitchen Operations Workspace</Text>
              </View>
            </View>
          ) : null}

          <View style={[styles.card, isMobile && styles.cardMobile]}>
            <View style={styles.cardHeader}>
              <ChefHatIcon size={44} />
              {step === "phone" ? (
                <>
                  <Text
                    style={[styles.heading, isMobile && styles.headingMobile]}
                    accessibilityRole="header"
                  >
                    Welcome back
                  </Text>
                  <Text style={styles.subheading}>Sign in to your Macra Kitchen account.</Text>
                </>
              ) : (
                <>
                  <Text
                    style={[styles.heading, isMobile && styles.headingMobile]}
                    accessibilityRole="header"
                  >
                    Verify your mobile number
                  </Text>
                  <Text style={styles.subheading}>
                    Enter the verification code sent to{" "}
                    <Text style={styles.subheadingStrong}>{maskPhone(login.phone)}</Text>
                  </Text>
                </>
              )}
            </View>

            {step === "phone" ? (
              <View key="phone" style={styles.form}>
                <PhoneNumberInput
                  value={login.phone}
                  onChangeText={login.updatePhone}
                  onSubmit={login.requestOtp}
                  error={login.phoneError}
                  autoFocus={!isMobile}
                />
                <AuthButton
                  label="Send OTP"
                  showArrow
                  onPress={login.requestOtp}
                  loading={login.sending}
                  accessibilityLabel={login.sending ? "Sending code" : "Send OTP"}
                />
              </View>
            ) : (
              <View key="otp" style={styles.form}>
                <OtpInput
                  length={OTP_LENGTH}
                  value={login.otp}
                  onChangeText={login.updateOtp}
                  error={login.otpError}
                  autoFocus
                />
                <InlineError message={!login.otpError ? login.notice : null} tone="success" />
                <View style={styles.otpActions}>
                  <TextAction
                    label="Edit mobile number"
                    onPress={login.editPhone}
                    disabled={login.verifying}
                  />
                  {login.resendIn > 0 ? (
                    <Text style={styles.countdown} accessibilityLiveRegion="polite">
                      Resend code in {login.resendIn}s
                    </Text>
                  ) : (
                    <TextAction
                      label={login.sending ? "Sending…" : "Resend code"}
                      onPress={login.requestOtp}
                      disabled={login.sending || login.verifying}
                    />
                  )}
                </View>
                <AuthButton
                  label="Verify & Sign In"
                  onPress={login.verifyOtp}
                  loading={login.verifying}
                  disabled={login.otp.length !== OTP_LENGTH}
                  accessibilityLabel={login.verifying ? "Verifying code" : "Verify and sign in"}
                />
              </View>
            )}

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>
            <Text style={styles.support}>
              <Text style={styles.supportStrong}>Unable to access your account?</Text>
              {"\n"}This application is exclusively available to authorized Macra team members.
              Please contact the Macra team for assistance with account access.
            </Text>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Contact Macra at support@macrafood.in"
              onPress={() =>
                Linking.openURL(
                  "mailto:support@macrafood.in?subject=Macra%20Kitchen%20Access%20Support"
                ).catch(() => {})
              }
              style={{
                marginTop: 8,
                alignSelf: "center",
                paddingVertical: 6,
                paddingHorizontal: 10,
              }}
            >
              <Text style={[styles.supportStrong, { textDecorationLine: "underline" }]}>
                Contact Macra: support@macrafood.in
              </Text>
            </Pressable>
          </View>

          <View style={[styles.footer, isMobile && styles.footerMobile]}>
            <Text style={styles.footerText}>
              © {new Date().getFullYear()} Macra Technologies Pvt. Ltd.
            </Text>
            <Text style={styles.footerText}>Authorized personnel only</Text>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
