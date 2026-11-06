import { useState, useEffect, useCallback } from "react";
import { COLORS } from "../../../theme/colors";
import { fetchStores } from "../../../services/stores.service";
import { fetchItems, fetchStoreInventory } from "../../../services/inventory.service";
import { fetchStaff } from "../../../services/catalog.service";
import {
  recordReceipt,
  recordConsumption,
  recordWastage,
  recordAdjustment,
} from "../../../services/stock-operations.service";

export const OPERATIONS = [
  {
    type: "RECEIPT",
    title: "Receive Stock",
    desc: "Log physical delivery from supplier or central commissary",
    icon: "truck",
    badgeVariant: "info",
    color: COLORS.primary,
    bgColor: COLORS.primaryLight,
  },
  {
    type: "CONSUMPTION",
    title: "Record Consumption",
    desc: "Deduct ingredients and items consumed in recipe preparation",
    icon: "clipboard",
    badgeVariant: "warning",
    color: "#2563EB",
    bgColor: "#EFF6FF",
  },
  {
    type: "WASTAGE",
    title: "Log Wastage",
    desc: "Deduct spoiled, expired, dropped, or damaged kitchen stock",
    icon: "trash",
    badgeVariant: "danger",
    color: COLORS.critical,
    bgColor: COLORS.dangerBg,
  },
  {
    type: "ADJUSTMENT",
    title: "Stock Adjustment",
    desc: "Reconcile discrepancies discovered during physical audit count",
    icon: "repeat",
    badgeVariant: "warning",
    color: COLORS.warningText,
    bgColor: COLORS.warningBg,
  },
];

