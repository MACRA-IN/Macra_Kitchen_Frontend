import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { AUTH_COLORS, AUTH_FONT, AUTH_TYPE } from "../../../theme/authTokens";
import { DecorativeSvg } from "./BrandPanel";

const el = (type, props) => React.createElement(type, props);
const FOCUS_RING = Platform.OS === "web" ? { boxShadow: `0 0 0 3px ${AUTH_COLORS.petal}` } : null;
const TRANSITION =
  Platform.OS === "web"
    ? {
        transitionProperty: "border-color, box-shadow, background-color",
        transitionDuration: "150ms",
      }
    : null;

export function ArrowRightIcon({ size = 16, color = AUTH_COLORS.white }) {
  return (
    <DecorativeSvg width={size} height={size} viewBox="0 0 24 24">
      {el("path", {
        d: "M5 12h14M13 6l6 6-6 6",
        stroke: color,
        strokeWidth: 2.2,
        strokeLinecap: "round",
        strokeLinejoin: "round",
      })}
    </DecorativeSvg>
  );
}

function AlertIcon({ size = 14, color = AUTH_COLORS.error }) {
  return (
    <DecorativeSvg width={size} height={size} viewBox="0 0 24 24">
      {el("circle", { cx: 12, cy: 12, r: 9, stroke: color, strokeWidth: 2 })}
      {el("path", {
        d: "M12 7.5v5.5M12 16.5h.01",
        stroke: color,
        strokeWidth: 2.2,
        strokeLinecap: "round",
      })}
    </DecorativeSvg>
  );
}

/** Inline message tied to a field (role=alert so screen readers announce it). */
export function InlineError({ id, message, tone = "error" }) {
  if (!message) return null;
  const isError = tone === "error";
  return (
    <View
      nativeID={id}
      style={[styles.inline, Platform.OS === "web" && styles.fadeIn]}
      accessibilityRole={isError ? "alert" : "text"}
      accessibilityLiveRegion="polite"
    >
      {isError ? <AlertIcon /> : null}
      <Text
        style={[styles.inlineText, { color: isError ? AUTH_COLORS.error : AUTH_COLORS.success }]}
      >
        {message}
      </Text>
    </View>
  );
}

