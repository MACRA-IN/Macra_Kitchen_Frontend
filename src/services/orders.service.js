/**
 * Orders Service: live customer orders for the kitchen.
 *   REST : GET /kitchen/order-queue, PATCH /kitchen/order-queue/:id/status
 *   Live : Socket.IO "order:*" events from the server (staff JWT); each event refreshes the list.
 * Backend status mapping: NEW=paid, CONFIRMED=accepted, READY=ready for pickup,
 * DELIVERED=handed to the rider (or delivered).
 */

import { io } from "socket.io-client";
import { COLORS } from "../theme/colors";
import { API_BASE_URL } from "../config/api";
import { apiClient, getAccessToken, silentRefresh, subscribeAuth } from "./api-client";

export const ORDER_STATUSES = {
  ALL: "ALL",
  NEW: "NEW",
  CONFIRMED: "CONFIRMED",
  PREPARING: "PREPARING",
  READY: "READY",
  OUT_FOR_DELIVERY: "OUT_FOR_DELIVERY",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED",
};

export const ORDER_STATUS_CONFIG = {
  NEW: {
    label: "New",
    color: COLORS.primary,
    bgColor: COLORS.primaryLight,
    borderColor: COLORS.primaryBorder,
    variant: "primary",
    nextAction: "Accept Order",
    nextStatus: "PREPARING",
  },
  CONFIRMED: {
    label: "Preparing",
    color: COLORS.warning,
    bgColor: COLORS.warningBg,
    borderColor: COLORS.warningBorder,
    variant: "warning",
    nextAction: "Ready Order",
    nextStatus: "READY",
  },
  PREPARING: {
    label: "Preparing",
    color: COLORS.warning,
    bgColor: COLORS.warningBg,
    borderColor: COLORS.warningBorder,
    variant: "warning",
    nextAction: "Ready Order",
    nextStatus: "READY",
  },
  READY: {
    label: "Ready for Pickup",
    color: COLORS.success,
    bgColor: COLORS.successBg,
    borderColor: COLORS.successBorder,
    variant: "success",
    nextAction: null,
    nextStatus: null,
  },
  OUT_FOR_DELIVERY: {
    label: "With Rider",
    color: COLORS.primaryHover,
    bgColor: COLORS.infoBg,
    borderColor: COLORS.infoBorder,
    variant: "primary",
    nextAction: null,
    nextStatus: null,
  },
  DELIVERED: {
    label: "Delivered",
    color: COLORS.emerald600,
    bgColor: COLORS.emerald50,
    borderColor: COLORS.emerald200,
    variant: "success",
    nextAction: null,
    nextStatus: null,
  },
  CANCELLED: {
    label: "Cancelled",
    color: COLORS.danger,
    bgColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
    variant: "danger",
    nextAction: null,
    nextStatus: null,
  },
};

// ── Live updates ──────────────────────────────────────────────────────────────
const _subscribers = new Set();
const _eventSubscribers = new Set();
let _socket = null;
let _socketRefreshing = null;
let _lastQuery = {};
let _refreshTimer = null;
let _suppressRefreshUntil = 0;

function socketOrigin() {
  // Socket.IO is served at the API origin (path /socket.io).
  try {
    return new URL(API_BASE_URL).origin;
  } catch {
    return API_BASE_URL;
  }
}

function scheduleRefresh() {
  // Skip immediate echo right after our own status mutation already updated local state.
  if (Date.now() < _suppressRefreshUntil) return;
  // Coalesce bursts of events (one order can emit several in a row).
  if (_refreshTimer) return;
  _refreshTimer = setTimeout(async () => {
    _refreshTimer = null;
    try {
      const orders = await fetchOrders({ ..._lastQuery, skipCache: true });
      _subscribers.forEach((fn) => {
        try {
          fn(orders);
        } catch {}
      });
    } catch {}
  }, 400);
}

function dispatchOrderEvent(event, payload) {
  _eventSubscribers.forEach((fn) => {
    try {
      fn({ event, payload });
    } catch {}
  });
}

function ensureSocket() {
  if (_socket) return;
  const token = getAccessToken();
  if (!token) return;
  _socket = io(socketOrigin(), {
    transports: ["polling", "websocket"],
    auth: (cb) => cb({ token: getAccessToken() }),
    reconnection: true,
    reconnectionDelayMax: 10000,
  });
  [
    "order:created",
    "order:paid",
    "order:ready",
    "order:updated",
    "order:cancelled",
    "kitchen:alert",
  ].forEach((evt) =>
    _socket.on(evt, (payload) => {
      if (evt !== "kitchen:alert") scheduleRefresh();
      dispatchOrderEvent(evt, payload);
    })
  );
  _socket.on("connect", () => scheduleRefresh()); // catch up on anything missed while disconnected
  _socket.on("connect_error", (err) => {
    const msg = String(err?.message || "").toLowerCase();
    if ((msg.includes("token") || msg.includes("auth")) && !_socketRefreshing) {
      _socketRefreshing = silentRefresh()
        .then((ok) => {
          if (!ok) closeSocket();
        })
        .catch(() => closeSocket())
        .finally(() => {
          _socketRefreshing = null;
        });
    }
  });
}

function closeSocket() {
  if (_socket) {
    _socket.removeAllListeners();
    _socket.disconnect();
    _socket = null;
  }
}

