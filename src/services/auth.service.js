/**
 * Kitchen Authentication Service
 * Communicates with Macra Kitchen Express auth routes:
 * - POST /api/v1/auth/otp/request
 * - POST /api/v1/auth/otp/verify
 * - GET  /api/v1/auth/me
 */

import { API_BASE_URL } from "../config/api";
import { apiClient, setAuthSession, clearAuthSession, getCurrentStaff } from "./api-client";

/**
 * Request an OTP for a staff identifier (email or phone).
 */
export async function requestStaffOtp(identifier) {
  if (!identifier || !identifier.trim()) {
    throw new Error("Phone number or email is required.");
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/auth/otp/request`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier: identifier.trim() }),
  });

  const json = await response.json();
  if (!response.ok || !json.success) {
    throw new Error(json?.error?.message || json?.message || "Failed to request OTP.");
  }

  return json;
}

/**
 * Verify OTP and establish an authenticated session.
 * @param {string} identifier - phone or email
 * @param {string} otp - 4-digit OTP code (e.g. '0000')
 */
export async function verifyStaffOtp(identifier, otp) {
  if (!identifier || !identifier.trim()) {
    throw new Error("Phone number or email is required.");
  }
  if (!otp || !/^\d{4}$/.test(otp.trim())) {
    throw new Error("OTP must be exactly four digits.");
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/auth/otp/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: identifier.trim(),
      otp: otp.trim(),
    }),
  });

  const json = await response.json();
  if (!response.ok || !json.success) {
    throw new Error(json?.error?.message || json?.message || "Invalid credentials or OTP.");
  }

  const { token, staff } = json.data;
  setAuthSession(token, staff);
  return { token, staff };
}

/**
 * Fetch the current authenticated user payload from the backend.
 * Endpoint: GET /api/v1/auth/me
 */
export async function fetchCurrentUser() {
  return apiClient("/api/v1/auth/me", { method: "GET" });
}

/**
 * Log out the current kitchen staff member.
 */
export function logoutStaff() {
  clearAuthSession();
}

/**
 * Get active session user from local memory or storage.
 */
export function getActiveStaffProfile() {
  return getCurrentStaff();
}
