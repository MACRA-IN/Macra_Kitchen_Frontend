import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
  useWindowDimensions,
  Platform,
} from "react-native";
import { COLORS } from "../theme/colors";
import { TYPOGRAPHY } from "../theme/typography";
import Icon from "../components/common/Icon";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import SummaryCard from "../components/common/SummaryCard";
import EmptyState from "../components/common/EmptyState";
import LoadingState from "../components/common/LoadingState";
import {
  fetchReportsSummary,
  fetchWastageReport,
  fetchFoodCostVariance,
  fetchCrossKitchenComparison,
  fetchOperationalAlerts,
  formatCurrency,
} from "../services/reports.service";
import { fetchStores } from "../services/stores.service";

const DATE_RANGES = [
  { label: "Today", value: "today" },
  { label: "Last 2 Days", value: "2d" },
  { label: "Last 7 Days", value: "7d" },
  { label: "Last 30 Days", value: "30d" },
  { label: "Quarter", value: "90d" },
  { label: "All Time", value: "ALL" },
  { label: "Calendar", value: "custom", icon: "calendar" },
];

const TABS = [
  { id: "overview", label: "Executive Overview", icon: "activity" },
  { id: "wastage", label: "Wastage Analytics", icon: "trash-2" },
  { id: "variance", label: "Food Cost Variance", icon: "trending-up" },
  { id: "cross-kitchen", label: "Cross-Kitchen Benchmarks", icon: "grid" },
];

