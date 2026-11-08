/**
 * Stores Service
 * Interacts with backend /kitchen/stores endpoints
 */

import { apiClient } from "./api-client";

/**
 * Fetch all dark stores / kitchens from the database
 */
export async function fetchStores() {
  return apiClient("/api/v1/stores", { method: "GET" });
}

/**
 * Create a new dark store
 * @param {object} storeData - { storeName, address, latitude?, longitude? }
 */
export async function createStore(storeData) {
  const payload = {
    storeName: storeData.storeName.trim(),
    address: storeData.address.trim(),
    ...(storeData.latitude ? { latitude: Number(storeData.latitude) } : {}),
    ...(storeData.longitude ? { longitude: Number(storeData.longitude) } : {}),
  };
  return apiClient("/api/v1/stores", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Update an existing dark store
 * @param {string|number} id - Store ID
 * @param {object} storeData - Partial fields { storeName, address, latitude?, longitude? }
 */
export async function updateStore(id, storeData) {
  const payload = {};
  if (storeData.storeName !== undefined) payload.storeName = storeData.storeName.trim();
  if (storeData.address !== undefined) payload.address = storeData.address.trim();
  if (storeData.latitude !== undefined) payload.latitude = Number(storeData.latitude);
  if (storeData.longitude !== undefined) payload.longitude = Number(storeData.longitude);
  if (storeData.isActive !== undefined) payload.isActive = Boolean(storeData.isActive);

  return apiClient(`/kitchen/stores/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
