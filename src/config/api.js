/**
 * API Configuration
 * Centralized configuration for backend connectivity.
 *
 * Environment variables:
 *   EXPO_PUBLIC_API_URL   - Override backend URL (required in production)
 *   EXPO_PUBLIC_MOCK_API  - Set "true" to use mock data (no backend needed)
 */

const getApiBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  if (typeof window !== "undefined" && window.location?.hostname) {
    const { hostname } = window.location;
    // In dev browser, backend runs on same host, port 3000
    return `http://${hostname}:3000`;
  }
  return "http://localhost:3000";
};

export const API_BASE_URL = getApiBaseUrl();

export const API_TIMEOUT_MS = 15000;

/** Set EXPO_PUBLIC_MOCK_API=true to serve mock data without a backend */
export const USE_MOCK = process.env.EXPO_PUBLIC_MOCK_API === "true";
