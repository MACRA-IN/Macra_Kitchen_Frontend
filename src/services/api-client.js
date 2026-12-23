/**
 * Macra Kitchen — unified API client
 *
 * Token storage strategy:
 *   Native (Expo)  : accessToken in memory, refreshToken in expo-secure-store
 *   Web            : accessToken in memory, refreshToken in httpOnly cookie (set by server)
 *
 * Features:
 *   - Auto-retry on 401: tries silent token refresh once before clearing session
 *   - All services call this client — no direct fetch() elsewhere
 *   - Emits auth events (subscribeAuth) for UI updates
 */

import { Platform } from "react-native";
import { API_BASE_URL, API_TIMEOUT_MS } from "../config/api";

// ── Token store ───────────────────────────────────────────────────────────────
// Access token: always in-memory only (never persisted)
const ACCESS_KEY = "macra_kitchen_access_token";
const STAFF_KEY = "macra_kitchen_staff";
const REFRESH_KEY = "macra_refresh_token";

function readWebStorage(key) {
  if (Platform.OS !== "web" || typeof window === "undefined") return null;
  try {
    const store = window.localStorage || window.sessionStorage;
    if (!store) return null;
    const val = store.getItem(key);
    if (val != null) return val;
    // One-time migration from legacy sessionStorage if present
    const legacy = window.sessionStorage?.getItem(key);
    if (legacy != null && window.localStorage) {
      window.localStorage.setItem(key, legacy);
      window.sessionStorage.removeItem(key);
      return legacy;
    }
    return null;
  } catch {
    return null;
  }
}

function writeWebStorage(key, value) {
  if (Platform.OS !== "web" || typeof window === "undefined") return;
  try {
    if (value == null) {
      window.localStorage?.removeItem(key);
      window.sessionStorage?.removeItem(key);
    } else if (window.localStorage) {
      window.localStorage.setItem(key, value);
    } else {
      window.sessionStorage?.setItem(key, value);
    }
  } catch {}
}

let _accessToken = readWebStorage(ACCESS_KEY);
let _staff = (() => {
  const raw = readWebStorage(STAFF_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
})();
const _authListeners = new Set();

// ── In-Memory Fast Read Cache (Sub-millisecond responses) ─────────────────────
const _readCache = new Map();
const DEFAULT_CLIENT_CACHE_TTL_MS = 20_000; // 20s fast-cache TTL

export function clearClientCache(prefix = null) {
  if (!prefix) {
    _readCache.clear();
    return;
  }
  for (const key of _readCache.keys()) {
    if (key.includes(prefix)) {
      _readCache.delete(key);
    }
  }
}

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
  return readWebStorage(REFRESH_KEY);
}

async function storeRefreshToken(token) {
  const store = await getSecureStore();
  if (store && token) await store.setItemAsync(REFRESH_KEY, token);
  if (Platform.OS === "web" && token) writeWebStorage(REFRESH_KEY, token);
}

async function removeRefreshToken() {
  const store = await getSecureStore();
  if (store) await store.deleteItemAsync(REFRESH_KEY);
  if (Platform.OS === "web") writeWebStorage(REFRESH_KEY, null);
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
  if (accessToken !== undefined && accessToken !== null) {
    _accessToken = accessToken;
    writeWebStorage(ACCESS_KEY, accessToken);
  }
  if (staff !== undefined) {
    _staff = staff;
    writeWebStorage(STAFF_KEY, staff ? JSON.stringify(staff) : null);
  }
  if (refreshToken) storeRefreshToken(refreshToken);
  notifyAuth(_staff);
}

export function clearAuthSession() {
  _accessToken = null;
  _staff = null;
  writeWebStorage(ACCESS_KEY, null);
  writeWebStorage(STAFF_KEY, null);
  _readCache.clear();
  removeRefreshToken();
  notifyAuth(null);
}

export function hydrateWebAuth() {
  if (Platform.OS !== "web") return;
  const tok = readWebStorage(ACCESS_KEY);
  const rawStaff = readWebStorage(STAFF_KEY);
  if (tok && !_accessToken) _accessToken = tok;
  if (rawStaff && !_staff) {
    try {
      _staff = JSON.parse(rawStaff);
    } catch {}
  }
}

/** Current in-memory access token (for the Socket.IO handshake). */
export function getAccessToken() {
  return _accessToken;
}

export function getCurrentStaff() {
  return _staff;
}
export function isAuthenticated() {
  return Boolean(_accessToken);
}

// ── Silent token refresh ──────────────────────────────────────────────────────
let _refreshPromise = null;

export async function silentRefresh() {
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
 * @param {RequestInit & { _retry?: boolean, _retriesRemaining?: number, skipCache?: boolean, cacheTtlMs?: number, retries?: number }} options
 */
export async function apiClient(path, options = {}) {
  const isAuthPath =
    path.includes("/auth/login") ||
    path.includes("/auth/otp") ||
    path.includes("/auth/password/reset");

  const method = (options.method || "GET").toUpperCase();
  const isGet = method === "GET";

  // Hard-block order/stock/KOT mutations while offline (no offline queue)
  if (!isGet && method !== "HEAD" && typeof navigator !== "undefined" && navigator.onLine === false) {
    const err = new Error("You are offline. Reconnect to perform this action.");
    err.code = "OFFLINE";
    throw err;
  }
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  const cacheKey = `${method}:${url}:${_accessToken || "anon"}`;

  // In-memory fast cache hit for idempotent GET requests
  if (isGet && !options.skipCache && !isAuthPath) {
    const cached = _readCache.get(cacheKey);
    const ttl = options.cacheTtlMs ?? DEFAULT_CLIENT_CACHE_TTL_MS;
    if (cached && Date.now() - cached.timestamp < ttl) {
      return cached.data;
    }
  }

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(options.headers ?? {}),
  };

  // Always send the access token in Authorization header
  if (_accessToken && !isAuthPath) {
    headers["Authorization"] = `Bearer ${_accessToken}`;
  }

  const retries =
    isGet && !isAuthPath && options._retriesRemaining === undefined
      ? (options.retries ?? 2)
      : (options._retriesRemaining ?? 0);

  let response;
  let attemptError = null;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS ?? 15000);

    try {
      response = await fetch(url, {
        ...options,
        headers,
        credentials: "include", // sends httpOnly cookie for web refresh flow
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (err) {
    attemptError = err;
  }

  // Handle network / timeout / serverless gateway failure with retry for idempotent GETs
  if (attemptError || (response && [502, 503, 504].includes(response.status))) {
    if (retries > 0) {
      await new Promise((resolve) => setTimeout(resolve, 150 * (3 - retries)));
      return apiClient(path, { ...options, _retriesRemaining: retries - 1 });
    }
    if (attemptError) {
      if (attemptError.name === "AbortError") {
        throw new Error("Request timed out. Check your network connection.");
      }
      throw attemptError;
    }
  }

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
  const resultData = payload?.data !== undefined ? payload.data : payload;

  if (isGet && !options.skipCache && !isAuthPath) {
    _readCache.set(cacheKey, {
      data: resultData,
      timestamp: Date.now(),
    });
  } else if (!isGet) {
    // Invalidate client cache on mutation
    _readCache.clear();
  }

  return resultData;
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
  clearCache: (prefix) => clearClientCache(prefix),
};
