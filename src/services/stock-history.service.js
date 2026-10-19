/**
 * Stock History Service
 * Retrieves stock movement audit trails from the backend
 */

import { apiClient } from "./api-client";

/**
 * Fetch persisted stock movement records
 * @param {number} limit - Maximum records to retrieve (default: 50, max: 100)
 */
export async function fetchStockMovements(limit = 50) {
  return apiClient(`/kitchen/inventory/movements?limit=${encodeURIComponent(limit)}`, {
    method: "GET",
  });
}
