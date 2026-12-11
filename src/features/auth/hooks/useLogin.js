import { useCallback, useEffect, useRef, useState } from "react";
import { Platform, useWindowDimensions } from "react-native";
import { requestStaffOtp, verifyStaffOtp } from "../../../services/auth.service";

/** The staff OTP the backend issues and verifies (auth.service checks exactly four digits). */
export const OTP_LENGTH = 4;
const RESEND_SECONDS = 30;
const PHONE_PATTERN = /^[6-9]\d{9}$/;

const isOffline = () =>
  Platform.OS === "web" && typeof navigator !== "undefined" && navigator.onLine === false;

const OFFLINE_MESSAGE = "You're offline. Check your internet connection and try again.";

// Transport failures ("Network Error", "Failed to fetch", timeouts) get a plain message; anything
// the backend said (wrong code, not authorised, too many attempts) is shown as it is.
const NETWORK_MESSAGE = "We couldn't reach Macra. Check your connection and try again.";
const friendlyError = (err, fallback) => {
  const message = err?.message || "";
  if (!message) return fallback;
  return /network error|failed to fetch|networkerror|timeout|ECONN/i.test(message)
    ? NETWORK_MESSAGE
    : message;
};

/**
 * Two-step staff sign-in: mobile number -> 4-digit code.
 * All checks and messages come from the existing auth service and backend responses.
 */
export default function useLogin({ onLoginSuccess } = {}) {
  const { width } = useWindowDimensions();
  const layout = width >= 1024 ? "desktop" : width >= 768 ? "tablet" : "mobile";

  const [step, setStep] = useState("phone"); // "phone" | "otp"
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [phoneError, setPhoneError] = useState(null);
  const [otpError, setOtpError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const inFlight = useRef(false);

  useEffect(() => {
    if (resendIn <= 0) return undefined;
    const timer = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  const updatePhone = useCallback((value) => {
    setPhone(
      String(value || "")
        .replace(/\D/g, "")
        .slice(0, 10)
    );
    setPhoneError(null);
  }, []);

  const updateOtp = useCallback((value) => {
    setOtp(
      String(value || "")
        .replace(/\D/g, "")
        .slice(0, OTP_LENGTH)
    );
    setOtpError(null);
  }, []);

  const requestOtp = useCallback(async () => {
    if (inFlight.current) return;
    if (!PHONE_PATTERN.test(phone)) {
      setPhoneError("Enter a valid 10-digit mobile number.");
      return;
    }
    if (isOffline()) {
      setPhoneError(OFFLINE_MESSAGE);
      return;
    }
    inFlight.current = true;
    setSending(true);
    setPhoneError(null);
    setOtpError(null);
    try {
      await requestStaffOtp(phone);
      setOtp("");
      setStep("otp");
      setResendIn(RESEND_SECONDS);
      // The first send is explained by the OTP screen itself; only a resend needs a notice.
      setNotice(step === "otp" ? "We sent a new code to your number." : null);
    } catch (err) {
      const message = friendlyError(err, "We couldn't send the code. Please try again.");
      if (step === "otp") setOtpError(message);
      else setPhoneError(message);
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  }, [phone, step]);

  const verifyOtp = useCallback(async () => {
    if (inFlight.current) return;
    if (otp.length !== OTP_LENGTH) {
      setOtpError(`Enter the ${OTP_LENGTH}-digit code.`);
      return;
    }
    if (isOffline()) {
      setOtpError(OFFLINE_MESSAGE);
      return;
    }
    inFlight.current = true;
    setVerifying(true);
    setOtpError(null);
    setNotice(null);
    try {
      const res = await verifyStaffOtp(phone, otp);
      if (onLoginSuccess) onLoginSuccess(res.staff);
    } catch (err) {
      setOtpError(friendlyError(err, "That code didn't work. Check it and try again."));
    } finally {
      inFlight.current = false;
      setVerifying(false);
    }
  }, [otp, phone, onLoginSuccess]);

  const editPhone = useCallback(() => {
    setStep("phone");
    setOtp("");
    setOtpError(null);
    setNotice(null);
  }, []);

  return {
    layout,
    step,
    phone,
    otp,
    phoneError,
    otpError,
    notice,
    sending,
    verifying,
    resendIn,
    phoneValid: PHONE_PATTERN.test(phone),
    updatePhone,
    updateOtp,
    requestOtp,
    verifyOtp,
    editPhone,
  };
}
