import { useState } from "react";
import { useWindowDimensions } from "react-native";
import { requestStaffOtp, verifyStaffOtp } from "../../../services/auth.service";

export default function useLogin({ onLoginSuccess } = {}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  // Form State
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Focus states for enhanced UI rings
  const [phoneFocused, setPhoneFocused] = useState(false);
  const [otpFocused, setOtpFocused] = useState(false);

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

  return {
    errorMessage,
    handleRequestOtp,
    handleVerifyOtp,
    isDesktop,
    loading,
    otp,
    otpFocused,
    phone,
    phoneFocused,
    setErrorMessage,
    setOtp,
    setOtpFocused,
    setPhone,
    setPhoneFocused,
  };
}
