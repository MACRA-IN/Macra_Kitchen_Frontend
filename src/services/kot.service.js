/**
 * Macra Kitchen — KOT & Printer Management Service
 * Talks to /kitchen/kot/* endpoints on macra-server.
 */

import { Platform } from "react-native";
import { API_BASE_URL } from "../config/api";
import { apiClient, getAccessToken } from "./api-client";

/**
 * Split any order identifier into `{ full, prefix, boldSuffix }`.
 * NEVER converts to Number so leading zeros and long numeric IDs stay exact.
 */
export function splitOrderNumber(rawOrderNumber) {
  const full = String(rawOrderNumber ?? "").trim();
  if (!full) return { full: "—", prefix: "", boldSuffix: "—" };
  if (full.length <= 4) return { full, prefix: "", boldSuffix: full };
  return {
    full,
    prefix: full.slice(0, -4),
    boldSuffix: full.slice(-4),
  };
}

export function fetchKotPreview(orderId, { paperWidthMm = 80, reprint = false } = {}) {
  const qs = `?paperWidthMm=${Number(paperWidthMm) || 80}&reprint=${reprint ? "true" : "false"}`;
  return apiClient(`/kitchen/kot/orders/${encodeURIComponent(orderId)}/preview${qs}`, {
    method: "GET",
    skipCache: true,
  });
}

export function fetchKotByOrder(orderId) {
  return apiClient(`/kitchen/kot/orders/${encodeURIComponent(orderId)}`, {
    method: "GET",
    skipCache: true,
  });
}

export function generateKot(orderId) {
  return apiClient(`/kitchen/kot/orders/${encodeURIComponent(orderId)}/generate`, {
    method: "POST",
  });
}

export function printKot(orderId, { printerId = null, copies = null, idempotencyKey = null } = {}) {
  return apiClient(`/kitchen/kot/orders/${encodeURIComponent(orderId)}/print`, {
    method: "POST",
    body: JSON.stringify({
      ...(printerId ? { printerId } : {}),
      ...(copies ? { copies } : {}),
      ...(idempotencyKey ? { idempotencyKey } : {}),
    }),
  });
}

export function reprintKot(orderId, { printerId = null, copies = null } = {}) {
  return apiClient(`/kitchen/kot/orders/${encodeURIComponent(orderId)}/reprint`, {
    method: "POST",
    body: JSON.stringify({
      ...(printerId ? { printerId } : {}),
      ...(copies ? { copies } : {}),
    }),
  });
}

export function retryPrintJob(jobId) {
  return apiClient(`/kitchen/kot/jobs/${encodeURIComponent(jobId)}/retry`, {
    method: "POST",
  });
}

export function fetchPrintHistory({ storeId, orderId, limit = 50 } = {}) {
  const params = new URLSearchParams();
  if (storeId && storeId !== "ALL") params.append("storeId", String(storeId));
  if (orderId) params.append("orderId", String(orderId));
  if (limit) params.append("limit", String(limit));
  const qs = params.toString() ? `?${params.toString()}` : "";
  return apiClient(`/kitchen/kot/jobs${qs}`, { method: "GET", skipCache: true });
}

export function fetchPrinters(storeId = "ALL") {
  const qs = storeId && storeId !== "ALL" ? `?storeId=${encodeURIComponent(storeId)}` : "";
  return apiClient(`/kitchen/kot/printers${qs}`, { method: "GET", skipCache: true });
}

