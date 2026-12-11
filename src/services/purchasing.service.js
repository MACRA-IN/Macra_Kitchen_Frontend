/**
 * Purchasing & Procurement Service
 * Fully integrated with real Express backend endpoints and PostgreSQL Neon database.
 */

import { COLORS } from "../theme/colors";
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
 * Fetch all purchase order receipts across all purchase orders.
 */
export async function fetchAllPurchaseOrderReceipts() {
  const result = await apiClient("/kitchen/purchasing/receipts/all", { method: "GET" });
  return Array.isArray(result) ? result : [];
}

/**
 * Generate formatted HTML Goods Receipt Note (GRN) document
 */
const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export function generateReceiptHtml(receipt, po) {
  const receiptKey = escapeHtml(receipt?.receiptKey || `REC-${receipt?.id || "N/A"}`);
  const poCode = escapeHtml(
    receipt?.purchaseOrder?.purchaseOrderCode ||
      po?.purchaseOrderCode ||
      `PO #${receipt?.purchaseOrderId || "N/A"}`
  );
  const storeName = escapeHtml(
    receipt?.purchaseOrder?.storeName ||
      receipt?.purchaseOrder?.store?.name ||
      po?.storeName ||
      po?.store?.name ||
      "Macra Kitchen Central Store"
  );
  const supplierName = escapeHtml(
    receipt?.purchaseOrder?.supplierName ||
      receipt?.purchaseOrder?.supplier?.supplierName ||
      po?.supplierName ||
      po?.supplier?.supplierName ||
      "Direct Vendor"
  );
  const staffName = escapeHtml(
    receipt?.purchaseOrder?.staffName ||
      receipt?.purchaseOrder?.createdBy?.name ||
      po?.staffName ||
      po?.createdBy?.name ||
      "Kitchen Inward Officer"
  );
  const receivedDate = escapeHtml(
    new Date(receipt?.receivedAt || receipt?.createdAt || Date.now()).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    })
  );

  const lines = receipt?.lines || [];
  const linesHtml = lines
    .map((line, idx) => {
      const itemName = escapeHtml(
        line.purchaseOrderItem?.item?.itemName ||
          line.purchaseOrderItem?.itemName ||
          `Line Item #${line.purchaseOrderItemId}`
      );
      const unit = escapeHtml(line.purchaseOrderItem?.item?.stockUnit || "units");
      const accepted = escapeHtml(line.acceptedQuantity ?? "0");
      const rejected = escapeHtml(line.rejectedQuantity ?? "0");
      const expiry = escapeHtml(
        line.expiryAt ? new Date(line.expiryAt).toLocaleDateString() : "N/A"
      );
      return `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid ${COLORS.border}; text-align: center;">${idx + 1}</td>
        <td style="padding: 10px; border-bottom: 1px solid ${COLORS.border}; font-weight: 600; color: ${COLORS.textPrimary};">${itemName}</td>
        <td style="padding: 10px; border-bottom: 1px solid ${COLORS.border}; text-align: right; color: ${COLORS.successText}; font-weight: 700;">+${accepted} ${unit}</td>
        <td style="padding: 10px; border-bottom: 1px solid ${COLORS.border}; text-align: right; color: ${
          Number(rejected) > 0 ? COLORS.dangerText : COLORS.textSecondary
        };">${rejected} ${unit}</td>
        <td style="padding: 10px; border-bottom: 1px solid ${COLORS.border}; text-align: center; color: ${COLORS.textSecondary};">${expiry}</td>
        <td style="padding: 10px; border-bottom: 1px solid ${COLORS.border}; text-align: center;">
          <span style="display: inline-block; padding: 3px 8px; font-size: 11px; font-weight: 600; color: ${COLORS.successText}; background: ${COLORS.successBg}; border-radius: 9999px;">VERIFIED QC</span>
        </td>
      </tr>
    `;
    })
    .join("");

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>Goods Receipt Note - ${receiptKey}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      margin: 0;
      padding: 24px;
      color: ${COLORS.textPrimary};
      background: ${COLORS.background};
    }
    .ticket {
      max-width: 760px;
      margin: 0 auto;
      background: ${COLORS.surface};
      padding: 32px;
      border-radius: 8px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.08);
      border: 1px solid ${COLORS.border};
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid ${COLORS.primary};
      padding-bottom: 16px;
      margin-bottom: 24px;
    }
    .logo-area h1 {
      margin: 0;
      font-size: 24px;
      color: ${COLORS.primary};
      letter-spacing: -0.5px;
    }
    .logo-area p {
      margin: 4px 0 0 0;
      font-size: 13px;
      color: ${COLORS.textSecondary};
    }
    .grn-tag {
      text-align: right;
    }
    .grn-badge {
      display: inline-block;
      background: ${COLORS.primary};
      color: ${COLORS.surface};
      font-size: 12px;
      font-weight: 700;
      padding: 4px 12px;
      border-radius: 4px;
      letter-spacing: 0.5px;
    }
    .grn-number {
      margin: 6px 0 0 0;
      font-family: monospace;
      font-size: 14px;
      font-weight: 700;
      color: ${COLORS.textPrimary};
    }
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 24px;
      background: ${COLORS.surfaceHover};
      padding: 16px;
      border-radius: 6px;
    }
    .meta-item {
      font-size: 13px;
    }
    .meta-label {
      color: ${COLORS.textSecondary};
      font-weight: 500;
      margin-bottom: 2px;
    }
    .meta-value {
      font-weight: 600;
      color: ${COLORS.textPrimary};
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 28px;
      font-size: 13px;
    }
    th {
      background: ${COLORS.surfaceSubtle};
      color: ${COLORS.textSecondary};
      font-weight: 600;
      padding: 10px;
      text-align: left;
      border-bottom: 2px solid ${COLORS.borderStrong};
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .footer-signatures {
      display: flex;
      justify-content: space-between;
      margin-top: 40px;
      padding-top: 24px;
      border-top: 1px dashed ${COLORS.borderStrong};
    }
    .sig-box {
      width: 240px;
      text-align: center;
    }
    .sig-line {
      border-bottom: 1px solid ${COLORS.textSecondary};
      height: 40px;
      margin-bottom: 6px;
    }
    .sig-label {
      font-size: 12px;
      color: ${COLORS.textSecondary};
      font-weight: 500;
    }
    .btn-bar {
      margin-bottom: 20px;
      text-align: right;
    }
    .print-btn {
      background: ${COLORS.primary};
      color: ${COLORS.surface};
      border: none;
      padding: 8px 18px;
      font-size: 14px;
      font-weight: 600;
      border-radius: 6px;
      cursor: pointer;
    }
    @media print {
      body {
        background: ${COLORS.surface};
        padding: 0;
      }
      .ticket {
        border: none;
        box-shadow: none;
        padding: 0;
      }
      .btn-bar {
        display: none;
      }
    }
  </style>
</head>
<body>
  <div class="ticket">
    <div class="btn-bar">
      <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
    </div>
    <div class="header">
      <div class="logo-area">
        <h1>MACRA KITCHEN</h1>
        <p>Dock Receiving & Inward Quality Verification Note</p>
      </div>
      <div class="grn-tag">
        <span class="grn-badge">GOODS RECEIPT NOTE (GRN)</span>
        <div class="grn-number">${receiptKey}</div>
      </div>
    </div>

    <div class="meta-grid">
      <div class="meta-item">
        <div class="meta-label">Purchase Order Code:</div>
        <div class="meta-value" style="color: ${COLORS.primary};">${poCode}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Destination Kitchen / Store:</div>
        <div class="meta-value">${storeName}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Vendor / Supplier:</div>
        <div class="meta-value">${supplierName}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Inward Date & Time:</div>
        <div class="meta-value">${receivedDate}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Receiving Officer:</div>
        <div class="meta-value">${staffName}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Inventory Status:</div>
        <div class="meta-value" style="color: ${COLORS.successText};">Verified & Inwarded to Store Ledger</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width: 40px; text-align: center;">#</th>
          <th>Item Description</th>
          <th style="text-align: right; width: 120px;">Accepted Qty</th>
          <th style="text-align: right; width: 120px;">Rejected Qty</th>
          <th style="text-align: center; width: 110px;">Expiry Date</th>
          <th style="text-align: center; width: 100px;">QC Status</th>
        </tr>
      </thead>
      <tbody>
        ${linesHtml}
      </tbody>
    </table>

    <div class="footer-signatures">
      <div class="sig-box">
        <div class="sig-line"></div>
        <div class="sig-label">Supplier Delivery Agent</div>
      </div>
      <div class="sig-box">
        <div class="sig-line"></div>
        <div class="sig-label">Dock Verification Officer (${staffName})</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Download or Print Receipt slip
 */
export function downloadReceiptSlip(receipt, po) {
  const htmlContent = generateReceiptHtml(receipt, po);
  if (typeof window !== "undefined") {
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        try {
          printWindow.print();
        } catch {}
      }, 500);
      return true;
    }
    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `GRN-${receipt?.receiptKey || receipt?.id || "slip"}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return true;
  }
  return false;
}

/**
 * Download Receipt as JSON data
 */
export function downloadReceiptJson(receipt, po) {
  if (typeof window !== "undefined") {
    const data = {
      grn: receipt?.receiptKey || `REC-${receipt?.id}`,
      purchaseOrderCode: receipt?.purchaseOrder?.purchaseOrderCode || po?.purchaseOrderCode,
      destinationKitchen:
        receipt?.purchaseOrder?.storeName || receipt?.purchaseOrder?.store?.name || po?.storeName,
      supplier:
        receipt?.purchaseOrder?.supplierName ||
        receipt?.purchaseOrder?.supplier?.supplierName ||
        po?.supplierName,
      receivedAt: receipt?.receivedAt || receipt?.createdAt,
      receivedBy:
        receipt?.purchaseOrder?.staffName ||
        receipt?.purchaseOrder?.createdBy?.name ||
        po?.staffName,
      lines: (receipt?.lines || []).map((l) => ({
        itemId: l.purchaseOrderItem?.itemId,
        itemName: l.purchaseOrderItem?.item?.itemName || l.purchaseOrderItem?.itemName,
        acceptedQuantity: l.acceptedQuantity,
        rejectedQuantity: l.rejectedQuantity,
        expiryAt: l.expiryAt,
      })),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `GRN-${receipt?.receiptKey || receipt?.id || "data"}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return true;
  }
  return false;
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