export function useStockOperations({
  selectedStore = "ALL",
  initialOperation = "RECEIPT",
  currentStaff,
}) {
  // Active operation tab
  const [activeType, setActiveType] = useState(initialOperation || "RECEIPT");

  // Keep activeType in sync if initialOperation changes (e.g. from Quick Actions)
  useEffect(() => {
    if (initialOperation) {
      setActiveType(initialOperation);
      setFormError("");
      setSuccessResult(null);
    }
  }, [initialOperation]);

  // Reference data
  const [stores, setStores] = useState([]);
  const [items, setItems] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loadingRefs, setLoadingRefs] = useState(true);
  const [refError, setRefError] = useState(null);

  // Form fields
  const [formStoreId, setFormStoreId] = useState("");
  const [formItemId, setFormItemId] = useState("");
  const [formQuantity, setFormQuantity] = useState("");
  const [formReason, setFormReason] = useState("");
  const [formStaffId, setFormStaffId] = useState("");

  // Live item balance check
  const [currentBalance, setCurrentBalance] = useState(null);
  const [checkingBalance, setCheckingBalance] = useState(false);

  // Submissions
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successResult, setSuccessResult] = useState(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  const loadReferenceData = useCallback(async () => {
    try {
      setRefError(null);
      const [st, it, stf] = await Promise.all([
        fetchStores(),
        fetchItems(),
        fetchStaff().catch(() => []),
      ]);
      const validStores = Array.isArray(st) ? st : [];
      const validItems = Array.isArray(it) ? it : [];
      const validStaff = Array.isArray(stf) ? stf : [];

      setStores(validStores);
      setItems(validItems);
      setStaffList(validStaff);

      // Default store selection
      if (validStores.length > 0) {
        if (
          selectedStore !== "ALL" &&
          validStores.some((s) => String(s.id) === String(selectedStore))
        ) {
          setFormStoreId(String(selectedStore));
        } else {
          setFormStoreId(String(validStores[0].id));
        }
      }
      if (validItems.length > 0) {
        setFormItemId(String(validItems[0].id));
      }
      if (validStaff.length > 0) {
        if (currentStaff?.id && validStaff.some((s) => String(s.id) === String(currentStaff.id))) {
          setFormStaffId(String(currentStaff.id));
        } else {
          setFormStaffId(String(validStaff[0].id));
        }
      }
    } catch (err) {
      setRefError(err.message || "Failed to load reference data from backend");
    } finally {
      setLoadingRefs(false);
    }
  }, [selectedStore, currentStaff]);

  useEffect(() => {
    loadReferenceData();
  }, [loadReferenceData]);

  // Synchronize store selection when selectedStore changes in header filter
  useEffect(() => {
    if (selectedStore !== "ALL" && stores.some((s) => String(s.id) === String(selectedStore))) {
      setFormStoreId(String(selectedStore));
    }
  }, [selectedStore, stores]);

  // Check store balance when store or item changes
  useEffect(() => {
    if (!formStoreId || !formItemId) {
      setCurrentBalance(null);
      return;
    }

    let isMounted = true;
    setCheckingBalance(true);

    fetchStoreInventory(formStoreId)
      .then((inv) => {
        if (!isMounted) return;
        const match = Array.isArray(inv)
          ? inv.find((i) => String(i.itemId) === String(formItemId))
          : null;
        setCurrentBalance(match ? Number(match.quantityOnHand) : 0);
      })
      .catch(() => {
        if (isMounted) setCurrentBalance(null);
      })
      .finally(() => {
        if (isMounted) setCheckingBalance(false);
      });

    return () => {
      isMounted = false;
    };
  }, [formStoreId, formItemId]);

  const selectedItem = items.find((i) => String(i.id) === String(formItemId));
  const selectedStoreObj = stores.find((s) => String(s.id) === String(formStoreId));

  const validateAndProceed = () => {
    if (!formStoreId) {
      setFormError("Please select a target store");
      return;
    }
    if (!formItemId) {
      setFormError("Please select an inventory item");
      return;
    }
    const qty = Number(formQuantity);
    if (!formQuantity || isNaN(qty) || qty <= 0) {
      setFormError("Quantity must be a positive number greater than 0");
      return;
    }
    if (!formReason.trim()) {
      setFormError("A business reason is required for audit tracking");
      return;
    }

    setFormError("");

    // Consequential operations check
    if (activeType === "WASTAGE" || activeType === "ADJUSTMENT") {
      setConfirmModalOpen(true);
    } else {
      executeOperation();
    }
  };

  const executeOperation = async () => {
    setConfirmModalOpen(false);
    setIsSubmitting(true);
    setFormError("");
    setSuccessResult(null);

    const payload = {
      storeId: formStoreId,
      itemId: formItemId,
      quantity: Number(formQuantity),
      reason: formReason.trim(),
      ...(formStaffId ? { staffId: formStaffId } : {}),
    };

    try {
      let result;
      switch (activeType) {
        case "RECEIPT":
          result = await recordReceipt(payload);
          break;
        case "CONSUMPTION":
          result = await recordConsumption(payload);
          break;
        case "WASTAGE":
          result = await recordWastage(payload);
          break;
        case "ADJUSTMENT":
          result = await recordAdjustment(payload);
          break;
        default:
          throw new Error("Invalid operation type");
      }

      setSuccessResult(result);
      setFormQuantity("");
      setFormReason("");

      // Refresh balance
      if (formStoreId && formItemId) {
        const inv = await fetchStoreInventory(formStoreId);
        const match = Array.isArray(inv)
          ? inv.find((i) => String(i.itemId) === String(formItemId))
          : null;
        setCurrentBalance(match ? Number(match.quantityOnHand) : 0);
      }
    } catch (err) {
      setFormError(err.message || "Operation failed to persist to database");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormQuantity("");
    setFormReason("");
    setFormError("");
    setSuccessResult(null);
  };

  return {
    activeType,
    setActiveType,
    stores,
    items,
    staffList,
    loadingRefs,
    refError,
    formStoreId,
    setFormStoreId,
    formItemId,
    setFormItemId,
    formQuantity,
    setFormQuantity,
    formReason,
    setFormReason,
    formStaffId,
    setFormStaffId,
    currentBalance,
    checkingBalance,
    isSubmitting,
    formError,
    setFormError,
    successResult,
    setSuccessResult,
    confirmModalOpen,
    setConfirmModalOpen,
    selectedItem,
    selectedStoreObj,
    loadReferenceData,
    validateAndProceed,
    executeOperation,
    resetForm,
  };
}
