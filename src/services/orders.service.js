/**
 * Orders Service: live customer orders for the kitchen.
 *   REST : GET /kitchen/order-queue, PATCH /kitchen/order-queue/:id/status
 *   Live : Socket.IO "order:*" events from the server (staff JWT); each event refreshes the list.
 * Backend status mapping: NEW=paid, CONFIRMED=accepted, READY=ready for pickup,
 * DELIVERED=handed to the rider (or delivered).
 */

import { io } from "socket.io-client";
import { COLORS } from "../theme/colors";
import { API_BASE_URL, USE_MOCK } from "../config/api";
import { apiClient, getAccessToken, subscribeAuth } from "./api-client";

export const ORDER_STATUSES = {
  ALL: "ALL",
  NEW: "NEW",
  CONFIRMED: "CONFIRMED",
  PREPARING: "PREPARING",
  READY: "READY",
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
    nextStatus: "CONFIRMED",
  },
  CONFIRMED: {
    label: "Confirmed",
    color: COLORS.primaryHover,
    bgColor: COLORS.infoBg,
    borderColor: COLORS.infoBorder,
    variant: "primary",
    nextAction: "Start Preparing",
    nextStatus: "PREPARING",
  },
  PREPARING: {
    label: "Preparing",
    color: COLORS.warning,
    bgColor: COLORS.warningBg,
    borderColor: COLORS.warningBorder,
    variant: "warning",
    nextAction: "Mark as Ready",
    nextStatus: "READY",
  },
  READY: {
    label: "Ready for Pickup",
    color: COLORS.success,
    bgColor: COLORS.successBg,
    borderColor: COLORS.successBorder,
    variant: "success",
    nextAction: "Handover to Rider",
    nextStatus: "DELIVERED",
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
let _socket = null;
let _lastQuery = {};
let _refreshTimer = null;

function socketOrigin() {
  // Socket.IO is served at the API origin (path /socket.io).
  try {
    return new URL(API_BASE_URL).origin;
  } catch {
    return API_BASE_URL;
  }
}

function scheduleRefresh() {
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
  }, 250);
}

function ensureSocket() {
  if (USE_MOCK || _socket) return;
  const token = getAccessToken();
  if (!token) return;
  _socket = io(socketOrigin(), {
    transports: ["websocket", "polling"],
    auth: (cb) => cb({ token: getAccessToken() }),
    reconnection: true,
    reconnectionDelayMax: 10000,
  });
  const onEvent = () => scheduleRefresh();
  ["order:created", "order:paid", "order:updated", "order:cancelled"].forEach((evt) =>
    _socket.on(evt, onEvent)
  );
  _socket.on("connect", onEvent); // catch up on anything missed while disconnected
}

function closeSocket() {
  if (_socket) {
    _socket.removeAllListeners();
    _socket.disconnect();
    _socket = null;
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
    if (_subscribers.size === 0) closeSocket();
  };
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
export async function updateOrderStatus(orderId, newStatus) {
  const updated = await apiClient(`/kitchen/order-queue/${encodeURIComponent(orderId)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status: newStatus }),
  });
  scheduleRefresh();
  return updated;
}

/**
 * Calculate summary metrics across orders
 */
export function calculateOrderMetrics(orders = []) {
  const total = orders.length;
  const newOrders = orders.filter((o) => o.status === "NEW").length;
  const confirmed = orders.filter((o) => o.status === "CONFIRMED").length;
  const preparing = orders.filter((o) => o.status === "PREPARING").length;
  const ready = orders.filter((o) => o.status === "READY").length;
  const delivered = orders.filter((o) => o.status === "DELIVERED").length;
  const cancelled = orders.filter((o) => o.status === "CANCELLED").length;

  return {
    total,
    newOrders,
    confirmed,
    preparing,
    ready,
    delivered,
    cancelled,
  };
}
