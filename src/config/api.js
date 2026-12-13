/**
 * API Configuration
 * Centralized configuration for backend connectivity.
 *
 * Environment variables:
 *   EXPO_PUBLIC_API_URL   - Override backend URL (required in production)
 */

const getApiBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  return "https://api.34-100-197-170.sslip.io";
};

export const API_BASE_URL = getApiBaseUrl();

export const API_TIMEOUT_MS = 30000;
