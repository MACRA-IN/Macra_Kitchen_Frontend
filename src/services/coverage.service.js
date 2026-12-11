/**
 * Delivery coverage (read-only). The radius is set by a Super Admin in Macra Admin; the kitchen app only shows it.
 */
import { apiClient } from "./api-client";

// One colour per 1 km ring, the same order as the Rider and Admin apps.
export const ZONE_COLORS = [
  "#16A34A",
  "#D97706",
  "#E60064",
  "#7C3AED",
  "#0891B2",
  "#DB2777",
  "#4D7C0F",
  "#9333EA",
];
export const zoneColor = (zone) =>
  ZONE_COLORS[(Math.max(1, Number(zone) || 1) - 1) % ZONE_COLORS.length];

export function formatRadius(meters) {
  const m = Number(meters);
  if (!Number.isFinite(m) || m <= 0) return "—";
  if (m < 1000) return `${Math.round(m)} m`;
  return `${parseFloat((m / 1000).toFixed(2))} km`;
}

/** @param {string} storeCode e.g. "DS000002" */
export async function fetchKitchenCoverage(storeCode) {
  const data = await apiClient(`/api/v1/kitchens/${encodeURIComponent(storeCode)}/coverage`, {
    method: "GET",
    skipCache: true,
  });
  return data?.coverage ?? null;
}
