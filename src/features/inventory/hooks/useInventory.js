import { useState, useEffect, useCallback } from "react";
import {
  fetchItems,
  fetchItem,
  createItem,
  fetchStoreInventory,
} from "../../../services/inventory.service";
import { fetchStores } from "../../../services/stores.service";
import logger from "../../../utils/logger";

export function useInventory({ selectedStore = "ALL" } = {}) {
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
  const [createMode, setCreateMode] = useState("single"); // "single" | "bulk"
  const [formName, setFormName] = useState("");
  const [formType, setFormType] = useState("INGREDIENT");
  const [formCategory, setFormCategory] = useState("");
  const [formUnit, setFormUnit] = useState("kg");
  const [formPerishable, setFormPerishable] = useState(false);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Bulk Rows State
  const createEmptyBulkRow = () => ({
    id: String(Date.now()) + Math.random().toString(36).substring(2, 6),
    itemName: "",
    itemType: "INGREDIENT",
    category: "",
    stockUnit: "kg",
    isPerishable: false,
  });
  const [bulkRows, setBulkRows] = useState([
    createEmptyBulkRow(),
    createEmptyBulkRow(),
    createEmptyBulkRow(),
  ]);

  const addBulkRow = () => {
    setBulkRows((prev) => [...prev, createEmptyBulkRow()]);
  };

  const removeBulkRow = (index) => {
    setBulkRows((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  const updateBulkRow = (index, field, value) => {
    setBulkRows((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  // Feedback Toast
  const [feedbackToast, setFeedbackToast] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const [fetchedItems, fetchedStores] = await Promise.all([fetchItems(), fetchStores()]);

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
            logger.warn(`Could not load balance for store ${st.id}:`, err.message);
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

  const openCreateModal = (mode = "single") => {
    setCreateMode(mode);
    setFormName("");
    setFormType("INGREDIENT");
    setFormCategory("");
    setFormUnit("kg");
    setFormPerishable(false);
    setFormError("");
    setBulkRows([createEmptyBulkRow(), createEmptyBulkRow(), createEmptyBulkRow()]);
    setCreateModalOpen(true);
  };

  const openDetailModal = async (itemId) => {
    setDetailModalOpen(true);
    setLoadingDetail(true);
    try {
      const data = await fetchItem(itemId);
      setDetailedItem(data);
    } catch (err) {
      logger.warn("Failed to load item details:", err.message);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleCreateSubmit = async (andAddAnother = false) => {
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

      if (andAddAnother) {
        showToast(`Item "${formName}" added. Enter next item...`);
        setFormName("");
        setFormCategory("");
        loadData();
      } else {
        setCreateModalOpen(false);
        showToast(`Item "${formName}" created in catalog successfully`);
        loadData();
      }
    } catch (err) {
      setFormError(err.message || "Failed to create inventory item");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBulkSubmit = async () => {
    const validRows = bulkRows.filter((r) => r.itemName.trim().length > 0);
    if (validRows.length === 0) {
      setFormError("Please enter at least one item name in the table.");
      return;
    }

    for (let i = 0; i < validRows.length; i++) {
      if (!validRows[i].stockUnit.trim()) {
        setFormError(
          `Row #${i + 1} ("${validRows[i].itemName}") requires a stock unit (e.g. kg, pcs).`
        );
        return;
      }
    }

    try {
      setIsSubmitting(true);
      setFormError("");

      for (const r of validRows) {
        await createItem({
          itemName: r.itemName,
          itemType: r.itemType,
          category: r.category.trim() || undefined,
          stockUnit: r.stockUnit.trim(),
          isPerishable: r.isPerishable,
        });
      }

      setCreateModalOpen(false);
      showToast(`Successfully added ${validRows.length} items to the catalog!`);
      loadData();
    } catch (err) {
      setFormError(err.message || "Failed to create inventory items in batch");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Map balances to items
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
    const totalOnHand = balances.reduce((sum, b) => sum + Number(b.quantityOnHand || 0), 0);
    const hasLowStock = balances.some((b) => Number(b.quantityOnHand) <= Number(b.reorderLevel));

    return {
      ...item,
      balances,
      hasStockRecord: balances.length > 0,
      totalOnHand,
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

    const matchesType = typeFilter === "ALL" || item.itemType === typeFilter;

    let matchesStock = true;
    if (stockStatusFilter === "LOW_STOCK") {
      matchesStock = item.isLowStock;
    } else if (stockStatusFilter === "HEALTHY") {
      matchesStock = item.hasStockRecord && !item.isLowStock;
    }

    return matchesSearch && matchesType && matchesStock;
  });

  return {
    items,
    stores,
    loading,
    refreshing,
    error,
    searchQuery,
    setSearchQuery,
    typeFilter,
    setTypeFilter,
    stockStatusFilter,
    setStockStatusFilter,
    createModalOpen,
    setCreateModalOpen,
    detailModalOpen,
    setDetailModalOpen,
    detailedItem,
    loadingDetail,
    createMode,
    setCreateMode,
    bulkRows,
    addBulkRow,
    removeBulkRow,
    updateBulkRow,
    handleBulkSubmit,
    formName,
    setFormName,
    formType,
    setFormType,
    formCategory,
    setFormCategory,
    formUnit,
    setFormUnit,
    formPerishable,
    setFormPerishable,
    formError,
    isSubmitting,
    feedbackToast,
    setFeedbackToast,
    loadData,
    handleRefresh,
    openCreateModal,
    openDetailModal,
    handleCreateSubmit,
    filteredItems,
  };
}