/** Primary submit button: accessible pink, spinner inside while loading, no double submits. */
export function AuthButton({
  label,
  onPress,
  loading = false,
  disabled = false,
  showArrow = false,
  accessibilityLabel,
}) {
  const inactive = disabled || loading;
  return (
    <Pressable
      onPress={inactive ? undefined : onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ hovered, pressed, focused }) => [
        styles.button,
        TRANSITION,
        hovered && !inactive && styles.buttonHover,
        pressed && !inactive && styles.buttonPressed,
        disabled && !loading && styles.buttonDisabled,
        focused && FOCUS_RING,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={AUTH_COLORS.white}
          size="small"
          accessibilityLabel="Please wait"
        />
      ) : (
        <View style={styles.buttonContent}>
          <Text style={[styles.buttonText, disabled && styles.buttonTextDisabled]}>{label}</Text>
          {showArrow ? (
            <ArrowRightIcon color={disabled ? AUTH_COLORS.disabledText : AUTH_COLORS.white} />
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

/** Text link-style action (Edit number, Resend code). */
export function TextAction({ label, onPress, disabled = false, accessibilityLabel }) {
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      hitSlop={10}
      style={({ focused }) => [styles.textAction, focused && styles.textActionFocused]}
    >
      {({ hovered }) => (
        <Text
          style={[
            styles.textActionLabel,
            hovered && !disabled && styles.textActionHover,
            disabled && { color: AUTH_COLORS.disabledText },
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

/** +91 mobile number field with label, numeric keyboard and inline error. */
export function PhoneNumberInput({ value, onChangeText, onSubmit, error, autoFocus }) {
  const [focused, setFocused] = useState(false);
  return (
    <View>
      <Text nativeID="phone-label" style={styles.label}>
        Mobile number <Text style={{ color: AUTH_COLORS.action }}>*</Text>
      </Text>
      <View style={styles.phoneRow}>
        <View style={styles.countryCode} accessibilityLabel="Country code plus 91">
          <Text style={styles.countryCodeText}>+91</Text>
        </View>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Enter your mobile number"
          placeholderTextColor={AUTH_COLORS.placeholder}
          keyboardType="phone-pad"
          inputMode="numeric"
          autoComplete="tel-national"
          textContentType="telephoneNumber"
          maxLength={10}
          autoFocus={autoFocus}
          returnKeyType="go"
          accessibilityLabel="Mobile number"
          aria-labelledby="phone-label"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "phone-error" : undefined}
          style={[
            styles.input,
            TRANSITION,
            focused && styles.inputFocused,
            error && styles.inputError,
          ]}
        />
      </View>
      <InlineError id="phone-error" message={error} />
    </View>
  );
}

/**
 * One real input (so paste, autofill and backspace behave natively) drawn as separate digit slots.
 */
export function OtpInput({ length, value, onChangeText, onComplete, error, autoFocus }) {
  const inputRef = useRef(null);
  const [focused, setFocused] = useState(false);
  const digits = value.split("");

  useEffect(() => {
    if (autoFocus) setTimeout(() => inputRef.current?.focus(), 50);
  }, [autoFocus]);

  const handleChange = (text) => {
    const clean = String(text || "")
      .replace(/\D/g, "")
      .slice(0, length);
    onChangeText(clean);
    if (clean.length === length && onComplete) onComplete(clean);
  };

  return (
    <View>
      <Text nativeID="otp-label" style={styles.label}>
        Verification code
      </Text>
      <Pressable onPress={() => inputRef.current?.focus()} accessible={false} style={styles.otpRow}>
        {Array.from({ length }).map((_, i) => {
          const active =
            focused && (i === digits.length || (digits.length === length && i === length - 1));
          return (
            <View
              key={i}
              style={[
                styles.otpSlot,
                TRANSITION,
                digits[i] && styles.otpSlotFilled,
                active && styles.inputFocused,
                error && styles.inputError,
              ]}
            >
              <Text style={styles.otpDigit}>{digits[i] || ""}</Text>
            </View>
          );
        })}
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          keyboardType="number-pad"
          inputMode="numeric"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          maxLength={length}
          caretHidden
          accessibilityLabel={`Verification code, ${length} digits`}
          aria-labelledby="otp-label"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "otp-error" : undefined}
          style={styles.otpHiddenInput}
        />
      </Pressable>
      <InlineError id="otp-error" message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontFamily: AUTH_FONT, color: AUTH_COLORS.text, marginBottom: 8, ...AUTH_TYPE.label },
  phoneRow: { flexDirection: "row", gap: 8 },
  countryCode: {
    height: 48,
    minWidth: 58,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AUTH_COLORS.border,
    backgroundColor: AUTH_COLORS.countryCodeBg,
    alignItems: "center",
    justifyContent: "center",
  },
  countryCodeText: {
    fontFamily: AUTH_FONT,
    fontSize: 15,
    fontWeight: "500",
    color: AUTH_COLORS.text,
  },
  input: {
    flex: 1,
    // Web inputs have an intrinsic width (size=20); without this they overflow narrow cards.
    minWidth: 0,
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AUTH_COLORS.border,
    backgroundColor: AUTH_COLORS.white,
    color: AUTH_COLORS.text,
    fontFamily: AUTH_FONT,
    ...AUTH_TYPE.input,
    ...(Platform.OS === "web" ? { outlineStyle: "none" } : null),
  },
  inputFocused: { borderColor: AUTH_COLORS.brand, ...(FOCUS_RING || {}) },
  inputError: { borderColor: AUTH_COLORS.error },
  inline: { flexDirection: "row", alignItems: "flex-start", gap: 6, marginTop: 8 },
  fadeIn: {
    animationKeyframes: [{ from: { opacity: 0 }, to: { opacity: 1 } }],
    animationDuration: "180ms",
  },
  inlineText: { fontFamily: AUTH_FONT, flex: 1, ...AUTH_TYPE.helper },
  button: {
    height: 50,
    borderRadius: 10,
    backgroundColor: AUTH_COLORS.action,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    ...(Platform.OS === "web" ? { cursor: "pointer", outlineStyle: "none" } : null),
  },
  buttonHover: { backgroundColor: AUTH_COLORS.actionHover },
  buttonPressed: { backgroundColor: AUTH_COLORS.actionPressed },
  buttonDisabled: {
    backgroundColor: AUTH_COLORS.disabledBg,
    ...(Platform.OS === "web" ? { cursor: "not-allowed" } : null),
  },
  buttonContent: { flexDirection: "row", alignItems: "center", gap: 8 },
  buttonText: { fontFamily: AUTH_FONT, color: AUTH_COLORS.white, ...AUTH_TYPE.button },
  buttonTextDisabled: { color: AUTH_COLORS.disabledText },
  textAction: {
    borderRadius: 4,
    ...(Platform.OS === "web" ? { outlineStyle: "none", cursor: "pointer" } : null),
  },
  textActionFocused: FOCUS_RING || {},
  textActionLabel: {
    fontFamily: AUTH_FONT,
    fontSize: 14,
    fontWeight: "500",
    color: AUTH_COLORS.action,
  },
  textActionHover: { textDecorationLine: "underline" },
  otpRow: { flexDirection: "row", gap: 12, position: "relative" },
  otpSlot: {
    width: 56,
    height: 56,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AUTH_COLORS.border,
    backgroundColor: AUTH_COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
  otpSlotFilled: { borderColor: "#D4D4D8" },
  otpDigit: { fontFamily: AUTH_FONT, fontSize: 22, fontWeight: "600", color: AUTH_COLORS.text },
  otpHiddenInput: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.011,
    color: "transparent",
    fontSize: 16,
    ...(Platform.OS === "web" ? { outlineStyle: "none", cursor: "text" } : null),
  },
});
