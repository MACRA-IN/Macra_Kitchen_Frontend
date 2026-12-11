import { useState, useEffect, useCallback } from "react";
import { Platform } from "react-native";
import {
  fetchReportsSummary,
  fetchWastageReport,
  fetchFoodCostVariance,
  fetchCrossKitchenComparison,
  fetchOperationalAlerts,
} from "../../../services/reports.service";
import { fetchStores } from "../../../services/stores.service";

export default function useReports({ selectedStore }) {
  // Active view states
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedRange, setSelectedRange] = useState("30d");
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [exportNotice, setExportNotice] = useState(null);

  // Data states
  const [summaryData, setSummaryData] = useState(null);
  const [wastageData, setWastageData] = useState(null);
  const [varianceData, setVarianceData] = useState(null);
  const [benchmarksData, setBenchmarksData] = useState(null);
  const [alertsData, setAlertsData] = useState(null);

  // Compute ISO dates based on selected range
  const getDateBounds = (range) => {
    if (range === "ALL") return { startDate: null, endDate: null };
    const now = new Date();
    const days = range === "7d" ? 7 : range === "30d" ? 30 : 90;
    const start = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    return {
      startDate: start.toISOString(),
      endDate: now.toISOString(),
    };
  };

  // Load Dark Stores dropdown
  useEffect(() => {
    async function loadStores() {
      try {
        const storeList = await fetchStores();
        setStores(storeList || []);
      } catch (e) {
        console.warn("Could not fetch stores list:", e.message);
      }
    }
    loadStores();
  }, []);

  // Main data loader
  const loadReportsData = useCallback(
    async (isSilent = false) => {
      if (!isSilent) setLoading(true);
      setError(null);

      const storeIdParam =
        !selectedStore || selectedStore === "ALL"
          ? "ALL"
          : typeof selectedStore === "object"
            ? String(selectedStore.id || "ALL")
            : String(selectedStore);
      const { startDate, endDate } = getDateBounds(selectedRange);
      const queryParams = { storeId: storeIdParam, startDate, endDate };

      try {
        const [sumRes, wasRes, varRes, crossRes, altRes] = await Promise.all([
          fetchReportsSummary(queryParams),
          fetchWastageReport(queryParams),
          fetchFoodCostVariance(queryParams),
          fetchCrossKitchenComparison({ startDate, endDate }),
          fetchOperationalAlerts({ storeId: storeIdParam }),
        ]);

        setSummaryData(sumRes);
        setWastageData(wasRes);
        setVarianceData(varRes);
        setBenchmarksData(crossRes);
        setAlertsData(altRes);
      } catch (err) {
        console.error("Failed to load reports data:", err);
        setError(err?.message || "Failed to load reports and analytics data");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [selectedStore, selectedRange]
  );

  useEffect(() => {
    loadReportsData();
  }, [loadReportsData]);

  const handleExportCSV = () => {
    const csvLines = [
      "Macra Kitchen - Operational Reports & Analytics Export",
      `Generated: ${new Date().toLocaleString()}`,
      `Store: ${selectedStore?.storeName || "All Dark Stores"}`,
      `Range: ${selectedRange}`,
      "",
      "--- EXECUTIVE SUMMARY ---",
      `Total Wastage Cost: ${summaryData?.metrics?.totalWastageCost || 0}`,
      `Total Wastage Qty: ${summaryData?.metrics?.totalWastageQuantity || 0}`,
      `Actual Food Cost: ${summaryData?.metrics?.actualConsumptionCost || 0}`,
      `Theoretical Cost: ${summaryData?.metrics?.theoreticalCost || 0}`,
      `Cost Variance (%): ${summaryData?.metrics?.foodCostVariancePercent || 0}%`,
      `Active Alerts Count: ${summaryData?.metrics?.activeAlertsCount || 0}`,
      `Average Health Score: ${summaryData?.metrics?.averageHealthScore || 0}%`,
      "",
      "--- TOP WASTED ITEMS ---",
      "Item Code,Item Name,Category,Unit,Quantity,Cost (INR),Cost %",
    ];

    if (wastageData?.topItems) {
      wastageData.topItems.forEach((item) => {
        csvLines.push(
          `"${item.itemCode}","${item.itemName}","${item.category}","${item.stockUnit}",${item.totalQuantity},${item.totalCost},${item.costPercentage}%`
        );
      });
    }

    const csvContent = csvLines.join("\n");
    if (Platform.OS === "web" && typeof window !== "undefined") {
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `macra_reports_${selectedRange}_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    setExportNotice("Report exported successfully to CSV.");
    setTimeout(() => setExportNotice(null), 4000);
  };

  const metrics = summaryData?.metrics || {};

  return {
    activeTab,
    setActiveTab,
    selectedRange,
    setSelectedRange,
    stores,
    loading,
    refreshing,
    error,
    exportNotice,
    summaryData,
    wastageData,
    varianceData,
    benchmarksData,
    alertsData,
    metrics,
    loadReportsData,
    handleExportCSV,
  };
}
