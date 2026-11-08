import { useState, useEffect, useCallback, useMemo } from "react";
import {
  fetchSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from "../../../services/suppliers.service";
import logger from "../../../utils/logger";

export function useSuppliers() {
  // Data states
  const [suppliers, setSuppliers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL"); // "ALL" | "ACTIVE" | "INACTIVE"

  // Modals state
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [deleteConfirmSupplier, setDeleteConfirmSupplier] = useState(null);
  const [deletingSupplierId, setDeletingSupplierId] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    supplierName: "",
    contactName: "",
    phone: "",
    email: "",
    address: "",
    isActive: true,
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [formSuccess, setFormSuccess] = useState(null);

  // Load suppliers from live PostgreSQL DB
  const loadSuppliers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchSuppliers();
      setSuppliers(Array.isArray(data) ? data : []);
    } catch (err) {
      logger.warn("Failed to load suppliers:", err);
      setError(err.message || "Failed to connect to backend suppliers API.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSuppliers();
  }, [loadSuppliers]);

  // Filtered suppliers
  const filteredSuppliers = useMemo(() => {
    return suppliers.filter((s) => {
      // Status filter
      if (statusFilter === "ACTIVE" && !s.isActive) return false;
      if (statusFilter === "INACTIVE" && s.isActive) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = s.supplierName?.toLowerCase().includes(q);
        const matchesCode = s.supplierCode?.toLowerCase().includes(q);
        const matchesContact = s.contactName?.toLowerCase().includes(q);
        const matchesPhone = s.phone?.toLowerCase().includes(q);
        const matchesEmail = s.email?.toLowerCase().includes(q);
        const matchesAddress = s.address?.toLowerCase().includes(q);
        if (
          !matchesName &&
          !matchesCode &&
          !matchesContact &&
          !matchesPhone &&
          !matchesEmail &&
          !matchesAddress
        ) {
          return false;
        }
      }

      return true;
    });
  }, [suppliers, statusFilter, searchQuery]);

  // Metrics
  const totalSuppliersCount = suppliers.length;
  const activeSuppliersCount = suppliers.filter((s) => s.isActive).length;
  const withEmailCount = suppliers.filter((s) => s.email).length;
  const withPhoneCount = suppliers.filter((s) => s.phone).length;

  // Open Create Modal
  const handleOpenCreate = () => {
    setFormData({
      supplierName: "",
      contactName: "",
      phone: "",
      email: "",
      address: "",
      isActive: true,
    });
    setFormError(null);
    setFormSuccess(null);
    setCreateModalVisible(true);
  };

  // Submit Create Supplier
  const handleCreateSupplier = async () => {
    if (!formData.supplierName.trim()) {
      setFormError("Supplier business name is required.");
      return;
    }
    if (formData.phone && formData.phone.trim()) {
      const cleanPhone = formData.phone.trim().replace(/[^0-9]/g, "");
      if (cleanPhone.length !== 10) {
        setFormError("Mobile number must be exactly 10 digits.");
        return;
      }
    }
    if (formData.email && formData.email.trim()) {
      const cleanEmail = formData.email.trim();
      if (!cleanEmail.includes("@") || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setFormError(
          "Email address must contain '@' and a valid domain (e.g. orders@freshfarm.in)."
        );
        return;
      }
    }

    setFormSubmitting(true);
    setFormError(null);
    try {
      await createSupplier(formData);
      setFormSuccess("Supplier created successfully!");
      setTimeout(() => {
        setCreateModalVisible(false);
        setFormSuccess(null);
        loadSuppliers();
      }, 700);
    } catch (err) {
      setFormError(err.message || "Failed to create supplier.");
    } finally {
      setFormSubmitting(false);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (sup) => {
    setSelectedSupplier(sup);
    setFormData({
      supplierName: sup.supplierName || "",
      contactName: sup.contactName || "",
      phone: sup.phone || "",
      email: sup.email || "",
      address: sup.address || "",
      isActive: sup.isActive ?? true,
    });
    setFormError(null);
    setFormSuccess(null);
    setEditModalVisible(true);
  };

  // Submit Edit Supplier
  const handleUpdateSupplier = async () => {
    if (!selectedSupplier) return;
    if (!formData.supplierName.trim()) {
      setFormError("Supplier business name is required.");
      return;
    }
    if (formData.phone && formData.phone.trim()) {
      const cleanPhone = formData.phone.trim().replace(/[^0-9]/g, "");
      if (cleanPhone.length !== 10) {
        setFormError("Mobile number must be exactly 10 digits.");
        return;
      }
    }
    if (formData.email && formData.email.trim()) {
      const cleanEmail = formData.email.trim();
      if (!cleanEmail.includes("@") || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setFormError(
          "Email address must contain '@' and a valid domain (e.g. orders@freshfarm.in)."
        );
        return;
      }
    }

    setFormSubmitting(true);
    setFormError(null);
    try {
      await updateSupplier(selectedSupplier.id, formData);
      setFormSuccess("Supplier updated successfully!");
      setTimeout(() => {
        setEditModalVisible(false);
        setFormSuccess(null);
        loadSuppliers();
      }, 700);
    } catch (err) {
      setFormError(err.message || "Failed to update supplier.");
    } finally {
      setFormSubmitting(false);
    }
  };

  // Open Detail Modal
  const handleOpenDetail = (sup) => {
    setSelectedSupplier(sup);
    setDetailModalVisible(true);
  };

  // Submit Delete Supplier
  const handleDeleteSupplier = async (supplierId) => {
    const targetId = supplierId || (deleteConfirmSupplier ? deleteConfirmSupplier.id : null);
    if (!targetId) return;

    setDeletingSupplierId(targetId);
    setFormError(null);
    try {
      await deleteSupplier(targetId);
      setDeleteConfirmSupplier(null);
      await loadSuppliers();
    } catch (err) {
      setFormError(err.message || "Failed to delete supplier.");
    } finally {
      setDeletingSupplierId(null);
    }
  };

  return {
    suppliers,
    isLoading,
    error,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    createModalVisible,
    setCreateModalVisible,
    editModalVisible,
    setEditModalVisible,
    detailModalVisible,
    setDetailModalVisible,
    deleteConfirmSupplier,
    setDeleteConfirmSupplier,
    deletingSupplierId,
    selectedSupplier,
    formData,
    setFormData,
    formSubmitting,
    formError,
    formSuccess,
    loadSuppliers,
    filteredSuppliers,
    totalSuppliersCount,
    activeSuppliersCount,
    withEmailCount,
    withPhoneCount,
    handleOpenCreate,
    handleCreateSupplier,
    handleOpenEdit,
    handleUpdateSupplier,
    handleOpenDetail,
    handleDeleteSupplier,
  };
}
