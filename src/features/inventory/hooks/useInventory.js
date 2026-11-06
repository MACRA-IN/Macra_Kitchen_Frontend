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
      logger.warn("Failed to load item details:", err.message);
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
    const totalReserved = balances.reduce((sum, b) => sum + Number(b.quantityReserved || 0), 0);
    const hasLowStock = balances.some((b) => Number(b.quantityOnHand) <= Number(b.reorderLevel));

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
