import { useState, useEffect, useCallback, useMemo } from "react";
import { useWindowDimensions, Alert } from "react-native";
import {
  fetchStaff,
  createStaff,
  updateStaff,
  deleteStaff,
  STAFF_ROLES,
} from "../../../services/staff.service";
import {
  fetchAssignments,
  createAssignment,
  removeAssignment,
  fetchEnrichedAssignments,
} from "../../../services/assignments.service";
import { fetchStores } from "../../../services/stores.service";
import {
  requestStaffOtp,
  verifyStaffOtp,
  getActiveStaffProfile,
  logoutStaff,
} from "../../../services/auth.service";

export default function useStaff({ selectedStore = "ALL", onSelectStore, onNavigateModule } = {}) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  // Active view tab: "directory" | "assignments" | "roles"
  const [activeTab, setActiveTab] = useState("directory");

  // Data states
  const [staffList, setStaffList] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [stores, setStores] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Directory filters
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [assignmentStoreFilter, setAssignmentStoreFilter] = useState(selectedStore);

  // Modals state
  const [createStaffModalVisible, setCreateStaffModalVisible] = useState(false);
  const [editStaffModalVisible, setEditStaffModalVisible] = useState(false);
  const [detailStaffModalVisible, setDetailStaffModalVisible] = useState(false);
  const [createAssignmentModalVisible, setCreateAssignmentModalVisible] = useState(false);
  const [deleteConfirmModalVisible, setDeleteConfirmModalVisible] = useState(false);
  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [isDeletingStaff, setIsDeletingStaff] = useState(false);

  // Selected staff for editing/viewing
  const [selectedStaff, setSelectedStaff] = useState(null);

  // Form states
  const [staffForm, setStaffForm] = useState({
    name: "",
    role: "KITCHEN_STAFF",
    phone: "",
    email: "",
    dateOfBirth: "",
    isActive: true,
  });
  const [assignmentForm, setAssignmentForm] = useState({
    staffId: "",
    storeId: "",
  });
  const [authForm, setAuthForm] = useState({
    identifier: "9999999999",
    otp: "0000",
    step: "verify", // "request" | "verify"
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [formSuccess, setFormSuccess] = useState(null);

  // Current authenticated user state
  const [currentUser, setCurrentUser] = useState(getActiveStaffProfile());

  // Load live data from PostgreSQL via backend API
  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [staffData, storesData, assignmentsData] = await Promise.all([
        fetchStaff(),
        fetchStores().catch(() => []),
        fetchEnrichedAssignments().catch(() => []),
      ]);

      setStaffList(Array.isArray(staffData) ? staffData : []);
      setStores(Array.isArray(storesData) ? storesData : []);
      setAssignments(Array.isArray(assignmentsData) ? assignmentsData : []);
      setCurrentUser(getActiveStaffProfile());
    } catch (err) {
      console.warn("Failed to load staff/assignments data:", err);
      setError(err.message || "Failed to connect to backend staff API.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Keep assignment store filter synchronized with prop if changed
  useEffect(() => {
    setAssignmentStoreFilter(selectedStore);
  }, [selectedStore]);

  // Map staff IDs to their active assigned store names (deduplicated by storeId)
  const staffAssignmentsMap = useMemo(() => {
    const map = new Map();
    assignments.forEach((as) => {
      // Only include active / ongoing assignments
      if (as.isOngoing === false) return;
      const staffIdStr = String(as.staffId);
      if (!map.has(staffIdStr)) {
        map.set(staffIdStr, []);
      }
      const list = map.get(staffIdStr);
      // Deduplicate so same store never appears multiple times
      if (!list.some((st) => String(st.storeId) === String(as.storeId))) {
        list.push({
          assignmentId: as.id,
          storeId: as.storeId,
          storeName: as.storeName,
          storeCode: as.storeCode,
          isOngoing: true,
        });
      }
    });
    return map;
  }, [assignments]);

  // Filtered staff list
  const filteredStaff = useMemo(() => {
    return staffList.filter((s) => {
      // Role filter with aliases
      if (roleFilter !== "ALL") {
        if (roleFilter === "MANAGER" || roleFilter === "KITCHEN_MANAGER") {
          if (s.role !== "MANAGER" && s.role !== "KITCHEN_MANAGER") return false;
        } else if (roleFilter === "STAFF" || roleFilter === "KITCHEN_STAFF") {
          if (s.role !== "KITCHEN_STAFF" && s.role !== "INVENTORY_STAFF") return false;
        } else if (roleFilter === "ADMIN") {
          if (s.role !== "SUPER_ADMIN" && s.role !== "ORGANIZATION_ADMIN") return false;
        } else if (s.role !== roleFilter) {
          return false;
        }
      }

      // Status filter
      if (statusFilter === "ACTIVE" && !s.isActive) return false;
      if (statusFilter === "INACTIVE" && s.isActive) return false;

      // Search query (name, code, phone, email)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = s.name?.toLowerCase().includes(q);
        const matchesCode = s.staffCode?.toLowerCase().includes(q);
        const matchesPhone = s.phone?.toLowerCase().includes(q);
        const matchesEmail = s.email?.toLowerCase().includes(q);
        if (!matchesName && !matchesCode && !matchesPhone && !matchesEmail) {
          return false;
        }
      }

      // Store filter
      if (assignmentStoreFilter !== "ALL") {
        const assignedStores = staffAssignmentsMap.get(String(s.id)) || [];
        const isInStore = assignedStores.some(
          (st) => String(st.storeId) === String(assignmentStoreFilter)
        );
        if (!isInStore) return false;
      }

      return true;
    });
  }, [
    staffList,
    roleFilter,
    statusFilter,
    searchQuery,
    assignmentStoreFilter,
    staffAssignmentsMap,
  ]);

  // Filtered assignments list
  const filteredAssignments = useMemo(() => {
    return assignments.filter((as) => {
      if (assignmentStoreFilter !== "ALL" && String(as.storeId) !== String(assignmentStoreFilter)) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesStaff = as.staffName?.toLowerCase().includes(q);
        const matchesCode = as.staffCode?.toLowerCase().includes(q);
        const matchesStore = as.storeName?.toLowerCase().includes(q);
        if (!matchesStaff && !matchesCode && !matchesStore) return false;
      }
      return true;
    });
  }, [assignments, assignmentStoreFilter, searchQuery]);

  // Summary Metrics calculations
  const totalStaffCount = staffList.length;
  const managersCount = staffList.filter(
    (s) => s.role === "KITCHEN_MANAGER" || s.role === "MANAGER"
  ).length;
  const chefsCount = staffList.filter((s) => s.role === "CHEF").length;
  const inventoryStaffCount = staffList.filter(
    (s) => s.role === "INVENTORY_STAFF" || s.role === "KITCHEN_STAFF"
  ).length;
  const activeAssignmentsCount = assignments.filter((a) => a.isOngoing).length;

  // Open Create Staff Modal
  const handleOpenCreateStaff = () => {
    setStaffForm({
      name: "",
      role: "KITCHEN_STAFF",
      phone: "",
      email: "",
      dateOfBirth: "",
      isActive: true,
    });
    setFormError(null);
    setFormSuccess(null);
    setCreateStaffModalVisible(true);
  };

  // Submit Create Staff
  const handleCreateStaff = async () => {
    if (!staffForm.name.trim()) {
      setFormError("Employee name is required.");
      return;
    }
    if (staffForm.phone && staffForm.phone.trim()) {
      const cleanPhone = staffForm.phone.trim().replace(/[^0-9]/g, "");
      if (cleanPhone.length !== 10) {
        setFormError("Mobile number must be exactly 10 digits.");
        return;
      }
    }
    if (staffForm.email && staffForm.email.trim()) {
      const cleanEmail = staffForm.email.trim();
      if (!cleanEmail.includes("@") || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setFormError("Email address must contain '@' and a valid domain (e.g. name@gmail.com).");
        return;
      }
    }

    setFormSubmitting(true);
    setFormError(null);
    try {
      await createStaff(staffForm);
      setFormSuccess("Staff member added successfully!");
      setTimeout(() => {
        setCreateStaffModalVisible(false);
        setFormSuccess(null);
        loadData();
      }, 700);
    } catch (err) {
      setFormError(err.message || "Failed to create staff member.");
    } finally {
      setFormSubmitting(false);
    }
  };

  // Open Edit Staff Modal
  const handleOpenEditStaff = (staff) => {
    setSelectedStaff(staff);
    const dobFormatted = staff.dateOfBirth
      ? new Date(staff.dateOfBirth).toISOString().split("T")[0]
      : "";
    setStaffForm({
      name: staff.name || "",
      role: staff.role || "KITCHEN_STAFF",
      phone: staff.phone || "",
      email: staff.email || "",
      dateOfBirth: dobFormatted,
      isActive: staff.isActive ?? true,
    });
    setFormError(null);
    setFormSuccess(null);
    setEditStaffModalVisible(true);
  };

  // Submit Edit Staff
  const handleUpdateStaff = async () => {
    if (!selectedStaff) return;
    if (!staffForm.name.trim()) {
      setFormError("Employee name is required.");
      return;
    }
    if (staffForm.phone && staffForm.phone.trim()) {
      const cleanPhone = staffForm.phone.trim().replace(/[^0-9]/g, "");
      if (cleanPhone.length !== 10) {
        setFormError("Mobile number must be exactly 10 digits.");
        return;
      }
    }
    if (staffForm.email && staffForm.email.trim()) {
      const cleanEmail = staffForm.email.trim();
      if (!cleanEmail.includes("@") || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setFormError("Email address must contain '@' and a valid domain (e.g. name@gmail.com).");
        return;
      }
    }

    setFormSubmitting(true);
    setFormError(null);
    try {
      await updateStaff(selectedStaff.id, staffForm);
      setFormSuccess("Staff member updated successfully!");
      setTimeout(() => {
        setEditStaffModalVisible(false);
        setFormSuccess(null);
        loadData();
      }, 700);
    } catch (err) {
      setFormError(err.message || "Failed to update staff member.");
    } finally {
      setFormSubmitting(false);
    }
  };

  // Open Delete Staff Confirmation
  const handleRequestDeleteStaff = (staff) => {
    const target = staff || selectedStaff;
    if (!target) return;
    setSelectedStaff(target);
    setFormError(null);
    setFormSuccess(null);
    setDeleteConfirmModalVisible(true);
  };

  // Execute Delete Staff in backend & database
  const handleConfirmDeleteStaff = async () => {
    if (!selectedStaff) return;
    if (currentUser?.id && String(currentUser.id) === String(selectedStaff.id)) {
      setFormError("You cannot delete your own active account while logged in.");
      return;
    }

    setIsDeletingStaff(true);
    setFormError(null);
    try {
      await deleteStaff(selectedStaff.id);
      setDeleteConfirmModalVisible(false);
      setEditStaffModalVisible(false);
      setDetailStaffModalVisible(false);
      setSelectedStaff(null);
      await loadData();
    } catch (err) {
      setFormError(err.message || "Failed to delete staff member.");
    } finally {
      setIsDeletingStaff(false);
    }
  };

  // Open Staff Detail Modal
  const handleOpenStaffDetail = (staff) => {
    setSelectedStaff(staff);
    setDetailStaffModalVisible(true);
  };

  // Open Create Assignment Modal with pre-selected current kitchen
  const handleOpenCreateAssignment = (defaultStaffId = "") => {
    const targetStaffId = defaultStaffId
      ? String(defaultStaffId)
      : staffList[0]
        ? String(staffList[0].id)
        : "";
    const assigned = targetStaffId ? staffAssignmentsMap.get(String(targetStaffId)) || [] : [];
    const defaultStoreId =
      assigned.length > 0 ? String(assigned[0].storeId) : stores[0] ? String(stores[0].id) : "";

    setAssignmentForm({
      staffId: targetStaffId,
      storeId: defaultStoreId,
    });
    setFormError(null);
    setFormSuccess(null);
    setCreateAssignmentModalVisible(true);
  };

  // Handle staff selection inside assignment modal (updates staff & defaults to current assigned store)
  const handleSelectStaffForAssignment = (staffId) => {
    const sId = String(staffId);
    const assigned = staffAssignmentsMap.get(sId) || [];
    const defaultStoreId =
      assigned.length > 0 ? String(assigned[0].storeId) : stores[0] ? String(stores[0].id) : "";
    setAssignmentForm({
      staffId: sId,
      storeId: defaultStoreId,
    });
  };

  // Submit Create Assignment
  const handleCreateAssignment = async () => {
    if (!assignmentForm.staffId) {
      setFormError("Please select a staff member.");
      return;
    }
    if (!assignmentForm.storeId) {
      setFormError("Please select a store / kitchen.");
      return;
    }

    setFormSubmitting(true);
    setFormError(null);
    try {
      await createAssignment(assignmentForm);
      setFormSuccess("Staff assignment created successfully!");
      setTimeout(() => {
        setCreateAssignmentModalVisible(false);
        setFormSuccess(null);
        loadData();
      }, 700);
    } catch (err) {
      setFormError(err.message || "Failed to assign staff member.");
    } finally {
      setFormSubmitting(false);
    }
  };

  const [removingAssignmentId, setRemovingAssignmentId] = useState(null);

  // Remove an assignment (unassign from kitchen)
  const handleRemoveAssignment = async (assignmentId) => {
    if (!assignmentId) return;
    setRemovingAssignmentId(assignmentId);
    setFormError(null);
    try {
      await removeAssignment(assignmentId);
      await loadData();
    } catch (err) {
      setFormError(err.message || "Failed to remove kitchen assignment.");
    } finally {
      setRemovingAssignmentId(null);
    }
  };

  // Handle OTP Auth Flow
  const handleVerifyAuth = async () => {
    if (!authForm.identifier.trim()) {
      setFormError("Identifier (phone or email) is required.");
      return;
    }
    if (!authForm.otp.trim()) {
      setFormError("4-digit OTP is required.");
      return;
    }

    setFormSubmitting(true);
    setFormError(null);
    try {
      const res = await verifyStaffOtp(authForm.identifier, authForm.otp);
      setCurrentUser(res.staff);
      setFormSuccess(`Logged in as ${res.staff.name} (${res.staff.role})`);
      setTimeout(() => {
        setAuthModalVisible(false);
        setFormSuccess(null);
        loadData();
      }, 800);
    } catch (err) {
      setFormError(err.message || "Authentication failed.");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleLogout = () => {
    logoutStaff();
    setCurrentUser(null);
    setAuthModalVisible(false);
    loadData();
  };
  return {
    width,
    activeTab,
    setActiveTab,
    isLoading,
    error,
    staffList,
    stores,
    assignments,
    currentUser,
    searchQuery,
    setSearchQuery,
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter,
    assignmentStoreFilter,
    setAssignmentStoreFilter,
    createStaffModalVisible,
    setCreateStaffModalVisible,
    editStaffModalVisible,
    setEditStaffModalVisible,
    detailStaffModalVisible,
    setDetailStaffModalVisible,
    createAssignmentModalVisible,
    setCreateAssignmentModalVisible,
    deleteConfirmModalVisible,
    setDeleteConfirmModalVisible,
    isDeletingStaff,
    authModalVisible,
    setAuthModalVisible,
    selectedStaff,
    formSubmitting,
    formError,
    formSuccess,
    staffForm,
    setStaffForm,
    assignmentForm,
    setAssignmentForm,
    authForm,
    setAuthForm,
    staffAssignmentsMap,
    filteredStaff,
    filteredAssignments,
    totalStaffCount,
    chefsCount,
    managersCount,
    activeAssignmentsCount,
    loadData,
    handleOpenCreateStaff,
    handleCreateStaff,
    handleOpenEditStaff,
    handleUpdateStaff,
    handleRequestDeleteStaff,
    handleConfirmDeleteStaff,
    handleOpenStaffDetail,
    handleOpenCreateAssignment,
    handleSelectStaffForAssignment,
    handleCreateAssignment,
    handleRemoveAssignment,
    removingAssignmentId,
    handleVerifyAuth,
    handleLogout,
  };
}
