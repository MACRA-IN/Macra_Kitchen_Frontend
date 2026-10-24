/**
 * Reports & Analytics API Service
 * Connects directly to the Macra Kitchen backend API to retrieve
 * aggregated wastage, food cost variance, cross-kitchen benchmarks, and operational alerts.
 */

import { apiClient } from "./api-client";

/**
 * Build URL query parameters string from object
 */
function buildQueryString(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "") {
      query.append(key, String(val));
    }
  });
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

/**
 * Fetch Executive Summary KPI metrics
 */
export async function fetchReportsSummary(params = {}) {
  const qs = buildQueryString(params);
  const res = await apiClient(`/kitchen/reports/summary${qs}`);
  return res?.data ?? res ?? null;
}

/**
 * Fetch Wastage Analytics & breakdown by item, category, and reason
 */
export async function fetchWastageReport(params = {}) {
  const qs = buildQueryString(params);
  const res = await apiClient(`/kitchen/reports/wastage${qs}`);
  return res?.data ?? res ?? null;
}

/**
 * Fetch Food Cost Variance analysis (Theoretical standard BOM vs. Actual stock consumption)
 */
export async function fetchFoodCostVariance(params = {}) {
  const qs = buildQueryString(params);
  const res = await apiClient(`/kitchen/reports/variance${qs}`);
  return res?.data ?? res ?? null;
}

/**
 * Fetch Cross-Kitchen performance comparison matrix across dark stores
 */
export async function fetchCrossKitchenComparison(params = {}) {
  const qs = buildQueryString(params);
  const res = await apiClient(`/kitchen/reports/cross-kitchen${qs}`);
  return res?.data ?? res ?? null;
}

/**
 * Fetch Inventory Movement summary volumes
 */
export async function fetchInventoryMovements(params = {}) {
  const qs = buildQueryString(params);
  const res = await apiClient(`/kitchen/reports/movements${qs}`);
  return res?.data ?? res ?? null;
}

/**
 * Fetch prioritized real-time operational alerts feed
 */
export async function fetchOperationalAlerts(params = {}) {
  const qs = buildQueryString(params);
  const res = await apiClient(`/kitchen/reports/alerts${qs}`);
  return res?.data ?? res ?? null;
}

/**
 * Format currency in Indian Rupees (INR)
 */
export function formatCurrency(amount = 0) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
