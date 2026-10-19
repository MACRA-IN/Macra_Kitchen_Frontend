/**
 * Staff Management Service
 * Directly interacts with the Macra Kitchen backend API.
 * Endpoints:
 * - GET   /kitchen/staff
 * - POST  /kitchen/staff
 * - PATCH /kitchen/staff/:id
 */

import { apiClient } from "./api-client";

/**
 * Valid database roles defined in Prisma schema:
 * enum StaffRole { MANAGER, CHEF, KITCHEN_STAFF }
 */
export const STAFF_ROLES = [
  { value: "MANAGER", label: "Kitchen Manager", description: "Operations leadership, staff assignments & oversight" },
  { value: "CHEF", label: "Chef / Culinary Specialist", description: "Food preparation, recipe execution & batch tracking" },
  { value: "KITCHEN_STAFF", label: "Kitchen Staff", description: "General kitchen operations, order handling & fulfillment" },
];

/**
 * Fetch all kitchen staff members from the live database.
 * Returns array of { id, staffCode, name, phone, email, role, isActive, createdAt, updatedAt }
 */
export async function fetchStaff() {
  const result = await apiClient("/kitchen/staff", { method: "GET" });
  return Array.isArray(result) ? result : [];
}

/**
 * Fetch a single staff member by ID from the staff list.
 */
export async function fetchStaffById(id) {
  const all = await fetchStaff();
  return all.find((s) => String(s.id) === String(id)) || null;
}

/**
 * Create a new staff member.
 * Backend endpoint: POST /kitchen/staff
 * Expected payload: { name: string, role: "MANAGER" | "CHEF" | "KITCHEN_STAFF", phone?: string, email?: string }
 */
export async function createStaff({ name, role, phone, email }) {
  if (!name || !name.trim()) {
    throw new Error("Staff member name is required.");
  }
  if (!role || !["MANAGER", "CHEF", "KITCHEN_STAFF"].includes(role)) {
    throw new Error("A valid role (MANAGER, CHEF, or KITCHEN_STAFF) is required.");
  }

  const payload = {
    name: name.trim(),
    role,
    ...(phone && phone.trim() ? { phone: phone.trim() } : {}),
    ...(email && email.trim() ? { email: email.trim().toLowerCase() } : {}),
  };

  return apiClient("/kitchen/staff", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Update an existing staff member.
 * Backend endpoint: PATCH /kitchen/staff/:id
 * Supported fields: name, role, phone, email
 */
export async function updateStaff(id, updates) {
  if (!id) {
    throw new Error("Staff ID is required for updates.");
  }

  const payload = {};
  if (updates.name !== undefined && updates.name.trim()) {
    payload.name = updates.name.trim();
  }
  if (updates.role !== undefined && ["MANAGER", "CHEF", "KITCHEN_STAFF"].includes(updates.role)) {
    payload.role = updates.role;
  }
  if (updates.phone !== undefined) {
    payload.phone = updates.phone ? updates.phone.trim() : null;
  }
  if (updates.email !== undefined) {
    payload.email = updates.email ? updates.email.trim().toLowerCase() : null;
  }

  return apiClient(`/kitchen/staff/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
