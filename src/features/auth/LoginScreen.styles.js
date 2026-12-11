import { Platform, StyleSheet } from "react-native";
import { AUTH_COLORS, AUTH_FONT, AUTH_TYPE } from "../../theme/authTokens";

const web = (style) => (Platform.OS === "web" ? style : null);

const styles = StyleSheet.create({
  page: {
    flex: 1,
    flexDirection: "row",
    width: "100%",
    minHeight: Platform.OS === "web" ? "100dvh" : "100%",
    backgroundColor: AUTH_COLORS.snow,
  },
  authSide: { flex: 1, backgroundColor: AUTH_COLORS.snow },
  scroll: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    paddingTop: 48,
    paddingBottom: 24,
  },
  scrollMobile: {
    justifyContent: "flex-start",
    paddingHorizontal: 24,
    paddingTop: 32,
    ...web({
      paddingTop: "max(32px, env(safe-area-inset-top))",
      paddingBottom: "max(24px, env(safe-area-inset-bottom))",
    }),
  },
  mobileBrand: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "stretch",
    marginBottom: 32,
  },
  mobileBrandName: {
    fontFamily: AUTH_FONT,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "700",
    color: AUTH_COLORS.text,
  },
  mobileBrandTagline: {
    fontFamily: AUTH_FONT,
    fontSize: 13,
    lineHeight: 18,
    color: AUTH_COLORS.textSecondary,
  },
  card: {
    width: "100%",
    maxWidth: 480,
    backgroundColor: AUTH_COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AUTH_COLORS.cardBorder,
    paddingHorizontal: 40,
    paddingVertical: 40,
    ...web({ boxShadow: "0 1px 2px rgba(24, 24, 27, 0.04), 0 8px 24px rgba(24, 24, 27, 0.04)" }),
  },
  cardMobile: {
    paddingHorizontal: 0,
    paddingVertical: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    ...web({ boxShadow: "none" }),
  },
  cardHeader: { alignItems: "center", marginBottom: 32 },
  heading: {
    fontFamily: AUTH_FONT,
    color: AUTH_COLORS.text,
    marginTop: 16,
    textAlign: "center",
    ...AUTH_TYPE.heading,
  },
  headingMobile: AUTH_TYPE.headingMobile,
  subheading: {
    fontFamily: AUTH_FONT,
    color: AUTH_COLORS.textSecondary,
    marginTop: 8,
    textAlign: "center",
    ...AUTH_TYPE.body,
  },
  subheadingStrong: { color: AUTH_COLORS.text, fontWeight: "500" },
  form: {
    gap: 20,
    ...web({
      animationKeyframes: [
        {
          from: { opacity: 0, transform: [{ translateY: 4 }] },
          to: { opacity: 1, transform: [{ translateY: 0 }] },
        },
      ],
      animationDuration: "200ms",
    }),
  },
  otpActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: -4,
  },
  countdown: { fontFamily: AUTH_FONT, color: AUTH_COLORS.textSecondary, ...AUTH_TYPE.helper },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 28,
    marginBottom: 20,
    gap: 14,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: AUTH_COLORS.divider },
  dividerText: { fontFamily: AUTH_FONT, color: AUTH_COLORS.textSecondary, fontSize: 13 },
  support: {
    fontFamily: AUTH_FONT,
    color: AUTH_COLORS.textSecondary,
    textAlign: "center",
    fontSize: 14,
    lineHeight: 20,
  },
  supportStrong: { color: AUTH_COLORS.text, fontWeight: "500" },
  footer: {
    width: "100%",
    maxWidth: 560,
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 48,
    gap: 12,
  },
  footerMobile: { flexDirection: "column", alignItems: "center", gap: 4, marginTop: 40 },
  footerText: { fontFamily: AUTH_FONT, color: AUTH_COLORS.textSecondary, ...AUTH_TYPE.footer },
});

export default styles;
