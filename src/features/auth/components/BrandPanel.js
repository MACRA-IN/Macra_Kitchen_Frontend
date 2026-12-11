import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { AUTH_COLORS, AUTH_FONT, AUTH_TYPE } from "../../../theme/authTokens";

/** Decorative inline SVG (web). Hidden from assistive technology; renders nothing on native. */
export function DecorativeSvg({ width, height, viewBox, children, style, preserveAspectRatio }) {
  if (Platform.OS !== "web") return null;
  return React.createElement(
    "svg",
    {
      width,
      height,
      viewBox,
      preserveAspectRatio,
      fill: "none",
      "aria-hidden": "true",
      focusable: "false",
      style: { display: "block", ...style },
    },
    children
  );
}

const el = (type, props) => React.createElement(type, props);

/** Outlined chef hat (24px grid), used in the card header. */
export function ChefHatIcon({ size = 40, color = AUTH_COLORS.brand }) {
  return (
    <DecorativeSvg width={size} height={size} viewBox="0 0 48 48">
      {el("path", {
        d: "M14 30v-4.2A8 8 0 0 1 16.5 10.6a9.5 9.5 0 0 1 15 0A8 8 0 0 1 34 25.8V30",
        stroke: color,
        strokeWidth: 2.4,
        strokeLinecap: "round",
        strokeLinejoin: "round",
      })}
      {el("path", {
        d: "M14 30h20v6.5a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 14 36.5z",
        stroke: color,
        strokeWidth: 2.4,
        strokeLinejoin: "round",
      })}
      {el("path", { d: "M14 34h20", stroke: color, strokeWidth: 2.4 })}
    </DecorativeSvg>
  );
}

/** Macra Kitchen logo mark (the existing "MK" badge). */
export function LogoMark({ size = 52 }) {
  return (
    <View style={[styles.logo, { width: size, height: size, borderRadius: size * 0.23 }]}>
      <Text style={[styles.logoText, { fontSize: size * 0.36 }]} accessibilityElementsHidden>
        MK
      </Text>
    </View>
  );
}

/** Pink monochrome kitchen illustration: soft shapes, a serving cloche and an outlined chef hat. */
function KitchenIllustration() {
  return (
    <DecorativeSvg
      width="100%"
      height="100%"
      viewBox="0 0 520 300"
      preserveAspectRatio="xMidYMax slice"
    >
      {el("path", {
        d: "M0 210C70 150 150 168 210 196c62 29 118 26 176-12 52-34 98-38 134-22v138H0z",
        fill: AUTH_COLORS.petal,
        opacity: 0.45,
      })}
      {el("path", {
        d: "M0 250c90-46 170-40 250-6 74 31 160 30 270-20v76H0z",
        fill: AUTH_COLORS.petal,
        opacity: 0.55,
      })}
      {/* Chef hat, outlined, behind the cloche */}
      {el("path", {
        d: "M300 300v-58a52 52 0 0 1 18-98 62 62 0 0 1 98 0 52 52 0 0 1 18 98v58",
        stroke: AUTH_COLORS.brand,
        strokeWidth: 7,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        opacity: 0.55,
      })}
      {el("path", {
        d: "M300 262h134",
        stroke: AUTH_COLORS.brand,
        strokeWidth: 7,
        strokeLinecap: "round",
        opacity: 0.55,
      })}
      {/* Cloche */}
      {el("path", { d: "M120 268a82 82 0 0 1 164 0z", fill: "#FF6FA8" })}
      {el("path", {
        d: "M150 236a52 52 0 0 1 34-32",
        stroke: "#FFFFFF",
        strokeWidth: 6,
        strokeLinecap: "round",
        opacity: 0.55,
      })}
      {el("circle", { cx: 202, cy: 178, r: 10, fill: "#FF6FA8" })}
      {el("rect", { x: 100, y: 268, width: 204, height: 12, rx: 6, fill: AUTH_COLORS.brand })}
    </DecorativeSvg>
  );
}

const FEATURES = [
  "Track orders in real time.",
  "Manage inventory and availability.",
  "Monitor kitchen performance.",
];

export function CheckIcon({ size = 18, color = AUTH_COLORS.brand }) {
  return (
    <DecorativeSvg width={size} height={size} viewBox="0 0 24 24">
      {el("path", {
        d: "M5 12.5l4.5 4.5L19 7.5",
        stroke: color,
        strokeWidth: 2.4,
        strokeLinecap: "round",
        strokeLinejoin: "round",
      })}
    </DecorativeSvg>
  );
}

/** Left branding section (tablet and desktop). */
export default function BrandPanel({ compact = false }) {
  return (
    <View style={[styles.panel, compact && styles.panelCompact]}>
      <View style={styles.brandRow}>
        <LogoMark />
        <View style={{ marginLeft: 14 }}>
          <Text style={styles.brandName}>Macra Kitchen</Text>
          <Text style={styles.brandTagline}>Kitchen Operations Workspace</Text>
        </View>
      </View>

      <View style={[styles.copy, compact && styles.copyCompact]}>
        <Text
          style={[styles.headline, compact && AUTH_TYPE.brandHeadlineTablet]}
          accessibilityRole="header"
        >
          Cook. Serve. <Text style={{ color: AUTH_COLORS.brand }}>Grow.</Text>
        </Text>
        <Text style={styles.lede}>Manage your kitchen operations with Macra.</Text>
        <View style={styles.features}>
          {FEATURES.map((item) => (
            <View key={item} style={styles.feature}>
              <CheckIcon />
              <Text style={styles.featureText}>{item}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.illustration, compact && styles.illustrationCompact]}>
        <KitchenIllustration />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    flexBasis: "45%",
    flexGrow: 0,
    flexShrink: 0,
    backgroundColor: AUTH_COLORS.blush,
    paddingTop: 48,
    paddingHorizontal: 56,
    overflow: "hidden",
    position: "relative",
  },
  panelCompact: { paddingTop: 36, paddingHorizontal: 36 },
  logo: { backgroundColor: AUTH_COLORS.brand, alignItems: "center", justifyContent: "center" },
  logoText: {
    color: AUTH_COLORS.white,
    fontWeight: "700",
    fontFamily: AUTH_FONT,
    letterSpacing: 0.5,
  },
  brandRow: { flexDirection: "row", alignItems: "center" },
  brandName: {
    fontFamily: AUTH_FONT,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "700",
    color: AUTH_COLORS.text,
  },
  brandTagline: {
    fontFamily: AUTH_FONT,
    fontSize: 14,
    lineHeight: 20,
    color: AUTH_COLORS.textOnBlush,
  },
  copy: { marginTop: 72, maxWidth: 440, zIndex: 1 },
  copyCompact: { marginTop: 48 },
  headline: { fontFamily: AUTH_FONT, color: AUTH_COLORS.text, ...AUTH_TYPE.brandHeadline },
  lede: {
    fontFamily: AUTH_FONT,
    color: AUTH_COLORS.text,
    marginTop: 16,
    ...AUTH_TYPE.bodyLarge,
    opacity: 0.85,
  },
  features: { marginTop: 32, gap: 14 },
  feature: { flexDirection: "row", alignItems: "center", gap: 12 },
  featureText: { fontFamily: AUTH_FONT, color: AUTH_COLORS.text, fontSize: 15, lineHeight: 22 },
  // Full-bleed: absolute children sit inside the panel padding, so offset by it.
  illustration: {
    position: "absolute",
    left: -56,
    right: -56,
    bottom: 0,
    height: 300,
    pointerEvents: "none",
  },
  illustrationCompact: { left: -36, right: -36, height: 240 },
});
