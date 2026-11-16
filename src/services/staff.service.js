/**
 * Staff Management Service
 * Directly interacts with the Macra Kitchen backend API.
 * Endpoints:
 * - GET   /kitchen/staff
 * - POST  /kitchen/staff
 * - PATCH /kitchen/staff/:id
 * - GET   /kitchen/staff/:id/permissions
 * - POST  /kitchen/staff/:id/permissions
 * - DELETE /kitchen/staff/:id/permissions/:overrideId
 */

import { apiClient } from "./api-client";

/**
 * The 5 Official Canonical Staff Roles
 */
export const STAFF_ROLES = [
  {
    value: "SUPER_ADMIN",
    label: "Super Admin",
    description:
      "Full organization-wide authority across all kitchens, staff, permissions, and settings",
  },
  {
    value: "ORGANIZATION_ADMIN",
    label: "Organization Admin",
    description:
      "Multi-kitchen operations, staff creation, roster management, and authorized modules",
  },
  {
    value: "KITCHEN_MANAGER",
    label: "Kitchen Manager",
    description: "Assigned kitchen leadership, store staff rostering, stock, and local compliance",
  },
  {
    value: "CHEF",
    label: "Head Chef / Line Chef",
    description:
      "Standardized recipes, batch prep, ingredient usage, and kitchen food safety checks",
  },
  {
    value: "INVENTORY_STAFF",
    label: "Inventory Staff",
    description:
      "Dock receipts, physical stock counts, wastage, adjustments, and storage audit trails",
  },
  // Legacy aliases
  {
    value: "MANAGER",
    label: "Kitchen Manager (Legacy)",
    description: "Legacy branch manager role",
  },
  {
    value: "KITCHEN_STAFF",
    label: "Kitchen Staff (Legacy)",
    description: "Legacy kitchen crew role",
  },
];

/**
 * Fetch kitchen staff members from the live database with active filters.
 */
export async function fetchStaff({
  search = "",
  role = "ALL",
  status = "ALL",
  storeId = "ALL",
} = {}) {
  const params = new URLSearchParams();
  if (search && search.trim()) params.append("search", search.trim());
  if (role && role !== "ALL") params.append("role", role);
  if (status && status !== "ALL") params.append("status", status);
  if (storeId && storeId !== "ALL") params.append("storeId", storeId);

  const qs = params.toString() ? `?${params.toString()}` : "";
  const result = await apiClient(`/kitchen/staff${qs}`, { method: "GET" });
  return Array.isArray(result) ? result : [];
}

/**
 * Fetch a single staff member by ID.
 */
export async function fetchStaffById(id) {
  const all = await fetchStaff();
  return all.find((s) => String(s.id) === String(id)) || null;
}

/**
 * Create a new staff member.
 * Backend endpoint: POST /kitchen/staff
 */
export async function createStaff({ name, role, phone, email, password, storeId, dateOfBirth }) {
  if (!name || !name.trim()) {
    throw new Error("Staff member name is required.");
  }
  if (!role) {
    throw new Error("A valid role is required.");
  }

  const payload = {
    name: name.trim(),
    role,
    ...(phone && phone.trim() ? { phone: phone.trim() } : {}),
    ...(email && email.trim() ? { email: email.trim().toLowerCase() } : {}),
    ...(password && password.trim() ? { password: password.trim() } : {}),
    ...(storeId ? { storeId: String(storeId) } : {}),
    ...(dateOfBirth ? { dateOfBirth } : {}),
  };

  return apiClient("/api/v1/staff", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Update an existing staff member.
 * Backend endpoint: PATCH /kitchen/staff/:id
 */
export async function updateStaff(id, updates) {
  if (!id) {
    throw new Error("Staff ID is required for updates.");
  }

  const payload = {};
  if (updates.name !== undefined && updates.name.trim()) {
    payload.name = updates.name.trim();
  }
  if (updates.role !== undefined) {
    payload.role = updates.role;
  }
  if (updates.phone !== undefined) {
    payload.phone = updates.phone ? updates.phone.trim() : null;
  }
  if (updates.email !== undefined) {
    payload.email = updates.email ? updates.email.trim().toLowerCase() : null;
  }
  if (updates.isActive !== undefined) {
    payload.isActive = Boolean(updates.isActive);
  }
  if (updates.dateOfBirth !== undefined) {
    payload.dateOfBirth = updates.dateOfBirth ? updates.dateOfBirth : null;
  }

  return apiClient(`/kitchen/staff/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

/**
 * Permanently delete a staff member.
 * Backend endpoint: DELETE /kitchen/staff/:id
 */
export async function deleteStaff(id) {
  if (!id) {
    throw new Error("Staff ID is required for deletion.");
  }
  return apiClient(`/kitchen/staff/${id}`, {
    method: "DELETE",
  });
}

/**
 * Fetch permissions and custom overrides for a staff member.
 */
export async function fetchStaffPermissions(id) {
  return apiClient(`/kitchen/staff/${id}/permissions`, { method: "GET" });
}

/**
 * Grant or override a permission for a staff member (Super Admin only).
 */
export async function grantStaffPermission(id, { module: mod, action, effect = "GRANT" }) {
  return apiClient(`/kitchen/staff/${id}/permissions`, {
    method: "POST",
    body: JSON.stringify({ module: mod, action, effect }),
  });
}

/**
 * Revoke a custom permission override (Super Admin only).
 */
export async function revokeStaffPermission(id, overrideId) {
  return apiClient(`/kitchen/staff/${id}/permissions/${overrideId}`, {
    method: "DELETE",
  });
}
