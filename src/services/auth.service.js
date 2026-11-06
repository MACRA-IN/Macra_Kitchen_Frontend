/**
 * Kitchen Authentication Service
 * All auth calls go through the unified apiClient (not raw fetch).
 *
 * Endpoints:
 *   POST /api/v1/auth/login
 *   POST /api/v1/auth/otp/request
 *   POST /api/v1/auth/otp/verify
 *   POST /api/v1/auth/password/reset
 *   POST /api/v1/auth/password/change
 *   POST /api/v1/auth/token/refresh  (called automatically by api-client)
 *   POST /api/v1/auth/logout
 *   GET  /api/v1/auth/me
 */

import {
  api,
  setAuthSession,
  clearAuthSession,
  getCurrentStaff,
  isAuthenticated,
  subscribeAuth,
} from "./api-client";

/** Login with phone/email + password. Stores tokens in session. */
export async function loginWithPhoneAndPassword(identifier, password) {
  if (!identifier?.trim()) throw new Error("Phone number is required.");
  if (!password) throw new Error("Password is required.");

  const result = await api.post("/api/v1/auth/login", {
    identifier: identifier.trim(),
    password,
  });

  const { accessToken, refreshToken, staff } = result;
  setAuthSession(accessToken, staff, refreshToken);
  return { accessToken, staff };
}

/** Request OTP (anti-enumeration: always resolves even if account not found) */
export async function requestStaffOtp(identifier) {
  if (!identifier?.trim()) throw new Error("Phone number or email is required.");
  return api.post("/api/v1/auth/otp/request", { identifier: identifier.trim() });
}

/** Verify OTP and establish session */
export async function verifyStaffOtp(identifier, otp) {
  if (!identifier?.trim()) throw new Error("Phone number or email is required.");
  if (!otp || !/^\d{4}$/.test(otp.trim())) throw new Error("OTP must be exactly four digits.");

  const result = await api.post("/api/v1/auth/otp/verify", {
    identifier: identifier.trim(),
    otp: otp.trim(),
  });

  const { accessToken, refreshToken, staff } = result;
  setAuthSession(accessToken, staff, refreshToken);
  return { accessToken, staff };
}

/** Reset password using OTP — also establishes a new session */
export async function resetPasswordWithOtp(identifier, otp, newPassword) {
  if (!identifier?.trim()) throw new Error("Phone number is required.");
  if (!otp || !/^\d{4}$/.test(otp.trim())) throw new Error("OTP must be exactly four digits.");
  if (!newPassword || newPassword.length < 6)
    throw new Error("New password must be at least 6 characters.");

  const result = await api.post("/api/v1/auth/password/reset", {
    identifier: identifier.trim(),
    otp: otp.trim(),
    newPassword,
  });

  if (result?.accessToken) {
    setAuthSession(result.accessToken, result.staff, result.refreshToken);
  }
  return result;
}

/** Change password for the currently authenticated user */
export async function changeUserPassword(currentPassword, newPassword) {
  if (!currentPassword) throw new Error("Current password is required.");
  if (!newPassword || newPassword.length < 6)
    throw new Error("New password must be at least 6 characters.");
  return api.post("/api/v1/auth/password/change", { currentPassword, newPassword });
}

/** Fetch fresh staff profile from server (refreshes permissions and stores) */
export async function fetchCurrentUser() {
  const staff = await api.get("/api/v1/auth/me");
  if (staff) {
    // Update in-memory staff object without changing tokens
    setAuthSession(null, staff, null); // tokens remain as-is via merge
  }
  return staff;
}

/**
 * Log out — calls server to revoke refresh token, clears local session.
 * Safe to call even if already logged out.
 */
export async function logoutStaff() {
  try {
    await api.post("/api/v1/auth/logout", {});
  } catch {
    // Ignore errors — clear session regardless
  } finally {
    clearAuthSession();
  }
}

export function getActiveStaffProfile() {
  return getCurrentStaff();
}
export { isAuthenticated, subscribeAuth };
