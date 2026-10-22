/**
 * Kitchen Issues API Service
 * Fully integrated with real Express backend endpoints and PostgreSQL Neon database.
 * No hardcoded issues, mock arrays, or fabricated demonstration records.
 */

import { apiClient } from "./api-client";

/**
 * Fetch kitchen issues from backend API.
 * Supports filtering by status, store, and issue type.
 */
export async function fetchIssues({ status = "ALL", storeId = null, issueType = "ALL" } = {}) {
  const params = new URLSearchParams();
  if (status && status !== "ALL") params.append("status", status);
  if (storeId) params.append("storeId", storeId);
  if (issueType && issueType !== "ALL") params.append("issueType", issueType);

  const qs = params.toString() ? `?${params.toString()}` : "";
  const result = await apiClient(`/kitchen/issues${qs}`, { method: "GET" });
  return Array.isArray(result) ? result : [];
}

/**
 * Fetch details of a single kitchen issue by ID.
 */
export async function getIssue(id) {
  return apiClient(`/kitchen/issues/${id}`, { method: "GET" });
}

/**
 * Report a new kitchen issue.
 * @param {object} payload - { storeId, itemId, reportedByStaffId, issueType, description }
 */
export async function reportIssue(payload) {
  return apiClient("/kitchen/issues", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Update issue status or add resolution notes.
 * @param {string|number} id
 * @param {object} payload - { resolutionStatus, resolutionNotes, resolvedByStaffId }
 */
export async function updateIssue(id, payload) {
  return apiClient(`/kitchen/issues/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
