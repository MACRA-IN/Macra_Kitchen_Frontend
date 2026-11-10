import React, { useMemo } from "react";
import {
  View as _View,
  Text as _Text,
  ScrollView as _ScrollView,
  Pressable as _Pressable,
  useWindowDimensions,
} from "react-native";
import { COLORS } from "../../theme/colors";
import _Icon from "../../components/ui/Icon";
import _Badge from "../../components/ui/Badge";
import _Button from "../../components/ui/Button";
import _Card from "../../components/ui/Card";
import _SummaryCard from "../../components/ui/SummaryCard";
import _EmptyState from "../../components/ui/EmptyState";
import _LoadingState from "../../components/ui/LoadingState";
import { DonutChart, BarChart, AreaChart, GaugeChart } from "../../components/charts";
import { formatCurrency } from "../../services/reports.service";
import { DATE_RANGES, TABS } from "./constants";
import useReports from "./hooks/useReports";
import styles from "./ReportsScreen.styles";

export default function ReportsScreen({
  selectedStore,
  onSelectStore,
  onNavigateModule: _onNavigateModule,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 992;

  const {
    activeTab,
    setActiveTab,
    selectedRange,
    setSelectedRange,
    stores,
    loading,
    refreshing,
    error,
    exportNotice,
    wastageData,
    varianceData,
    benchmarksData,
    alertsData,
    metrics,
    loadReportsData,
    handleExportCSV,
  } = useReports({ selectedStore });

  // 1. Overview Wastage Category Donut Data
  const categoryChartData = useMemo(() => {
    return (wastageData?.categoryBreakdown || []).map((cat) => ({
      label: cat.category,
      value: cat.totalCost,
    }));
  }, [wastageData]);

  // 2. 7-Day Loss Trend Area Chart Data
  const trendData = useMemo(() => {
    const days = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const label = d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      const dayEnd = dayStart + 24 * 60 * 60 * 1000;
      let dayCost = 0;
      (wastageData?.recentMovements || []).forEach((m) => {
        const t = new Date(m.timestamp).getTime();
        if (t >= dayStart && t < dayEnd) {
          dayCost += Number(m.cost) || 0;
        }
      });
      days.push({ label, value: Math.round(dayCost * 100) / 100 });
    }
    return days;
  }, [wastageData]);

  // 3. Top Wasted Items Horizontal Bar Chart Data
  const topWastedChartData = useMemo(() => {
    return (wastageData?.topItems || []).slice(0, 5).map((item) => ({
      label: item.itemName,
      itemCode: item.itemCode,
      value: item.totalCost,
    }));
  }, [wastageData]);

  // 4. Root Cause Donut Chart Data
  const reasonChartData = useMemo(() => {
    return (wastageData?.reasonBreakdown || []).map((r) => ({
      label: r.reason,
      value: r.totalCost,
    }));
  }, [wastageData]);

  // 5. Theoretical vs Actual Variance Grouped Bar Chart Data
  const varianceChartData = useMemo(() => {
    return (varianceData?.items || []).slice(0, 6).map((item) => ({
      label: item.itemCode || (item.itemName ? item.itemName.substring(0, 8) : "Item"),
      itemName: item.itemName,
      theoretical: Math.round((item.theoreticalQuantity || 0) * 10) / 10,
      actual: Math.round((item.actualQuantity || 0) * 10) / 10,
    }));
  }, [varianceData]);

  const varianceSeries = useMemo(
    () => [
      { key: "theoretical", label: "Theoretical BOM (Std)", color: COLORS.primary },
      { key: "actual", label: "Actual Kitchen Usage", color: COLORS.warning },
    ],
    []
  );

  // 6. Cross-Kitchen Benchmarks Comparison Bar Chart Data
  const storeComparisonData = useMemo(() => {
    return (benchmarksData?.stores || []).map((st) => ({
      label: st.storeName ? st.storeName.replace("Macra ", "") : "Store",
      storeName: st.storeName,
      stockValue: Math.round(st.totalStockValue || 0),
      wastageCost: Math.round(st.wastageCost || 0),
    }));
  }, [benchmarksData]);

  const storeComparisonSeries = useMemo(
    () => [
      { key: "stockValue", label: "Stock Value", color: COLORS.primary },
      { key: "wastageCost", label: "Wastage Loss", color: COLORS.critical },
    ],
    []
  );

  return (
    <_View style={styles.container}>
      {/* Top Header & Operational Filters */}
      <_View style={styles.headerBar}>
        <_View style={styles.headerLeft}>
          <_Text style={styles.pageTitle}>Reports & Analytics</_Text>
          <_Text style={styles.pageSubtitle}>
            Live operational intelligence, waste attribution, variance, and cross-kitchen benchmarks
          </_Text>
        </_View>

        <_View style={styles.headerActions}>
          {/* Store Selector */}
          <_View style={styles.filterChipGroup}>
            <_Pressable
              style={[styles.filterChip, !selectedStore && styles.filterChipActive]}
              onPress={() => onSelectStore && onSelectStore(null)}
            >
              <_Text style={[styles.filterChipText, !selectedStore && styles.filterChipTextActive]}>
                All Stores
              </_Text>
            </_Pressable>

            {stores.slice(0, 3).map((st) => {
              const isSelected = selectedStore?.id === st.id;
              return (
                <_Pressable
                  key={st.id}
                  style={[styles.filterChip, isSelected && styles.filterChipActive]}
                  onPress={() => onSelectStore && onSelectStore(st)}
                >
                  <_Text
                    style={[styles.filterChipText, isSelected && styles.filterChipTextActive]}
                    numberOfLines={1}
                  >
                    {st.storeName.replace("Macra ", "")}
                  </_Text>
                </_Pressable>
              );
            })}
          </_View>

          {/* Date Range Selector */}
          <_View style={styles.rangeButtonGroup}>
            {DATE_RANGES.map((r) => (
              <_Pressable
                key={r.value}
                style={[styles.rangeButton, selectedRange === r.value && styles.rangeButtonActive]}
                onPress={() => setSelectedRange(r.value)}
              >
                <_Text
                  style={[
                    styles.rangeButtonText,
                    selectedRange === r.value && styles.rangeButtonTextActive,
                  ]}
                >
                  {r.label}
                </_Text>
              </_Pressable>
            ))}
          </_View>

          {/* Action Buttons */}
          <_Button
            title="Export CSV"
            variant="outline"
            size="sm"
            iconLeft="download"
            onPress={handleExportCSV}
          />
          <_Button
            title={refreshing ? "Refreshing..." : "Refresh"}
            variant="primary"
            size="sm"
            iconLeft="refresh-cw"
            onPress={() => {
              loadReportsData(true);
            }}
          />
        </_View>
      </_View>

      {/* Export Confirmation Toast */}
      {exportNotice && (
        <_View style={styles.exportNotice}>
          <_Icon name="check-circle" size={16} color={COLORS.success} />
          <_Text style={styles.exportNoticeText}>{exportNotice}</_Text>
        </_View>
      )}

      {/* Main Content Area */}
      {loading ? (
        <_LoadingState message="Aggregating enterprise kitchen telemetry..." />
      ) : error ? (
        <_EmptyState
          icon="alert-circle"
          title="Reporting Error"
          description={error}
          actionLabel="Retry"
          onAction={() => loadReportsData()}
        />
      ) : (
        <_ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Executive Metric Cards */}
          <_View style={styles.kpiGrid}>
            <_SummaryCard
              label="Total Wastage Cost"
              value={formatCurrency(metrics.totalWastageCost)}
              detail={`${metrics.totalWastageQuantity || 0} units lost across catalog`}
              urgency={metrics.totalWastageCost > 5000 ? "warning" : "default"}
              icon="trash-2"
              badgeText={`${metrics.totalWastageCost > 0 ? "Loss Recorded" : "Zero Waste"}`}
            />

            <_SummaryCard
              label="Food Cost Variance"
              value={`${metrics.foodCostVariancePercent > 0 ? "+" : ""}${metrics.foodCostVariancePercent || 0}%`}
              detail={`Actual: ${formatCurrency(metrics.actualConsumptionCost)} (BOM Std: ${formatCurrency(metrics.theoreticalCost)})`}
              urgency={
                metrics.foodCostVariancePercent > 10
                  ? "danger"
                  : metrics.foodCostVariancePercent > 5
                    ? "warning"
                    : "success"
              }
              icon="trending-up"
              badgeText={metrics.foodCostVariancePercent <= 5 ? "On Target" : "Over Target"}
            />

            <_SummaryCard
              label="Active Critical Alerts"
              value={metrics.activeAlertsCount || 0}
              detail={`${metrics.lowStockCount || 0} Low Stock · ${metrics.expiringBatchesCount || 0} Expiring · ${metrics.openIssuesCount || 0} Issues`}
              urgency={
                metrics.activeAlertsCount > 5
                  ? "danger"
                  : metrics.activeAlertsCount > 0
                    ? "warning"
                    : "success"
              }
              icon="alert-triangle"
              badgeText={metrics.activeAlertsCount > 0 ? "Attention" : "Clear"}
            />

            <_SummaryCard
              label="Kitchen Health Index"
              value={`${metrics.averageHealthScore || 100}%`}
              detail="Compliance and stock velocity status"
              urgency={
                metrics.averageHealthScore < 70
                  ? "danger"
                  : metrics.averageHealthScore < 85
                    ? "warning"
                    : "success"
              }
              icon="activity"
              badgeText={metrics.averageHealthScore >= 85 ? "Optimal" : "Monitored"}
            />
          </_View>

          {/* Tab Navigation */}
          <_View style={styles.tabNav}>
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <_Pressable
                  key={tab.id}
                  style={[styles.tabButton, isActive && styles.tabButtonActive]}
                  onPress={() => setActiveTab(tab.id)}
                >
                  <_Icon
                    name={tab.icon}
                    size={18}
                    color={isActive ? COLORS.primary : COLORS.textSecondary}
                  />
                  <_Text style={[styles.tabButtonText, isActive && styles.tabButtonTextActive]}>
                    {tab.label}
                  </_Text>
                </_Pressable>
              );
            })}
          </_View>

          {/* TAB 1: EXECUTIVE OVERVIEW & ALERTS */}
          {activeTab === "overview" && (
            <_View style={styles.tabSection}>
              <_View style={[styles.dualColumn, !isDesktop && styles.singleColumn]}>
                {/* Active Alerts Feed */}
                <_Card
                  title="Prioritized Operational Alerts"
                  subtitle={`${alertsData?.count || 0} active conditions requiring intervention`}
                  style={styles.cardFlex}
                >
                  {!alertsData?.alerts || alertsData.alerts.length === 0 ? (
                    <_EmptyState
                      icon="check-circle"
                      title="All Clear"
                      description="No low stock items, expiring batches, or open bottlenecks found."
                    />
                  ) : (
                    <_View style={styles.alertList}>
                      {alertsData.alerts.slice(0, 6).map((alt) => (
                        <_View key={alt.id} style={styles.alertItem}>
                          <_View
                            style={[
                              styles.alertSeverityDot,
                              alt.severity === "CRITICAL" ? styles.dotCritical : styles.dotWarning,
                            ]}
                          />
                          <_View style={styles.alertItemContent}>
                            <_View style={styles.alertItemHeader}>
                              <_Text style={styles.alertItemTitle}>{alt.title}</_Text>
                              <_Badge
                                variant={alt.severity === "CRITICAL" ? "danger" : "warning"}
                                size="xs"
                              >
                                {alt.storeName}
                              </_Badge>
                            </_View>
                            <_Text style={styles.alertItemMessage}>{alt.message}</_Text>
                            <_Text style={styles.alertItemTime}>
                              {new Date(alt.timestamp).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </_Text>
                          </_View>
                        </_View>
                      ))}
                    </_View>
                  )}
                </_Card>

                {/* Right Column: Donut + Area Visualizations */}
                <_View style={[styles.cardFlex, { gap: 16 }]}>
                  {/* Wastage Category Distribution (bklit-ui Donut Chart) */}
                  <_Card
                    title="Wastage Cost by Category"
                    subtitle="Interactive loss attribution across food and packaging groups"
                  >
                    <DonutChart
                      data={categoryChartData}
                      size={200}
                      centerLabel="Total Loss"
                      centerValue={formatCurrency(metrics.totalWastageCost)}
                      formatValue={formatCurrency}
                    />
                  </_Card>

                  {/* Operational Loss Velocity (bklit-ui Area Chart) */}
                  <_Card
                    title="7-Day Wastage Cost Velocity"
                    subtitle="Daily aggregated waste trajectory across kitchens"
                  >
                    <AreaChart
                      data={trendData}
                      height={180}
                      color={COLORS.primary}
                      badgeText="Trailing 7 Days"
                      formatValue={formatCurrency}
                    />
                  </_Card>
                </_View>
              </_View>
            </_View>
          )}

          {/* TAB 2: WASTAGE ANALYTICS */}
          {activeTab === "wastage" && (
            <_View style={styles.tabSection}>
              {/* Top 5 Financial Loss SKUs (bklit-ui Horizontal Bar Chart) */}
              <_Card
                title="Top Financial Loss Catalog SKUs"
                subtitle="High-impact items ranked by recorded monetary loss"
                style={styles.chartCard}
              >
                <BarChart
                  data={topWastedChartData}
                  horizontal={true}
                  height={220}
                  series={[{ key: "value", label: "Loss Amount", color: COLORS.critical }]}
                  formatValue={formatCurrency}
                />
              </_Card>

              {/* Reasons Breakdown & Recent Ledger */}
              <_View style={[styles.dualColumn, !isDesktop && styles.singleColumn]}>
                <_Card
                  title="Wastage Loss by Root Cause"
                  subtitle="Supervisor reason distribution"
                  style={styles.cardFlex}
                >
                  <DonutChart
                    data={reasonChartData}
                    size={190}
                    centerLabel="Root Causes"
                    formatValue={formatCurrency}
                  />
                </_Card>

                <_Card
                  title="Recent Wastage Ledger"
                  subtitle="Latest incident telemetry"
                  style={styles.cardFlex}
                >
                  {wastageData?.recentMovements?.slice(0, 5).map((m, idx) => (
                    <_View key={idx} style={styles.recentMovementRow}>
                      <_View>
                        <_Text style={styles.recentItemName}>{m.itemName}</_Text>
                        <_Text style={styles.recentMeta}>
                          {m.storeName} · {m.quantity} {m.unit} · {m.reason}
                        </_Text>
                      </_View>
                      <_Text style={styles.recentCost}>{formatCurrency(m.cost)}</_Text>
                    </_View>
                  ))}
                </_Card>
              </_View>

              {/* Top Wasted SKUs Table */}
              <_Card
                title="Top Wasted Catalog Items"
                subtitle="Highest financial and inventory loss items in the selected period"
              >
                {!wastageData?.topItems || wastageData.topItems.length === 0 ? (
                  <_EmptyState
                    icon="check-circle"
                    title="Zero Wastage Logged"
                    description="No inventory wastage has been recorded for this criteria."
                  />
                ) : (
                  <_View style={styles.tableContainer}>
                    <_View style={styles.tableHeaderRow}>
                      <_Text style={[styles.tableCol, styles.colItem]}>Item & Code</_Text>
                      <_Text style={[styles.tableCol, styles.colCategory]}>Category</_Text>
                      <_Text style={[styles.tableCol, styles.colQty]}>Quantity Lost</_Text>
                      <_Text style={[styles.tableCol, styles.colCost]}>Total Cost</_Text>
                      <_Text style={[styles.tableCol, styles.colPct]}>% of Loss</_Text>
                    </_View>
                    {wastageData.topItems.map((item) => (
                      <_View key={item.itemId} style={styles.tableDataRow}>
                        <_View style={[styles.tableCol, styles.colItem]}>
                          <_Text style={styles.itemNameText}>{item.itemName}</_Text>
                          <_Text style={styles.itemCodeText}>{item.itemCode}</_Text>
                        </_View>
                        <_View style={[styles.tableCol, styles.colCategory]}>
                          <_Badge variant="outline" size="xs">
                            {item.category}
                          </_Badge>
                        </_View>
                        <_Text style={[styles.tableCol, styles.colQty, styles.boldNum]}>
                          {item.totalQuantity} {item.stockUnit}
                        </_Text>
                        <_Text style={[styles.tableCol, styles.colCost, styles.costNum]}>
                          {formatCurrency(item.totalCost)}
                        </_Text>
                        <_View style={[styles.tableCol, styles.colPct]}>
                          <_Badge
                            variant={item.costPercentage > 20 ? "danger" : "default"}
                            size="xs"
                          >
                            {item.costPercentage}%
                          </_Badge>
                        </_View>
                      </_View>
                    ))}
                  </_View>
                )}
              </_Card>
            </_View>
          )}

          {/* TAB 3: FOOD COST VARIANCE */}
          {activeTab === "variance" && (
            <_View style={styles.tabSection}>
              {/* Recipe BOM Standard vs Actual Consumption (bklit-ui Grouped Bar Chart) */}
              <_Card
                title="BOM Standard vs. Actual Kitchen Consumption"
                subtitle="Side-by-side consumption analysis to spot formulation over-draws"
                style={styles.chartCard}
              >
                <BarChart
                  data={varianceChartData}
                  height={240}
                  series={varianceSeries}
                  formatValue={(val) => `${val} units`}
                />
              </_Card>

              <_Card
                title="Theoretical BOM vs. Actual Kitchen Consumption"
                subtitle="Evaluates ingredient consumption against standard recipe formulations"
              >
                {!varianceData?.items || varianceData.items.length === 0 ? (
                  <_EmptyState
                    icon="check-circle"
                    title="No Consumption Records"
                    description="No prep consumption records logged in this timeframe to calculate variance."
                  />
                ) : (
                  <_View style={styles.tableContainer}>
                    <_View style={styles.tableHeaderRow}>
                      <_Text style={[styles.tableCol, styles.colItem]}>Ingredient SKU</_Text>
                      <_Text style={[styles.tableCol, styles.colQty]}>Theoretical Usage</_Text>
                      <_Text style={[styles.tableCol, styles.colQty]}>Actual Kitchen Usage</_Text>
                      <_Text style={[styles.tableCol, styles.colCost]}>Variance Cost</_Text>
                      <_Text style={[styles.tableCol, styles.colPct]}>Variance %</_Text>
                      <_Text style={[styles.tableCol, styles.colStatus]}>Status</_Text>
                    </_View>
                    {varianceData.items.map((item) => (
                      <_View key={item.itemId} style={styles.tableDataRow}>
                        <_View style={[styles.tableCol, styles.colItem]}>
                          <_Text style={styles.itemNameText}>{item.itemName}</_Text>
                          <_Text style={styles.itemCodeText}>{item.itemCode}</_Text>
                        </_View>
                        <_Text style={[styles.tableCol, styles.colQty]}>
                          {item.theoreticalQuantity} {item.stockUnit}
                        </_Text>
                        <_Text style={[styles.tableCol, styles.colQty, styles.boldNum]}>
                          {item.actualQuantity} {item.stockUnit}
                        </_Text>
                        <_Text
                          style={[
                            styles.tableCol,
                            styles.colCost,
                            item.varianceAmount > 0 ? styles.costRed : styles.costGreen,
                          ]}
                        >
                          {formatCurrency(item.varianceAmount)}
                        </_Text>
                        <_Text style={[styles.tableCol, styles.colPct]}>
                          {item.variancePercent > 0 ? "+" : ""}
                          {item.variancePercent}%
                        </_Text>
                        <_View style={[styles.tableCol, styles.colStatus]}>
                          <_Badge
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
                          </_Badge>
                        </_View>
                      </_View>
                    ))}
                  </_View>
                )}
              </_Card>
            </_View>
          )}

          {/* TAB 4: CROSS-KITCHEN BENCHMARKS */}
          {activeTab === "cross-kitchen" && (
            <_View style={styles.tabSection}>
              {/* Enterprise Dark Store Comparison (bklit-ui Bar Chart) */}
              <_Card
                title="Enterprise Kitchen Stock Valuation vs. Wastage Loss"
                subtitle="Comparative financial telemetry across all operational locations"
                style={styles.chartCard}
              >
                <BarChart
                  data={storeComparisonData}
                  height={220}
                  series={storeComparisonSeries}
                  formatValue={formatCurrency}
                />
              </_Card>

              <_Card
                title="Enterprise Dark Store Benchmarks"
                subtitle="Comparative operational efficiency, health rating, and waste metrics across dark stores"
              >
                {!benchmarksData?.stores || benchmarksData.stores.length === 0 ? (
                  <_EmptyState
                    icon="store"
                    title="No Dark Stores Found"
                    description="No operational kitchen stores configured."
                  />
                ) : (
                  <_View style={styles.benchmarkGrid}>
                    {benchmarksData.stores.map((st) => (
                      <_View key={st.storeId} style={styles.benchmarkCard}>
                        <_View style={styles.storeCardTop}>
                          <_View style={styles.storeCardInfo}>
                            <_View style={styles.benchmarkHeader}>
                              <_View>
                                <_Text style={styles.benchmarkTitle}>{st.storeName}</_Text>
                                <_Text style={styles.benchmarkCode}>
                                  {st.storeCode} · {st.address}
                                </_Text>
                              </_View>
                              <_Badge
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
                              </_Badge>
                            </_View>
                          </_View>

                          {/* Dark Store Arc Gauge Meter (bklit-ui Gauge Chart) */}
                          <GaugeChart
                            value={st.healthScore}
                            size={120}
                            strokeWidth={10}
                            label="Health"
                            tier={st.efficiencyTier}
                          />
                        </_View>

                        {/* Store KPIs */}
                        <_View style={styles.benchmarkMetricsRow}>
                          <_View style={styles.benchmarkMetric}>
                            <_Text style={styles.benchmarkMetricValue}>
                              {formatCurrency(st.totalStockValue)}
                            </_Text>
                            <_Text style={styles.benchmarkMetricLabel}>Stock Value</_Text>
                          </_View>

                          <_View style={styles.benchmarkMetric}>
                            <_Text style={styles.benchmarkMetricValue}>
                              {formatCurrency(st.wastageCost)}
                            </_Text>
                            <_Text style={styles.benchmarkMetricLabel}>Wastage Loss</_Text>
                          </_View>

                          <_View style={styles.benchmarkMetric}>
                            <_Text
                              style={[
                                styles.benchmarkMetricValue,
                                st.lowStockCount > 0 && { color: COLORS.warning },
                              ]}
                            >
                              {st.lowStockCount || 0}
                            </_Text>
                            <_Text style={styles.benchmarkMetricLabel}>Low Stock</_Text>
                          </_View>

                          <_View style={styles.benchmarkMetric}>
                            <_Text
                              style={[
                                styles.benchmarkMetricValue,
                                st.openIssuesCount > 0 && { color: COLORS.critical },
                              ]}
                            >
                              {st.openIssuesCount || 0}
                            </_Text>
                            <_Text style={styles.benchmarkMetricLabel}>Open Issues</_Text>
                          </_View>
                        </_View>
                      </_View>
                    ))}
                  </_View>
                )}
              </_Card>
            </_View>
          )}
        </_ScrollView>
      )}
    </_View>
  );
}
