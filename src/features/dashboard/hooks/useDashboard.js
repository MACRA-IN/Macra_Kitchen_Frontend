import { useState, useEffect, useCallback } from "react";
import { loadDashboardData, getQuickActions } from "../../../services/dashboard.service";

export function useDashboard({ selectedStore = "ALL", isRefreshing = false } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const quickActions = getQuickActions();

  const fetchLiveDashboard = useCallback(async () => {
    try {
      setError(null);
      const res = await loadDashboardData(selectedStore);
      setData(res);
    } catch (err) {
      setError(err.message || "Failed to load dashboard data from backend API");
    } finally {
      setLoading(false);
    }
  }, [selectedStore]);

  useEffect(() => {
    fetchLiveDashboard();
  }, [fetchLiveDashboard]);

  // Triggered when parent requests refresh
  useEffect(() => {
    if (isRefreshing) {
      fetchLiveDashboard();
    }
  }, [isRefreshing, fetchLiveDashboard]);

  const {
    metrics,
    kitchenSummaries = [],
    recentMovements = [],
    lowStockWatchlist = [],
    openIssues = [],
    lastUpdated,
  } = data || {};

  return {
    data,
    loading,
    error,
    quickActions,
    fetchLiveDashboard,
    metrics,
    kitchenSummaries,
    recentMovements,
    lowStockWatchlist,
    openIssues,
    lastUpdated,
  };
}
