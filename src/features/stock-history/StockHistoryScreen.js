import {
  View as _View,
  Text as _Text,
  ScrollView as _ScrollView,
  Pressable as _Pressable,
} from "react-native";
import { COLORS } from "../../theme/colors";
import SectionHeading from "../../components/ui/SectionHeading";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import LoadingState from "../../components/ui/LoadingState";
import DataTable from "../../components/ui/DataTable";
import { useStockHistory } from "./hooks/useStockHistory";
import StockHistoryHeader from "./components/StockHistoryHeader";
import StockHistoryFilters from "./components/StockHistoryFilters";
import StockMovementDetailModal from "./components/StockMovementDetailModal";
import { styles } from "./StockHistoryScreen.styles";

export default function StockHistoryScreen({
  selectedStore = "ALL",
  onSelectStore,
  onNavigateModule,
}) {
  const {
    movements,
    loading,
    refreshing,
    error,
    searchQuery,
    setSearchQuery,
    typeFilter,
    setTypeFilter,
    storeFilter,
    setStoreFilter,
    dateFilter,
    setDateFilter,
    activeMovement,
    setActiveMovement,
    loadData,
    handleRefresh,
    filteredMovements,
  } = useStockHistory({ selectedStore });

  if (loading && !refreshing) {
    return <LoadingState message="Loading movement audit logs from database..." />;
  }

  if (error && movements.length === 0) {
    return (
      <_View style={styles.errorContainer}>
        <Icon name="alert-triangle" size={36} color={COLORS.critical} />
        <_Text style={styles.errorTitle}>Failed to Connect to Database API</_Text>
        <_Text style={styles.errorMessage}>{error}</_Text>
        <Button
          title="Retry Loading"
          variant="primary"
          size="md"
          onPress={loadData}
          style={styles.retryBtn}
        />
      </_View>
    );
  }

  return (
    <_ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={true}
    >
      {/* Header Banner */}
      <StockHistoryHeader
        transactionCount={movements.length}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        onNewOperation={() => onNavigateModule && onNavigateModule("stock-operations")}
      />

      {/* Filter and Search Controls */}
      <StockHistoryFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        dateFilter={dateFilter}
        onDateFilterChange={setDateFilter}
      />

      {/* Movement Table */}
      <SectionHeading
        title="Persisted Transactions"
        subtitle={`Showing ${filteredMovements.length} of ${movements.length} records`}
        rightComponent={
          storeFilter !== "ALL" ? (
            <Button
              title="Clear Store Filter"
              variant="ghost"
              size="sm"
              onPress={() => {
                setStoreFilter("ALL");
                if (onSelectStore) onSelectStore("ALL");
              }}
            />
          ) : null
        }
      />

      <Card style={styles.tableCard}>
        <DataTable
          columns={[
            {
              title: "Timestamp & Code",
              dataIndex: "createdAt",
              flex: 1.8,
              render: (m) => (
                <_View>
                  <_Text style={styles.tableCode}>{m.movementCode}</_Text>
                  <_Text style={styles.tableDate}>{new Date(m.createdAt).toLocaleString()}</_Text>
                </_View>
              ),
            },
            {
              title: "Operation",
              dataIndex: "movementType",
              flex: 1.2,
              render: (m) => {
                const isPositive = Number(m.quantityDelta) > 0;
                const isWastage = m.movementType === "WASTAGE";
                return (
                  <Badge
                    variant={isPositive ? "success" : isWastage ? "danger" : "warning"}
                    size="sm"
                  >
                    {m.movementType}
                  </Badge>
                );
              },
            },
            {
              title: "Item & Location",
              dataIndex: "itemName",
              flex: 2,
              render: (m) => (
                <_View>
                  <_Text style={styles.tableItemName}>{m.itemName}</_Text>
                  <_Text style={styles.tableStoreName}>{m.storeName}</_Text>
                </_View>
              ),
            },
            {
              title: "Quantity Delta",
              dataIndex: "quantityDelta",
              flex: 1.3,
              render: (m) => {
                const deltaNum = Number(m.quantityDelta);
                const isPositive = deltaNum > 0;
                return (
                  <_Text
                    style={[
                      styles.tableDelta,
                      {
                        color: isPositive ? COLORS.successText : COLORS.dangerText,
                      },
                    ]}
                  >
                    {isPositive ? `+${deltaNum}` : deltaNum} {m.stockUnit}
                  </_Text>
                );
              },
            },
            {
              title: "Balance Transition",
              dataIndex: "resultingQuantity",
              flex: 1.4,
              render: (m) => (
                <_Text style={styles.tableTransition}>
                  {m.previousQuantity} →{" "}
                  <_Text style={{ fontWeight: "700" }}>{m.resultingQuantity}</_Text>
                </_Text>
              ),
            },
            {
              title: "Reason",
              dataIndex: "reason",
              flex: 1.8,
              render: (m) => (
                <_Text style={styles.tableReason} numberOfLines={2}>
                  {m.reason || "No reason specified"}
                </_Text>
              ),
            },
            {
              title: "Actions",
              dataIndex: "id",
              flex: 0.8,
              align: "right",
              render: (m) => (
                <Button
                  title="Inspect"
                  variant="ghost"
                  size="sm"
                  onPress={() => setActiveMovement(m)}
                />
              ),
            },
          ]}
          data={filteredMovements}
          emptyTitle="No stock movements recorded"
          emptySubtitle={
            searchQuery
              ? `No movements match "${searchQuery}". Clear search query.`
              : "No stock movements have occurred in the database yet. Click '+ New Operation' to record your first inventory receipt or prep consumption."
          }
          renderMobileCard={(m) => {
            const deltaNum = Number(m.quantityDelta);
            const isPositive = deltaNum > 0;
            return (
              <_Pressable onPress={() => setActiveMovement(m)} style={styles.mobileCard}>
                <_View style={styles.mobileTopRow}>
                  <_Text style={styles.mobileCode}>{m.movementCode}</_Text>
                  <Badge variant={isPositive ? "success" : "danger"} size="sm">
                    {m.movementType}
                  </Badge>
                </_View>

                <_Text style={styles.mobileItem}>{m.itemName}</_Text>
                <_Text style={styles.mobileStore}>{m.storeName}</_Text>

                <_View style={styles.mobileDeltaRow}>
                  <_Text
                    style={[
                      styles.mobileDeltaText,
                      {
                        color: isPositive ? COLORS.successText : COLORS.dangerText,
                      },
                    ]}
                  >
                    {isPositive ? `+${deltaNum}` : deltaNum} {m.stockUnit}
                  </_Text>
                  <_Text style={styles.mobileTransitionText}>
                    ({m.previousQuantity} → {m.resultingQuantity})
                  </_Text>
                </_View>

                {m.reason ? (
                  <_Text style={styles.mobileReasonText}>Reason: {m.reason}</_Text>
                ) : null}

                <_Text style={styles.mobileTimeText}>
                  {new Date(m.createdAt).toLocaleString()}
                </_Text>
              </_Pressable>
            );
          }}
        />
      </Card>

      {/* DETAIL INSPECTOR MODAL */}
      <StockMovementDetailModal
        activeMovement={activeMovement}
        onClose={() => setActiveMovement(null)}
      />
    </_ScrollView>
  );
}
