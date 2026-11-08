/**
 * Store & Kitchen Assignments Service
 * Connects directly to Macra Kitchen backend API.
 * Endpoints:
 * - GET  /kitchen/assignments(?storeId=...)
 * - POST /kitchen/assignments
 */

import { apiClient } from "./api-client";
import { fetchStaff } from "./staff.service";
import { fetchStores } from "./stores.service";

/**
 * Fetch raw staff store assignments.
 * Supports optional filtering by storeId.
 */
export async function fetchAssignments(storeId = null) {
  const query = storeId && storeId !== "ALL" ? `?storeId=${encodeURIComponent(storeId)}` : "";
  const result = await apiClient(`/kitchen/assignments${query}`, { method: "GET" });
  return Array.isArray(result) ? result : [];
}

/**
 * Assign a staff member to a store / kitchen.
 * Backend endpoint: POST /kitchen/assignments
 * Expected payload: { staffId: BigInt, storeId: BigInt }
 */
export async function createAssignment({ staffId, storeId }) {
  if (!staffId) {
    throw new Error("Staff member selection is required.");
  }
  if (!storeId) {
    throw new Error("Store / kitchen selection is required.");
  }

  const payload = {
    staffId: String(staffId),
    storeId: String(storeId),
  };

  return apiClient("/api/v1/assignments", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Remove / unassign a staff member from a store / kitchen.
 * Backend endpoint: DELETE /api/v1/assignments/:id
 */
export async function removeAssignment(assignmentId) {
  if (!assignmentId) {
    throw new Error("Assignment ID is required to remove assignment.");
  }
  return apiClient(`/api/v1/assignments/${encodeURIComponent(assignmentId)}`, {
    method: "DELETE",
  });
}

/**
 * Helper to fetch assignments joined with their corresponding Staff and Store details.
 */
export async function fetchEnrichedAssignments(storeId = null) {
  const [assignments, staffList, storesList] = await Promise.all([
    fetchAssignments(storeId),
    fetchStaff().catch(() => []),
    fetchStores().catch(() => []),
  ]);

  const staffMap = new Map(staffList.map((s) => [String(s.id), s]));
  const storeMap = new Map(storesList.map((st) => [String(st.id), st]));

  return assignments.map((assignment) => {
    const staff = staffMap.get(String(assignment.staffId));
    const store = storeMap.get(String(assignment.storeId));

    return {
      ...assignment,
      staffName: staff ? staff.name : `Staff #${assignment.staffId}`,
      staffCode: staff ? staff.staffCode : "-",
      staffRole: staff ? staff.role : "KITCHEN_STAFF",
      staffPhone: staff?.phone || null,
      staffEmail: staff?.email || null,
      storeName: store ? store.storeName : `Store #${assignment.storeId}`,
      storeCode: store ? store.storeCode : "-",
      storeAddress: store?.address || "-",
      isOngoing: !assignment.assignedUntil,
    };
  });
}
