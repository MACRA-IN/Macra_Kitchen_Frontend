import { useState, useEffect, useCallback } from "react";
import { fetchIssues, reportIssue, updateIssue } from "../../../services/kitchen-issues.service";
import { fetchStores } from "../../../services/stores.service";
import { fetchItems as fetchInventoryItems } from "../../../services/inventory.service";
import { getCurrentStaff } from "../../../services/api-client";

export default function useKitchenIssues({ selectedStore }) {
  // Data states
  const [loading, setLoading] = useState(true);
  const [issues, setIssues] = useState([]);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");

  // Metadata for dropdowns
  const [stores, setStores] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);

  // Report Issue Modal
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reportForm, setReportForm] = useState({
    storeId: "",
    itemId: "",
    issueType: "SHORTAGE",
    description: "",
  });
  const [formError, setFormError] = useState(null);

  // Issue Details / Resolution Modal
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [resolutionStatus, setResolutionStatus] = useState("RESOLVED");
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [resolving, setResolving] = useState(false);
  const [resolveError, setResolveError] = useState(null);

  // Helper to extract storeId whether selectedStore is a string, object, or 'ALL'
  const getStoreId = (st) => {
    if (!st || st === "ALL") return null;
    if (typeof st === "object" && st.id) return String(st.id);
    return String(st);
  };

  // Load stores & items metadata once
  useEffect(() => {
    async function loadMeta() {
      try {
        const [storesList, itemsList] = await Promise.all([
          fetchStores().catch(() => []),
          fetchInventoryItems().catch(() => []),
        ]);
        setStores(storesList);
        setInventoryItems(itemsList);
        const initialStore =
          getStoreId(selectedStore) || (storesList.length > 0 ? String(storesList[0].id) : "");
        if (initialStore && !reportForm.storeId) {
          setReportForm((prev) => ({ ...prev, storeId: initialStore }));
        }
      } catch (e) {
        console.warn("Failed to load metadata:", e);
      }
    }
    loadMeta();
  }, [selectedStore]);

  // Load issues from backend
  const loadIssues = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const storeIdParam = getStoreId(selectedStore);
      const data = await fetchIssues({
        status: statusFilter,
        storeId: storeIdParam,
        issueType: typeFilter,
      });
      setIssues(data);
    } catch (err) {
      console.error("Error loading kitchen issues:", err);
      setError(err?.message || "Failed to load kitchen issues from database.");
    } finally {
      setLoading(false);
    }
  }, [selectedStore, statusFilter, typeFilter]);

  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  // Client-side search filtering on loaded records
  const filteredIssues = issues.filter((issue) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const code = (issue.issueCode || "").toLowerCase();
    const desc = (issue.description || "").toLowerCase();
    const storeName = (issue.store?.storeName || "").toLowerCase();
    const itemName = (issue.item?.itemName || "").toLowerCase();
    const reporter = (issue.reportedBy?.name || "").toLowerCase();
    return (
      code.includes(q) ||
      desc.includes(q) ||
      storeName.includes(q) ||
      itemName.includes(q) ||
      reporter.includes(q)
    );
  });

  // Calculate metrics
  const totalCount = issues.length;
  const openCount = issues.filter((i) => i.resolutionStatus === "OPEN").length;
  const inProgressCount = issues.filter((i) => i.resolutionStatus === "IN_PROGRESS").length;
  const resolvedCount = issues.filter((i) => i.resolutionStatus === "RESOLVED").length;

  // Handle Report Issue Submission
  const handleReportSubmit = async () => {
    if (!reportForm.storeId) {
      setFormError("Please select a kitchen store.");
      return;
    }
    if (!reportForm.itemId) {
      setFormError("Please select a related inventory item.");
      return;
    }
    if (!reportForm.description.trim()) {
      setFormError("Please describe the issue or bottleneck.");
      return;
    }

    try {
      setSubmitting(true);
      setFormError(null);
      const currentStaff = getCurrentStaff();
      const staffId = currentStaff?.id ? String(currentStaff.id) : "1";

      await reportIssue({
        storeId: reportForm.storeId,
        itemId: reportForm.itemId ? reportForm.itemId : undefined,
        reportedByStaffId: staffId,
        issueType: reportForm.issueType,
        description: reportForm.description.trim(),
      });
      setReportModalOpen(false);
      const defaultStore = getStoreId(selectedStore) || (stores[0]?.id ? String(stores[0].id) : "");
      setReportForm({
        storeId: defaultStore,
        itemId: "",
        issueType: "SHORTAGE",
        description: "",
      });
      await loadIssues();
    } catch (err) {
      console.error("Failed to report issue:", err);
      setFormError(err?.message || "Failed to submit kitchen issue.");
    } finally {
      setSubmitting(false);
    }
  };

  // Open Details Modal
  const handleOpenDetails = (issue) => {
    setSelectedIssue(issue);
    setResolutionStatus(issue.resolutionStatus || "RESOLVED");
    setResolutionNotes(issue.resolutionNotes || "");
    setResolveError(null);
    setDetailsModalOpen(true);
  };

  // Handle Resolution Update
  const handleResolutionSubmit = async () => {
    if (!selectedIssue) return;
    try {
      setResolving(true);
      setResolveError(null);
      const currentStaff = getCurrentStaff();
      const staffId = currentStaff?.id ? String(currentStaff.id) : "1";

      await updateIssue(selectedIssue.id, {
        resolutionStatus,
        resolutionNotes: resolutionNotes.trim() || undefined,
        resolvedByStaffId: staffId,
      });
      setDetailsModalOpen(false);
      setSelectedIssue(null);
      await loadIssues();
    } catch (err) {
      console.error("Failed to update issue status:", err);
      setResolveError(err?.message || "Failed to update issue status.");
    } finally {
      setResolving(false);
    }
  };

  return {
    loading,
    issues,
    error,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    stores,
    inventoryItems,
    reportModalOpen,
    setReportModalOpen,
    submitting,
    reportForm,
    setReportForm,
    formError,
    setFormError,
    selectedIssue,
    detailsModalOpen,
    setDetailsModalOpen,
    resolutionStatus,
    setResolutionStatus,
    resolutionNotes,
    setResolutionNotes,
    resolving,
    resolveError,
    loadIssues,
    filteredIssues,
    totalCount,
    openCount,
    inProgressCount,
    resolvedCount,
    handleReportSubmit,
    handleOpenDetails,
    handleResolutionSubmit,
  };
}