const formatDateToYMD = (d) => {
  const date = new Date(d);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDateLabel = (d) => {
  if (!d) return "";
  const date = typeof d === "string" && !d.includes("T") ? new Date(`${d}T00:00:00`) : new Date(d);
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function ReportsScreen({ selectedStore, onSelectStore, onNavigateModule }) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 992;

  // Active view states
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedRange, setSelectedRange] = useState("today");
  const todayStr = useMemo(() => formatDateToYMD(new Date()), []);
  const yesterdayStr = useMemo(() => {
    const y = new Date();
    y.setDate(y.getDate() - 1);
    return formatDateToYMD(y);
  }, []);
  const [customStartDate, setCustomStartDate] = useState(yesterdayStr);
  const [customEndDate, setCustomEndDate] = useState(todayStr);
  const [showDatePicker, setShowDatePicker] = useState(false);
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

  // Compute ISO dates based on selected range or custom calendar dates
  const getDateBounds = useCallback((range, customStart, customEnd) => {
    if (range === "ALL") return { startDate: null, endDate: null };

    if (range === "custom") {
      if (!customStart && !customEnd) return { startDate: null, endDate: null };
      const start = customStart ? new Date(`${customStart}T00:00:00.000`) : null;
      const end = customEnd ? new Date(`${customEnd}T23:59:59.999`) : new Date();
      return {
        startDate: start ? start.toISOString() : null,
        endDate: end ? end.toISOString() : null,
      };
    }

    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    if (range === "today") {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
      return { startDate: start.toISOString(), endDate: end.toISOString() };
    }

    if (range === "2d") {
      // Last 2 days: Yesterday 00:00:00 through today 23:59:59
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 0, 0, 0, 0);
      return { startDate: start.toISOString(), endDate: end.toISOString() };
    }

    if (range === "7d") {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);
      return { startDate: start.toISOString(), endDate: end.toISOString() };
    }

    if (range === "30d") {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29, 0, 0, 0, 0);
      return { startDate: start.toISOString(), endDate: end.toISOString() };
    }

    if (range === "90d") {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 89, 0, 0, 0, 0);
      return { startDate: start.toISOString(), endDate: end.toISOString() };
    }

    return { startDate: null, endDate: null };
  }, []);

  const activeDateLabel = useMemo(() => {
    if (selectedRange === "today") {
      return `Today (${formatDateLabel(new Date())})`;
    }
    if (selectedRange === "2d") {
      return `Last 2 Days (${formatDateLabel(yesterdayStr)} – ${formatDateLabel(todayStr)})`;
    }
    if (selectedRange === "7d") {
      return "Last 7 Days";
    }
    if (selectedRange === "30d") {
      return "Last 30 Days";
    }
    if (selectedRange === "90d") {
      return "Quarter (Last 90 Days)";
    }
    if (selectedRange === "ALL") {
      return "All Historical Records";
    }
    if (selectedRange === "custom") {
      if (customStartDate && customEndDate) {
        return `${formatDateLabel(customStartDate)} – ${formatDateLabel(customEndDate)}`;
      }
      if (customStartDate) return `From ${formatDateLabel(customStartDate)}`;
      if (customEndDate) return `Up to ${formatDateLabel(customEndDate)}`;
      return "Custom Calendar Range";
    }
    return "";
  }, [selectedRange, customStartDate, customEndDate, todayStr, yesterdayStr]);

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
  const loadReportsData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    setError(null);

    const storeIdParam = selectedStore?.id ? String(selectedStore.id) : "ALL";
    const { startDate, endDate } = getDateBounds(selectedRange, customStartDate, customEndDate);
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
  }, [selectedStore, selectedRange, customStartDate, customEndDate, getDateBounds]);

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
      link.setAttribute(
        "download",
        `macra_reports_${selectedRange}_${Date.now()}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    setExportNotice("Report exported successfully to CSV.");
    setTimeout(() => setExportNotice(null), 4000);
  };

  const metrics = summaryData?.metrics || {};

  return (
    <View style={styles.container}>
      {/* Top Header & Operational Filters */}
      <View style={styles.headerBar}>
        <View style={styles.headerLeft}>
          <Text style={styles.pageTitle}>Reports & Analytics</Text>
          <Text style={styles.pageSubtitle}>
            Live operational intelligence, waste attribution, variance, and cross-kitchen benchmarks
          </Text>
        </View>

        <View style={styles.headerActions}>
          {/* Store Selector */}
          <View style={styles.filterChipGroup}>
            <Pressable
              style={[
                styles.filterChip,
                !selectedStore && styles.filterChipActive,
              ]}
              onPress={() => onSelectStore && onSelectStore(null)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  !selectedStore && styles.filterChipTextActive,
                ]}
              >
                All Stores
              </Text>
            </Pressable>

            {stores.slice(0, 3).map((st) => {
              const isSelected = selectedStore?.id === st.id;
              return (
                <Pressable
                  key={st.id}
                  style={[
                    styles.filterChip,
                    isSelected && styles.filterChipActive,
                  ]}
                  onPress={() => onSelectStore && onSelectStore(st)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      isSelected && styles.filterChipTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {st.storeName.replace("Macra ", "")}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Date Range Selector */}
          <View style={styles.rangeButtonGroup}>
            {DATE_RANGES.map((r) => {
              const isActive = selectedRange === r.value;
              return (
                <Pressable
                  key={r.value}
                  style={[
                    styles.rangeButton,
                    isActive && styles.rangeButtonActive,
                  ]}
                  onPress={() => {
                    if (r.value === "custom") {
                      setShowDatePicker((prev) => !prev);
                    } else {
                      setShowDatePicker(false);
                    }
                    setSelectedRange(r.value);
                  }}
                >
                  <View style={styles.rangeButtonContent}>
                    {r.icon && (
                      <Icon
                        name={r.icon}
                        size={12}
                        color={isActive ? COLORS.primary : COLORS.textSecondary}
                        style={{ marginRight: 4 }}
                      />
                    )}
                    <Text
                      style={[
                        styles.rangeButtonText,
                        isActive && styles.rangeButtonTextActive,
                      ]}
                    >
                      {r.label}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Action Buttons */}
          <Button
            title="Export CSV"
            variant="outline"
            size="sm"
            iconLeft="download"
            onPress={handleExportCSV}
          />
          <Button
            title={refreshing ? "Refreshing..." : "Refresh"}
            variant="primary"
            size="sm"
            iconLeft="refresh-cw"
            onPress={() => {
              setRefreshing(true);
              loadReportsData(true);
            }}
          />
        </View>
      </View>

      {/* Calendar Date Range Picker Bar (Collapsible / On Custom) */}
      {(selectedRange === "custom" || showDatePicker) && (
        <View style={styles.calendarPickerBar}>
          <View style={styles.calendarPickerLeft}>
            <View style={styles.calendarPickerHeading}>
              <Icon name="calendar" size={15} color={COLORS.primary} />
              <Text style={styles.calendarPickerTitle}>Calendar Date Filter:</Text>
            </View>

            <View style={styles.dateInputsRow}>
              <View style={styles.dateInputGroup}>
                <Text style={styles.dateInputLabel}>From:</Text>
                {Platform.OS === "web" ? (
                  <input
                    type="date"
                    value={customStartDate}
                    max={customEndDate || todayStr}
                    onChange={(e) => {
                      setCustomStartDate(e.target.value);
                      setSelectedRange("custom");
                    }}
                    style={{
                      fontFamily: "inherit",
                      fontSize: "13px",
                      padding: "5px 10px",
                      border: `1px solid ${COLORS.border}`,
                      borderRadius: "6px",
                      backgroundColor: COLORS.surface,
                      color: COLORS.textPrimary,
                      outline: "none",
                      cursor: "pointer",
                    }}
                  />
                ) : (
                  <TextInput
                    style={styles.dateTextInput}
                    value={customStartDate}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={COLORS.textTertiary}
                    onChangeText={(val) => {
                      setCustomStartDate(val);
                      setSelectedRange("custom");
                    }}
                  />
                )}
              </View>

              <View style={styles.dateInputGroup}>
                <Text style={styles.dateInputLabel}>To:</Text>
                {Platform.OS === "web" ? (
                  <input
                    type="date"
                    value={customEndDate}
                    min={customStartDate}
                    max={todayStr}
                    onChange={(e) => {
                      setCustomEndDate(e.target.value);
                      setSelectedRange("custom");
                    }}
                    style={{
                      fontFamily: "inherit",
                      fontSize: "13px",
                      padding: "5px 10px",
                      border: `1px solid ${COLORS.border}`,
                      borderRadius: "6px",
                      backgroundColor: COLORS.surface,
                      color: COLORS.textPrimary,
                      outline: "none",
                      cursor: "pointer",
                    }}
                  />
                ) : (
                  <TextInput
                    style={styles.dateTextInput}
                    value={customEndDate}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={COLORS.textTertiary}
                    onChangeText={(val) => {
                      setCustomEndDate(val);
                      setSelectedRange("custom");
                    }}
                  />
                )}
              </View>

              <View style={styles.quickDateChipsContainer}>
                <Pressable
                  style={[
                    styles.quickDateChip,
                    customStartDate === todayStr && customEndDate === todayStr && styles.quickDateChipActive,
                  ]}
                  onPress={() => {
                    setCustomStartDate(todayStr);
                    setCustomEndDate(todayStr);
                    setSelectedRange("today");
                    setShowDatePicker(false);
                  }}
                >
                  <Text
                    style={[
                      styles.quickDateChipText,
                      customStartDate === todayStr && customEndDate === todayStr && styles.quickDateChipTextActive,
                    ]}
                  >
                    Today
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.quickDateChip,
                    customStartDate === yesterdayStr && customEndDate === todayStr && styles.quickDateChipActive,
                  ]}
                  onPress={() => {
                    setCustomStartDate(yesterdayStr);
                    setCustomEndDate(todayStr);
                    setSelectedRange("2d");
                    setShowDatePicker(false);
                  }}
                >
                  <Text
                    style={[
                      styles.quickDateChipText,
                      customStartDate === yesterdayStr && customEndDate === todayStr && styles.quickDateChipTextActive,
                    ]}
                  >
                    Last 2 Days
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.quickDateChip}
                  onPress={() => {
                    const d7 = new Date();
                    d7.setDate(d7.getDate() - 6);
                    setCustomStartDate(formatDateToYMD(d7));
                    setCustomEndDate(todayStr);
                    setSelectedRange("7d");
                    setShowDatePicker(false);
                  }}
                >
                  <Text style={styles.quickDateChipText}>Last 7 Days</Text>
                </Pressable>
              </View>
            </View>
          </View>

          <View style={styles.calendarPickerActions}>
            <Button
              title="Apply Range"
              variant="primary"
              size="sm"
              iconLeft="check"
              onPress={() => {
                setSelectedRange("custom");
                loadReportsData();
              }}
            />
          </View>
        </View>
      )}

      {/* Active Filter Period Sub-bar */}
      <View style={styles.activePeriodBar}>
        <View style={styles.activePeriodItem}>
          <Icon name="calendar" size={13} color={COLORS.primary} />
          <Text style={styles.activePeriodLabel}>Viewing Period:</Text>
          <Text style={styles.activePeriodValue}>{activeDateLabel}</Text>
        </View>

        <View style={styles.activePeriodRight}>
          <Pressable
            style={styles.changeDatesBtn}
            onPress={() => {
              setShowDatePicker((prev) => !prev);
              if (!showDatePicker && selectedRange !== "custom") {
                setSelectedRange("custom");
              }
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Icon
                name="calendar"
                size={12}
                color={COLORS.primary}
              />
              <Text style={styles.changeDatesBtnText}>
                {showDatePicker || selectedRange === "custom"
                  ? "Close Calendar"
                  : "Pick Custom Dates"}
              </Text>
            </View>
          </Pressable>
        </View>
      </View>

      {/* Export Confirmation Toast */}
      {exportNotice && (
        <View style={styles.exportNotice}>
          <Icon name="check-circle" size={16} color={COLORS.success} />
          <Text style={styles.exportNoticeText}>{exportNotice}</Text>
        </View>
      )}

      {/* Main Content Area */}
      {loading ? (
        <LoadingState message="Aggregating enterprise kitchen telemetry..." />
      ) : error ? (
        <EmptyState
          icon="alert-circle"
          title="Reporting Error"
          description={error}
          actionLabel="Retry"
          onAction={() => loadReportsData()}
        />
      ) : (
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Executive Metric Cards */}
          <View style={styles.kpiGrid}>
            <SummaryCard
              label="Total Wastage Cost"
              value={formatCurrency(metrics.totalWastageCost)}
              detail={`${metrics.totalWastageQuantity || 0} units lost across catalog`}
              urgency={metrics.totalWastageCost > 5000 ? "warning" : "default"}
              icon="trash-2"
              badgeText={`${metrics.totalWastageCost > 0 ? "Loss Recorded" : "Zero Waste"}`}
            />

            <SummaryCard
              label="Food Cost Variance"
              value={`${metrics.foodCostVariancePercent > 0 ? "+" : ""}${metrics.foodCostVariancePercent || 0}%`}
              detail={`Actual: ${formatCurrency(metrics.actualConsumptionCost)} (BOM Std: ${formatCurrency(metrics.theoreticalCost)})`}
              urgency={metrics.foodCostVariancePercent > 10 ? "danger" : metrics.foodCostVariancePercent > 5 ? "warning" : "success"}
              icon="trending-up"
              badgeText={metrics.foodCostVariancePercent <= 5 ? "On Target" : "Over Target"}
            />

            <SummaryCard
              label="Active Critical Alerts"
              value={metrics.activeAlertsCount || 0}
              detail={`${metrics.lowStockCount || 0} Low Stock · ${metrics.expiringBatchesCount || 0} Expiring · ${metrics.openIssuesCount || 0} Issues`}
              urgency={metrics.activeAlertsCount > 5 ? "danger" : metrics.activeAlertsCount > 0 ? "warning" : "success"}
              icon="alert-triangle"
              badgeText={metrics.activeAlertsCount > 0 ? "Attention" : "Clear"}
            />

            <SummaryCard
              label="Kitchen Health Index"
              value={`${metrics.averageHealthScore || 100}%`}
              detail={`Compliance and stock velocity status`}
              urgency={metrics.averageHealthScore < 70 ? "danger" : metrics.averageHealthScore < 85 ? "warning" : "success"}
              icon="activity"
              badgeText={metrics.averageHealthScore >= 85 ? "Optimal" : "Monitored"}
            />
          </View>

          {/* Tab Navigation Navigation */}
          <View style={styles.tabNav}>
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  style={[styles.tabButton, isActive && styles.tabButtonActive]}
                  onPress={() => setActiveTab(tab.id)}
                >
                  <Icon
                    name={tab.icon}
                    size={18}
                    color={isActive ? COLORS.primary : COLORS.textSecondary}
                  />
                  <Text
                    style={[styles.tabButtonText, isActive && styles.tabButtonTextActive]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* TAB 1: EXECUTIVE OVERVIEW & ALERTS */}
          {activeTab === "overview" && (
            <View style={styles.tabSection}>
              <View style={[styles.dualColumn, !isDesktop && styles.singleColumn]}>
                {/* Active Alerts Feed */}
                <Card
                  title="Prioritized Operational Alerts"
                  subtitle={`${alertsData?.count || 0} active conditions requiring intervention`}
                  style={styles.cardFlex}
                >
                  {(!alertsData?.alerts || alertsData.alerts.length === 0) ? (
                    <EmptyState
                      icon="check-circle"
                      title="All Clear"
                      description="No low stock items, expiring batches, or open bottlenecks found."
                    />
                  ) : (
                    <View style={styles.alertList}>
                      {alertsData.alerts.slice(0, 6).map((alt) => (
                        <View key={alt.id} style={styles.alertItem}>
                          <View
                            style={[
                              styles.alertSeverityDot,
                              alt.severity === "CRITICAL"
                                ? styles.dotCritical
                                : styles.dotWarning,
                            ]}
                          />
                          <View style={styles.alertItemContent}>
                            <View style={styles.alertItemHeader}>
                              <Text style={styles.alertItemTitle}>{alt.title}</Text>
                              <Badge
                                variant={alt.severity === "CRITICAL" ? "danger" : "warning"}
                                size="xs"
                              >
                                {alt.storeName}
                              </Badge>
                            </View>
                            <Text style={styles.alertItemMessage}>{alt.message}</Text>
                            <Text style={styles.alertItemTime}>
                              {new Date(alt.timestamp).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </Card>

                {/* Wastage Category Distribution */}
                <Card
                  title="Wastage Cost by Category"
                  subtitle="Loss attribution across food and packaging groups"
                  style={styles.cardFlex}
                >
                  {(!wastageData?.categoryBreakdown || wastageData.categoryBreakdown.length === 0) ? (
                    <EmptyState
                      icon="pie-chart"
                      title="No Category Losses"
                      description="No recorded wastage movements in this reporting window."
                    />
                  ) : (
                    <View style={styles.categoryBarsContainer}>
                      {wastageData.categoryBreakdown.map((cat, idx) => (
                        <View key={idx} style={styles.categoryBarRow}>
                          <View style={styles.categoryBarLabels}>
                            <Text style={styles.categoryBarTitle}>{cat.category}</Text>
                            <Text style={styles.categoryBarCost}>
                              {formatCurrency(cat.totalCost)} ({cat.percentage}%)
                            </Text>
                          </View>
                          <View style={styles.categoryBarTrack}>
                            <View
                              style={[
                                styles.categoryBarFill,
                                {
                                  width: `${Math.min(100, Math.max(5, cat.percentage))}%`,
                                  backgroundColor:
                                    idx === 0
                                      ? COLORS.critical
                                      : idx === 1
                                      ? COLORS.warning
                                      : COLORS.primary,
                                },
                              ]}
                            />
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </Card>
              </View>
            </View>
          )}

          {/* TAB 2: WASTAGE ANALYTICS */}
          {activeTab === "wastage" && (
            <View style={styles.tabSection}>
              {/* Top Wasted SKUs Table */}
              <Card
                title="Top Wasted Catalog Items"
                subtitle="Highest financial and inventory loss items in the selected period"
              >
                {(!wastageData?.topItems || wastageData.topItems.length === 0) ? (
                  <EmptyState
                    icon="check-circle"
                    title="Zero Wastage Logged"
                    description="No inventory wastage has been recorded for this criteria."
                  />
                ) : (
                  <View style={styles.tableContainer}>
                    <View style={styles.tableHeaderRow}>
                      <Text style={[styles.tableCol, styles.colItem]}>Item & Code</Text>
                      <Text style={[styles.tableCol, styles.colCategory]}>Category</Text>
                      <Text style={[styles.tableCol, styles.colQty]}>Quantity Lost</Text>
                      <Text style={[styles.tableCol, styles.colCost]}>Total Cost</Text>
                      <Text style={[styles.tableCol, styles.colPct]}>% of Loss</Text>
                    </View>
                    {wastageData.topItems.map((item) => (
                      <View key={item.itemId} style={styles.tableDataRow}>
                        <View style={[styles.tableCol, styles.colItem]}>
                          <Text style={styles.itemNameText}>{item.itemName}</Text>
                          <Text style={styles.itemCodeText}>{item.itemCode}</Text>
                        </View>
                        <View style={[styles.tableCol, styles.colCategory]}>
                          <Badge variant="outline" size="xs">
                            {item.category}
                          </Badge>
                        </View>
                        <Text style={[styles.tableCol, styles.colQty, styles.boldNum]}>
                          {item.totalQuantity} {item.stockUnit}
                        </Text>
                        <Text style={[styles.tableCol, styles.colCost, styles.costNum]}>
                          {formatCurrency(item.totalCost)}
                        </Text>
                        <View style={[styles.tableCol, styles.colPct]}>
                          <Badge
                            variant={item.costPercentage > 20 ? "danger" : "default"}
                            size="xs"
                          >
                            {item.costPercentage}%
                          </Badge>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </Card>

              {/* Reasons Breakdown */}
              <View style={[styles.dualColumn, !isDesktop && styles.singleColumn, { marginTop: 16 }]}>
                <Card
                  title="Wastage Loss by Root Cause"
                  subtitle="Recorded supervisor reasons"
                  style={styles.cardFlex}
                >
                  {wastageData?.reasonBreakdown?.map((r, idx) => (
                    <View key={idx} style={styles.reasonRow}>
                      <View style={styles.reasonInfo}>
                        <Icon name="alert-circle" size={16} color={COLORS.textSecondary} />
                        <Text style={styles.reasonText}>{r.reason}</Text>
                      </View>
                      <Text style={styles.reasonCostText}>{formatCurrency(r.totalCost)}</Text>
                    </View>
                  ))}
                </Card>

                <Card
                  title="Recent Wastage Ledger"
                  subtitle="Most recent logged incidents"
                  style={styles.cardFlex}
                >
                  {wastageData?.recentMovements?.slice(0, 5).map((m, idx) => (
                    <View key={idx} style={styles.recentMovementRow}>
                      <View>
                        <Text style={styles.recentItemName}>{m.itemName}</Text>
                        <Text style={styles.recentMeta}>
                          {m.storeName} · {m.quantity} {m.unit} · {m.reason}
                        </Text>
                      </View>
                      <Text style={styles.recentCost}>{formatCurrency(m.cost)}</Text>
                    </View>
                  ))}
                </Card>
              </View>
            </View>
          )}

          {/* TAB 3: FOOD COST VARIANCE */}
          {activeTab === "variance" && (
            <View style={styles.tabSection}>
              <Card
                title="Theoretical BOM vs. Actual Kitchen Consumption"
                subtitle="Evaluates ingredient consumption against standard recipe formulations"
              >
                {(!varianceData?.items || varianceData.items.length === 0) ? (
                  <EmptyState
                    icon="check-circle"
                    title="No Consumption Records"
                    description="No prep consumption records logged in this timeframe to calculate variance."
                  />
                ) : (
                  <View style={styles.tableContainer}>
                    <View style={styles.tableHeaderRow}>
                      <Text style={[styles.tableCol, styles.colItem]}>Ingredient SKU</Text>
                      <Text style={[styles.tableCol, styles.colQty]}>Theoretical Usage</Text>
                      <Text style={[styles.tableCol, styles.colQty]}>Actual Kitchen Usage</Text>
                      <Text style={[styles.tableCol, styles.colCost]}>Variance Cost</Text>
                      <Text style={[styles.tableCol, styles.colPct]}>Variance %</Text>
                      <Text style={[styles.tableCol, styles.colStatus]}>Status</Text>
                    </View>
                    {varianceData.items.map((item) => (
                      <View key={item.itemId} style={styles.tableDataRow}>
                        <View style={[styles.tableCol, styles.colItem]}>
                          <Text style={styles.itemNameText}>{item.itemName}</Text>
                          <Text style={styles.itemCodeText}>{item.itemCode}</Text>
                        </View>
                        <Text style={[styles.tableCol, styles.colQty]}>
                          {item.theoreticalQuantity} {item.stockUnit}
                        </Text>
                        <Text style={[styles.tableCol, styles.colQty, styles.boldNum]}>
                          {item.actualQuantity} {item.stockUnit}
                        </Text>
                        <Text
                          style={[
                            styles.tableCol,
                            styles.colCost,
                            item.varianceAmount > 0 ? styles.costRed : styles.costGreen,
                          ]}
                        >
                          {formatCurrency(item.varianceAmount)}
                        </Text>
                        <Text style={[styles.tableCol, styles.colPct]}>
                          {item.variancePercent > 0 ? "+" : ""}
                          {item.variancePercent}%
                        </Text>
                        <View style={[styles.tableCol, styles.colStatus]}>
                          <Badge
                            variant={
                              item.status === "ON_TARGET"
                                ? "success"
                                : item.status === "ATTENTION"
                                ? "warning"
                                : "danger"
                            }
                            size="xs"
                          >
                            {item.status.replace("_", " ")}
                          </Badge>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </Card>
            </View>
          )}

          {/* TAB 4: CROSS-KITCHEN BENCHMARKS */}
          {activeTab === "cross-kitchen" && (
            <View style={styles.tabSection}>
              <Card
                title="Enterprise Dark Store Benchmarks"
                subtitle="Comparative operational efficiency, health rating, and waste metrics across dark stores"
              >
                {(!benchmarksData?.stores || benchmarksData.stores.length === 0) ? (
                  <EmptyState
                    icon="store"
                    title="No Dark Stores Found"
                    description="No operational kitchen stores configured."
                  />
                ) : (
                  <View style={styles.benchmarkGrid}>
                    {benchmarksData.stores.map((st) => (
                      <View key={st.storeId} style={styles.benchmarkCard}>
                        <View style={styles.benchmarkHeader}>
                          <View>
                            <Text style={styles.benchmarkTitle}>{st.storeName}</Text>
                            <Text style={styles.benchmarkCode}>{st.storeCode} · {st.address}</Text>
                          </View>
                          <Badge
                            variant={
                              st.efficiencyTier === "EXCELLENT"
                                ? "success"
                                : st.efficiencyTier === "GOOD"
                                ? "warning"
                                : "danger"
                            }
                            size="sm"
                          >
                            {st.efficiencyTier}
                          </Badge>
                        </View>

                        {/* Health Meter */}
                        <View style={styles.meterContainer}>
                          <View style={styles.meterHeader}>
                            <Text style={styles.meterLabel}>Operational Health Score</Text>
                            <Text style={styles.meterScore}>{st.healthScore}%</Text>
                          </View>
                          <View style={styles.meterTrack}>
                            <View
                              style={[
                                styles.meterFill,
                                {
                                  width: `${st.healthScore}%`,
                                  backgroundColor:
                                    st.healthScore >= 85
                                      ? COLORS.success
                                      : st.healthScore >= 70
                                      ? COLORS.warning
                                      : COLORS.critical,
                                },
                              ]}
                            />
                          </View>
                        </View>

                        {/* Store KPIs */}
                        <View style={styles.benchmarkMetricsRow}>
                          <View style={styles.benchmarkMetric}>
                            <Text style={styles.benchmarkMetricValue}>
                              {formatCurrency(st.totalStockValue)}
                            </Text>
                            <Text style={styles.benchmarkMetricLabel}>Stock Value</Text>
                          </View>

                          <View style={styles.benchmarkMetric}>
                            <Text style={styles.benchmarkMetricValue}>
                              {formatCurrency(st.wastageCost)}
                            </Text>
                            <Text style={styles.benchmarkMetricLabel}>Wastage Loss</Text>
                          </View>

                          <View style={styles.benchmarkMetric}>
                            <Text
                              style={[
                                styles.benchmarkMetricValue,
                                st.lowStockCount > 0 && { color: COLORS.warning },
                              ]}
                            >
                              {st.lowStockCount}
                            </Text>
                            <Text style={styles.benchmarkMetricLabel}>Low Stock</Text>
                          </View>

                          <View style={styles.benchmarkMetric}>
                            <Text
                              style={[
                                styles.benchmarkMetricValue,
                                st.openIssuesCount > 0 && { color: COLORS.critical },
                              ]}
                            >
                              {st.openIssuesCount}
                            </Text>
                            <Text style={styles.benchmarkMetricLabel}>Open Issues</Text>
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </Card>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerBar: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  headerLeft: {
    minWidth: 260,
  },
  pageTitle: {
    fontSize: 20,
    fontFamily: TYPOGRAPHY.fonts.bold,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  pageSubtitle: {
    fontSize: 12,
    fontFamily: TYPOGRAPHY.fonts.regular,
    fontWeight: "400",
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
  },
  filterChipGroup: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  filterChipActive: {
    backgroundColor: COLORS.surface,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  filterChipText: {
    fontSize: 12,
    fontFamily: TYPOGRAPHY.fonts.medium,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: COLORS.primary,
    fontFamily: TYPOGRAPHY.fonts.semibold,
    fontWeight: "600",
  },
  rangeButtonGroup: {
    flexDirection: "row",
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rangeButton: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 6,
  },
  rangeButtonActive: {
    backgroundColor: COLORS.surface,
    elevation: 1,
  },
  rangeButtonText: {
    fontSize: 12,
    fontFamily: TYPOGRAPHY.fonts.medium,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  rangeButtonTextActive: {
    color: COLORS.primary,
    fontFamily: TYPOGRAPHY.fonts.semibold,
    fontWeight: "600",
  },
  rangeButtonContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  calendarPickerBar: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  calendarPickerLeft: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 14,
  },
  calendarPickerHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  calendarPickerTitle: {
    fontSize: 13,
    fontFamily: TYPOGRAPHY.fonts.semibold,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  dateInputsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 12,
  },
  dateInputGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dateInputLabel: {
    fontSize: 12,
    fontFamily: TYPOGRAPHY.fonts.medium,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  dateTextInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 13,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
    minWidth: 110,
  },
  quickDateChipsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  quickDateChip: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  quickDateChipActive: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.primary,
  },
  quickDateChipText: {
    fontSize: 11,
    fontFamily: TYPOGRAPHY.fonts.medium,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  quickDateChipTextActive: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  calendarPickerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  activePeriodBar: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  activePeriodItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  activePeriodLabel: {
    fontSize: 12,
    fontFamily: TYPOGRAPHY.fonts.regular,
    color: COLORS.textSecondary,
  },
  activePeriodValue: {
    fontSize: 12,
    fontFamily: TYPOGRAPHY.fonts.semibold,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  activePeriodRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  changeDatesBtn: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 4,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  changeDatesBtnText: {
    fontSize: 11,
    fontFamily: TYPOGRAPHY.fonts.medium,
    fontWeight: "500",
    color: COLORS.primary,
  },
  exportNotice: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#DCFCE7",
    gap: 8,
  },
  exportNoticeText: {
    fontSize: 13,
    fontFamily: TYPOGRAPHY.fonts.medium,
    fontWeight: "500",
    color: COLORS.success,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
    gap: 20,
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  tabNav: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 8,
  },
  tabButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
    gap: 8,
  },
  tabButtonActive: {
    borderBottomColor: COLORS.primary,
  },
  tabButtonText: {
    fontSize: 14,
    fontFamily: TYPOGRAPHY.fonts.medium,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  tabButtonTextActive: {
    color: COLORS.primary,
    fontFamily: TYPOGRAPHY.fonts.semibold,
    fontWeight: "600",
  },
  tabSection: {
    gap: 16,
  },
  dualColumn: {
    flexDirection: "row",
    gap: 16,
  },
  singleColumn: {
    flexDirection: "column",
  },
  cardFlex: {
    flex: 1,
  },
  alertList: {
    gap: 12,
    marginTop: 8,
  },
  alertItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
    backgroundColor: COLORS.background,
    borderRadius: 8,
    gap: 10,
  },
  alertSeverityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  dotCritical: {
    backgroundColor: COLORS.critical,
  },
  dotWarning: {
    backgroundColor: COLORS.warning,
  },
  alertItemContent: {
    flex: 1,
    gap: 2,
  },
  alertItemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  alertItemTitle: {
    fontSize: 13,
    fontFamily: TYPOGRAPHY.fonts.semibold,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  alertItemMessage: {
    fontSize: 12,
    fontFamily: TYPOGRAPHY.fonts.regular,
    fontWeight: "400",
    color: COLORS.textSecondary,
  },
  alertItemTime: {
    fontSize: 11,
    fontFamily: TYPOGRAPHY.fonts.regular,
    fontWeight: "400",
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  categoryBarsContainer: {
    gap: 12,
    marginTop: 8,
  },
  categoryBarRow: {
    gap: 4,
  },
  categoryBarLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  categoryBarTitle: {
    fontSize: 13,
    fontFamily: TYPOGRAPHY.fonts.medium,
    fontWeight: "500",
    color: COLORS.textPrimary,
  },
  categoryBarCost: {
    fontSize: 12,
    fontFamily: TYPOGRAPHY.fonts.regular,
    fontWeight: "400",
    color: COLORS.textSecondary,
  },
  categoryBarTrack: {
    height: 8,
    backgroundColor: COLORS.background,
    borderRadius: 4,
    overflow: "hidden",
  },
  categoryBarFill: {
    height: 8,
    borderRadius: 4,
  },
  tableContainer: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    overflow: "hidden",
  },
  tableHeaderRow: {
    flexDirection: "row",
    backgroundColor: COLORS.background,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tableDataRow: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    alignItems: "center",
  },
  tableCol: {
    fontSize: 13,
    fontFamily: TYPOGRAPHY.fonts.regular,
    fontWeight: "400",
    color: COLORS.textPrimary,
  },
  colItem: { flex: 2 },
  colCategory: { flex: 1.2 },
  colQty: { flex: 1.2, textAlign: "right" },
  colCost: { flex: 1.2, textAlign: "right" },
  colPct: { flex: 1, textAlign: "center" },
  colStatus: { flex: 1, alignItems: "center" },
  itemNameText: {
    fontSize: 13,
    fontFamily: TYPOGRAPHY.fonts.semibold,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  itemCodeText: {
    fontSize: 11,
    fontFamily: TYPOGRAPHY.fonts.regular,
    fontWeight: "400",
    color: COLORS.textTertiary,
  },
  boldNum: {
    fontFamily: TYPOGRAPHY.fonts.semibold,
    fontWeight: "600",
  },
  costNum: {
    fontFamily: TYPOGRAPHY.fonts.semibold,
    fontWeight: "600",
    color: COLORS.critical,
  },
  costRed: {
    color: COLORS.critical,
    fontFamily: TYPOGRAPHY.fonts.semibold,
    fontWeight: "600",
  },
  costGreen: {
    color: COLORS.success,
    fontFamily: TYPOGRAPHY.fonts.semibold,
    fontWeight: "600",
  },
  reasonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  reasonInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  reasonText: {
    fontSize: 13,
    fontFamily: TYPOGRAPHY.fonts.medium,
    fontWeight: "500",
    color: COLORS.textPrimary,
  },
  reasonCostText: {
    fontSize: 13,
    fontFamily: TYPOGRAPHY.fonts.semibold,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  recentMovementRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  recentItemName: {
    fontSize: 13,
    fontFamily: TYPOGRAPHY.fonts.medium,
    fontWeight: "500",
    color: COLORS.textPrimary,
  },
  recentMeta: {
    fontSize: 11,
    fontFamily: TYPOGRAPHY.fonts.regular,
    fontWeight: "400",
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  recentCost: {
    fontSize: 13,
    fontFamily: TYPOGRAPHY.fonts.semibold,
    fontWeight: "600",
    color: COLORS.critical,
  },
  benchmarkGrid: {
    gap: 16,
    marginTop: 8,
  },
  benchmarkCard: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 14,
  },
  benchmarkHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  benchmarkTitle: {
    fontSize: 15,
    fontFamily: TYPOGRAPHY.fonts.semibold,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  benchmarkCode: {
    fontSize: 12,
    fontFamily: TYPOGRAPHY.fonts.regular,
    fontWeight: "400",
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  meterContainer: {
    gap: 6,
  },
  meterHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  meterLabel: {
    fontSize: 12,
    fontFamily: TYPOGRAPHY.fonts.medium,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  meterScore: {
    fontSize: 13,
    fontFamily: TYPOGRAPHY.fonts.bold,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  meterTrack: {
    height: 8,
    backgroundColor: COLORS.surface,
    borderRadius: 4,
    overflow: "hidden",
  },
  meterFill: {
    height: 8,
    borderRadius: 4,
  },
  benchmarkMetricsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 8,
  },
  benchmarkMetric: {
    alignItems: "center",
  },
  benchmarkMetricValue: {
    fontSize: 14,
    fontFamily: TYPOGRAPHY.fonts.bold,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  benchmarkMetricLabel: {
    fontSize: 11,
    fontFamily: TYPOGRAPHY.fonts.regular,
    fontWeight: "400",
    color: COLORS.textTertiary,
    marginTop: 2,
  },
});
