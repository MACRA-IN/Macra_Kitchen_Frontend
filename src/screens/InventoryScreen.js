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
import { fetchItems, fetchItem, createItem, fetchStoreInventory } from "../services/inventory.service";
import { fetchStores } from "../services/stores.service";

export default function InventoryScreen({
  selectedStore = "ALL",
  onSelectStore,
  onNavigateModule,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 992;

  // Data
  const [items, setItems] = useState([]);
  const [stores, setStores] = useState([]);
  const [storeInventories, setStoreInventories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL"); // ALL, INGREDIENT, PACKAGING, OTHER
  const [stockStatusFilter, setStockStatusFilter] = useState("ALL"); // ALL, LOW_STOCK, HEALTHY

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailedItem, setDetailedItem] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Create Form State
  const [formName, setFormName] = useState("");
  const [formType, setFormType] = useState("INGREDIENT");
  const [formCategory, setFormCategory] = useState("");
  const [formUnit, setFormUnit] = useState("kg");
  const [formPerishable, setFormPerishable] = useState(false);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Feedback Toast
  const [feedbackToast, setFeedbackToast] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const [fetchedItems, fetchedStores] = await Promise.all([
        fetchItems(),
        fetchStores(),
      ]);

      setItems(Array.isArray(fetchedItems) ? fetchedItems : []);
      setStores(Array.isArray(fetchedStores) ? fetchedStores : []);

      // Determine which stores to load inventory for
      const isAll = !selectedStore || selectedStore === "ALL";
      const targetStores = isAll
        ? fetchedStores
        : fetchedStores.filter(
            (s) => String(s.id) === String(selectedStore) || s.storeCode === selectedStore
          );

      const allBalances = [];
      await Promise.all(
        targetStores.map(async (st) => {
          try {
            const balances = await fetchStoreInventory(st.id);
            if (Array.isArray(balances)) {
              balances.forEach((b) => {
                allBalances.push({
                  ...b,
                  storeName: st.storeName,
                  storeCode: st.storeCode,
                });
              });
            }
          } catch (err) {
            console.warn(`Could not load balance for store ${st.id}:`, err.message);
          }
        })
      );

      setStoreInventories(allBalances);
    } catch (err) {
      setError(err.message || "Failed to load inventory data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedStore]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const showToast = (message) => {
    setFeedbackToast(message);
    setTimeout(() => setFeedbackToast(null), 4000);
  };

  const openCreateModal = () => {
    setFormName("");
    setFormType("INGREDIENT");
    setFormCategory("");
    setFormUnit("kg");
    setFormPerishable(false);
    setFormError("");
    setCreateModalOpen(true);
  };

  const openDetailModal = async (itemId) => {
    setDetailModalOpen(true);
    setLoadingDetail(true);
    try {
      const data = await fetchItem(itemId);
      setDetailedItem(data);
    } catch (err) {
      console.warn("Failed to load item details:", err.message);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleCreateSubmit = async () => {
    if (!formName.trim()) {
      setFormError("Item name is required");
      return;
    }
    if (!formUnit.trim()) {
      setFormError("Stock unit (e.g. kg, ltr, pcs) is required");
      return;
    }

    try {
      setIsSubmitting(true);
      setFormError("");
      await createItem({
        itemName: formName,
        itemType: formType,
        category: formCategory || undefined,
        stockUnit: formUnit,
        isPerishable: formPerishable,
      });
      setCreateModalOpen(false);
      showToast(`Item "${formName}" created in catalog successfully`);
      loadData();
    } catch (err) {
      setFormError(err.message || "Failed to create inventory item");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Map balances to items
  // An item can have balances in multiple stores. We aggregate or show store balances.
  const balanceMap = new Map();
  storeInventories.forEach((b) => {
    const key = String(b.itemId);
    if (!balanceMap.has(key)) {
      balanceMap.set(key, []);
    }
    balanceMap.get(key).push(b);
  });

  const enrichedItems = items.map((item) => {
    const balances = balanceMap.get(String(item.id)) || [];
    const totalOnHand = balances.reduce(
      (sum, b) => sum + Number(b.quantityOnHand || 0),
      0
    );
    const totalReserved = balances.reduce(
      (sum, b) => sum + Number(b.quantityReserved || 0),
      0
    );
    const hasLowStock = balances.some(
      (b) => Number(b.quantityOnHand) <= Number(b.reorderLevel)
    );

    return {
      ...item,
      balances,
      hasStockRecord: balances.length > 0,
      totalOnHand,
      totalReserved,
      isLowStock: hasLowStock,
    };
  });

  // Filter items
  const filteredItems = enrichedItems.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      item.itemName.toLowerCase().includes(q) ||
      item.itemCode.toLowerCase().includes(q) ||
      (item.category && item.category.toLowerCase().includes(q));

    const matchesType =
      typeFilter === "ALL" || item.itemType === typeFilter;

    let matchesStock = true;
    if (stockStatusFilter === "LOW_STOCK") {
      matchesStock = item.isLowStock;
    } else if (stockStatusFilter === "HEALTHY") {
      matchesStock = item.hasStockRecord && !item.isLowStock;
    }

    return matchesSearch && matchesType && matchesStock;
  });

  if (loading && !refreshing) {
    return <LoadingState message="Loading inventory from database..." />;
  }

  if (error && items.length === 0) {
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
      {/* Toast */}
      {feedbackToast ? (
        <View style={styles.toast}>
          <Icon name="check-circle" size={15} color={COLORS.success} />
          <Text style={styles.toastText}>{feedbackToast}</Text>
          <Pressable onPress={() => setFeedbackToast(null)}>
            <Icon name="close" size={13} color={COLORS.textSecondary} />
          </Pressable>
        </View>
      ) : null}

      {/* Header Banner */}
      <View style={[styles.headerCard, SHADOWS.sm]}>
        <View style={styles.headerTextGroup}>
          <View style={styles.tagRow}>
            <View style={styles.accentDot} />
            <Text style={styles.eyebrow}>INVENTORY CATALOG & BALANCES</Text>
            <Text style={styles.divider}>·</Text>
            <Text style={styles.location}>
              {selectedStore === "ALL"
                ? "All Kitchens"
                : `Store #${selectedStore}`}
            </Text>
          </View>
          <Text style={styles.title}>Inventory Management</Text>
          <Text style={styles.subtitle}>
            Live catalog specifications, stock balances, reorder points, and unit tracking backed by PostgreSQL.
          </Text>
        </View>

        <View style={styles.headerActionRow}>
          <Button
            title="+ Add Item"
            variant="primary"
            size="md"
            iconLeft="plus"
            onPress={openCreateModal}
          />
          <Button
            title="Stock Operations"
            variant="secondary"
            size="md"
            iconLeft="repeat"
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

      {/* Search and Filter Row */}
      <View style={styles.filterBar}>
        <View style={styles.searchBox}>
          <Icon name="search" size={15} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by SKU name, code, or category..."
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

        <View style={styles.typeChips}>
          {["ALL", "INGREDIENT", "PACKAGING", "OTHER"].map((type) => {
            const isSel = typeFilter === type;
            return (
              <Pressable
                key={type}
                onPress={() => setTypeFilter(type)}
                style={[styles.chip, isSel && styles.chipSelected]}
              >
                <Text style={[styles.chipText, isSel && styles.chipTextSelected]}>
                  {type === "ALL" ? "All Types" : type}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Inventory Table */}
      <SectionHeading
        title="Inventory Items"
        subtitle={`Showing ${filteredItems.length} of ${items.length} items`}
        rightComponent={
          selectedStore !== "ALL" ? (
            <Button
              title="Clear Store Filter"
              variant="ghost"
              size="sm"
              onPress={() => onSelectStore("ALL")}
            />
          ) : null
        }
      />

      <Card style={styles.tableCard}>
        <DataTable
          columns={[
            {
              title: "SKU & Category",
              dataIndex: "itemName",
              flex: 2.2,
              render: (item) => (
                <View>
                  <Text style={styles.tableItemName}>{item.itemName}</Text>
                  <Text style={styles.tableItemSub}>
                    {item.itemCode} · {item.category || "Uncategorized"}
                  </Text>
                </View>
              ),
            },
            {
              title: "Item Type",
              dataIndex: "itemType",
              flex: 1.2,
              render: (item) => (
                <Badge
                  variant={
                    item.itemType === "INGREDIENT"
                      ? "info"
                      : item.itemType === "PACKAGING"
                      ? "neutral"
                      : "warning"
                  }
                  size="sm"
                >
                  {item.itemType}
                </Badge>
              ),
            },
            {
              title: "Perishable",
              dataIndex: "isPerishable",
              flex: 1,
              render: (item) => (
                <Badge
                  variant={item.isPerishable ? "warning" : "neutral"}
                  size="sm"
                >
                  {item.isPerishable ? "Perishable" : "Shelf-Stable"}
                </Badge>
              ),
            },
            {
              title: "On Hand",
              dataIndex: "totalOnHand",
              flex: 1.2,
              render: (item) => {
                if (!item.hasStockRecord) {
                  return (
                    <Text style={styles.noStockText}>No stock record</Text>
                  );
                }
                return (
                  <View>
                    <Text style={styles.qtyVal}>
                      {item.totalOnHand} {item.stockUnit}
                    </Text>
                    {item.totalReserved > 0 ? (
                      <Text style={styles.reservedVal}>
                        ({item.totalReserved} reserved)
                      </Text>
                    ) : null}
                  </View>
                );
              },
            },
            {
              title: "Stock Status",
              dataIndex: "isLowStock",
              flex: 1.2,
              align: "right",
              render: (item) => {
                if (!item.hasStockRecord) {
                  return (
                    <Badge variant="neutral" size="sm">
                      Unstocked
                    </Badge>
                  );
                }
                return (
                  <Badge
                    variant={item.isLowStock ? "danger" : "success"}
                    size="sm"
                  >
                    {item.isLowStock ? "Low Stock" : "Sufficient"}
                  </Badge>
                );
              },
            },
            {
              title: "Actions",
              dataIndex: "id",
              flex: 1,
              align: "right",
              render: (item) => (
                <Button
                  title="Inspect"
                  variant="ghost"
                  size="sm"
                  onPress={() => openDetailModal(item.id)}
                />
              ),
            },
          ]}
          data={filteredItems}
          emptyTitle="No inventory items found"
          emptySubtitle={
            searchQuery
              ? `No items match "${searchQuery}". Clear query to see all catalog items.`
              : "No inventory items exist in the database. Click '+ Add Item' to register an ingredient or packaging item."
          }
          renderMobileCard={(item) => (
            <View style={styles.mobileCard}>
              <View style={styles.mobileCardHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.mobileTitle}>{item.itemName}</Text>
                  <Text style={styles.mobileSubtitle}>
                    {item.itemCode} · {item.category || "General"}
                  </Text>
                </View>
                <Badge
                  variant={
                    item.isLowStock
                      ? "danger"
                      : item.hasStockRecord
                      ? "success"
                      : "neutral"
                  }
                  size="sm"
                >
                  {item.isLowStock
                    ? "Low Stock"
                    : item.hasStockRecord
                    ? "In Stock"
                    : "Unstocked"}
                </Badge>
              </View>

              <View style={styles.mobileMetaRow}>
                <Text style={styles.mobileMetaLabel}>Balance:</Text>
                <Text style={styles.mobileMetaVal}>
                  {item.hasStockRecord
                    ? `${item.totalOnHand} ${item.stockUnit}`
                    : "No stock record"}
                </Text>
              </View>

              <View style={styles.mobileActionRow}>
                <Button
                  title="View Details"
                  variant="ghost"
                  size="sm"
                  onPress={() => openDetailModal(item.id)}
                />
                <Button
                  title="Receive Stock"
                  variant="secondary"
                  size="sm"
                  onPress={() => onNavigateModule && onNavigateModule("stock-operations")}
                />
              </View>
            </View>
          )}
        />
      </Card>

      {/* CREATE ITEM MODAL */}
      <Modal
        visible={createModalOpen}
        onClose={() => !isSubmitting && setCreateModalOpen(false)}
        title="Add Inventory Item"
        subtitle="Register a new item or ingredient in the central catalog"
        primaryActionTitle={isSubmitting ? "Saving..." : "Add to Catalog"}
        onPrimaryAction={handleCreateSubmit}
        secondaryActionTitle="Cancel"
      >
        <View style={styles.modalForm}>
          {formError ? (
            <View style={styles.formErrorBox}>
              <Icon name="alert-triangle" size={14} color={COLORS.critical} />
              <Text style={styles.formErrorText}>{formError}</Text>
            </View>
          ) : null}

          <Text style={styles.inputLabel}>
            Item Name <Text style={styles.requiredStar}>*</Text>
          </Text>
          <TextInput
            style={styles.textInput}
            placeholder="e.g. Basmati Rice, Olive Oil, Meal Box"
            placeholderTextColor={COLORS.textMuted}
            value={formName}
            onChangeText={setFormName}
            editable={!isSubmitting}
          />

          <Text style={styles.inputLabel}>Item Type</Text>
          <View style={styles.typeSelector}>
            {["INGREDIENT", "PACKAGING", "OTHER"].map((t) => (
              <Pressable
                key={t}
                onPress={() => setFormType(t)}
                style={[styles.typeOption, formType === t && styles.typeOptionSelected]}
              >
                <Text
                  style={[
                    styles.typeOptionText,
                    formType === t && styles.typeOptionTextSelected,
                  ]}
                >
                  {t}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.inputLabel}>Category (Optional)</Text>
          <TextInput
            style={styles.textInput}
            placeholder="e.g. Grains, Dairy, Packaging, Spices"
            placeholderTextColor={COLORS.textMuted}
            value={formCategory}
            onChangeText={setFormCategory}
            editable={!isSubmitting}
          />

          <View style={styles.unitRow}>
            <View style={styles.unitCol}>
              <Text style={styles.inputLabel}>
                Stock Unit <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                placeholder="kg, ltr, pcs, pack"
                placeholderTextColor={COLORS.textMuted}
                value={formUnit}
                onChangeText={setFormUnit}
                editable={!isSubmitting}
              />
            </View>

            <View style={styles.unitCol}>
              <Text style={styles.inputLabel}>Perishable Good?</Text>
              <Pressable
                onPress={() => setFormPerishable(!formPerishable)}
                style={[
                  styles.toggleBtn,
                  formPerishable && styles.toggleBtnActive,
                ]}
              >
                <Icon
                  name={formPerishable ? "check" : "close"}
                  size={14}
                  color={formPerishable ? COLORS.successText : COLORS.textMuted}
                />
                <Text
                  style={[
                    styles.toggleText,
                    formPerishable && styles.toggleTextActive,
                  ]}
                >
                  {formPerishable ? "Yes (Perishable)" : "No (Shelf-stable)"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* ITEM DETAIL MODAL */}
      <Modal
        visible={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title={detailedItem ? detailedItem.itemName : "Item Details"}
        subtitle={detailedItem ? `SKU: ${detailedItem.itemCode}` : "Loading..."}
        primaryActionTitle="Close"
        onPrimaryAction={() => setDetailModalOpen(false)}
      >
        {loadingDetail ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ padding: 24 }} />
        ) : detailedItem ? (
          <View style={styles.detailBody}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Item Code:</Text>
              <Text style={styles.detailVal}>{detailedItem.itemCode}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Type:</Text>
              <Text style={styles.detailVal}>{detailedItem.itemType}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Category:</Text>
              <Text style={styles.detailVal}>{detailedItem.category || "None"}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Stock Unit:</Text>
              <Text style={styles.detailVal}>{detailedItem.stockUnit}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Perishability:</Text>
              <Text style={styles.detailVal}>
                {detailedItem.isPerishable ? "Perishable" : "Shelf-Stable"}
              </Text>
            </View>

            <Text style={styles.detailSectionTitle}>Store Stock Balances:</Text>
            {detailedItem.inventories && detailedItem.inventories.length > 0 ? (
              detailedItem.inventories.map((inv) => (
                <View key={inv.id} style={styles.subCard}>
                  <Text style={styles.subCardTitle}>Store #{inv.storeId}</Text>
                  <Text style={styles.subCardBody}>
                    On Hand: {inv.quantityOnHand} {detailedItem.stockUnit} ·
                    Reorder Level: {inv.reorderLevel} {detailedItem.stockUnit}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.noDataNote}>
                No store has logged an initial stock receipt for this item yet.
              </Text>
            )}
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
  tableItemName: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  tableItemSub: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  qtyVal: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  reservedVal: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
  },
  noStockText: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textMuted,
    fontStyle: "italic",
  },
  mobileCard: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  mobileCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  mobileTitle: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  mobileSubtitle: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  mobileMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 4,
  },
  mobileMetaLabel: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textSecondary,
  },
  mobileMetaVal: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  mobileActionRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    marginTop: 10,
  },
  modalForm: {
    gap: 12,
  },
  inputLabel: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textPrimary,
    fontWeight: "500",
  },
  requiredStar: {
    color: COLORS.critical,
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
    outlineWidth: 0,
  },
  typeSelector: {
    flexDirection: "row",
    gap: 8,
  },
  typeOption: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  typeOptionSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  typeOptionText: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textSecondary,
  },
  typeOptionTextSelected: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  unitRow: {
    flexDirection: "row",
    gap: 12,
  },
  unitCol: {
    flex: 1,
  },
  toggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 12,
    height: 38,
    backgroundColor: COLORS.surface,
  },
  toggleBtnActive: {
    backgroundColor: COLORS.warningBg,
    borderColor: COLORS.warning,
  },
  toggleText: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textSecondary,
  },
  toggleTextActive: {
    color: COLORS.warningText,
    fontWeight: "600",
  },
  formErrorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.dangerBg,
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.critical,
  },
  formErrorText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.dangerText,
    flex: 1,
  },
  detailBody: {
    gap: 8,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  detailLabel: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  detailVal: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  detailSectionTitle: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textPrimary,
    fontWeight: "600",
    marginTop: 12,
    marginBottom: 4,
  },
  subCard: {
    padding: 10,
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginTop: 4,
  },
  subCardTitle: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  subCardBody: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  noDataNote: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textMuted,
    fontStyle: "italic",
    paddingVertical: 8,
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
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.success,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
    ...SHADOWS.sm,
  },
  toastText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    flex: 1,
  },
});
