/**
 * API Configuration
 * Centralized configuration for backend connectivity.
 */

const getApiBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  if (typeof window !== "undefined" && window.location && window.location.hostname) {
    const host = window.location.hostname;
    return `http://${host}:3000`;
  }
  return "http://localhost:3000";
};

export const API_BASE_URL = getApiBaseUrl();

export const API_TIMEOUT_MS = 15000;
