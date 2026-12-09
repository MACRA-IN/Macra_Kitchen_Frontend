import { useState, useEffect, useCallback, useMemo } from "react";
import {
  fetchOrders,
  updateOrderStatus,
  calculateOrderMetrics,
  subscribeOrders,
} from "../../../services/orders.service";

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
        const matchId = order.id.toLowerCase().includes(q);
        const matchCust = order.customer.name.toLowerCase().includes(q);
        const matchPhone = order.customer.phone.toLowerCase().includes(q);
        const matchDish = order.items.some((i) => i.name.toLowerCase().includes(q));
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
    setSelectedOrder(order);
    setDrawerOpen(true);
  }, []);

  const handleCloseDetails = useCallback(() => {
    setDrawerOpen(false);
    setSelectedOrder(null);
  }, []);

  const handleStatusUpdate = useCallback(
    async (orderId, newStatus) => {
      try {
        setError(null);
        const updated = await updateOrderStatus(orderId, newStatus);
        if (updated) {
          setOrders((current) => current.map((o) => (o.id === updated.id ? updated : o)));
          setSelectedOrder((current) => (current && current.id === orderId ? updated : current));
        }
        return updated;
      } catch (err) {
        setError(err.message || "Could not update the order status.");
        // Re-sync: another device may have moved the order already.
        loadOrders();
        return null;
      }
    },
    [loadOrders]
  );

  return {
    orders,
    filteredOrders,
    loading,
    refreshing,
    error,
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
