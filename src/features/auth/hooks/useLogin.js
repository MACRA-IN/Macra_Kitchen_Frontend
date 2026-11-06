import { useState } from "react";
import { useWindowDimensions } from "react-native";
import {
  loginWithPhoneAndPassword,
  requestStaffOtp,
  resetPasswordWithOtp,
  verifyStaffOtp,
} from "../../../services/auth.service";

export default function useLogin({ onLoginSuccess } = {}) {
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
      setErrorMessage(
        err.message || "Invalid credentials. Please verify your mobile number and password."
      );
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

  return {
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
  };
}
