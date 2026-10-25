import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  useWindowDimensions,
  Alert,
} from "react-native";
import { COLORS, SHADOWS } from "../theme/colors";
import { TYPOGRAPHY } from "../theme/typography";
import SummaryCard from "../components/common/SummaryCard";
import SectionHeading from "../components/common/SectionHeading";
import Card from "../components/common/Card";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import DataTable from "../components/common/DataTable";
import Icon from "../components/common/Icon";
import Modal from "../components/common/Modal";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import {
  fetchStaff,
  createStaff,
  updateStaff,
  STAFF_ROLES,
} from "../services/staff.service";
import {
  fetchAssignments,
  createAssignment,
  fetchEnrichedAssignments,
} from "../services/assignments.service";
import { fetchStores } from "../services/stores.service";
import {
  requestStaffOtp,
  verifyStaffOtp,
  getActiveStaffProfile,
  logoutStaff,
} from "../services/auth.service";

export default function StaffScreen({
  selectedStore = "ALL",
  onSelectStore,
  onNavigateModule,
}) {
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
  const [authModalVisible, setAuthModalVisible] = useState(false);

  // Selected staff for editing/viewing
  const [selectedStaff, setSelectedStaff] = useState(null);

  // Form states
  const [staffForm, setStaffForm] = useState({
    name: "",
    role: "KITCHEN_STAFF",
    phone: "",
    email: "",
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

  // Map staff IDs to their assigned store names
  const staffAssignmentsMap = useMemo(() => {
    const map = new Map();
    assignments.forEach((as) => {
      const staffIdStr = String(as.staffId);
      if (!map.has(staffIdStr)) {
        map.set(staffIdStr, []);
      }
      map.get(staffIdStr).push({
        storeId: as.storeId,
        storeName: as.storeName,
        storeCode: as.storeCode,
      });
    });
    return map;
  }, [assignments]);

  // Filtered staff list
  const filteredStaff = useMemo(() => {
    return staffList.filter((s) => {
      // Role filter
      if (roleFilter !== "ALL" && s.role !== roleFilter) return false;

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
  }, [staffList, roleFilter, statusFilter, searchQuery, assignmentStoreFilter, staffAssignmentsMap]);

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
  const managersCount = staffList.filter((s) => s.role === "KITCHEN_MANAGER" || s.role === "MANAGER").length;
  const chefsCount = staffList.filter((s) => s.role === "CHEF").length;
  const inventoryStaffCount = staffList.filter((s) => s.role === "INVENTORY_STAFF" || s.role === "KITCHEN_STAFF").length;
  const activeAssignmentsCount = assignments.filter((a) => a.isOngoing).length;

  // Open Create Staff Modal
  const handleOpenCreateStaff = () => {
    setStaffForm({
      name: "",
      role: "KITCHEN_STAFF",
      phone: "",
      email: "",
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
    setStaffForm({
      name: staff.name || "",
      role: staff.role || "KITCHEN_STAFF",
      phone: staff.phone || "",
      email: staff.email || "",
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

  // Open Staff Detail Modal
  const handleOpenStaffDetail = (staff) => {
    setSelectedStaff(staff);
    setDetailStaffModalVisible(true);
  };

  // Open Create Assignment Modal
  const handleOpenCreateAssignment = (defaultStaffId = "") => {
    setAssignmentForm({
      staffId: defaultStaffId ? String(defaultStaffId) : staffList[0] ? String(staffList[0].id) : "",
      storeId: stores[0] ? String(stores[0].id) : "",
    });
    setFormError(null);
    setFormSuccess(null);
    setCreateAssignmentModalVisible(true);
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

  // Format badge for role
  const renderRoleBadge = (role) => {
    switch (role) {
      case "SUPER_ADMIN":
        return <Badge variant="primary">Super Admin</Badge>;
      case "ORGANIZATION_ADMIN":
        return <Badge variant="secondary">Org Admin</Badge>;
      case "KITCHEN_MANAGER":
      case "MANAGER":
        return <Badge variant="primary">Kitchen Manager</Badge>;
      case "CHEF":
        return <Badge variant="warning">Chef</Badge>;
      case "INVENTORY_STAFF":
      case "KITCHEN_STAFF":
      default:
        return <Badge variant="neutral">Inventory Staff</Badge>;
    }
  };

  // Staff Table Column Definitions
  const staffTableColumns = [
    {
      key: "code",
      title: "Staff Code",
      width: 110,
      render: (row) => (
        <Text style={styles.codeText}>{row.staffCode || `#${row.id}`}</Text>
      ),
    },
    {
      key: "name",
      title: "Employee Name",
      width: 170,
      render: (row) => (
        <View>
          <Text style={styles.cellPrimaryText}>{row.name}</Text>
          <Text style={styles.cellSubText}>
            Added {new Date(row.createdAt).toLocaleDateString()}
          </Text>
        </View>
      ),
    },
    {
      key: "role",
      title: "Role",
      width: 130,
      render: (row) => renderRoleBadge(row.role),
    },
    {
      key: "contact",
      title: "Contact Info",
      width: 160,
      render: (row) => (
        <View>
          <Text style={styles.contactText}>
            {row.phone ? `📞 ${row.phone}` : "No phone"}
          </Text>
          {row.email ? (
            <Text style={styles.emailText} numberOfLines={1}>
              ✉️ {row.email}
            </Text>
          ) : null}
        </View>
      ),
    },
    {
      key: "stores",
      title: "Assigned Kitchens",
      width: 180,
      render: (row) => {
        const assignedStores = staffAssignmentsMap.get(String(row.id)) || [];
        if (assignedStores.length === 0) {
          return (
            <Text style={styles.unassignedText}>Unassigned</Text>
          );
        }
        return (
          <View style={styles.storeChipsWrap}>
            {assignedStores.map((st, i) => (
              <View key={i} style={styles.storeChip}>
                <Text style={styles.storeChipText} numberOfLines={1}>
                  {st.storeName.replace(/^Macra\s+/i, "")}
                </Text>
              </View>
            ))}
          </View>
        );
      },
    },
    {
      key: "status",
      title: "Status",
      width: 100,
      render: (row) => (
        <Badge variant={row.isActive ? "success" : "danger"} size="sm">
          {row.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      key: "actions",
      title: "Actions",
      width: 140,
      align: "right",
      render: (row) => (
        <View style={styles.rowActions}>
          <Pressable
            style={styles.actionIconBtn}
            onPress={() => handleOpenStaffDetail(row)}
            accessibilityLabel="View staff details"
          >
            <Icon name="eye" size={15} color={COLORS.textSecondary} />
          </Pressable>
          <Pressable
            style={styles.actionIconBtn}
            onPress={() => handleOpenEditStaff(row)}
            accessibilityLabel="Edit staff"
          >
            <Icon name="edit" size={15} color={COLORS.primary} />
          </Pressable>
          <Pressable
            style={styles.actionIconBtn}
            onPress={() => handleOpenCreateAssignment(row.id)}
            accessibilityLabel="Assign to store"
          >
            <Icon name="plus" size={15} color={COLORS.success} />
          </Pressable>
        </View>
      ),
    },
  ];

  // Assignments Table Columns
  const assignmentTableColumns = [
    {
      key: "id",
      title: "Assignment ID",
      width: 130,
      render: (row) => <Text style={styles.codeText}>ASN-{row.id}</Text>,
    },
    {
      key: "staff",
      title: "Staff Member",
      width: 190,
      render: (row) => (
        <View>
          <Text style={styles.cellPrimaryText}>{row.staffName}</Text>
          <Text style={styles.cellSubText}>
            {row.staffCode} • {row.staffRole}
          </Text>
        </View>
      ),
    },
    {
      key: "store",
      title: "Assigned Kitchen / Store",
      width: 200,
      render: (row) => (
        <View>
          <Text style={styles.cellPrimaryText}>{row.storeName}</Text>
          <Text style={styles.cellSubText}>{row.storeCode}</Text>
        </View>
      ),
    },
    {
      key: "assignedFrom",
      title: "Assigned Date",
      width: 140,
      render: (row) => (
        <Text style={styles.dateText}>
          {new Date(row.assignedFrom || row.createdAt).toLocaleDateString()}
        </Text>
      ),
    },
    {
      key: "status",
      title: "Assignment Status",
      width: 130,
      render: (row) => (
        <Badge variant={row.isOngoing ? "success" : "neutral"} size="sm">
          {row.isOngoing ? "Active Ongoing" : "Ended"}
        </Badge>
      ),
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Page Header */}
      <View style={styles.pageHeader}>
        <View>
          <View style={styles.titleRow}>
            <Text style={styles.pageTitle}>Staff & Kitchen Assignments</Text>
            {currentUser ? (
              <Pressable
                style={styles.currentUserPill}
                onPress={() => setAuthModalVisible(true)}
              >
                <View style={styles.activeDot} />
                <Text style={styles.currentUserText}>
                  {currentUser.name} ({currentUser.role})
                </Text>
              </Pressable>
            ) : null}
          </View>
          <Text style={styles.pageSubtitle}>
            Live team directory, dark store assignments, and role-based permissions from PostgreSQL.
          </Text>
        </View>

        <View style={styles.headerActions}>
          <Button
            title="Refresh"
            variant="secondary"
            size="md"
            icon="repeat"
            onPress={loadData}
            disabled={isLoading}
          />
          <Button
            title="Assign Staff"
            variant="secondary"
            size="md"
            icon="plus"
            onPress={() => handleOpenCreateAssignment()}
          />
          <Button
            title="Add Staff"
            variant="primary"
            size="md"
            icon="plus"
            onPress={handleOpenCreateStaff}
          />
        </View>
      </View>

      {/* Summary KPI Cards */}
      <View style={styles.kpiGrid}>
        <SummaryCard
          title="Total Team"
          value={isLoading ? "..." : String(totalStaffCount)}
          subtitle="Registered staff"
          icon="users"
          status={totalStaffCount > 0 ? "success" : "neutral"}
          style={styles.kpiCard}
        />
        <SummaryCard
          title="Kitchen Managers"
          value={isLoading ? "..." : String(managersCount)}
          subtitle="Operations leadership"
          icon="check-circle"
          status="primary"
          style={styles.kpiCard}
        />
        <SummaryCard
          title="Chefs & Culinary"
          value={isLoading ? "..." : String(chefsCount)}
          subtitle="Food preparation"
          icon="award"
          status="warning"
          style={styles.kpiCard}
        />
        <SummaryCard
          title="Active Assignments"
          value={isLoading ? "..." : String(activeAssignmentsCount)}
          subtitle="Store-linked roles"
          icon="store"
          status="neutral"
          style={styles.kpiCard}
        />
      </View>

      {/* View Navigation Tabs */}
      <View style={styles.tabsContainer}>
        <Pressable
          style={[styles.tabBtn, activeTab === "directory" && styles.tabBtnActive]}
          onPress={() => setActiveTab("directory")}
        >
          <Icon
            name="users"
            size={16}
            color={activeTab === "directory" ? COLORS.primary : COLORS.textSecondary}
          />
          <Text
            style={[
              styles.tabBtnText,
              activeTab === "directory" && styles.tabBtnTextActive,
            ]}
          >
            Staff Directory ({staffList.length})
          </Text>
        </Pressable>

        <Pressable
          style={[styles.tabBtn, activeTab === "assignments" && styles.tabBtnActive]}
          onPress={() => setActiveTab("assignments")}
        >
          <Icon
            name="store"
            size={16}
            color={activeTab === "assignments" ? COLORS.primary : COLORS.textSecondary}
          />
          <Text
            style={[
              styles.tabBtnText,
              activeTab === "assignments" && styles.tabBtnTextActive,
            ]}
          >
            Store Assignments ({assignments.length})
          </Text>
        </Pressable>

        <Pressable
          style={[styles.tabBtn, activeTab === "roles" && styles.tabBtnActive]}
          onPress={() => setActiveTab("roles")}
        >
          <Icon
            name="shield"
            size={16}
            color={activeTab === "roles" ? COLORS.primary : COLORS.textSecondary}
          />
          <Text
            style={[
              styles.tabBtnText,
              activeTab === "roles" && styles.tabBtnTextActive,
            ]}
          >
            Role Permissions
          </Text>
        </Pressable>
      </View>

      {/* TAB 1: STAFF DIRECTORY */}
      {activeTab === "directory" ? (
        <Card style={styles.tableCard}>
          {/* Filters Bar */}
          <View style={styles.filterBar}>
            <View style={styles.searchWrap}>
              <Icon name="search" size={16} color={COLORS.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search staff by name, code, phone, or email..."
                placeholderTextColor={COLORS.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery ? (
                <Pressable onPress={() => setSearchQuery("")}>
                  <Icon name="close" size={14} color={COLORS.textSecondary} />
                </Pressable>
              ) : null}
            </View>

            <View style={styles.filterGroup}>
              {/* Role filter */}
              <View style={styles.roleFilterRow}>
                {["ALL", "MANAGER", "CHEF", "KITCHEN_STAFF"].map((r) => (
                  <Pressable
                    key={r}
                    style={[
                      styles.filterPill,
                      roleFilter === r && styles.filterPillActive,
                    ]}
                    onPress={() => setRoleFilter(r)}
                  >
                    <Text
                      style={[
                        styles.filterPillText,
                        roleFilter === r && styles.filterPillTextActive,
                      ]}
                    >
                      {r === "ALL" ? "All Roles" : r === "KITCHEN_STAFF" ? "Staff" : r}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Status filter */}
              <View style={styles.roleFilterRow}>
                {["ALL", "ACTIVE", "INACTIVE"].map((st) => (
                  <Pressable
                    key={st}
                    style={[
                      styles.filterPill,
                      statusFilter === st && styles.filterPillActive,
                    ]}
                    onPress={() => setStatusFilter(st)}
                  >
                    <Text
                      style={[
                        styles.filterPillText,
                        statusFilter === st && styles.filterPillTextActive,
                      ]}
                    >
                      {st === "ALL" ? "All Status" : st}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>

          {/* Table Content */}
          {isLoading ? (
            <LoadingState message="Loading staff directory from database..." />
          ) : error ? (
            <EmptyState
              title="Database Connection Error"
              description={error}
              icon="alert-circle"
              actionLabel="Retry"
              onAction={loadData}
            />
          ) : filteredStaff.length === 0 ? (
            <EmptyState
              title="No staff members found"
              description={
                searchQuery || roleFilter !== "ALL" || statusFilter !== "ALL"
                  ? "No staff match your current filter parameters."
                  : "No staff members currently exist in the database."
              }
              icon="users"
              actionLabel={searchQuery || roleFilter !== "ALL" ? "Reset Filters" : "Add Staff"}
              onAction={
                searchQuery || roleFilter !== "ALL"
                  ? () => {
                      setSearchQuery("");
                      setRoleFilter("ALL");
                      setStatusFilter("ALL");
                    }
                  : handleOpenCreateStaff
              }
            />
          ) : (
            <DataTable
              columns={staffTableColumns}
              data={filteredStaff}
              keyExtractor={(item) => String(item.id)}
            />
          )}
        </Card>
      ) : null}

      {/* TAB 2: STORE ASSIGNMENTS */}
      {activeTab === "assignments" ? (
        <Card style={styles.tableCard}>
          {/* Store Filter Bar */}
          <View style={styles.filterBar}>
            <View style={styles.searchWrap}>
              <Icon name="search" size={16} color={COLORS.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search assignments by staff name, code, or store..."
                placeholderTextColor={COLORS.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            <View style={styles.storeFilterChips}>
              <Pressable
                style={[
                  styles.filterPill,
                  assignmentStoreFilter === "ALL" && styles.filterPillActive,
                ]}
                onPress={() => {
                  setAssignmentStoreFilter("ALL");
                  if (onSelectStore) onSelectStore("ALL");
                }}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    assignmentStoreFilter === "ALL" && styles.filterPillTextActive,
                  ]}
                >
                  All Stores ({assignments.length})
                </Text>
              </Pressable>

              {stores.map((st) => (
                <Pressable
                  key={st.id}
                  style={[
                    styles.filterPill,
                    String(assignmentStoreFilter) === String(st.id) && styles.filterPillActive,
                  ]}
                  onPress={() => {
                    setAssignmentStoreFilter(String(st.id));
                    if (onSelectStore) onSelectStore(String(st.id));
                  }}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      String(assignmentStoreFilter) === String(st.id) && styles.filterPillTextActive,
                    ]}
                  >
                    {st.storeName.replace(/^Macra\s+/i, "")}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {isLoading ? (
            <LoadingState message="Loading store assignments from database..." />
          ) : filteredAssignments.length === 0 ? (
            <EmptyState
              title="No store assignments found"
              description="No active store assignments match the selected store filter."
              icon="store"
              actionLabel="Create Assignment"
              onAction={() => handleOpenCreateAssignment()}
            />
          ) : (
            <DataTable
              columns={assignmentTableColumns}
              data={filteredAssignments}
              keyExtractor={(item) => String(item.id)}
            />
          )}
        </Card>
      ) : null}

      {/* TAB 3: ROLE PERMISSIONS MATRIX */}
      {activeTab === "roles" ? (
        <View style={styles.rolesContainer}>
          <Card style={styles.rolesCard}>
            <SectionHeading
              title="Backend Staff Roles & Permissions Architecture"
              subtitle="Enforced by Macra Kitchen API authentication, JWT claims, and Prisma StaffRole enum"
            />

            <View style={styles.roleGrid}>
              {/* MANAGER */}
              <View style={styles.roleCardBox}>
                <View style={styles.roleCardHeader}>
                  <Badge variant="primary" size="md">MANAGER</Badge>
                  <Text style={styles.roleCardTitle}>Kitchen Operations Manager</Text>
                </View>
                <Text style={styles.roleCardDesc}>
                  Executive oversight over one or more dark stores. Full authority to manage staff rosters, store assignments, catalog, and inventory.
                </Text>
                <View style={styles.permissionList}>
                  <View style={styles.permRow}>
                    <Icon name="check-circle" size={14} color={COLORS.success} />
                    <Text style={styles.permText}>Manage Kitchen Staff & Create Assignments</Text>
                  </View>
                  <View style={styles.permRow}>
                    <Icon name="check-circle" size={14} color={COLORS.success} />
                    <Text style={styles.permText}>Stock Operations: Receipts, Transfers, Adjustments</Text>
                  </View>
                  <View style={styles.permRow}>
                    <Icon name="check-circle" size={14} color={COLORS.success} />
                    <Text style={styles.permText}>Create & Edit Dark Store Locations</Text>
                  </View>
                  <View style={styles.permRow}>
                    <Icon name="check-circle" size={14} color={COLORS.success} />
                    <Text style={styles.permText}>View Executive Analytics & Inventory History</Text>
                  </View>
                </View>
              </View>

              {/* CHEF */}
              <View style={styles.roleCardBox}>
                <View style={styles.roleCardHeader}>
                  <Badge variant="warning" size="md">CHEF</Badge>
                  <Text style={styles.roleCardTitle}>Culinary Specialist / Head Chef</Text>
                </View>
                <Text style={styles.roleCardDesc}>
                  Responsible for kitchen food preparation, recipe formulation, component preparation, and ingredient consumption tracking.
                </Text>
                <View style={styles.permissionList}>
                  <View style={styles.permRow}>
                    <Icon name="check-circle" size={14} color={COLORS.success} />
                    <Text style={styles.permText}>Record Production Batches & Prepared Movements</Text>
                  </View>
                  <View style={styles.permRow}>
                    <Icon name="check-circle" size={14} color={COLORS.success} />
                    <Text style={styles.permText}>Record Ingredient Consumption & Wastage</Text>
                  </View>
                  <View style={styles.permRow}>
                    <Icon name="check-circle" size={14} color={COLORS.success} />
                    <Text style={styles.permText}>Report Quality & Shortage Issues</Text>
                  </View>
                  <View style={styles.permRow}>
                    <Icon name="close" size={14} color={COLORS.textMuted} />
                    <Text style={[styles.permText, styles.permDisabled]}>Cannot mutate staff roster or store config</Text>
                  </View>
                </View>
              </View>

              {/* KITCHEN_STAFF */}
              <View style={styles.roleCardBox}>
                <View style={styles.roleCardHeader}>
                  <Badge variant="neutral" size="md">KITCHEN_STAFF</Badge>
                  <Text style={styles.roleCardTitle}>Kitchen Operations Staff</Text>
                </View>
                <Text style={styles.roleCardDesc}>
                  Frontline kitchen workers performing packing, inventory counts, checklist execution, and handling.
                </Text>
                <View style={styles.permissionList}>
                  <View style={styles.permRow}>
                    <Icon name="check-circle" size={14} color={COLORS.success} />
                    <Text style={styles.permText}>Execute SOP Checklists & Tasks</Text>
                  </View>
                  <View style={styles.permRow}>
                    <Icon name="check-circle" size={14} color={COLORS.success} />
                    <Text style={styles.permText}>View Inventory Balances at Assigned Stores</Text>
                  </View>
                  <View style={styles.permRow}>
                    <Icon name="check-circle" size={14} color={COLORS.success} />
                    <Text style={styles.permText}>Report Kitchen Operational Issues</Text>
                  </View>
                  <View style={styles.permRow}>
                    <Icon name="close" size={14} color={COLORS.textMuted} />
                    <Text style={[styles.permText, styles.permDisabled]}>Cannot create staff or override store assignments</Text>
                  </View>
                </View>
              </View>
            </View>
          </Card>
        </View>
      ) : null}

      {/* MODAL 1: ADD STAFF */}
      <Modal
        visible={createStaffModalVisible}
        onClose={() => setCreateStaffModalVisible(false)}
        title="Add Kitchen Staff Member"
        subtitle="Registers a new employee into the PostgreSQL database"
        primaryActionTitle={formSubmitting ? "Creating..." : "Create Staff"}
        onPrimaryAction={handleCreateStaff}
        maxWidth={500}
      >
        <View style={styles.formContainer}>
          {formError ? (
            <View style={styles.formAlertDanger}>
              <Icon name="alert-circle" size={16} color={COLORS.danger} />
              <Text style={styles.formAlertTextDanger}>{formError}</Text>
            </View>
          ) : null}
          {formSuccess ? (
            <View style={styles.formAlertSuccess}>
              <Icon name="check-circle" size={16} color={COLORS.success} />
              <Text style={styles.formAlertTextSuccess}>{formSuccess}</Text>
            </View>
          ) : null}

          <View style={styles.formField}>
            <Text style={styles.label}>
              Full Name <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Ramesh Kumar"
              placeholderTextColor={COLORS.textMuted}
              value={staffForm.name}
              onChangeText={(text) => setStaffForm({ ...staffForm, name: text })}
            />
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>
              Operational Role <Text style={styles.required}>*</Text>
            </Text>
            <View style={styles.roleSelectGrid}>
              {STAFF_ROLES.map((r) => (
                <Pressable
                  key={r.value}
                  style={[
                    styles.roleOption,
                    staffForm.role === r.value && styles.roleOptionSelected,
                  ]}
                  onPress={() => setStaffForm({ ...staffForm, role: r.value })}
                >
                  <Text
                    style={[
                      styles.roleOptionTitle,
                      staffForm.role === r.value && styles.roleOptionTitleSelected,
                    ]}
                  >
                    {r.label}
                  </Text>
                  <Text style={styles.roleOptionDesc}>{r.description}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 9876543210"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="phone-pad"
              value={staffForm.phone}
              onChangeText={(text) => setStaffForm({ ...staffForm, phone: text })}
            />
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. ramesh@macrakitchen.com"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              value={staffForm.email}
              onChangeText={(text) => setStaffForm({ ...staffForm, email: text })}
            />
          </View>
        </View>
      </Modal>

      {/* MODAL 2: EDIT STAFF */}
      <Modal
        visible={editStaffModalVisible}
        onClose={() => setEditStaffModalVisible(false)}
        title="Edit Staff Member"
        subtitle={selectedStaff ? `Updating ${selectedStaff.staffCode} (${selectedStaff.name})` : ""}
        primaryActionTitle={formSubmitting ? "Saving..." : "Save Changes"}
        onPrimaryAction={handleUpdateStaff}
        maxWidth={500}
      >
        <View style={styles.formContainer}>
          {formError ? (
            <View style={styles.formAlertDanger}>
              <Icon name="alert-circle" size={16} color={COLORS.danger} />
              <Text style={styles.formAlertTextDanger}>{formError}</Text>
            </View>
          ) : null}
          {formSuccess ? (
            <View style={styles.formAlertSuccess}>
              <Icon name="check-circle" size={16} color={COLORS.success} />
              <Text style={styles.formAlertTextSuccess}>{formSuccess}</Text>
            </View>
          ) : null}

          <View style={styles.formField}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={staffForm.name}
              onChangeText={(text) => setStaffForm({ ...staffForm, name: text })}
            />
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>Role</Text>
            <View style={styles.roleSelectGrid}>
              {STAFF_ROLES.map((r) => (
                <Pressable
                  key={r.value}
                  style={[
                    styles.roleOption,
                    staffForm.role === r.value && styles.roleOptionSelected,
                  ]}
                  onPress={() => setStaffForm({ ...staffForm, role: r.value })}
                >
                  <Text
                    style={[
                      styles.roleOptionTitle,
                      staffForm.role === r.value && styles.roleOptionTitleSelected,
                    ]}
                  >
                    {r.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              value={staffForm.phone}
              keyboardType="phone-pad"
              onChangeText={(text) => setStaffForm({ ...staffForm, phone: text })}
            />
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              value={staffForm.email}
              keyboardType="email-address"
              autoCapitalize="none"
              onChangeText={(text) => setStaffForm({ ...staffForm, email: text })}
            />
          </View>
        </View>
      </Modal>

      {/* MODAL 3: STAFF DETAIL */}
      <Modal
        visible={detailStaffModalVisible}
        onClose={() => setDetailStaffModalVisible(false)}
        title="Staff Profile"
        subtitle={selectedStaff ? selectedStaff.staffCode : ""}
        primaryActionTitle="Edit Staff"
        onPrimaryAction={() => {
          setDetailStaffModalVisible(false);
          handleOpenEditStaff(selectedStaff);
        }}
        secondaryActionTitle="Close"
        maxWidth={460}
      >
        {selectedStaff ? (
          <View style={styles.detailContainer}>
            <View style={styles.detailHeader}>
              <View style={styles.avatarLarge}>
                <Text style={styles.avatarLargeText}>
                  {selectedStaff.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </Text>
              </View>
              <View style={styles.detailTitleWrap}>
                <Text style={styles.detailName}>{selectedStaff.name}</Text>
                <View style={styles.detailRoleRow}>
                  {renderRoleBadge(selectedStaff.role)}
                  <Badge
                    variant={selectedStaff.isActive ? "success" : "danger"}
                    size="sm"
                  >
                    {selectedStaff.isActive ? "Active Account" : "Inactive"}
                  </Badge>
                </View>
              </View>
            </View>

            <View style={styles.detailDivider} />

            <View style={styles.detailFieldGrid}>
              <View style={styles.detailFieldItem}>
                <Text style={styles.detailFieldLabel}>Staff Identifier</Text>
                <Text style={styles.detailFieldValue}>{selectedStaff.staffCode}</Text>
              </View>
              <View style={styles.detailFieldItem}>
                <Text style={styles.detailFieldLabel}>Database ID</Text>
                <Text style={styles.detailFieldValue}>#{selectedStaff.id}</Text>
              </View>
              <View style={styles.detailFieldItem}>
                <Text style={styles.detailFieldLabel}>Phone Number</Text>
                <Text style={styles.detailFieldValue}>
                  {selectedStaff.phone || "Not recorded"}
                </Text>
              </View>
              <View style={styles.detailFieldItem}>
                <Text style={styles.detailFieldLabel}>Email</Text>
                <Text style={styles.detailFieldValue}>
                  {selectedStaff.email || "Not recorded"}
                </Text>
              </View>
              <View style={styles.detailFieldItem}>
                <Text style={styles.detailFieldLabel}>Joined</Text>
                <Text style={styles.detailFieldValue}>
                  {new Date(selectedStaff.createdAt).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.detailFieldItem}>
                <Text style={styles.detailFieldLabel}>Last Updated</Text>
                <Text style={styles.detailFieldValue}>
                  {new Date(selectedStaff.updatedAt).toLocaleDateString()}
                </Text>
              </View>
            </View>

            <View style={styles.detailDivider} />

            <Text style={styles.detailSectionTitle}>Kitchen / Store Assignments</Text>
            {(() => {
              const assigned = staffAssignmentsMap.get(String(selectedStaff.id)) || [];
              if (assigned.length === 0) {
                return (
                  <View style={styles.unassignedBox}>
                    <Text style={styles.unassignedBoxText}>
                      No store assignments recorded for this staff member.
                    </Text>
                    <Button
                      title="Assign to Kitchen"
                      variant="secondary"
                      size="sm"
                      icon="plus"
                      onPress={() => {
                        setDetailStaffModalVisible(false);
                        handleOpenCreateAssignment(selectedStaff.id);
                      }}
                      style={{ marginTop: 8 }}
                    />
                  </View>
                );
              }
              return (
                <View style={styles.assignedStoreList}>
                  {assigned.map((st, i) => (
                    <View key={i} style={styles.assignedStoreItem}>
                      <Icon name="store" size={16} color={COLORS.primary} />
                      <View style={{ flex: 1, marginLeft: 8 }}>
                        <Text style={styles.assignedStoreItemTitle}>
                          {st.storeName}
                        </Text>
                        <Text style={styles.assignedStoreItemCode}>
                          Code: {st.storeCode}
                        </Text>
                      </View>
                      <Badge variant="success" size="sm">Active</Badge>
                    </View>
                  ))}
                </View>
              );
            })()}
          </View>
        ) : null}
      </Modal>

      {/* MODAL 4: CREATE STORE ASSIGNMENT */}
      <Modal
        visible={createAssignmentModalVisible}
        onClose={() => setCreateAssignmentModalVisible(false)}
        title="Assign Staff to Kitchen / Store"
        subtitle="Links a staff member to an operational dark store in PostgreSQL"
        primaryActionTitle={formSubmitting ? "Assigning..." : "Confirm Assignment"}
        onPrimaryAction={handleCreateAssignment}
        maxWidth={480}
      >
        <View style={styles.formContainer}>
          {formError ? (
            <View style={styles.formAlertDanger}>
              <Icon name="alert-circle" size={16} color={COLORS.danger} />
              <Text style={styles.formAlertTextDanger}>{formError}</Text>
            </View>
          ) : null}
          {formSuccess ? (
            <View style={styles.formAlertSuccess}>
              <Icon name="check-circle" size={16} color={COLORS.success} />
              <Text style={styles.formAlertTextSuccess}>{formSuccess}</Text>
            </View>
          ) : null}

          <View style={styles.formField}>
            <Text style={styles.label}>
              Select Staff Member <Text style={styles.required}>*</Text>
            </Text>
            <View style={styles.selectionList}>
              {staffList.map((s) => (
                <Pressable
                  key={s.id}
                  style={[
                    styles.selectionItem,
                    assignmentForm.staffId === String(s.id) && styles.selectionItemSelected,
                  ]}
                  onPress={() => setAssignmentForm({ ...assignmentForm, staffId: String(s.id) })}
                >
                  <View>
                    <Text
                      style={[
                        styles.selectionItemTitle,
                        assignmentForm.staffId === String(s.id) && styles.selectionItemTitleSelected,
                      ]}
                    >
                      {s.name}
                    </Text>
                    <Text style={styles.selectionItemSub}>
                      {s.staffCode} • {s.role}
                    </Text>
                  </View>
                  {assignmentForm.staffId === String(s.id) ? (
                    <Icon name="check-circle" size={16} color={COLORS.primary} />
                  ) : null}
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>
              Select Kitchen / Store <Text style={styles.required}>*</Text>
            </Text>
            <View style={styles.selectionList}>
              {stores.map((st) => (
                <Pressable
                  key={st.id}
                  style={[
                    styles.selectionItem,
                    assignmentForm.storeId === String(st.id) && styles.selectionItemSelected,
                  ]}
                  onPress={() => setAssignmentForm({ ...assignmentForm, storeId: String(st.id) })}
                >
                  <View>
                    <Text
                      style={[
                        styles.selectionItemTitle,
                        assignmentForm.storeId === String(st.id) && styles.selectionItemTitleSelected,
                      ]}
                    >
                      {st.storeName}
                    </Text>
                    <Text style={styles.selectionItemSub}>
                      {st.storeCode} • {st.address}
                    </Text>
                  </View>
                  {assignmentForm.storeId === String(st.id) ? (
                    <Icon name="check-circle" size={16} color={COLORS.primary} />
                  ) : null}
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL 5: AUTHENTICATION / SESSION MODAL */}
      <Modal
        visible={authModalVisible}
        onClose={() => setAuthModalVisible(false)}
        title="Kitchen Staff Authentication"
        subtitle="OTP Verification via Macra Express Auth Endpoint"
        primaryActionTitle={formSubmitting ? "Verifying..." : "Verify & Sign In"}
        onPrimaryAction={handleVerifyAuth}
        maxWidth={440}
      >
        <View style={styles.formContainer}>
          {currentUser ? (
            <View style={styles.activeSessionBanner}>
              <Icon name="check-circle" size={20} color={COLORS.success} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.activeSessionTitle}>
                  Signed in as {currentUser.name}
                </Text>
                <Text style={styles.activeSessionSub}>
                  Staff Code: {currentUser.staffCode} • Role: {currentUser.role}
                </Text>
              </View>
              <Button
                title="Sign Out"
                variant="danger"
                size="sm"
                onPress={handleLogout}
              />
            </View>
          ) : null}

          {formError ? (
            <View style={styles.formAlertDanger}>
              <Icon name="alert-circle" size={16} color={COLORS.danger} />
              <Text style={styles.formAlertTextDanger}>{formError}</Text>
            </View>
          ) : null}
          {formSuccess ? (
            <View style={styles.formAlertSuccess}>
              <Icon name="check-circle" size={16} color={COLORS.success} />
              <Text style={styles.formAlertTextSuccess}>{formSuccess}</Text>
            </View>
          ) : null}

          <View style={styles.formField}>
            <Text style={styles.label}>Phone or Email Identifier</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 9999999999"
              placeholderTextColor={COLORS.textMuted}
              value={authForm.identifier}
              onChangeText={(text) => setAuthForm({ ...authForm, identifier: text })}
            />
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>4-Digit OTP Code</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 0000"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="number-pad"
              maxLength={4}
              value={authForm.otp}
              onChangeText={(text) => setAuthForm({ ...authForm, otp: text })}
            />
            <Text style={styles.helperText}>
              Development default OTP is set to 0000.
            </Text>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    padding: 24,
    paddingBottom: 48,
  },
  pageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
    flexWrap: "wrap",
    gap: 16,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  pageTitle: {
    ...TYPOGRAPHY.pageTitle,
    color: COLORS.text,
  },
  pageSubtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  currentUserPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  activeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.success,
  },
  currentUserText: {
    ...TYPOGRAPHY.caption,
    fontWeight: "600",
    color: COLORS.primary,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
    marginBottom: 22,
  },
  kpiCard: {
    flex: 1,
    minWidth: 180,
  },
  tabsContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    marginBottom: 20,
    gap: 12,
  },
  tabBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
    gap: 8,
  },
  tabBtnActive: {
    borderBottomColor: COLORS.primary,
  },
  tabBtnText: {
    ...TYPOGRAPHY.body,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  tabBtnTextActive: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  tableCard: {
    padding: 0,
    overflow: "hidden",
  },
  filterBar: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    backgroundColor: COLORS.surfaceSubtle,
    gap: 12,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 10,
    height: 38,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    outlineStyle: "none",
  },
  filterGroup: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
  },
  roleFilterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  storeFilterChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  filterPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterPillText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  filterPillTextActive: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  codeText: {
    ...TYPOGRAPHY.caption,
    fontFamily: "monospace",
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  cellPrimaryText: {
    ...TYPOGRAPHY.body,
    fontWeight: "500",
    color: COLORS.text,
  },
  cellSubText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  contactText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.text,
  },
  emailText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  dateText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  unassignedText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    fontStyle: "italic",
  },
  storeChipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  storeChip: {
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  storeChipText: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: "500",
  },
  rowActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 6,
  },
  actionIconBtn: {
    padding: 6,
    borderRadius: 4,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  rolesContainer: {
    gap: 16,
  },
  rolesCard: {
    padding: 20,
  },
  roleGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginTop: 16,
  },
  roleCardBox: {
    flex: 1,
    minWidth: 280,
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
  },
  roleCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  roleCardTitle: {
    ...TYPOGRAPHY.sectionTitle,
    fontSize: 14,
  },
  roleCardDesc: {
    ...TYPOGRAPHY.body,
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: 14,
  },
  permissionList: {
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    paddingTop: 12,
  },
  permRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  permText: {
    ...TYPOGRAPHY.caption,
    fontSize: 12,
    color: COLORS.text,
  },
  permDisabled: {
    color: COLORS.textMuted,
  },
  formContainer: {
    gap: 14,
  },
  formAlertDanger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    backgroundColor: "#FEF2F2",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#FCA5A5",
  },
  formAlertTextDanger: {
    ...TYPOGRAPHY.caption,
    color: COLORS.danger,
    fontWeight: "500",
    flex: 1,
  },
  formAlertSuccess: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    backgroundColor: "#F0FDF4",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#86EFAC",
  },
  formAlertTextSuccess: {
    ...TYPOGRAPHY.caption,
    color: COLORS.success,
    fontWeight: "500",
    flex: 1,
  },
  formField: {
    gap: 6,
  },
  label: {
    ...TYPOGRAPHY.caption,
    fontWeight: "600",
    color: COLORS.text,
  },
  required: {
    color: COLORS.danger,
  },
  input: {
    height: 40,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 12,
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    backgroundColor: COLORS.surface,
  },
  helperText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    fontSize: 11,
  },
  roleSelectGrid: {
    gap: 8,
  },
  roleOption: {
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  roleOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: "#EFF6FF",
  },
  roleOptionTitle: {
    ...TYPOGRAPHY.body,
    fontWeight: "600",
    color: COLORS.text,
  },
  roleOptionTitleSelected: {
    color: COLORS.primary,
  },
  roleOptionDesc: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  selectionList: {
    maxHeight: 180,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    overflow: "hidden",
  },
  selectionItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    backgroundColor: COLORS.surface,
  },
  selectionItemSelected: {
    backgroundColor: "#EFF6FF",
  },
  selectionItemTitle: {
    ...TYPOGRAPHY.body,
    fontSize: 13,
    fontWeight: "500",
    color: COLORS.text,
  },
  selectionItemTitleSelected: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  selectionItemSub: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  detailContainer: {
    gap: 12,
  },
  detailHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatarLarge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLargeText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  detailTitleWrap: {
    flex: 1,
  },
  detailName: {
    ...TYPOGRAPHY.sectionTitle,
    fontSize: 16,
  },
  detailRoleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  detailDivider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginVertical: 4,
  },
  detailFieldGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  detailFieldItem: {
    width: "47%",
  },
  detailFieldLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
  },
  detailFieldValue: {
    ...TYPOGRAPHY.body,
    fontWeight: "500",
    color: COLORS.text,
    marginTop: 1,
  },
  detailSectionTitle: {
    ...TYPOGRAPHY.caption,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: COLORS.textSecondary,
  },
  unassignedBox: {
    padding: 12,
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: 6,
    alignItems: "center",
  },
  unassignedBoxText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
  },
  assignedStoreList: {
    gap: 6,
  },
  assignedStoreItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  assignedStoreItemTitle: {
    ...TYPOGRAPHY.body,
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.text,
  },
  assignedStoreItemCode: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  activeSessionBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#F0FDF4",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#86EFAC",
    marginBottom: 8,
  },
  activeSessionTitle: {
    ...TYPOGRAPHY.body,
    fontWeight: "600",
    color: "#166534",
  },
  activeSessionSub: {
    ...TYPOGRAPHY.caption,
    color: "#15803D",
  },
});
