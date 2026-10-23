/**
 * Inventory Service
 * Interacts with backend /kitchen/inventory endpoints
 */

import { apiClient } from "./api-client";

/**
 * Fetch all inventory items (catalog) from the database
 */
export async function fetchItems() {
  return apiClient("/kitchen/inventory", { method: "GET" });
}

export const fetchInventoryItems = fetchItems;

/**
 * Fetch detailed inventory item by ID including batches and store records
 * @param {string|number} id - Item ID
 */
export async function fetchItem(id) {
  return apiClient(`/kitchen/inventory/${id}`, { method: "GET" });
}

/**
 * Create a new inventory catalog item
 * @param {object} itemData - { itemName, itemType, category?, stockUnit, isPerishable }
 */
export async function createItem(itemData) {
  const payload = {
    itemName: itemData.itemName.trim(),
    itemType: itemData.itemType || "INGREDIENT",
    category: itemData.category ? itemData.category.trim() : undefined,
    stockUnit: itemData.stockUnit.trim(),
    isPerishable: Boolean(itemData.isPerishable),
  };
  return apiClient("/kitchen/inventory", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Fetch current inventory levels for a specific store
 * @param {string|number} storeId - Dark store ID
 */
export async function fetchStoreInventory(storeId) {
  return apiClient(`/kitchen/inventory/stores/${storeId}`, { method: "GET" });
}
