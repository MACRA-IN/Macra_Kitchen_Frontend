import React, { useEffect } from "react";
import { View, Text, ScrollView } from "react-native";
import Icon from "../../components/ui/Icon";
import Button from "../../components/ui/Button";
import useOrders from "./hooks/useOrders";
import OrdersSummaryCards from "./components/OrdersSummaryCards";
import OrdersFilters from "./components/OrdersFilters";
import OrdersList from "./components/OrdersList";
import OrderDetailsDrawer from "./components/OrderDetailsDrawer";
import styles from "./OrdersScreen.styles";

export default function OrdersScreen({
  selectedStore,
  onSelectStore: _onSelectStore,
  onNavigateModule: _onNavigateModule,
  currentStaff: _currentStaff,
  isRefreshing,
}) {
  const {
    filteredOrders,
    loading,
    refreshing,
    error,
    actionError,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    timeSlotFilter,
    setTimeSlotFilter,
    selectedOrder,
    drawerOpen,
    metrics,
    statusCounts,
    handleRefresh,
    handleOpenDetails,
    handleCloseDetails,
    handleStatusUpdate,
    loadOrders,
  } = useOrders({ selectedStore });

  // Sync with global header refresh if triggered
  useEffect(() => {
    if (isRefreshing) {
      handleRefresh();
    }
  }, [isRefreshing, handleRefresh]);

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setTimeSlotFilter("ALL");
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* ── Top Header Section ──────────────────────────────────────────────── */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>Orders</Text>
          <Text style={styles.subtitle}>
            Manage and track customer orders received through the Macra application.
          </Text>
        </View>

        <View style={styles.headerRight}>
          <View style={styles.liveSyncBadge}>
            <View style={styles.liveSyncDot} />
            <Text style={styles.liveSyncText}>Live Sync</Text>
          </View>

          <Button
            title="Refresh"
            iconLeft="refresh"
            variant="secondary"
            size="sm"
            loading={refreshing}
            onPress={handleRefresh}
            accessibilityLabel="Refresh orders"
          />
        </View>
      </View>

      {/* ── Summary Metrics Section ─────────────────────────────────────────── */}
      <OrdersSummaryCards metrics={metrics} />

      {/* ── Filters & Search Section ────────────────────────────────────────── */}
      <OrdersFilters
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        timeSlotFilter={timeSlotFilter}
        onTimeSlotChange={setTimeSlotFilter}
        statusCounts={statusCounts}
      />

      {/* ── Orders Listing Section ──────────────────────────────────────────── */}
      <OrdersList
        orders={filteredOrders}
        loading={loading}
        error={error}
        search={search}
        statusFilter={statusFilter}
        selectedOrderId={drawerOpen ? selectedOrder?.id : null}
        onSelectOrder={handleOpenDetails}
        onResetFilters={handleResetFilters}
        onRetry={loadOrders}
      />

      {/* ── Order Details Right-Side Drawer ─────────────────────────────────── */}
      <OrderDetailsDrawer
        visible={drawerOpen}
        order={selectedOrder}
        actionError={actionError}
        onClose={handleCloseDetails}
        onUpdateStatus={handleStatusUpdate}
      />
    </ScrollView>
  );
}
