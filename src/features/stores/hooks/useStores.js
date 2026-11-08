import { useState, useEffect, useCallback } from "react";
import { fetchStores, createStore, updateStore } from "../../../services/stores.service";

export function useStores() {
  // Data state
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL, ACTIVE, INACTIVE

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [activeStore, setActiveStore] = useState(null);

  // Form State
  const [formName, setFormName] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formLat, setFormLat] = useState("");
  const [formLng, setFormLng] = useState("");
  const [formIsActive, setFormIsActive] = useState(true);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Feedback toast
  const [feedbackToast, setFeedbackToast] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchStores();
      setStores(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load dark stores from API");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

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
    setFormAddress("");
    setFormLat("");
    setFormLng("");
    setFormError("");
    setCreateModalOpen(true);
  };

  const openEditModal = (store) => {
    setActiveStore(store);
    setFormName(store.storeName || "");
    setFormAddress(store.address || "");
    setFormLat(store.latitude != null ? String(store.latitude) : "");
    setFormLng(store.longitude != null ? String(store.longitude) : "");
    setFormIsActive(store.isActive !== false);
    setFormError("");
    setEditModalOpen(true);
  };

  const openDetailModal = (store) => {
    setActiveStore(store);
    setDetailModalOpen(true);
  };

  const handleCreateSubmit = async () => {
    if (!formName.trim()) {
      setFormError("Store name is required");
      return;
    }
    if (!formAddress.trim()) {
      setFormError("Address is required");
      return;
    }

    try {
      setIsSubmitting(true);
      setFormError("");
      await createStore({
        storeName: formName,
        address: formAddress,
        latitude: formLat ? Number(formLat) : undefined,
        longitude: formLng ? Number(formLng) : undefined,
      });
      setCreateModalOpen(false);
      showToast(`Dark store "${formName}" created successfully`);
      loadData();
    } catch (err) {
      setFormError(err.message || "Failed to create store");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async () => {
    if (!activeStore) return;
    if (!formName.trim()) {
      setFormError("Store name is required");
      return;
    }
    if (!formAddress.trim()) {
      setFormError("Address is required");
      return;
    }

    try {
      setIsSubmitting(true);
      setFormError("");
      await updateStore(activeStore.id, {
        storeName: formName,
        address: formAddress,
        latitude: formLat ? Number(formLat) : undefined,
        longitude: formLng ? Number(formLng) : undefined,
        isActive: formIsActive,
      });
      setEditModalOpen(false);
      showToast(`Dark store "${formName}" updated successfully`);
      loadData();
    } catch (err) {
      setFormError(err.message || "Failed to update store");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filtered stores
  const filteredStores = stores.filter((s) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      s.storeName.toLowerCase().includes(q) ||
      s.storeCode.toLowerCase().includes(q) ||
      s.address.toLowerCase().includes(q);

    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && s.isActive) ||
      (statusFilter === "INACTIVE" && !s.isActive);

    return matchesSearch && matchesStatus;
  });

  return {
    stores,
    loading,
    error,
    refreshing,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    createModalOpen,
    setCreateModalOpen,
    editModalOpen,
    setEditModalOpen,
    detailModalOpen,
    setDetailModalOpen,
    activeStore,
    formName,
    setFormName,
    formAddress,
    setFormAddress,
    formLat,
    setFormLat,
    formLng,
    setFormLng,
    formIsActive,
    setFormIsActive,
    formError,
    isSubmitting,
    feedbackToast,
    setFeedbackToast,
    loadData,
    handleRefresh,
    openCreateModal,
    openEditModal,
    openDetailModal,
    handleCreateSubmit,
    handleEditSubmit,
    filteredStores,
  };
}
