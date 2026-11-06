import { useState, useEffect, useCallback } from "react";
import {
  fetchPreparedComponents,
  fetchPreparedBatches,
  createPreparedComponent,
  createPreparedBatch,
  consumePreparedBatch,
  wastePreparedBatch,
} from "../../../services/prepared-components.service";
import { fetchRecipes } from "../../../services/recipes.service";
import { fetchStores } from "../../../services/stores.service";

export default function usePreparedComponents({ selectedStore }) {
  // Active Tab: "batches" (Active Production Batches) or "catalog" (Master Prepared Components)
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

  // Load Batches from database
  const loadBatches = useCallback(async () => {
    try {
      setBatchesLoading(true);
      setBatchesError(null);
      const res = await fetchPreparedBatches({
        storeId: selectedStore,
        status: batchStatusFilter,
      });
      setBatches(res.batches || []);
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

  useEffect(() => {
    loadBatches();
  }, [loadBatches]);

  useEffect(() => {
    loadComponents();
  }, [loadComponents]);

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
        quantityPrepared: "",
        consumeIngredients: false,
      }));
      loadBatches();
      loadComponents();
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
    } catch (err) {
      setActionError(err.message || "Failed to record batch wastage");
    } finally {
      setActionSubmitting(false);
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
    loadBatches,
    loadComponents,
    handleCreateComponentSubmit,
    handleStartBatchSubmit,
    handleConsumeSubmit,
    handleWasteSubmit,
  };
}
