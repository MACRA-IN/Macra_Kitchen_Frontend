import { useState, useEffect, useCallback } from "react";
import { fetchStockMovements } from "../../../services/stock-history.service";
import { fetchStores } from "../../../services/stores.service";
import { fetchItems } from "../../../services/inventory.service";

export function useStockHistory({ selectedStore = "ALL" } = {}) {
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
  const [dateFilter, setDateFilter] = useState("");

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

    const matchesType = typeFilter === "ALL" || m.movementType === typeFilter;

    const matchesStore =
      storeFilter === "ALL" ||
      String(m.storeId) === String(storeFilter) ||
      m.storeCode === storeFilter;

    const movDate = m.occurredAt || m.createdAt;
    const matchesDate = !dateFilter || (movDate && String(movDate).startsWith(dateFilter));

    return matchesSearch && matchesType && matchesStore && matchesDate;
  });

  return {
    movements,
    stores,
    items,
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
  };
}
