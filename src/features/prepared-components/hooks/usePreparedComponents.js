import { useState, useEffect, useCallback } from "react";
import {
  fetchPreparedComponents,
  fetchPreparedBatches,
  createPreparedComponent,
  createPreparedBatch,
  consumePreparedBatch,
  wastePreparedBatch,
  getPreparedBatch,
  updatePreparedBatch,
  deletePreparedBatch,
  fetchPrepHistory,
} from "../../../services/prepared-components.service";
import { fetchRecipes } from "../../../services/recipes.service";
import { fetchStores } from "../../../services/stores.service";

export default function usePreparedComponents({ selectedStore }) {
  // Active Tab: "batches" (Active Production Batches), "catalog" (Master Prepared Components), or "history" (Prep History)
  const [activeTab, setActiveTab] = useState("batches");

  // Batches state
  const [batchesLoading, setBatchesLoading] = useState(true);
  const [batches, setBatches] = useState([]);
  const [batchStatusFilter, setBatchStatusFilter] = useState("ALL");
  const [batchesError, setBatchesError] = useState(null);

  // Components state
  const [componentsLoading, setComponentsLoading] = useState(true);
  const [components, setComponents] = useState([]);
  const [componentSearch, setComponentSearch] = useState("");
  const [componentsError, setComponentsError] = useState(null);

  // History state
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyList, setHistoryList] = useState([]);
  const [historyTotal, setHistoryTotal] = useState(0);
  const [historyActionFilter, setHistoryActionFilter] = useState("ALL");
  const [historyStoreFilter, setHistoryStoreFilter] = useState(selectedStore || "ALL");
  const [historyError, setHistoryError] = useState(null);

  // Available metadata for dropdowns
  const [stores, setStores] = useState([]);
  const [recipes, setRecipes] = useState([]);

  // ================= MODALS STATE =================
  // 1. Create Prepared Component Modal
  const [newCompModalOpen, setNewCompModalOpen] = useState(false);
  const [compForm, setCompForm] = useState({ componentName: "", stockUnit: "kg", isActive: true });
  const [compSubmitting, setCompSubmitting] = useState(false);
  const [compError, setCompError] = useState(null);

  // 2. Start Preparation Batch Modal
  const [startBatchModalOpen, setStartBatchModalOpen] = useState(false);
  const [batchForm, setBatchForm] = useState({
    batchName: "",
    componentId: "",
    storeId: "",
    quantityPrepared: "",
    hoursValid: "48",
    recipeId: "",
    consumeIngredients: false,
  });
  const [batchSubmitting, setBatchSubmitting] = useState(false);
  const [batchError, setBatchError] = useState(null);

  // 3. Consume Usage Modal
  const [consumeModalOpen, setConsumeModalOpen] = useState(false);
  const [activeBatchAction, setActiveBatchAction] = useState(null);
  const [usageQty, setUsageQty] = useState("");
  const [usageReason, setUsageReason] = useState("");
  const [actionSubmitting, setActionSubmitting] = useState(false);
  const [actionError, setActionError] = useState(null);

  // 4. Waste Modal
  const [wasteModalOpen, setWasteModalOpen] = useState(false);

  // 5. View Batch Modal
  const [viewBatchModalOpen, setViewBatchModalOpen] = useState(false);
  const [viewingBatch, setViewingBatch] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);

  // 6. Edit Batch Modal
  const [editBatchModalOpen, setEditBatchModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [editBatchForm, setEditBatchForm] = useState({
    quantityRemaining: "",
    quantityPrepared: "",
    useByAt: "",
    batchStatus: "ACTIVE",
    notes: "",
  });
  const [editBatchSubmitting, setEditBatchSubmitting] = useState(false);
  const [editBatchError, setEditBatchError] = useState(null);

  // 7. Delete Batch Modal
  const [deleteBatchModalOpen, setDeleteBatchModalOpen] = useState(false);
  const [deletingBatch, setDeletingBatch] = useState(null);
  const [deleteReason, setDeleteReason] = useState("");
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  // Load Dark Stores
  useEffect(() => {
    fetchStores()
      .then((data) => {
        if (Array.isArray(data)) {
          setStores(data);
          if (data.length > 0 && !batchForm.storeId) {
            setBatchForm((p) => ({ ...p, storeId: data[0].id }));
          }
        }
      })
      .catch((err) => console.warn("Failed to load stores:", err.message));
  }, []);

  // Load Recipes for batch formulation link
  useEffect(() => {
    fetchRecipes({ status: "ACTIVE" })
      .then((res) => {
        if (Array.isArray(res.recipes)) setRecipes(res.recipes);
      })
      .catch((err) => console.warn("Failed to load recipes:", err.message));
  }, []);

  // Sync store filter from props if changed
  useEffect(() => {
    if (selectedStore) {
      setHistoryStoreFilter(selectedStore);
    }
  }, [selectedStore]);

  // Load Batches from database
  const loadBatches = useCallback(async () => {
    try {
      setBatchesLoading(true);
      setBatchesError(null);
      const res = await fetchPreparedBatches({
        storeId: selectedStore,
        status: batchStatusFilter,
      });
      const rawBatches = res.batches || [];
      const uniqueBatches = rawBatches.filter(
        (b, idx, arr) => arr.findIndex((x) => String(x.id) === String(b.id)) === idx
      );
      setBatches(uniqueBatches);
    } catch (err) {
      console.warn("Failed to load prepared batches:", err.message);
      setBatchesError(err.message || "Failed to load production batches");
    } finally {
      setBatchesLoading(false);
    }
  }, [selectedStore, batchStatusFilter]);

  // Load Components from database
  const loadComponents = useCallback(async () => {
    try {
      setComponentsLoading(true);
      setComponentsError(null);
      const data = await fetchPreparedComponents({ search: componentSearch });
      setComponents(data || []);
      if (data.length > 0 && !batchForm.componentId) {
        setBatchForm((p) => ({ ...p, componentId: data[0].id }));
      }
    } catch (err) {
      console.warn("Failed to load prepared components:", err.message);
      setComponentsError(err.message || "Failed to load prepared components");
    } finally {
      setComponentsLoading(false);
    }
  }, [componentSearch]);

  // Load Prep History
  const loadHistory = useCallback(async () => {
    try {
      setHistoryLoading(true);
      setHistoryError(null);
      const storeParam = historyStoreFilter !== "ALL" ? historyStoreFilter : selectedStore;
      const res = await fetchPrepHistory({
        storeId: storeParam,
        actionType: historyActionFilter,
      });
      const rawHistory = res.history || [];
      const uniqueHistory = rawHistory.filter(
        (h, idx, arr) => arr.findIndex((x) => String(x.id) === String(h.id)) === idx
      );
      setHistoryList(uniqueHistory);
      setHistoryTotal(res.total || 0);
    } catch (err) {
      console.warn("Failed to load prep history:", err.message);
      setHistoryError(err.message || "Failed to load prep history");
    } finally {
      setHistoryLoading(false);
    }
  }, [selectedStore, historyStoreFilter, historyActionFilter]);

  useEffect(() => {
    loadBatches();
  }, [loadBatches]);

  useEffect(() => {
    loadComponents();
  }, [loadComponents]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Handle Create Component
  const handleCreateComponentSubmit = async () => {
    setCompError(null);
    if (!compForm.componentName.trim()) {
      setCompError("Please enter a component name.");
      return;
    }
    if (!compForm.stockUnit.trim()) {
      setCompError("Please specify a stock unit.");
      return;
    }

    try {
      setCompSubmitting(true);
      await createPreparedComponent({
        componentName: compForm.componentName.trim(),
        stockUnit: compForm.stockUnit.trim(),
        isActive: compForm.isActive,
      });
      setNewCompModalOpen(false);
      setCompForm({ componentName: "", stockUnit: "kg", isActive: true });
      loadComponents();
    } catch (err) {
      setCompError(err.message || "Failed to create prepared component");
    } finally {
      setCompSubmitting(false);
    }
  };

  // Handle Start Batch
  const handleStartBatchSubmit = async () => {
    setBatchError(null);
    if (!batchForm.componentId) {
      setBatchError("Please select a prepared component.");
      return;
    }
    if (!batchForm.storeId) {
      setBatchError("Please select a destination kitchen / dark store.");
      return;
    }
    if (!batchForm.quantityPrepared || Number(batchForm.quantityPrepared) <= 0) {
      setBatchError("Please specify a valid quantity to prepare (> 0).");
      return;
    }

    let useByAt = null;
    const hours = Number(batchForm.hoursValid);
    if (hours > 0) {
      const d = new Date();
      d.setHours(d.getHours() + hours);
      useByAt = d.toISOString();
    }

    try {
      setBatchSubmitting(true);
      await createPreparedBatch({
        batchName: batchForm.batchName?.trim() || undefined,
        componentId: batchForm.componentId,
        storeId: batchForm.storeId,
        quantityPrepared: Number(batchForm.quantityPrepared),
        useByAt,
        recipeId: batchForm.recipeId || undefined,
        consumeIngredients: batchForm.consumeIngredients,
      });

      setStartBatchModalOpen(false);
      setBatchForm((p) => ({
        ...p,
        batchName: "",
        quantityPrepared: "",
        consumeIngredients: false,
      }));
      loadBatches();
      loadComponents();
      loadHistory();
    } catch (err) {
      setBatchError(err.message || "Failed to create production batch");
    } finally {
      setBatchSubmitting(false);
    }
  };

  // Handle Consume Batch Usage
  const handleConsumeSubmit = async () => {
    setActionError(null);
    const qty = Number(usageQty);
    if (!qty || qty <= 0) {
      setActionError("Please enter a valid consumed quantity.");
      return;
    }

    try {
      setActionSubmitting(true);
      await consumePreparedBatch(activeBatchAction.id, {
        quantity: qty,
        reason: usageReason.trim() || "Used in kitchen service operations",
      });
      setConsumeModalOpen(false);
      setUsageQty("");
      setUsageReason("");
      setActiveBatchAction(null);
      loadBatches();
      loadComponents();
      loadHistory();
    } catch (err) {
      setActionError(err.message || "Failed to record batch consumption");
    } finally {
      setActionSubmitting(false);
    }
  };

  // Handle Waste Batch
  const handleWasteSubmit = async () => {
    setActionError(null);
    const qty = Number(usageQty);
    if (!qty || qty <= 0) {
      setActionError("Please enter a valid wasted quantity.");
      return;
    }

    try {
      setActionSubmitting(true);
      await wastePreparedBatch(activeBatchAction.id, {
        quantity: qty,
        reason: usageReason.trim() || "Spoilage / quality failure logged",
      });
      setWasteModalOpen(false);
      setUsageQty("");
      setUsageReason("");
      setActiveBatchAction(null);
      loadBatches();
      loadComponents();
      loadHistory();
    } catch (err) {
      setActionError(err.message || "Failed to record batch wastage");
    } finally {
      setActionSubmitting(false);
    }
  };

  // Open View Modal
  const handleOpenViewBatch = async (batch) => {
    setViewViewingBatchSafe(batch);
    setViewBatchModalOpen(true);
    try {
      setViewLoading(true);
      const full = await getPreparedBatch(batch.id);
      if (full) setViewingBatch(full);
    } catch (err) {
      console.warn("Failed to fetch full batch details:", err.message);
    } finally {
      setViewLoading(false);
    }
  };

  const setViewViewingBatchSafe = (b) => {
    setViewingBatch(b);
  };

  // Open Edit Modal
  const handleOpenEditBatch = (batch) => {
    setEditingBatch(batch);
    setEditBatchForm({
      batchName: batch.batchName || "",
      quantityRemaining: String(batch.quantityRemaining || ""),
      quantityPrepared: String(batch.quantityPrepared || ""),
      useByAt: batch.useByAt ? new Date(batch.useByAt).toISOString().slice(0, 16) : "",
      batchStatus: batch.batchStatus || "ACTIVE",
      notes: "",
    });
    setEditBatchError(null);
    setEditBatchModalOpen(true);
  };

  // Handle Update Batch
  const handleUpdateBatchSubmit = async () => {
    setEditBatchError(null);
    if (!editingBatch) return;

    if (
      editBatchForm.quantityRemaining === "" ||
      isNaN(Number(editBatchForm.quantityRemaining)) ||
      Number(editBatchForm.quantityRemaining) < 0
    ) {
      setEditBatchError("Please enter a valid non-negative remaining quantity.");
      return;
    }

    try {
      setEditBatchSubmitting(true);
      await updatePreparedBatch(editingBatch.id, {
        batchName: editBatchForm.batchName ? editBatchForm.batchName.trim() : null,
        quantityRemaining: Number(editBatchForm.quantityRemaining),
        quantityPrepared: editBatchForm.quantityPrepared
          ? Number(editBatchForm.quantityPrepared)
          : undefined,
        useByAt: editBatchForm.useByAt ? new Date(editBatchForm.useByAt).toISOString() : null,
        batchStatus: editBatchForm.batchStatus,
        notes: editBatchForm.notes?.trim() || "Batch parameters updated",
      });
      setEditBatchModalOpen(false);
      setEditingBatch(null);
      loadBatches();
      loadComponents();
      loadHistory();
    } catch (err) {
      setEditBatchError(err.message || "Failed to update batch");
    } finally {
      setEditBatchSubmitting(false);
    }
  };

  // Open Delete Modal
  const handleOpenDeleteBatch = (batch) => {
    setDeletingBatch(batch);
    setDeleteReason("");
    setDeleteError(null);
    setDeleteBatchModalOpen(true);
  };

  // Handle Delete Batch
  const handleDeleteBatchSubmit = async () => {
    setDeleteError(null);
    if (!deletingBatch) return;

    try {
      setDeleteSubmitting(true);
      await deletePreparedBatch(deletingBatch.id, {
        reason: deleteReason?.trim() || `Batch ${deletingBatch.batchCode} deleted`,
      });
      setDeleteBatchModalOpen(false);
      setDeletingBatch(null);
      setDeleteReason("");
      loadBatches();
      loadComponents();
      loadHistory();
    } catch (err) {
      setDeleteError(err.message || "Failed to delete batch");
    } finally {
      setDeleteSubmitting(false);
    }
  };

  return {
    activeTab,
    setActiveTab,
    batchesLoading,
    batches,
    batchStatusFilter,
    setBatchStatusFilter,
    batchesError,
    componentsLoading,
    components,
    componentSearch,
    setComponentSearch,
    componentsError,
    historyLoading,
    historyList,
    historyTotal,
    historyActionFilter,
    setHistoryActionFilter,
    historyStoreFilter,
    setHistoryStoreFilter,
    historyError,
    stores,
    recipes,
    newCompModalOpen,
    setNewCompModalOpen,
    compForm,
    setCompForm,
    compSubmitting,
    compError,
    setCompError,
    startBatchModalOpen,
    setStartBatchModalOpen,
    batchForm,
    setBatchForm,
    batchSubmitting,
    batchError,
    setBatchError,
    consumeModalOpen,
    setConsumeModalOpen,
    activeBatchAction,
    setActiveBatchAction,
    usageQty,
    setUsageQty,
    usageReason,
    setUsageReason,
    actionSubmitting,
    actionError,
    setActionError,
    wasteModalOpen,
    setWasteModalOpen,
    viewBatchModalOpen,
    setViewBatchModalOpen,
    viewingBatch,
    viewLoading,
    handleOpenViewBatch,
    editBatchModalOpen,
    setEditBatchModalOpen,
    editingBatch,
    editBatchForm,
    setEditBatchForm,
    editBatchSubmitting,
    editBatchError,
    setEditBatchError,
    handleOpenEditBatch,
    handleUpdateBatchSubmit,
    deleteBatchModalOpen,
    setDeleteBatchModalOpen,
    deletingBatch,
    deleteReason,
    setDeleteReason,
    deleteSubmitting,
    deleteError,
    setDeleteError,
    handleOpenDeleteBatch,
    handleDeleteBatchSubmit,
    loadBatches,
    loadComponents,
    loadHistory,
    handleCreateComponentSubmit,
    handleStartBatchSubmit,
    handleConsumeSubmit,
    handleWasteSubmit,
  };
}
