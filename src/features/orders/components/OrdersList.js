import React from "react";
import { View, Text } from "react-native";
import Icon from "../../../components/ui/Icon";
import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";
import EmptyState from "../../../components/ui/EmptyState";
import LoadingState from "../../../components/ui/LoadingState";
import styles from "../OrdersScreen.styles";
import OrderCard from "./OrderCard";

export default function OrdersList({
  orders,
  loading,
  error,
  search,
  statusFilter,
  selectedOrderId,
  onSelectOrder,
  onOpenKot,
  onResetFilters,
  onRetry,
}) {
  if (loading) {
    return (
      <Card style={styles.emptyCard}>
        <LoadingState message="Fetching live customer orders..." />
      </Card>
    );
  }

  if (error) {
    return (
      <View style={styles.errorCard}>
        <Icon name="alert-triangle" size={32} color={styles.errorTitle.color} />
        <Text style={styles.errorTitle}>Failed to Load Orders</Text>
        <Text style={styles.errorText}>{error}</Text>
        <View style={styles.cardActionsBlock}>
          <Button title="Try Again" variant="outline" size="small" onPress={onRetry} />
        </View>
      </View>
    );
  }

  const isFiltered = Boolean(search) || statusFilter !== "ALL";

  if (orders.length === 0) {
    if (isFiltered) {
      return (
        <Card style={styles.emptyCard}>
          <EmptyState
            icon="search"
            title="No Matching Orders"
            message={`No orders found matching "${search || statusFilter}". Try adjusting your search query or status filter.`}
            actionLabel="Reset Filters"
            onAction={onResetFilters}
          />
        </Card>
      );
    }

    return (
      <Card style={styles.emptyCard}>
        <EmptyState
          icon="orders"
          title="No Orders Received"
          message="There are currently no customer orders assigned to this kitchen store. New orders received through the Macra customer application will appear here automatically."
          actionLabel="Refresh Orders"
          onAction={onRetry}
        />
      </Card>
    );
  }

  return (
    <View style={styles.ordersContainer}>
      <Text style={styles.ordersCountNotice}>
        Showing {orders.length} order{orders.length === 1 ? "" : "s"}
      </Text>
      {orders.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          isSelected={selectedOrderId === order.id}
          onSelect={onSelectOrder}
          onOpenKot={onOpenKot}
        />
      ))}
    </View>
  );
}
