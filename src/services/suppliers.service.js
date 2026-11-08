/**
 * Suppliers Service
 * Directly interacts with the Macra Kitchen backend API.
 * Endpoints:
 * - GET   /kitchen/suppliers
 * - POST  /kitchen/suppliers
 * - PATCH /kitchen/suppliers/:id
 */

import { apiClient } from "./api-client";

/**
 * Fetch all suppliers from the live database.
 * Returns array of { id, supplierCode, supplierName, contactName, phone, email, address, isActive, createdAt, updatedAt }
 */
export async function fetchSuppliers() {
  const result = await apiClient("/api/v1/suppliers", { method: "GET" });
  return Array.isArray(result) ? result : [];
}

/**
 * Fetch a single supplier by ID from the supplier list.
 */
export async function fetchSupplierById(id) {
  const all = await fetchSuppliers();
  return all.find((s) => String(s.id) === String(id)) || null;
}

/**
 * Create a new supplier in the database.
 * Backend endpoint: POST /kitchen/suppliers
 * Expected payload: { supplierName: string, contactName?: string, phone?: string, email?: string, address?: string }
 */
export async function createSupplier({ supplierName, contactName, phone, email, address }) {
  if (!supplierName || !supplierName.trim()) {
    throw new Error("Supplier name is required.");
  }

  const payload = {
    supplierName: supplierName.trim(),
    ...(contactName && contactName.trim() ? { contactName: contactName.trim() } : {}),
    ...(phone && phone.trim() ? { phone: phone.trim() } : {}),
    ...(email && email.trim() ? { email: email.trim().toLowerCase() } : {}),
    ...(address && address.trim() ? { address: address.trim() } : {}),
  };

  return apiClient("/api/v1/suppliers", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Update an existing supplier.
 * Backend endpoint: PATCH /kitchen/suppliers/:id
 * Supported mutable fields: supplierName, contactName, phone, email, address
 */
export async function updateSupplier(id, updates) {
  if (!id) {
    throw new Error("Supplier ID is required for updates.");
  }

  const payload = {};
  if (updates.supplierName !== undefined && updates.supplierName.trim()) {
    payload.supplierName = updates.supplierName.trim();
  }
  if (updates.contactName !== undefined) {
    payload.contactName = updates.contactName ? updates.contactName.trim() : null;
  }
  if (updates.phone !== undefined) {
    payload.phone = updates.phone ? updates.phone.trim() : null;
  }
  if (updates.email !== undefined) {
    payload.email = updates.email ? updates.email.trim().toLowerCase() : null;
  }
  if (updates.address !== undefined) {
    payload.address = updates.address ? updates.address.trim() : null;
  }

  return apiClient(`/kitchen/suppliers/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

/**
 * Delete a supplier from the database.
 * Backend endpoint: DELETE /kitchen/suppliers/:id
 */
export async function deleteSupplier(id) {
  if (!id) {
    throw new Error("Supplier ID is required for deletion.");
  }

  return apiClient(`/kitchen/suppliers/${id}`, {
    method: "DELETE",
  });
}