// Reconnect Socket.IO and refetch missed orders when returning to foreground or back online
if (typeof window !== "undefined") {
  const handleResume = () => {
    if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    if (getAccessToken()) {
      ensureSocket();
      if (_socket && !_socket.connected) _socket.connect();
      scheduleRefresh();
    }
  };
  window.addEventListener("online", handleResume);
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", handleResume);
  }
}

// Logout (staff becomes null) closes the socket; the next subscriber reconnects with the new token.
subscribeAuth((staff) => {
  if (!staff) closeSocket();
});

/** Subscribe to live order list updates. Returns an unsubscribe function. */
export function subscribeOrders(fn) {
  _subscribers.add(fn);
  ensureSocket();
  return () => {
    _subscribers.delete(fn);
    if (_subscribers.size === 0 && _eventSubscribers.size === 0) closeSocket();
  };
}

/** Subscribe to raw Socket.IO order events for toast/alert notifications across all screens. */
export function subscribeOrderEvents(fn) {
  _eventSubscribers.add(fn);
  ensureSocket();
  return () => {
    _eventSubscribers.delete(fn);
    if (_subscribers.size === 0 && _eventSubscribers.size === 0) closeSocket();
  };
}

/** Kitchen can reject until it has started preparing (server enforces the same rule). */
export const REJECTABLE_STATUSES = ["NEW", "CONFIRMED"];

export const REJECTION_REASONS = [
  "Item out of stock",
  "Kitchen at full capacity",
  "Kitchen closing",
  "Unable to prepare as ordered",
];

/** True when the rider reported the delivery as failed (kitchen label stays DELIVERED). */
export const isDeliveryFailed = (order) => order?.backendStatus === "DELIVERY_FAILED";

/** Payment line from server fields only: COD orders show the cash the rider must collect. */
export function paymentText(order) {
  const method = order?.payment?.method || order?.pricing?.paymentMethod || "";
  const status = order?.payment?.status || order?.pricing?.paymentStatus || "";
  if (String(method).toUpperCase() === "COD") {
    if (status === "PAID") return "COD • Cash collected";
    if (status === "CANCELLED") return "COD • Not charged";
    if (status === "COLLECTION_FAILED") return "COD • Not collected";
    const due = order?.payment?.cashToCollect ?? order?.pricing?.total;
    return `COD • Collect ${formatINR(due)}`;
  }
  return [status, method].filter(Boolean).join(" • ");
}

/**
 * Format currency in Indian Rupees
 */
export function formatINR(val) {
  const parts = (Number(val) || 0).toFixed(2).split(".");
  return `₹${Number(parts[0]).toLocaleString("en-IN")}.${parts[1]}`;
}

/**
 * Fetch orders for the staff member's kitchen(s), newest first.
 * Store, status, date and search filters run on the server; time slot is filtered here.
 */
export async function fetchOrders({
  storeId = "ALL",
  status = "ALL",
  search = "",
  timeSlot = "ALL",
  dateRange,
  _dateRange,
  skipCache = false,
} = {}) {
  const range = dateRange || _dateRange || "TODAY";
  _lastQuery = { storeId, status, search, timeSlot, dateRange: range };
  const params = new URLSearchParams();
  if (storeId && storeId !== "ALL") params.append("storeId", String(storeId));
  if (status && status !== "ALL") params.append("status", status);
  if (range) params.append("dateRange", range);
  if (search && search.trim()) params.append("search", search.trim());
  const qs = params.toString() ? `?${params.toString()}` : "";

  const result = await apiClient(`/kitchen/order-queue${qs}`, { method: "GET", skipCache: true });
  ensureSocket();
  const orders = Array.isArray(result) ? result : [];
  return timeSlot && timeSlot !== "ALL" ? orders.filter((o) => o.timeSlot === timeSlot) : orders;
}

/** Fetch one order (by order code or id). */
export async function fetchOrder(orderId) {
  return apiClient(`/kitchen/order-queue/${encodeURIComponent(orderId)}`, {
    method: "GET",
    skipCache: true,
  });
}

/**
 * Move an order to the next kitchen status (CONFIRMED | PREPARING | READY | DELIVERED).
 * The server validates the transition; READY dispatches a rider.
 */
export async function updateOrderStatus(orderId, newStatus, { reason } = {}) {
  // Rejecting (CANCELLED) requires a reason; the server returns 422 without one and
  // tells the customer the reason.
  const body =
    reason && String(reason).trim()
      ? { status: newStatus, reason: String(reason).trim() }
      : { status: newStatus };
  _suppressRefreshUntil = Date.now() + 1500;
  const updated = await apiClient(`/kitchen/order-queue/${encodeURIComponent(orderId)}/status`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
  return updated;
}

/**
 * Calculate summary metrics across orders
 */
export function calculateOrderMetrics(orders = []) {
  const total = orders.length;
  const newOrders = orders.filter((o) => o.status === "NEW").length;
  const confirmed = orders.filter((o) => o.status === "CONFIRMED").length;
  const preparing = orders.filter(
    (o) => o.status === "PREPARING" || o.status === "CONFIRMED"
  ).length;
  const ready = orders.filter((o) => o.status === "READY").length;
  const outForDelivery = orders.filter((o) => o.status === "OUT_FOR_DELIVERY").length;
  const delivered = orders.filter((o) => o.status === "DELIVERED").length;
  const cancelled = orders.filter((o) => o.status === "CANCELLED").length;

  return {
    total,
    newOrders,
    confirmed,
    preparing,
    ready,
    outForDelivery,
    delivered,
    cancelled,
  };
}
