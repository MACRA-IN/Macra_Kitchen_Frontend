import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  useWindowDimensions,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { COLORS, SHADOWS } from "../theme/colors";
import { TYPOGRAPHY } from "../theme/typography";
import SectionHeading from "../components/common/SectionHeading";
import Card from "../components/common/Card";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import Icon from "../components/common/Icon";
import Modal from "../components/common/Modal";
import EmptyState from "../components/common/EmptyState";
import LoadingState from "../components/common/LoadingState";
import DataTable from "../components/common/DataTable";
import { fetchStockMovements } from "../services/stock-history.service";
import { fetchStores } from "../services/stores.service";
import { fetchItems } from "../services/inventory.service";

export default function StockHistoryScreen({
  selectedStore = "ALL",
  onSelectStore,
  onNavigateModule,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 992;

  // Data
  const [movements, setMovements] = useState([]);
  const [stores, setStores] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL"); // ALL, RECEIPT, CONSUMPTION, WASTAGE, ADJUSTMENT
  const [storeFilter, setStoreFilter] = useState(selectedStore || "ALL");

  // Detail Modal
  const [activeMovement, setActiveMovement] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const [movs, sts, its] = await Promise.all([
        fetchStockMovements(100),
        fetchStores(),
        fetchItems(),
      ]);

      setMovements(Array.isArray(movs) ? movs : []);
      setStores(Array.isArray(sts) ? sts : []);
      setItems(Array.isArray(its) ? its : []);
    } catch (err) {
      setError(err.message || "Failed to load stock movement audit log");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Keep store filter in sync with prop if changed
  useEffect(() => {
    if (selectedStore) {
      setStoreFilter(selectedStore);
    }
  }, [selectedStore]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // Map stores and items for readable references
  const storeMap = new Map(stores.map((s) => [String(s.id), s]));
  const itemMap = new Map(items.map((i) => [String(i.id), i]));

  const enrichedMovements = movements.map((m) => {
    const st = storeMap.get(String(m.storeId));
    const it = itemMap.get(String(m.itemId));
    return {
      ...m,
      storeName: st ? st.storeName : `Store #${m.storeId}`,
      storeCode: st ? st.storeCode : `ST-${m.storeId}`,
      itemName: it ? it.itemName : `Item #${m.itemId}`,
      itemCode: it ? it.itemCode : `SKU-${m.itemId}`,
      stockUnit: it ? it.stockUnit : "units",
    };
  });

  // Filter movements
  const filteredMovements = enrichedMovements.filter((m) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      m.movementCode.toLowerCase().includes(q) ||
      m.itemName.toLowerCase().includes(q) ||
      m.storeName.toLowerCase().includes(q) ||
      (m.reason && m.reason.toLowerCase().includes(q));

    const matchesType =
      typeFilter === "ALL" || m.movementType === typeFilter;

    const matchesStore =
      storeFilter === "ALL" ||
      String(m.storeId) === String(storeFilter) ||
      m.storeCode === storeFilter;

    return matchesSearch && matchesType && matchesStore;
  });

  if (loading && !refreshing) {
    return <LoadingState message="Loading movement audit logs from database..." />;
  }

  if (error && movements.length === 0) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="alert-triangle" size={36} color={COLORS.critical} />
        <Text style={styles.errorTitle}>Failed to Connect to Database API</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <Button
          title="Retry Loading"
          variant="primary"
          size="md"
          onPress={loadData}
          style={styles.retryBtn}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={true}
    >
      {/* Header Banner */}
      <View style={[styles.headerCard, SHADOWS.sm]}>
        <View style={styles.headerTextGroup}>
          <View style={styles.tagRow}>
            <View style={styles.accentDot} />
            <Text style={styles.eyebrow}>AUDIT TRAILS & INVENTORY LOGS</Text>
            <Text style={styles.divider}>·</Text>
            <Text style={styles.location}>
              {movements.length} Persisted Transactions
            </Text>
          </View>
          <Text style={styles.title}>Stock Movement History</Text>
          <Text style={styles.subtitle}>
            Immutable ledger records for supplier receipts, daily kitchen preparation consumption, spoilage wastage, and audits.
          </Text>
        </View>

        <View style={styles.headerActionRow}>
          <Button
            title="+ New Operation"
            variant="primary"
            size="md"
            iconLeft="plus"
            onPress={() => onNavigateModule && onNavigateModule("stock-operations")}
          />
          <Pressable
            onPress={handleRefresh}
            style={({ hovered, pressed }) => [
              styles.iconBtn,
              hovered && styles.iconBtnHovered,
              pressed && styles.iconBtnPressed,
            ]}
          >
            {refreshing ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : (
              <Icon name="refresh" size={16} color={COLORS.textSecondary} />
            )}
          </Pressable>
        </View>
      </View>

      {/* Filter and Search Controls */}
      <View style={styles.filterBar}>
        <View style={styles.searchBox}>
          <Icon name="search" size={15} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by code, SKU, store, or reason..."
            placeholderTextColor={COLORS.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <Pressable onPress={() => setSearchQuery("")}>
              <Icon name="close" size={14} color={COLORS.textMuted} />
            </Pressable>
          ) : null}
        </View>

        {/* Movement Type Filter */}
        <View style={styles.typeChips}>
          {["ALL", "RECEIPT", "CONSUMPTION", "WASTAGE", "ADJUSTMENT"].map((t) => {
            const isSel = typeFilter === t;
            return (
              <Pressable
                key={t}
                onPress={() => setTypeFilter(t)}
                style={[styles.chip, isSel && styles.chipSelected]}
              >
                <Text style={[styles.chipText, isSel && styles.chipTextSelected]}>
                  {t === "ALL" ? "All Operations" : t}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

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
                <View>
                  <Text style={styles.tableCode}>{m.movementCode}</Text>
                  <Text style={styles.tableDate}>
                    {new Date(m.createdAt).toLocaleString()}
                  </Text>
                </View>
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
                    variant={
                      isPositive
                        ? "success"
                        : isWastage
                        ? "danger"
                        : "warning"
                    }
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
                <View>
                  <Text style={styles.tableItemName}>{m.itemName}</Text>
                  <Text style={styles.tableStoreName}>{m.storeName}</Text>
                </View>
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
                  <Text
                    style={[
                      styles.tableDelta,
                      {
                        color: isPositive
                          ? COLORS.successText
                          : COLORS.dangerText,
                      },
                    ]}
                  >
                    {isPositive ? `+${deltaNum}` : deltaNum} {m.stockUnit}
                  </Text>
                );
              },
            },
            {
              title: "Balance Transition",
              dataIndex: "resultingQuantity",
              flex: 1.4,
              render: (m) => (
                <Text style={styles.tableTransition}>
                  {m.previousQuantity} →{" "}
                  <Text style={{ fontWeight: "700" }}>{m.resultingQuantity}</Text>
                </Text>
              ),
            },
            {
              title: "Reason",
              dataIndex: "reason",
              flex: 1.8,
              render: (m) => (
                <Text style={styles.tableReason} numberOfLines={2}>
                  {m.reason || "No reason specified"}
                </Text>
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
              <Pressable
                onPress={() => setActiveMovement(m)}
                style={styles.mobileCard}
              >
                <View style={styles.mobileTopRow}>
                  <Text style={styles.mobileCode}>{m.movementCode}</Text>
                  <Badge
                    variant={isPositive ? "success" : "danger"}
                    size="sm"
                  >
                    {m.movementType}
                  </Badge>
                </View>

                <Text style={styles.mobileItem}>{m.itemName}</Text>
                <Text style={styles.mobileStore}>{m.storeName}</Text>

                <View style={styles.mobileDeltaRow}>
                  <Text
                    style={[
                      styles.mobileDeltaText,
                      {
                        color: isPositive
                          ? COLORS.successText
                          : COLORS.dangerText,
                      },
                    ]}
                  >
                    {isPositive ? `+${deltaNum}` : deltaNum} {m.stockUnit}
                  </Text>
                  <Text style={styles.mobileTransitionText}>
                    ({m.previousQuantity} → {m.resultingQuantity})
                  </Text>
                </View>

                {m.reason ? (
                  <Text style={styles.mobileReasonText}>Reason: {m.reason}</Text>
                ) : null}

                <Text style={styles.mobileTimeText}>
                  {new Date(m.createdAt).toLocaleString()}
                </Text>
              </Pressable>
            );
          }}
        />
      </Card>

      {/* DETAIL INSPECTOR MODAL */}
      <Modal
        visible={!!activeMovement}
        onClose={() => setActiveMovement(null)}
        title={`Audit Trail: ${activeMovement?.movementCode}`}
        subtitle="Immutable ledger transaction stored in PostgreSQL"
        primaryActionTitle="Close"
        onPrimaryAction={() => setActiveMovement(null)}
      >
        {activeMovement ? (
          <View style={styles.modalDetailGrid}>
            <View style={styles.modalDetailRow}>
              <Text style={styles.modalLabel}>Movement Code:</Text>
              <Text style={styles.modalValue}>{activeMovement.movementCode}</Text>
            </View>
            <View style={styles.modalDetailRow}>
              <Text style={styles.modalLabel}>Operation Type:</Text>
              <Text style={styles.modalValue}>{activeMovement.movementType}</Text>
            </View>
            <View style={styles.modalDetailRow}>
              <Text style={styles.modalLabel}>Inventory SKU:</Text>
              <Text style={styles.modalValue}>
                {activeMovement.itemName} ({activeMovement.itemCode})
              </Text>
            </View>
            <View style={styles.modalDetailRow}>
              <Text style={styles.modalLabel}>Kitchen / Store:</Text>
              <Text style={styles.modalValue}>
                {activeMovement.storeName} ({activeMovement.storeCode})
              </Text>
            </View>
            <View style={styles.modalDetailRow}>
              <Text style={styles.modalLabel}>Quantity Delta:</Text>
              <Text style={styles.modalValue}>
                {activeMovement.quantityDelta > 0
                  ? `+${activeMovement.quantityDelta}`
                  : activeMovement.quantityDelta}{" "}
                {activeMovement.stockUnit}
              </Text>
            </View>
            <View style={styles.modalDetailRow}>
              <Text style={styles.modalLabel}>Previous Balance:</Text>
              <Text style={styles.modalValue}>
                {activeMovement.previousQuantity} {activeMovement.stockUnit}
              </Text>
            </View>
            <View style={styles.modalDetailRow}>
              <Text style={styles.modalLabel}>Resulting Balance:</Text>
              <Text style={styles.modalValue}>
                {activeMovement.resultingQuantity} {activeMovement.stockUnit}
              </Text>
            </View>
            <View style={styles.modalDetailRow}>
              <Text style={styles.modalLabel}>Business Reason:</Text>
              <Text style={styles.modalValue}>
                {activeMovement.reason || "None"}
              </Text>
            </View>
            <View style={styles.modalDetailRow}>
              <Text style={styles.modalLabel}>Idempotency Key:</Text>
              <Text style={[styles.modalValue, { fontSize: 11 }]}>
                {activeMovement.idempotencyKey || "N/A"}
              </Text>
            </View>
            <View style={styles.modalDetailRow}>
              <Text style={styles.modalLabel}>Recorded Timestamp:</Text>
              <Text style={styles.modalValue}>
                {new Date(activeMovement.createdAt).toLocaleString()}
              </Text>
            </View>
          </View>
        ) : null}
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    padding: 24,
    paddingBottom: 48,
  },
  headerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 20,
  },
  headerTextGroup: {
    flex: 1,
    minWidth: 260,
  },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  accentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },
  eyebrow: {
    ...TYPOGRAPHY.labelSmall,
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  divider: {
    color: COLORS.textMuted,
  },
  location: {
    ...TYPOGRAPHY.labelSmall,
    color: COLORS.textSecondary,
  },
  title: {
    ...TYPOGRAPHY.h2,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    maxWidth: 620,
  },
  headerActionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtnHovered: {
    backgroundColor: COLORS.surfaceSubtle,
    borderColor: COLORS.primaryBorder,
  },
  iconBtnPressed: {
    backgroundColor: COLORS.primaryLight,
  },
  filterBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },
  searchBox: {
    flex: 1,
    minWidth: 260,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 12,
    height: 38,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    outlineWidth: 0,
  },
  typeChips: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primaryBorder,
  },
  chipText: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textSecondary,
  },
  chipTextSelected: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  tableCard: {
    padding: 0,
    overflow: "hidden",
  },
  tableCode: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textPrimary,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  tableDate: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  tableItemName: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  tableStoreName: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  tableDelta: {
    ...TYPOGRAPHY.bodyMedium,
    fontWeight: "700",
  },
  tableTransition: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textSecondary,
  },
  tableReason: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
  },
  mobileCard: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  mobileTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  mobileCode: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textPrimary,
    fontWeight: "700",
  },
  mobileItem: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  mobileStore: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  mobileDeltaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  mobileDeltaText: {
    ...TYPOGRAPHY.bodyMedium,
    fontWeight: "700",
  },
  mobileTransitionText: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
  },
  mobileReasonText: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    fontStyle: "italic",
    marginBottom: 4,
  },
  mobileTimeText: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
  },
  modalDetailGrid: {
    gap: 8,
  },
  modalDetailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  modalLabel: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  modalValue: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    fontWeight: "600",
    maxWidth: "60%",
    textAlign: "right",
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    backgroundColor: COLORS.background,
  },
  errorTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
    marginTop: 12,
    marginBottom: 6,
  },
  errorMessage: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textSecondary,
    textAlign: "center",
    maxWidth: 500,
    marginBottom: 20,
  },
  retryBtn: {
    minWidth: 160,
  },
});
