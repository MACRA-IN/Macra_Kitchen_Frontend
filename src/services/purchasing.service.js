/**
 * Purchasing & Procurement Service
 * Fully integrated with real Express backend endpoints and PostgreSQL Neon database.
 */

import { apiClient } from "./api-client";
import { recordReceipt } from "./stock-operations.service";

/**
 * Valid Purchase Order Statuses from Prisma Enum:
 * enum PurchaseOrderStatus { DRAFT, ORDERED, PARTIALLY_RECEIVED, RECEIVED, CANCELLED }
 */
export const PURCHASE_ORDER_STATUSES = [
  {
    value: "DRAFT",
    label: "Draft",
    variant: "neutral",
    description: "Draft created; pending order confirmation",
  },
  {
    value: "ORDERED",
    label: "Ordered",
    variant: "primary",
    description: "Submitted to vendor; awaiting delivery",
  },
  {
    value: "PARTIALLY_RECEIVED",
    label: "Partially Received",
    variant: "warning",
    description: "Partial shipment verified at store",
  },
  {
    value: "RECEIVED",
    label: "Received",
    variant: "success",
    description: "Complete delivery accepted into store inventory",
  },
  {
    value: "CANCELLED",
    label: "Cancelled",
    variant: "danger",
    description: "Order cancelled; voided without receipt",
  },
];

/**
 * Fetch purchase orders from the backend API.
 * Supports filters for storeId, status, and supplierId.
 */
export async function fetchPurchaseOrders({
  storeId = null,
  status = null,
  supplierId = null,
} = {}) {
  const params = new URLSearchParams();
  if (storeId && storeId !== "ALL") params.append("storeId", storeId);
  if (status && status !== "ALL") params.append("status", status);
  if (supplierId && supplierId !== "ALL") params.append("supplierId", supplierId);

  const qs = params.toString() ? `?${params.toString()}` : "";
  const result = await apiClient(`/kitchen/purchasing${qs}`, { method: "GET" });

  if (result && Array.isArray(result.orders)) {
    return result.orders;
  }
  return Array.isArray(result) ? result : [];
}

/**
 * Fetch details for a single purchase order, including line items and receipt history.
 */
export async function getPurchaseOrder(id) {
  return apiClient(`/kitchen/purchasing/${id}`, { method: "GET" });
}

/**
 * Create a draft purchase order with line items.
 * @param {object} payload - { supplierId, storeId, invoiceReference, items: [{ itemId, quantityOrdered, unitPrice }] }
 */
export async function createPurchaseOrder(payload) {
  return apiClient("/api/v1/purchasing", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Update an existing draft purchase order.
 */
export async function updatePurchaseOrder(id, payload) {
  return apiClient(`/kitchen/purchasing/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

/**
 * Place / submit a draft purchase order (transitions status DRAFT -> ORDERED).
 */
export async function placePurchaseOrder(id) {
  return apiClient(`/kitchen/purchasing/${id}/place`, {
    method: "POST",
  });
}

/**
 * Cancel a purchase order (allowed for DRAFT or unreceived ORDERED).
 */
export async function cancelPurchaseOrder(id, reason) {
  return apiClient(`/kitchen/purchasing/${id}/cancel`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
}

/**
 * Record an inward goods receipt directly against purchase order items.
 * Atomically updates PO line items, recalculates PO status, updates StoreInventory,
 * and creates StockMovement audit entries.
 * @param {string|number} id - Purchase Order ID
 * @param {object} payload - { receiptKey, lines: [{ purchaseOrderItemId, acceptedQuantity, rejectedQuantity, expiryAt }] }
 */
export async function recordOrderReceipt(id, payload) {
  return apiClient(`/kitchen/purchasing/${id}/receipts`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Fetch receipt history for a specific purchase order.
 */
export async function fetchOrderReceipts(id) {
  return apiClient(`/kitchen/purchasing/${id}/receipts`, { method: "GET" });
}

/**
 * Direct inward dock goods receipt against store inventory without a PO.
 * Integrates directly with the backend /kitchen/inventory/receipts route.
 */
export async function receivePurchasedStock({
  storeId,
  itemId,
  quantity,
  supplierName,
  invoiceReference,
  purchaseOrderCode,
  staffId,
}) {
  const reason = `Goods Receipt: ${purchaseOrderCode ? `PO ${purchaseOrderCode}` : "Direct Purchase"}${
    supplierName ? ` from ${supplierName}` : ""
  }${invoiceReference ? ` (Inv: ${invoiceReference})` : ""}`;

  return recordReceipt({
    storeId,
    itemId,
    quantity,
    reason,
    staffId,
    idempotencyKey: `rcpt_po_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
  });
}
