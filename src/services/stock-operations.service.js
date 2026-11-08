/**
 * Stock Operations Service
 * Interacts with backend stock movement endpoints
 */

import { apiClient, getCurrentStaff } from "./api-client";

function generateIdempotencyKey(operation) {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).substring(2, 9);
  return `op-${operation}-${ts}-${rand}`;
}

function formatPayload(data, operation) {
  const staff = getCurrentStaff();
  return {
    storeId: String(data.storeId),
    itemId: String(data.itemId),
    ...(data.quantity !== undefined ? { quantity: Number(data.quantity) } : {}),
    ...(data.actualQuantity !== undefined ? { actualQuantity: Number(data.actualQuantity) } : {}),
    reason: String(data.reason || "").trim(),
    ...(data.occurredAt ? { occurredAt: data.occurredAt } : {}),
    ...(data.expiryAt ? { expiryAt: data.expiryAt } : {}),
    ...(data.staffId || staff?.id ? { staffId: String(data.staffId || staff.id) } : {}),
    idempotencyKey: data.idempotencyKey || generateIdempotencyKey(operation),
  };
}

/**
 * Record goods received at a dark store
 */
export async function recordReceipt(data) {
  const body = formatPayload(data, "rcpt");
  return apiClient("/api/v1/inventory/receipts", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

/**
 * Record stock consumed in daily kitchen prep / orders
 */
export async function recordConsumption(data) {
  const body = formatPayload(data, "cons");
  return apiClient("/api/v1/inventory/consumption", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

/**
 * Record stock lost to spoilage, damage, or expiration
 */
export async function recordWastage(data) {
  const body = formatPayload(data, "wast");
  return apiClient("/api/v1/inventory/wastage", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

/**
 * Record manual audit adjustments
 */
export async function recordAdjustment(data) {
  const body = formatPayload(data, "adj");
  return apiClient("/api/v1/inventory/adjustments", {
    method: "POST",
    body: JSON.stringify(body),
  });
}
