/**
 * SOPs & Checklists API Service
 * Fully integrated with real Express backend endpoints and PostgreSQL Neon database.
 * No hardcoded SOPs, mock arrays, or fabricated demonstration records.
 */

import { apiClient } from "./api-client";

/**
 * Fetch master SOP catalog.
 * Supports filtering by category, active status, and search query.
 */
export async function fetchSops({ category = "ALL", isActive = null, search = "" } = {}) {
  const params = new URLSearchParams();
  if (category && category !== "ALL") params.append("category", category);
  if (typeof isActive === "boolean") params.append("isActive", String(isActive));
  if (search && search.trim()) params.append("search", search.trim());

  const qs = params.toString() ? `?${params.toString()}` : "";
  const result = await apiClient(`/kitchen/sops${qs}`, { method: "GET" });
  return Array.isArray(result) ? result : [];
}

/**
 * Fetch details of a single SOP, including all versions and checklist items.
 */
export async function getSop(id) {
  return apiClient(`/kitchen/sops/${id}`, { method: "GET" });
}

/**
 * Create a new Standard Operating Procedure (SOP) with version 1 and checklist items.
 * @param {object} payload - { title, purpose, category, responsibleRole, instructions, createdByStaffId, checklistItems: [...] }
 */
export async function createSop(payload) {
  return apiClient("/api/v1/sops", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Create a new version for an existing SOP.
 * @param {string|number} id
 * @param {object} payload - { instructions, createdByStaffId, checklistItems: [...] }
 */
export async function createSopVersion(id, payload) {
  return apiClient(`/kitchen/sops/${id}/versions`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Toggle SOP active/archived status.
 */
export async function toggleSopStatus(id, isActive) {
  return apiClient(`/kitchen/sops/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}

/**
 * Fetch scheduled or executed checklist tasks.
 * Supports filtering by store, task status, sop, and staff.
 */
export async function fetchTasks({
  storeId = null,
  taskStatus = "ALL",
  sopId = null,
  assignedStaffId = null,
} = {}) {
  const params = new URLSearchParams();
  if (storeId) params.append("storeId", storeId);
  if (taskStatus && taskStatus !== "ALL") params.append("taskStatus", taskStatus);
  if (sopId) params.append("sopId", sopId);
  if (assignedStaffId) params.append("assignedStaffId", assignedStaffId);

  const qs = params.toString() ? `?${params.toString()}` : "";
  const result = await apiClient(`/kitchen/sop-tasks${qs}`, { method: "GET" });
  return Array.isArray(result) ? result : [];
}

/**
 * Fetch details of a single checklist task execution.
 */
export async function getTask(id) {
  return apiClient(`/kitchen/sop-tasks/${id}`, { method: "GET" });
}

/**
 * Schedule or instantiate a checklist execution run.
 * @param {object} payload - { sopId, sopVersionId, storeId, assignedStaffId, scheduledAt }
 */
export async function createTask(payload) {
  return apiClient("/api/v1/sop-tasks", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Update checklist task status (SCHEDULED, IN_PROGRESS, COMPLETED, SKIPPED).
 */
export async function updateTaskStatus(id, taskStatus) {
  return apiClient(`/kitchen/sop-tasks/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ taskStatus }),
  });
}

/**
 * Record or submit a result for a specific checklist item.
 * @param {string|number} taskId
 * @param {object} payload - { checklistItemId, completedByStaffId, resultStatus: "PASS"|"FAIL"|"NA", notes, evidenceUrl }
 */
export async function submitTaskResult(taskId, payload) {
  return apiClient(`/kitchen/sop-tasks/${taskId}/results`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
