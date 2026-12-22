import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  fetchOrder,
  fetchOrders,
  updateOrderStatus,
  calculateOrderMetrics,
  subscribeOrders,
} from "../../../services/orders.service";

const STAGE_FOR_STATUS = {
  NEW: 0,
  CONFIRMED: 1,
  PREPARING: 1,
  READY: 2,
  OUT_FOR_DELIVERY: 3,
  DELIVERED: 4,
};

function withOptimisticStatus(order, normalizedStatus) {
  if (!order || !Array.isArray(order.timeline)) {
    return order ? { ...order, status: normalizedStatus } : order;
  }
  const targetIdx = STAGE_FOR_STATUS[normalizedStatus];
  if (targetIdx === undefined) {
    return { ...order, status: normalizedStatus };
  }
  const isDone = normalizedStatus === "DELIVERED";
  return {
    ...order,
    status: normalizedStatus,
    timeline: order.timeline.map((step, i) => {
      const active = !isDone && i === targetIdx;
      const completed = i < targetIdx || (isDone && i <= targetIdx);
      return {
        ...step,
        completed,
        active,
        status: completed ? "COMPLETED" : active ? "ACTIVE" : "PENDING",
      };
    }),
  };
}

export default function useOrders({ selectedStore = "ALL" } = {}) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [timeSlotFilter, setTimeSlotFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("TODAY");

  // Selected Order for Details Drawer
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [actionError, setActionError] = useState(null);

  // Normalize store ID from selectedStore (can be string or store object)
  const activeStoreId = useMemo(() => {
    if (!selectedStore || selectedStore === "ALL") return "ALL";
    if (typeof selectedStore === "object" && selectedStore.id) return selectedStore.id;
    return String(selectedStore);
  }, [selectedStore]);

  // Load orders from service
  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchOrders({
        storeId: activeStoreId,
        status: "ALL", // Load all to compute accurate tab counts and summary metrics
        search: "",
        timeSlot: "ALL",
        dateRange: dateFilter,
      });
      setOrders(data);
    } catch (err) {
      setError(err.message || "Failed to load customer orders.");
    } finally {
      setLoading(false);
    }
  }, [activeStoreId, dateFilter]);

  // Initial load and reload on store or date change
  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Subscribe to real-time order updates
  useEffect(() => {
    // Live list from the server (already scoped to the staff member's kitchen and filters).
    const unsubscribe = subscribeOrders((updatedList) => {
      const filtered = updatedList;
      setOrders(filtered);

      // Keep selected order in drawer in sync if open
      setSelectedOrder((current) => {
        if (!current) return null;
        return filtered.find((o) => o.id === current.id) || current;
      });
    });
    return unsubscribe;
  }, [activeStoreId]);

  // Metrics across the current store scope
  const metrics = useMemo(() => {
    return calculateOrderMetrics(orders);
  }, [orders]);

  // Status-filtered counts for tabs
  const statusCounts = useMemo(() => {
    const counts = {
      ALL: orders.length,
      NEW: 0,
      CONFIRMED: 0,
      PREPARING: 0,
      READY: 0,
      OUT_FOR_DELIVERY: 0,
      DELIVERED: 0,
      CANCELLED: 0,
    };
    orders.forEach((o) => {
      if (counts[o.status] !== undefined) {
        counts[o.status] += 1;
      }
    });
    return counts;
  }, [orders]);

  // Filtered orders for the main list
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // 1. Status Filter
      if (statusFilter !== "ALL" && order.status !== statusFilter) {
        return false;
      }

      // 2. Time Slot Filter
      if (timeSlotFilter !== "ALL" && order.timeSlot !== timeSlotFilter) {
        return false;
      }

      // 3. Search Query
      if (search && search.trim()) {
        const q = search.trim().toLowerCase();
        const matchId = String(order.id || "")
          .toLowerCase()
          .includes(q);
        const matchCust = String(order.customer?.name || "")
          .toLowerCase()
          .includes(q);
        const matchPhone = String(order.customer?.phone || "")
          .toLowerCase()
          .includes(q);
        const matchDish =
          Array.isArray(order.items) &&
          order.items.some((i) =>
            String(i?.name || "")
              .toLowerCase()
              .includes(q)
          );
        if (!matchId && !matchCust && !matchPhone && !matchDish) {
          return false;
        }
      }

      return true;
    });
  }, [orders, statusFilter, timeSlotFilter, search]);

  // Handlers
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  }, [loadOrders]);

  const handleOpenDetails = useCallback((order) => {
    setActionError(null);
    setSelectedOrder(order);
    setDrawerOpen(true);
    if (order?.id) {
      fetchOrder(order.id)
        .then((fresh) => {
          if (!fresh?.id) return;
          setOrders((current) => current.map((o) => (o.id === fresh.id ? fresh : o)));
          setSelectedOrder((current) => (current && current.id === fresh.id ? fresh : current));
        })
        .catch(() => {});
    }
  }, []);

  // Keep open drawer's timeline and rider handover synced even if a socket event was missed
  useEffect(() => {
    if (!drawerOpen || !selectedOrder?.id) return undefined;
    if (["DELIVERED", "CANCELLED"].includes(selectedOrder.status)) return undefined;
    const orderId = selectedOrder.id;
    const timer = setInterval(() => {
      fetchOrder(orderId)
        .then((fresh) => {
          if (!fresh?.id) return;
          setOrders((current) => current.map((o) => (o.id === fresh.id ? fresh : o)));
          setSelectedOrder((current) => (current && current.id === fresh.id ? fresh : current));
        })
        .catch(() => {});
    }, 10000);
    return () => clearInterval(timer);
  }, [drawerOpen, selectedOrder?.id, selectedOrder?.status]);

  // Fallback list poll (20s) so missed incoming orders recover even if Socket.IO drops
  useEffect(() => {
    if (!activeStoreId) return undefined;
    const timer = setInterval(() => {
      fetchOrders({
        storeId: activeStoreId,
        status: "ALL",
        search: "",
        timeSlot: "ALL",
        dateRange: dateFilter,
      })
        .then((data) => {
          if (Array.isArray(data)) setOrders(data);
        })
        .catch(() => {});
    }, 20000);
    return () => clearInterval(timer);
  }, [activeStoreId, dateFilter]);

  const handleCloseDetails = useCallback(() => {
    setActionError(null);
    setDrawerOpen(false);
    setSelectedOrder(null);
  }, []);

  const inFlightOrdersRef = useRef(new Set());

  const handleStatusUpdate = useCallback(
    async (orderId, newStatus, options) => {
      if (inFlightOrdersRef.current.has(orderId)) return null;
      inFlightOrdersRef.current.add(orderId);
      let snapshot = null;
      let selectedSnapshot = null;
      const normalizedStatus = newStatus === "REJECTED" ? "CANCELLED" : newStatus;
      setOrders((current) => {
        snapshot = current;
        return current.map((o) =>
          o.id === orderId ? withOptimisticStatus(o, normalizedStatus) : o
        );
      });
      setSelectedOrder((current) => {
        selectedSnapshot = current;
        return current && current.id === orderId
          ? withOptimisticStatus(current, normalizedStatus)
          : current;
      });
      try {
        setError(null);
        setActionError(null);
        const updated = await updateOrderStatus(orderId, newStatus, options);
        if (updated) {
          setOrders((current) => current.map((o) => (o.id === updated.id ? updated : o)));
          setSelectedOrder((current) => (current && current.id === orderId ? updated : current));
        }
        return updated;
      } catch (err) {
        if (snapshot) setOrders(snapshot);
        if (selectedSnapshot) setSelectedOrder(selectedSnapshot);
        const msg = err.message || "Could not update the order status.";
        setError(msg);
        setActionError(msg);
        // Re-sync silently without wiping actionError
        fetchOrders({
          storeId: activeStoreId,
          status: "ALL",
          search: "",
          timeSlot: "ALL",
          dateRange: dateFilter,
        })
          .then((data) => setOrders(data))
          .catch(() => {});
        return null;
      } finally {
        inFlightOrdersRef.current.delete(orderId);
      }
    },
    [activeStoreId, dateFilter]
  );

  return {
    orders,
    filteredOrders,
    loading,
    refreshing,
    error,
    actionError,
    setActionError,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    timeSlotFilter,
    setTimeSlotFilter,
    dateFilter,
    setDateFilter,
    selectedOrder,
    setSelectedOrder,
    drawerOpen,
    setDrawerOpen,
    metrics,
    statusCounts,
    handleRefresh,
    handleOpenDetails,
    handleCloseDetails,
    handleStatusUpdate,
    loadOrders,
  };
}
