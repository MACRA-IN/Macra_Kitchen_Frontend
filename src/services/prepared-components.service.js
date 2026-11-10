/**
 * Prepared Components & Production Batches Service
 * Fully integrated with real Express backend endpoints and PostgreSQL Neon database.
 * No hardcoded components, mock batches, or fabricated records.
 */

import { apiClient } from "./api-client";

/**
 * Fetch master prepared components catalog.
 */
export async function fetchPreparedComponents({ search = "", isActive = "ALL" } = {}) {
  const params = new URLSearchParams();
  if (search && search.trim()) params.append("search", search.trim());
  if (isActive && isActive !== "ALL") params.append("isActive", isActive);

  const qs = params.toString() ? `?${params.toString()}` : "";
  const result = await apiClient(`/kitchen/prepared-components${qs}`, { method: "GET" });

  return Array.isArray(result) ? result : [];
}

/**
 * Fetch a single prepared component with its active batches and movement history.
 */
export async function getPreparedComponent(id) {
  return apiClient(`/kitchen/prepared-components/${id}`, { method: "GET" });
}

/**
 * Create a new master prepared component.
 * @param {object} payload - { componentName, stockUnit, isActive }
 */
export async function createPreparedComponent(payload) {
  return apiClient("/api/v1/prepared-components", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Fetch prepared production batches.
 * Supports filtering by storeId, componentId, status.
 */
export async function fetchPreparedBatches({
  storeId = null,
  componentId = null,
  status = "ALL",
  limit = 50,
  offset = 0,
} = {}) {
  const params = new URLSearchParams();
  if (storeId && storeId !== "ALL") params.append("storeId", storeId);
  if (componentId && componentId !== "ALL") params.append("componentId", componentId);
  if (status && status !== "ALL") params.append("status", status);
  if (limit) params.append("limit", limit);
  if (offset) params.append("offset", offset);

  const qs = params.toString() ? `?${params.toString()}` : "";
  const result = await apiClient(`/kitchen/prepared-batches${qs}`, { method: "GET" });

  if (result && Array.isArray(result.batches)) {
    return result;
  }
  return { total: 0, batches: Array.isArray(result) ? result : [] };
}

/**
 * Create a new preparation batch.
 * Optionally deducts raw ingredients atomically from StoreInventory using a recipe reference.
 * @param {object} payload - { componentId, storeId, quantityPrepared, useByAt, recipeId, consumeIngredients }
 */
export async function createPreparedBatch(payload) {
  return apiClient("/api/v1/prepared-batches", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Record usage / consumption of a prepared batch in kitchen service.
 * @param {string|number} batchId
 * @param {object} payload - { quantity, reason }
 */
export async function consumePreparedBatch(batchId, payload) {
  return apiClient(`/kitchen/prepared-batches/${batchId}/consume`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Record spoilage or wastage of prepared batch stock.
 * @param {string|number} batchId
 * @param {object} payload - { quantity, reason }
 */
export async function wastePreparedBatch(batchId, payload) {
  return apiClient(`/kitchen/prepared-batches/${batchId}/waste`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Fetch detailed view of a single prepared batch.
 * @param {string|number} batchId
 */
export async function getPreparedBatch(batchId) {
  return apiClient(`/kitchen/prepared-batches/${batchId}`, { method: "GET" });
}

/**
 * Update an existing prepared batch (quantity, useByAt, status, notes).
 * @param {string|number} batchId
 * @param {object} payload
 */
export async function updatePreparedBatch(batchId, payload) {
  return apiClient(`/kitchen/prepared-batches/${batchId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

/**
 * Delete a prepared batch.
 * @param {string|number} batchId
 * @param {object} payload - { reason }
 */
export async function deletePreparedBatch(batchId, payload = {}) {
  return apiClient(`/kitchen/prepared-batches/${batchId}`, {
    method: "DELETE",
    body: JSON.stringify(payload),
  });
}

/**
 * Fetch prep history records across kitchens and components.
 * Supports filtering by storeId, componentId, batchId, actionType.
 */
export async function fetchPrepHistory({
  storeId = null,
  componentId = null,
  batchId = null,
  actionType = "ALL",
  limit = 50,
  offset = 0,
} = {}) {
  const params = new URLSearchParams();
  if (storeId && storeId !== "ALL") params.append("storeId", storeId);
  if (componentId && componentId !== "ALL") params.append("componentId", componentId);
  if (batchId && batchId !== "ALL") params.append("batchId", batchId);
  if (actionType && actionType !== "ALL") params.append("actionType", actionType);
  if (limit) params.append("limit", limit);
  if (offset) params.append("offset", offset);

  const qs = params.toString() ? `?${params.toString()}` : "";
  const result = await apiClient(`/kitchen/prepared-batches/history${qs}`, { method: "GET" });

  if (result && Array.isArray(result.history)) {
    return result;
  }
  return { total: 0, history: Array.isArray(result) ? result : [] };
}