export function createPrinter(payload) {
  return apiClient("/kitchen/kot/printers", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updatePrinter(id, payload) {
  return apiClient(`/kitchen/kot/printers/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deletePrinter(id) {
  return apiClient(`/kitchen/kot/printers/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function testPrinter(id) {
  return apiClient(`/kitchen/kot/printers/${encodeURIComponent(id)}/test`, {
    method: "POST",
  });
}

export function fetchPrintAgents(storeId = "ALL") {
  const qs = storeId && storeId !== "ALL" ? `?storeId=${encodeURIComponent(storeId)}` : "";
  return apiClient(`/kitchen/kot/agents${qs}`, { method: "GET", skipCache: true });
}

export function registerPrintAgent(payload) {
  return apiClient("/kitchen/kot/agents", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

let _lastBrowserPrintAt = 0;

function printViaHiddenIframe(html) {
  if (typeof document === "undefined") {
    return { ok: false, message: "Document unavailable for printing." };
  }
  try {
    const iframe = document.createElement("iframe");
    iframe.setAttribute("aria-hidden", "true");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const frameDoc = iframe.contentWindow?.document;
    if (!frameDoc) {
      iframe.remove();
      return { ok: false, message: "Could not open print frame. Try downloading the PDF instead." };
    }
    frameDoc.open();
    frameDoc.write(html);
    frameDoc.close();

    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {}
      setTimeout(() => iframe.remove(), 2000);
    }, 300);

    return { ok: true, method: "iframe" };
  } catch {
    return { ok: false, message: "Printing failed. Please download the KOT PDF instead." };
  }
}

export function printHtmlInBrowser(html) {
  if (Platform.OS !== "web" || typeof window === "undefined") {
    return { ok: false, message: "Browser printing is available on Kitchen Web." };
  }
  // Prevent duplicate prints from accidental double taps
  const now = Date.now();
  if (now - _lastBrowserPrintAt < 1500) {
    return { ok: false, deduplicated: true, message: "Print already in progress..." };
  }
  _lastBrowserPrintAt = now;

  const win = window.open("", "_blank", "width=420,height=680");
  if (!win) {
    return printViaHiddenIframe(html);
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => {
    try {
      win.print();
    } catch {}
  }, 250);
  return { ok: true, method: "popup" };
}

export async function downloadKotPdf(orderId, { paperWidthMm = 80, reprint = false } = {}) {
  const token = getAccessToken();
  const base = API_BASE_URL.replace(/\/+$/, "");
  const url = `${base}/kitchen/kot/orders/${encodeURIComponent(orderId)}/pdf?paperWidthMm=${Number(paperWidthMm) || 80}&reprint=${reprint ? "true" : "false"}`;
  if (Platform.OS !== "web" || typeof window === "undefined") {
    return { ok: false, url, message: "PDF download URL prepared." };
  }
  const res = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    throw new Error(`Could not download KOT PDF (${res.status})`);
  }
  const blob = await res.blob();
  const objUrl = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = objUrl;
  a.download = `KOT-${String(orderId).replace(/[^A-Za-z0-9_-]/g, "")}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => window.URL.revokeObjectURL(objUrl), 5000);
  return { ok: true };
}

/**
 * Build a local fallback snapshot directly from a Kitchen Orders row so the
 * thermal KOT preview works even before the DB migration is executed.
 */
export function buildLocalKotSnapshotFromOrder(order, { reprint = false } = {}) {
  if (!order) return null;
  const orderNumber = String(order.id ?? order.orderId ?? "");
  const items = (order.items || []).map((item, idx) => ({
    id: String(item.id || idx),
    name: String(item.name || "Dish"),
    quantity: Number(item.quantity || 1),
    unitPrice: Number(item.unitPrice ?? item.price ?? 0),
    lineTotal: Number(item.total ?? Number(item.unitPrice ?? 0) * Number(item.quantity || 1)),
    customizations: Array.isArray(item.customizations) ? item.customizations : [],
    specialInstructions: item.specialInstructions || null,
    allergyNotes: item.allergyNotes || null,
  }));
  const method = String(
    order.payment?.method || order.pricing?.paymentMethod || "ONLINE"
  ).toUpperCase();
  const rawStatus = String(
    order.payment?.status || order.pricing?.paymentStatus || "PENDING"
  ).toUpperCase();
  const isPaid = rawStatus === "PAID" || rawStatus === "CAPTURED" || rawStatus === "COLLECTED";
  return {
    brand: "Macra Food",
    kotNumber: String(order?.dailyKotNumber || order?.kotNumber || "1"),
    orderNumber,
    orderNumberParts: splitOrderNumber(orderNumber),
    kitchenName: order.storeName || "Macra Kitchen Pod",
    customerName: order.customer?.name || "Customer",
    orderDate: order.orderDate || "",
    orderTime: order.orderTime || "",
    orderType: "Delivery",
    paymentMethod: method,
    paymentStatus: isPaid ? "PAID" : rawStatus,
    paymentBanner:
      method === "COD"
        ? isPaid
          ? "CASH ON DELIVERY (PAID)"
          : "CASH ON DELIVERY"
        : isPaid
          ? "PAID"
          : `PAYMENT ${rawStatus}`,
    acceptedBy: "Kitchen Staff",
    specialInstructions: order.specialInstructions || null,
    items,
    totalQuantity: items.reduce((s, i) => s + Number(i.quantity || 0), 0),
    subtotal: Number(order.pricing?.subtotal ?? 0),
    discount: Number(order.pricing?.discount ?? 0),
    taxes: Number(order.pricing?.tax ?? order.pricing?.gst ?? 0),
    packagingFee: Number(order.pricing?.packagingCharge ?? 0),
    deliveryFee: Number(order.pricing?.deliveryCharge ?? 0),
    grandTotal: Number(order.pricing?.total ?? 0),
    isReprint: reprint,
    disclaimer: "Operational Kitchen Order Ticket (not a tax invoice)",
  };
}

export function buildLocalKotHtml(snapshot, { paperWidthMm = 80, reprint = false } = {}) {
  const parts = splitOrderNumber(snapshot?.orderNumber);
  const wCss = paperWidthMm >= 180 ? "190mm" : `${paperWidthMm}mm`;
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  const money = (v) => `₹${Number(v || 0).toFixed(Number(v || 0) % 1 === 0 ? 0 : 2)}`;
  const rows = (snapshot?.items || [])
    .map(
      (i) =>
        `<tr><td style="padding:3px 0"><strong>${esc(i.name)}</strong>${(i.customizations || [])
          .map((c) => `<div style="font-size:10px;padding-left:6px">+ ${esc(c.name || c)}</div>`)
          .join(
            ""
          )}</td><td style="text-align:center;vertical-align:top"><strong>${i.quantity}</strong></td><td style="text-align:right;vertical-align:top;white-space:nowrap">${money(i.lineTotal)}</td></tr>`
    )
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"/><title>KOT ${esc(snapshot?.orderNumber)}</title>
  <style>@page{size:${wCss} auto;margin:4mm}body{width:${wCss};margin:0 auto;font-family:"Courier New",monospace;font-size:12px;color:#000;background:#fff;padding:6px}.c{text-align:center}.b{font-weight:800}.box{border:2px solid #000;padding:4px;margin-bottom:6px}.hr{border-top:1px dashed #000;margin:6px 0}.dhr{border-top:2px solid #000;margin:6px 0}.row{display:flex;justify-content:space-between}table{width:100%;border-collapse:collapse}th{border-bottom:1px solid #000;text-align:left}</style></head>
  <body><div class="c b box">${esc(snapshot?.paymentBanner)}</div>
  <div class="c b" style="font-size:15px">Macra Food</div>
  <div class="c">${esc(snapshot?.kitchenName)}</div>
  <div class="c b">KITCHEN ORDER TICKET</div>
  ${reprint ? '<div class="c b" style="border:1.5px dashed #000;padding:3px;margin:6px 0">REPRINT — COPY</div>' : ""}
  <div class="dhr"></div>
  <div>Order No: ${esc(parts.prefix)}<strong style="font-size:16px">${esc(parts.boldSuffix)}</strong></div>
  <div>KOT No: ${esc(snapshot?.kotNumber)}</div>
  <div>Customer: ${esc(snapshot?.customerName)}</div>
  <div>Date: ${esc(snapshot?.orderDate)} ${esc(snapshot?.orderTime)}</div>
  <div class="hr"></div>
  <table><thead><tr><th>Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Amt</th></tr></thead><tbody>${rows}</tbody></table>
  <div class="hr"></div>
  <div class="row"><span>Total Qty</span><strong>${snapshot?.totalQuantity ?? 0}</strong></div>
  <div class="row"><span>Subtotal</span><span>${money(snapshot?.subtotal)}</span></div>
  ${snapshot?.discount > 0 ? `<div class="row"><span>Discount</span><span>-${money(snapshot?.discount)}</span></div>` : ""}
  <div class="row"><span>Taxes (GST)</span><span>${money(snapshot?.taxes)}</span></div>
  <div class="row"><span>Packaging</span><span>${money(snapshot?.packagingFee)}</span></div>
  <div class="row"><span>Delivery</span><span>${snapshot?.deliveryFee === 0 ? "FREE" : money(snapshot?.deliveryFee)}</span></div>
  <div class="dhr"></div>
  <div class="row b" style="font-size:14px"><span>GRAND TOTAL</span><span>${money(snapshot?.grandTotal)}</span></div>
  <div class="dhr"></div>
  <div class="c" style="font-size:10px">${esc(snapshot?.disclaimer)}</div></body></html>`;
}
