/**
 * Core API Client
 * Enterprise HTTP client with token handling, error extraction, and retry logic.
 */

import { API_BASE_URL, API_TIMEOUT_MS } from "../config/api";

let authToken = null;
let currentStaff = null;
let isAuthenticating = null;

// Platform-safe storage for Web and Mobile
function getStoredToken() {
  if (typeof window !== "undefined" && window.localStorage) {
    return window.localStorage.getItem("macra_kitchen_token");
  }
  return authToken;
}

export function setAuthSession(token, staff) {
  authToken = token;
  currentStaff = staff;
  if (typeof window !== "undefined" && window.localStorage) {
    if (token) {
      window.localStorage.setItem("macra_kitchen_token", token);
      if (staff) {
        window.localStorage.setItem("macra_kitchen_staff", JSON.stringify(staff));
      }
    } else {
      window.localStorage.removeItem("macra_kitchen_token");
      window.localStorage.removeItem("macra_kitchen_staff");
    }
  }
}

export function clearAuthSession() {
  setAuthSession(null, null);
}

/**
 * Ensure the client has a valid authentication session with the backend.
 * Uses the backend's OTP verification route for kitchen staff.
 */
export async function ensureAuthenticated() {
  const existing = getStoredToken();
  if (existing) {
    authToken = existing;
    return existing;
  }

  // Prevent multiple concurrent login requests
  if (isAuthenticating) {
    return isAuthenticating;
  }

  isAuthenticating = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/otp/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: "9999999999",
          otp: "0000",
        }),
      });

      const json = await response.json();
      if (!response.ok || !json.success) {
        throw new Error(
          json?.error?.message || json?.message || "Failed to authenticate with kitchen API"
        );
      }

      setAuthSession(json.data.token, json.data.staff);
      return json.data.token;
    } catch (err) {
      console.warn("Kitchen authentication failed:", err.message);
      throw err;
    } finally {
      isAuthenticating = null;
    }
  })();

  return isAuthenticating;
}

/**
 * Perform an authenticated API request
 * @param {string} path - Endpoint path (e.g. '/kitchen/stores')
 * @param {object} options - Fetch options (method, headers, body)
 */
export async function apiClient(path, options = {}) {
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  
  // Ensure token is available
  let token = getStoredToken();
  if (!token && !path.includes("/auth/")) {
    try {
      token = await ensureAuthenticated();
    } catch (authErr) {
      throw new Error(`Authentication required: ${authErr.message}`);
    }
  }

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    // Handle 401 Unauthorized by attempting a re-authentication once
    if (response.status === 401 && !options._retry && !path.includes("/auth/")) {
      clearAuthSession();
      const newToken = await ensureAuthenticated();
      return apiClient(path, {
        ...options,
        _retry: true,
        headers: {
          ...headers,
          Authorization: `Bearer ${newToken}`,
        },
      });
    }

    let payload = null;
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      payload = await response.json();
    } else {
      payload = { message: await response.text() };
    }

    if (!response.ok) {
      const errorMessage =
        payload?.error?.message ||
        payload?.message ||
        `Request failed with status ${response.status}`;
      const error = new Error(errorMessage);
      error.status = response.status;
      error.data = payload;
      throw error;
    }

    // Backend returns { success: true, data: ..., message: ... }
    return payload?.data !== undefined ? payload.data : payload;
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === "AbortError") {
      throw new Error("Request timed out. Please check your network connection.");
    }
    throw err;
  }
}

export function getCurrentStaff() {
  if (currentStaff) return currentStaff;
  if (typeof window !== "undefined" && window.localStorage) {
    const stored = window.localStorage.getItem("macra_kitchen_staff");
    if (stored) {
      try {
        currentStaff = JSON.parse(stored);
      } catch {
        currentStaff = null;
      }
    }
  }
  return currentStaff;
}
