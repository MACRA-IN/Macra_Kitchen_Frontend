/**
 * API Configuration
 * Centralized configuration for backend connectivity.
 */

// Allow override via environment variables, defaulting to local development backend
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://127.0.0.1:3000";

export const API_TIMEOUT_MS = 15000;
