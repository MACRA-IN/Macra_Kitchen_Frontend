/**
 * Recipes API Service
 * Fully integrated with real Express backend endpoints and PostgreSQL Neon database.
 * No hardcoded recipes, mock arrays, or fabricated demonstration records.
 */

import { apiClient } from "./api-client";

/**
 * Fetch recipes from the backend API.
 * Supports search, status filter ("ALL", "ACTIVE", "DRAFT"), and storeId filter ("ALL", or numeric store ID).
 */
export async function fetchRecipes({
  search = "",
  status = "ALL",
  storeId = "ALL",
  limit = 50,
  offset = 0,
} = {}) {
  const params = new URLSearchParams();
  if (search && search.trim()) params.append("search", search.trim());
  if (status && status !== "ALL") params.append("status", status);
  if (storeId && storeId !== "ALL") params.append("storeId", storeId);
  if (limit) params.append("limit", limit);
  if (offset) params.append("offset", offset);

  const qs = params.toString() ? `?${params.toString()}` : "";
  const result = await apiClient(`/kitchen/recipes${qs}`, { method: "GET" });

  if (result && Array.isArray(result.recipes)) {
    return result;
  }
  return { total: 0, recipes: Array.isArray(result) ? result : [] };
}

/**
 * Fetch details for a single recipe, including ingredients and version history.
 */
export async function getRecipe(id) {
  return apiClient(`/kitchen/recipes/${id}`, { method: "GET" });
}

/**
 * Create a new standardized recipe.
 * Automatically resolves or creates the product and assigns next version number.
 * @param {object} payload - { productName, storeId, portionSize, preparationInstructions, preparationTimeMinutes, estimatedFoodCost, isActive, ingredients: [{ itemId, quantityRequired, unit }] }
 */
export async function createRecipe(payload) {
  return apiClient("/api/v1/recipes", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Update an existing standardized recipe formulation and ingredients.
 */
export async function updateRecipe(id, payload) {
  return apiClient(`/kitchen/recipes/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

/**
 * Delete a recipe formulation.
 */
export async function deleteRecipe(id) {
  return apiClient(`/kitchen/recipes/${id}`, {
    method: "DELETE",
  });
}

/**
 * Toggle recipe active status.
 */
export async function toggleRecipeStatus(id, isActive) {
  return apiClient(`/kitchen/recipes/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}
