/**
 * Macra Kitchen — unified API client
 *
 * Token storage strategy:
 *   Native (Expo)  : accessToken in memory, refreshToken in expo-secure-store
 *   Web            : accessToken in memory, refreshToken in httpOnly cookie (set by server)
 *
 * Features:
 *   - Auto-retry on 401: tries silent token refresh once before clearing session
 *   - Mock mode: set EXPO_PUBLIC_MOCK_API=true to return mock data without a server
 *   - All services call this client — no direct fetch() elsewhere
 *   - Emits auth events (subscribeAuth) for UI updates
 */

import { Platform } from "react-native";
import { API_BASE_URL, API_TIMEOUT_MS, USE_MOCK } from "../config/api";
import { mockDispatch } from "./mock/mock-dispatch";

// ── Token store ───────────────────────────────────────────────────────────────
// Access token: always in-memory only (never persisted)
let _accessToken = null;
let _staff = null;
const _authListeners = new Set();

const REFRESH_KEY = "macra_refresh_token";

async function getSecureStore() {
  if (Platform.OS === "web") return null;
  try {
    // Dynamic import so web builds don't bundle native module
    const { default: SecureStore } = await import("expo-secure-store");
    return SecureStore;
  } catch {
    return null;
  }
}

async function getStoredRefreshToken() {
  const store = await getSecureStore();
  if (store) return store.getItemAsync(REFRESH_KEY);
  // Web: refresh token is in httpOnly cookie — no JS access needed
  return null;
}

async function storeRefreshToken(token) {
  const store = await getSecureStore();
  if (store && token) await store.setItemAsync(REFRESH_KEY, token);
  // Web: token is set by server as httpOnly cookie — nothing to store here
}

async function removeRefreshToken() {
  const store = await getSecureStore();
  if (store) await store.deleteItemAsync(REFRESH_KEY);
}

// ── Auth event bus ────────────────────────────────────────────────────────────
export function subscribeAuth(listener) {
  _authListeners.add(listener);
  return () => _authListeners.delete(listener);
}

function notifyAuth(staff) {
  _authListeners.forEach((fn) => {
    try {
      fn(staff);
    } catch {}
  });
}

export function setAuthSession(accessToken, staff, refreshToken) {
  _accessToken = accessToken;
  _staff = staff;
  if (refreshToken) storeRefreshToken(refreshToken);
  notifyAuth(staff);
}

export function clearAuthSession() {
  _accessToken = null;
  _staff = null;
  removeRefreshToken();
  notifyAuth(null);
}

export function getCurrentStaff() {
  return _staff;
}
export function isAuthenticated() {
  return Boolean(_accessToken);
}

// ── Silent token refresh ──────────────────────────────────────────────────────
let _refreshPromise = null;

async function silentRefresh() {
  if (_refreshPromise) return _refreshPromise;
  _refreshPromise = (async () => {
    try {
      const rawRefreshToken = await getStoredRefreshToken();
      const body = rawRefreshToken ? JSON.stringify({ refreshToken: rawRefreshToken }) : undefined;

      const res = await fetch(`${API_BASE_URL}/api/v1/auth/token/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body,
        credentials: "include", // sends httpOnly cookie on web
      });

      if (!res.ok) {
        clearAuthSession();
        return false;
      }

      const payload = await res.json();
      const { accessToken, refreshToken, staff } = payload?.data ?? {};
      setAuthSession(accessToken, staff, refreshToken);
      return true;
    } catch {
      clearAuthSession();
      return false;
    } finally {
      _refreshPromise = null;
    }
  })();
  return _refreshPromise;
}

// ── Core request ─────────────────────────────────────────────────────────────
/**
 * @param {string} path  - e.g. '/api/v1/inventory'
 * @param {RequestInit & { _retry?: boolean }} options
 */
export async function apiClient(path, options = {}) {
  const isAuthPath =
    path.includes("/auth/login") ||
    path.includes("/auth/otp") ||
    path.includes("/auth/password/reset");

  if (USE_MOCK) {
    return mockDispatch(path, options);
  }

  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(options.headers ?? {}),
  };

  // Always send the access token in Authorization header
  if (_accessToken && !isAuthPath) {
    headers["Authorization"] = `Bearer ${_accessToken}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS ?? 15000);

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      credentials: "include", // sends httpOnly cookie for web refresh flow
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === "AbortError")
      throw new Error("Request timed out. Check your network connection.");
    throw err;
  }
  clearTimeout(timeoutId);

  // 401 on a protected route → try one silent refresh, then retry
  if (response.status === 401 && !isAuthPath && !options._retry) {
    const refreshed = await silentRefresh();
    if (refreshed) {
      return apiClient(path, { ...options, _retry: true });
    }
    throw Object.assign(new Error("Session expired. Please log in again."), { status: 401 });
  }

  // Parse body
  let payload;
  const ct = response.headers.get("content-type") ?? "";
  payload = ct.includes("application/json")
    ? await response.json()
    : { message: await response.text() };

  if (!response.ok) {
    const msg =
      payload?.error?.message ?? payload?.message ?? `Request failed (${response.status})`;
    throw Object.assign(new Error(msg), {
      status: response.status,
      code: payload?.error?.code,
      data: payload,
    });
  }

  // Unwrap { success, data, message } envelope
  return payload?.data !== undefined ? payload.data : payload;
}

// ── Convenience methods ───────────────────────────────────────────────────────
export const api = {
  get: (path, opts) => apiClient(path, { method: "GET", ...opts }),
  post: (path, body, opts) =>
    apiClient(path, { method: "POST", body: JSON.stringify(body), ...opts }),
  patch: (path, body, opts) =>
    apiClient(path, { method: "PATCH", body: JSON.stringify(body), ...opts }),
  put: (path, body, opts) =>
    apiClient(path, { method: "PUT", body: JSON.stringify(body), ...opts }),
  delete: (path, opts) => apiClient(path, { method: "DELETE", ...opts }),
};
