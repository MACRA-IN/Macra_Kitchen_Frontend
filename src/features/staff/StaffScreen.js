import React, { useState, useMemo } from "react";
import {
  View as _View,
  Text as _Text,
  ScrollView as _ScrollView,
  TextInput as _TextInput,
  Pressable as _Pressable,
} from "react-native";
import { COLORS } from "../../theme/colors";
import _SummaryCard from "../../components/ui/SummaryCard";
import _SectionHeading from "../../components/ui/SectionHeading";
import _Card from "../../components/ui/Card";
import _Badge from "../../components/ui/Badge";
import _Button from "../../components/ui/Button";
import _DataTable from "../../components/ui/DataTable";
import _Icon from "../../components/ui/Icon";
import _Modal from "../../components/ui/Modal";
import _LoadingState from "../../components/ui/LoadingState";
import _EmptyState from "../../components/ui/EmptyState";
import { STAFF_ROLES } from "../../services/staff.service";
import styles from "./StaffScreen.styles";
import useStaff from "./hooks/useStaff";

export default function StaffScreen(props) {
  const { selectedStore = "ALL", onSelectStore, onNavigateModule } = props;
  const {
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
  } = useStaff(props);

  // Search filter for Staff Assignment Modal
  const [assignStaffSearch, setAssignStaffSearch] = useState("");

  const filteredStaffForAssignment = useMemo(() => {
    if (!assignStaffSearch.trim()) return staffList;
    const q = assignStaffSearch.toLowerCase().trim();
    return staffList.filter(
      (s) =>
        (s.name && s.name.toLowerCase().includes(q)) ||
        (s.staffCode && s.staffCode.toLowerCase().includes(q)) ||
        (s.role && s.role.toLowerCase().includes(q)) ||
        (s.phone && s.phone.includes(q))
    );
  }, [staffList, assignStaffSearch]);

  // Format badge for role
  const renderRoleBadge = (role) => {
    switch (role) {
      case "SUPER_ADMIN":
        return <_Badge variant="primary">Super Admin</_Badge>;
      case "ORGANIZATION_ADMIN":
        return <_Badge variant="secondary">Org Admin</_Badge>;
      case "KITCHEN_MANAGER":
      case "MANAGER":
        return <_Badge variant="primary">Kitchen Manager</_Badge>;
      case "CHEF":
        return <_Badge variant="warning">Chef</_Badge>;
      case "INVENTORY_STAFF":
      case "KITCHEN_STAFF":
      default:
        return <_Badge variant="neutral">Inventory Staff</_Badge>;
    }
  };

  // Staff Table Column Definitions
  const staffTableColumns = [
    {
      key: "code",
      title: "Staff Code",
      flex: 1,
      minWidth: 100,
      render: (row) => <_Text style={styles.codeText}>{row.staffCode || `#${row.id}`}</_Text>,
    },
    {
      key: "name",
      title: "Employee Name",
      flex: 1.8,
      minWidth: 160,
      render: (row) => (
        <_View>
          <_Text style={styles.cellPrimaryText}>{row.name}</_Text>
          <_Text style={styles.cellSubText}>
            Added {new Date(row.createdAt).toLocaleDateString()}
          </_Text>
        </_View>
      ),
    },
    {
      key: "role",
      title: "Role",
      flex: 1.2,
      minWidth: 120,
      render: (row) => renderRoleBadge(row.role),
    },
    {
      key: "contact",
      title: "Contact Info",
      flex: 1.7,
      minWidth: 160,
      render: (row) => (
        <_View>
          <_Text style={styles.contactText}>{row.phone ? `📞 ${row.phone}` : "No phone"}</_Text>
          {row.email ? (
            <_Text style={styles.emailText} numberOfLines={1}>
              ✉️ {row.email}
            </_Text>
          ) : null}
        </_View>
      ),
    },
    {
      key: "stores",
      title: "Assigned Kitchens",
      flex: 1.8,
      minWidth: 170,
      render: (row) => {
        const assignedStores = staffAssignmentsMap.get(String(row.id)) || [];
        if (assignedStores.length === 0) {
          return <_Text style={styles.unassignedText}>Unassigned</_Text>;
        }
        return (
          <_View style={styles.storeChipsWrap}>
            {assignedStores.map((st, i) => (
              <_View key={i} style={styles.storeChip}>
                <_Text style={styles.storeChipText} numberOfLines={1}>
                  {st.storeName.replace(/^Macra\s+/i, "")}
                </_Text>
              </_View>
            ))}
          </_View>
        );
      },
    },
    {
      key: "status",
      title: "Status",
      flex: 0.9,
      minWidth: 90,
      render: (row) => (
        <_Badge variant={row.isActive ? "success" : "danger"} size="sm">
          {row.isActive ? "Active" : "Inactive"}
        </_Badge>
      ),
    },
    {
      key: "actions",
      title: "Actions",
      flex: 1.9,
      minWidth: 200,
      align: "right",
      render: (row) => (
        <_View style={styles.rowActions}>
          <_Pressable
            style={[styles.actionBtn, styles.viewBtn]}
            onPress={() => handleOpenStaffDetail(row)}
            accessibilityLabel={`View ${row.name} details`}
          >
            <_Text style={styles.viewBtnText}>View</_Text>
          </_Pressable>
          <_Pressable
            style={[styles.actionBtn, styles.editBtn]}
            onPress={() => handleOpenEditStaff(row)}
            accessibilityLabel={`Edit ${row.name}`}
          >
            <_Text style={styles.editBtnText}>Edit</_Text>
          </_Pressable>
          <_Pressable
            style={[styles.actionBtn, styles.assignBtn]}
            onPress={() => handleOpenCreateAssignment(row.id)}
            accessibilityLabel={`Assign ${row.name} to kitchen`}
          >
            <_Text style={styles.assignBtnText}>Assign</_Text>
          </_Pressable>
        </_View>
      ),
    },
  ];

  // Assignments Table Columns
  const assignmentTableColumns = [
    {
      key: "id",
      title: "Assignment ID",
      flex: 1,
      minWidth: 120,
      render: (row) => <_Text style={styles.codeText}>ASN-{row.id}</_Text>,
    },
    {
      key: "staff",
      title: "Staff Member",
      flex: 1.8,
      minWidth: 160,
      render: (row) => (
        <_View>
          <_Text style={styles.cellPrimaryText}>{row.staffName}</_Text>
          <_Text style={styles.cellSubText}>
            {row.staffCode} • {row.staffRole}
          </_Text>
        </_View>
      ),
    },
    {
      key: "store",
      title: "Assigned Kitchen / Store",
      flex: 1.8,
      minWidth: 170,
      render: (row) => (
        <_View>
          <_Text style={styles.cellPrimaryText}>{row.storeName}</_Text>
          <_Text style={styles.cellSubText}>{row.storeCode}</_Text>
        </_View>
      ),
    },
    {
      key: "assignedFrom",
      title: "Assigned Date",
      flex: 1.2,
      minWidth: 120,
      render: (row) => (
        <_Text style={styles.dateText}>
          {new Date(row.assignedFrom || row.createdAt).toLocaleDateString()}
        </_Text>
      ),
    },
    {
      key: "status",
      title: "Assignment Status",
      flex: 1,
      minWidth: 120,
      align: "right",
      render: (row) => (
        <_Badge variant={row.isOngoing ? "success" : "neutral"} size="sm">
          {row.isOngoing ? "Active Ongoing" : "Ended"}
        </_Badge>
      ),
    },
  ];

  return (
    <_ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Page Header */}
      <_View style={styles.pageHeader}>
        <_View>
          <_View style={styles.titleRow}>
            <_Text style={styles.pageTitle}>Staff & Kitchen Assignments</_Text>
            {currentUser ? (
              <_Pressable style={styles.currentUserPill} onPress={() => setAuthModalVisible(true)}>
                <_View style={styles.activeDot} />
                <_Text style={styles.currentUserText}>
                  {currentUser.name} ({currentUser.role})
                </_Text>
              </_Pressable>
            ) : null}
          </_View>
          <_Text style={styles.pageSubtitle}>
            Live team directory, dark store assignments, and role-based permissions from PostgreSQL.
          </_Text>
        </_View>

        <_View style={styles.headerActions}>
          <_Button
            title="Refresh"
            variant="secondary"
            size="md"
            icon="repeat"
            onPress={loadData}
            disabled={isLoading}
          />
          <_Button
            title="Assign Staff"
            variant="secondary"
            size="md"
            icon="plus"
            onPress={() => handleOpenCreateAssignment()}
          />
          <_Button
            title="Add Staff"
            variant="primary"
            size="md"
            icon="plus"
            onPress={handleOpenCreateStaff}
          />
        </_View>
      </_View>

      {/* Summary KPI Cards */}
      <_View style={styles.kpiGrid}>
        <_SummaryCard
          title="Total Team"
          value={isLoading ? "..." : String(totalStaffCount)}
          subtitle="Registered staff"
          icon="users"
          status={totalStaffCount > 0 ? "success" : "neutral"}
          style={styles.kpiCard}
        />
        <_SummaryCard
          title="Kitchen Managers"
          value={isLoading ? "..." : String(managersCount)}
          subtitle="Operations leadership"
          icon="check-circle"
          status="primary"
          style={styles.kpiCard}
        />
        <_SummaryCard
          title="Chefs & Culinary"
          value={isLoading ? "..." : String(chefsCount)}
          subtitle="Food preparation"
          icon="award"
          status="warning"
          style={styles.kpiCard}
        />
        <_SummaryCard
          title="Active Assignments"
          value={isLoading ? "..." : String(activeAssignmentsCount)}
          subtitle="Store-linked roles"
          icon="store"
          status="neutral"
          style={styles.kpiCard}
        />
      </_View>

      {/* View Navigation Tabs */}
      <_View style={styles.tabsContainer}>
        <_Pressable
          style={[styles.tabBtn, activeTab === "directory" && styles.tabBtnActive]}
          onPress={() => setActiveTab("directory")}
        >
          <_Icon
            name="users"
            size={16}
            color={activeTab === "directory" ? COLORS.primary : COLORS.textSecondary}
          />
          <_Text style={[styles.tabBtnText, activeTab === "directory" && styles.tabBtnTextActive]}>
            Staff Directory ({staffList.length})
          </_Text>
        </_Pressable>

        <_Pressable
          style={[styles.tabBtn, activeTab === "assignments" && styles.tabBtnActive]}
          onPress={() => setActiveTab("assignments")}
        >
          <_Icon
            name="store"
            size={16}
            color={activeTab === "assignments" ? COLORS.primary : COLORS.textSecondary}
          />
          <_Text
            style={[styles.tabBtnText, activeTab === "assignments" && styles.tabBtnTextActive]}
          >
            Store Assignments ({assignments.length})
          </_Text>
        </_Pressable>

        <_Pressable
          style={[styles.tabBtn, activeTab === "roles" && styles.tabBtnActive]}
          onPress={() => setActiveTab("roles")}
        >
          <_Icon
            name="shield"
            size={16}
            color={activeTab === "roles" ? COLORS.primary : COLORS.textSecondary}
          />
          <_Text style={[styles.tabBtnText, activeTab === "roles" && styles.tabBtnTextActive]}>
            Role Permissions
          </_Text>
        </_Pressable>
      </_View>

      {/* TAB 1: STAFF DIRECTORY */}
      {activeTab === "directory" ? (
        <_Card style={styles.tableCard}>
          {/* Filters Bar */}
          <_View style={styles.filterBar}>
            <_View style={styles.searchWrap}>
              <_Icon name="search" size={16} color={COLORS.textSecondary} />
              <_TextInput
                style={styles.searchInput}
                placeholder="Search staff by name, code, phone, or email..."
                placeholderTextColor={COLORS.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery ? (
                <_Pressable onPress={() => setSearchQuery("")}>
                  <_Icon name="close" size={14} color={COLORS.textSecondary} />
                </_Pressable>
              ) : null}
            </_View>

            <_View style={styles.filterGroup}>
              {/* Role filter */}
              <_View style={styles.roleFilterRow}>
                {[
                  { label: "All Roles", value: "ALL" },
                  { label: "Managers", value: "MANAGER" },
                  { label: "Chefs", value: "CHEF" },
                  { label: "Staff", value: "STAFF" },
                  { label: "Admins", value: "ADMIN" },
                ].map((r) => (
                  <_Pressable
                    key={r.value}
                    style={[styles.filterPill, roleFilter === r.value && styles.filterPillActive]}
                    onPress={() => setRoleFilter(r.value)}
                  >
                    <_Text
                      style={[
                        styles.filterPillText,
                        roleFilter === r.value && styles.filterPillTextActive,
                      ]}
                    >
                      {r.label}
                    </_Text>
                  </_Pressable>
                ))}
              </_View>

              {/* Status filter */}
              <_View style={styles.roleFilterRow}>
                {["ALL", "ACTIVE", "INACTIVE"].map((st) => (
                  <_Pressable
                    key={st}
                    style={[styles.filterPill, statusFilter === st && styles.filterPillActive]}
                    onPress={() => setStatusFilter(st)}
                  >
                    <_Text
                      style={[
                        styles.filterPillText,
                        statusFilter === st && styles.filterPillTextActive,
                      ]}
                    >
                      {st === "ALL" ? "All Status" : st}
                    </_Text>
                  </_Pressable>
                ))}
              </_View>
            </_View>
          </_View>

          {/* Table Content */}
          {isLoading ? (
            <_LoadingState message="Loading staff directory from database..." />
          ) : error ? (
            <_EmptyState
              title="Database Connection Error"
              description={error}
              icon="alert-circle"
              actionLabel="Retry"
              onAction={loadData}
            />
          ) : filteredStaff.length === 0 ? (
            <_EmptyState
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
            <_DataTable
              columns={staffTableColumns}
              data={filteredStaff}
              keyExtractor={(item) => String(item.id)}
            />
          )}
        </_Card>
      ) : null}

      {/* TAB 2: STORE ASSIGNMENTS */}
      {activeTab === "assignments" ? (
        <_Card style={styles.tableCard}>
          {/* Store Filter Bar */}
          <_View style={styles.filterBar}>
            <_View style={styles.searchWrap}>
              <_Icon name="search" size={16} color={COLORS.textSecondary} />
              <_TextInput
                style={styles.searchInput}
                placeholder="Search assignments by staff name, code, or store..."
                placeholderTextColor={COLORS.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </_View>

            <_View style={styles.storeFilterChips}>
              <_Pressable
                style={[
                  styles.filterPill,
                  assignmentStoreFilter === "ALL" && styles.filterPillActive,
                ]}
                onPress={() => {
                  setAssignmentStoreFilter("ALL");
                  if (onSelectStore) onSelectStore("ALL");
                }}
              >
                <_Text
                  style={[
                    styles.filterPillText,
                    assignmentStoreFilter === "ALL" && styles.filterPillTextActive,
                  ]}
                >
                  All Stores ({assignments.length})
                </_Text>
              </_Pressable>

              {stores.map((st) => (
                <_Pressable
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
                  <_Text
                    style={[
                      styles.filterPillText,
                      String(assignmentStoreFilter) === String(st.id) &&
                        styles.filterPillTextActive,
                    ]}
                  >
                    {st.storeName.replace(/^Macra\s+/i, "")}
                  </_Text>
                </_Pressable>
              ))}
            </_View>
          </_View>

          {isLoading ? (
            <_LoadingState message="Loading store assignments from database..." />
          ) : filteredAssignments.length === 0 ? (
            <_EmptyState
              title="No store assignments found"
              description="No active store assignments match the selected store filter."
              icon="store"
              actionLabel="Create Assignment"
              onAction={() => handleOpenCreateAssignment()}
            />
          ) : (
            <_DataTable
              columns={assignmentTableColumns}
              data={filteredAssignments}
              keyExtractor={(item) => String(item.id)}
            />
          )}
        </_Card>
      ) : null}

      {/* TAB 3: ROLE PERMISSIONS MATRIX */}
      {activeTab === "roles" ? (
        <_View style={styles.rolesContainer}>
          <_Card style={styles.rolesCard}>
            <_SectionHeading
              title="Backend Staff Roles & Permissions Architecture"
              subtitle="Enforced by Macra Kitchen API authentication, JWT claims, and Prisma StaffRole enum"
            />

            <_View style={styles.roleGrid}>
              {/* MANAGER */}
              <_View style={styles.roleCardBox}>
                <_View style={styles.roleCardHeader}>
                  <_Badge variant="primary" size="md">
                    MANAGER
                  </_Badge>
                  <_Text style={styles.roleCardTitle}>Kitchen Operations Manager</_Text>
                </_View>
                <_Text style={styles.roleCardDesc}>
                  Executive oversight over one or more dark stores. Full authority to manage staff
                  rosters, store assignments, catalog, and inventory.
                </_Text>
                <_View style={styles.permissionList}>
                  <_View style={styles.permRow}>
                    <_Icon name="check-circle" size={14} color={COLORS.success} />
                    <_Text style={styles.permText}>Manage Kitchen Staff & Create Assignments</_Text>
                  </_View>
                  <_View style={styles.permRow}>
                    <_Icon name="check-circle" size={14} color={COLORS.success} />
                    <_Text style={styles.permText}>
                      Stock Operations: Receipts, Transfers, Adjustments
                    </_Text>
                  </_View>
                  <_View style={styles.permRow}>
                    <_Icon name="check-circle" size={14} color={COLORS.success} />
                    <_Text style={styles.permText}>Create & Edit Dark Store Locations</_Text>
                  </_View>
                  <_View style={styles.permRow}>
                    <_Icon name="check-circle" size={14} color={COLORS.success} />
                    <_Text style={styles.permText}>
                      View Executive Analytics & Inventory History
                    </_Text>
                  </_View>
                </_View>
              </_View>

              {/* CHEF */}
              <_View style={styles.roleCardBox}>
                <_View style={styles.roleCardHeader}>
                  <_Badge variant="warning" size="md">
                    CHEF
                  </_Badge>
                  <_Text style={styles.roleCardTitle}>Culinary Specialist / Head Chef</_Text>
                </_View>
                <_Text style={styles.roleCardDesc}>
                  Responsible for kitchen food preparation, recipe formulation, component
                  preparation, and ingredient consumption tracking.
                </_Text>
                <_View style={styles.permissionList}>
                  <_View style={styles.permRow}>
                    <_Icon name="check-circle" size={14} color={COLORS.success} />
                    <_Text style={styles.permText}>
                      Record Production Batches & Prepared Movements
                    </_Text>
                  </_View>
                  <_View style={styles.permRow}>
                    <_Icon name="check-circle" size={14} color={COLORS.success} />
                    <_Text style={styles.permText}>Record Ingredient Consumption & Wastage</_Text>
                  </_View>
                  <_View style={styles.permRow}>
                    <_Icon name="check-circle" size={14} color={COLORS.success} />
                    <_Text style={styles.permText}>Report Quality & Shortage Issues</_Text>
                  </_View>
                  <_View style={styles.permRow}>
                    <_Icon name="close" size={14} color={COLORS.textMuted} />
                    <_Text style={[styles.permText, styles.permDisabled]}>
                      Cannot mutate staff roster or store config
                    </_Text>
                  </_View>
                </_View>
              </_View>

              {/* KITCHEN_STAFF */}
              <_View style={styles.roleCardBox}>
                <_View style={styles.roleCardHeader}>
                  <_Badge variant="neutral" size="md">
                    KITCHEN_STAFF
                  </_Badge>
                  <_Text style={styles.roleCardTitle}>Kitchen Operations Staff</_Text>
                </_View>
                <_Text style={styles.roleCardDesc}>
                  Frontline kitchen workers performing packing, inventory counts, checklist
                  execution, and handling.
                </_Text>
                <_View style={styles.permissionList}>
                  <_View style={styles.permRow}>
                    <_Icon name="check-circle" size={14} color={COLORS.success} />
                    <_Text style={styles.permText}>Execute SOP Checklists & Tasks</_Text>
                  </_View>
                  <_View style={styles.permRow}>
                    <_Icon name="check-circle" size={14} color={COLORS.success} />
                    <_Text style={styles.permText}>
                      View Inventory Balances at Assigned Stores
                    </_Text>
                  </_View>
                  <_View style={styles.permRow}>
                    <_Icon name="check-circle" size={14} color={COLORS.success} />
                    <_Text style={styles.permText}>Report Kitchen Operational Issues</_Text>
                  </_View>
                  <_View style={styles.permRow}>
                    <_Icon name="close" size={14} color={COLORS.textMuted} />
                    <_Text style={[styles.permText, styles.permDisabled]}>
                      Cannot create staff or override store assignments
                    </_Text>
                  </_View>
                </_View>
              </_View>
            </_View>
          </_Card>
        </_View>
      ) : null}

      {/* MODAL 1: ADD STAFF */}
      <_Modal
        visible={createStaffModalVisible}
        onClose={() => setCreateStaffModalVisible(false)}
        title="Add Kitchen Staff Member"
        subtitle="Registers a new employee into the PostgreSQL database"
        primaryActionTitle={formSubmitting ? "Creating..." : "Create Staff"}
        onPrimaryAction={handleCreateStaff}
        maxWidth={500}
      >
        <_View style={styles.formContainer}>
          {formError ? (
            <_View style={styles.formAlertDanger}>
              <_Icon name="alert-circle" size={16} color={COLORS.danger} />
              <_Text style={styles.formAlertTextDanger}>{formError}</_Text>
            </_View>
          ) : null}
          {formSuccess ? (
            <_View style={styles.formAlertSuccess}>
              <_Icon name="check-circle" size={16} color={COLORS.success} />
              <_Text style={styles.formAlertTextSuccess}>{formSuccess}</_Text>
            </_View>
          ) : null}

          <_View style={styles.formField}>
            <_Text style={styles.label}>
              Full Name <_Text style={styles.required}>*</_Text>
            </_Text>
            <_TextInput
              style={styles.input}
              placeholder="e.g. Ramesh Kumar"
              placeholderTextColor={COLORS.textMuted}
              value={staffForm.name}
              onChangeText={(text) => setStaffForm({ ...staffForm, name: text })}
            />
          </_View>

          <_View style={styles.formField}>
            <_Text style={styles.label}>
              Operational Role <_Text style={styles.required}>*</_Text>
            </_Text>
            <_View style={styles.roleSelectGrid}>
              {STAFF_ROLES.map((r) => (
                <_Pressable
                  key={r.value}
                  style={[
                    styles.roleOption,
                    staffForm.role === r.value && styles.roleOptionSelected,
                  ]}
                  onPress={() => setStaffForm({ ...staffForm, role: r.value })}
                >
                  <_Text
                    style={[
                      styles.roleOptionTitle,
                      staffForm.role === r.value && styles.roleOptionTitleSelected,
                    ]}
                  >
                    {r.label}
                  </_Text>
                  <_Text style={styles.roleOptionDesc}>{r.description}</_Text>
                </_Pressable>
              ))}
            </_View>
          </_View>

          <_View style={styles.formField}>
            <_Text style={styles.label}>Phone Number</_Text>
            <_TextInput
              style={styles.input}
              placeholder="e.g. 9876543210"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="phone-pad"
              maxLength={10}
              value={staffForm.phone}
              onChangeText={(text) =>
                setStaffForm({
                  ...staffForm,
                  phone: text.replace(/[^0-9]/g, "").slice(0, 10),
                })
              }
            />
          </_View>

          <_View style={styles.formField}>
            <_Text style={styles.label}>Email Address</_Text>
            <_TextInput
              style={styles.input}
              placeholder="e.g. ramesh@macrakitchen.com"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              value={staffForm.email}
              onChangeText={(text) => setStaffForm({ ...staffForm, email: text })}
            />
          </_View>

          <_View style={styles.formField}>
            <_Text style={styles.label}>Date of Birth</_Text>
            <_View style={styles.dateInputWrap}>
              <input
                type="date"
                value={staffForm.dateOfBirth ? staffForm.dateOfBirth.slice(0, 10) : ""}
                max={new Date().toISOString().split("T")[0]}
                onChange={(e) => setStaffForm({ ...staffForm, dateOfBirth: e.target.value })}
                style={styles.datePickerNative}
              />
            </_View>
          </_View>
        </_View>
      </_Modal>

      {/* MODAL 2: EDIT STAFF */}
      <_Modal
        visible={editStaffModalVisible}
        onClose={() => setEditStaffModalVisible(false)}
        title="Edit Staff Member"
        subtitle={
          selectedStaff ? `Updating ${selectedStaff.staffCode} (${selectedStaff.name})` : ""
        }
        primaryActionTitle={formSubmitting ? "Saving..." : "Save Changes"}
        onPrimaryAction={handleUpdateStaff}
        primaryActionLoading={formSubmitting}
        destructiveActionTitle="Delete Staff"
        onDestructiveAction={() => handleRequestDeleteStaff(selectedStaff)}
        destructiveActionDisabled={
          formSubmitting ||
          (currentUser && selectedStaff && String(currentUser.id) === String(selectedStaff.id))
        }
        maxWidth={500}
      >
        <_View style={styles.formContainer}>
          {formError ? (
            <_View style={styles.formAlertDanger}>
              <_Icon name="alert-circle" size={16} color={COLORS.danger} />
              <_Text style={styles.formAlertTextDanger}>{formError}</_Text>
            </_View>
          ) : null}
          {formSuccess ? (
            <_View style={styles.formAlertSuccess}>
              <_Icon name="check-circle" size={16} color={COLORS.success} />
              <_Text style={styles.formAlertTextSuccess}>{formSuccess}</_Text>
            </_View>
          ) : null}

          <_View style={styles.formField}>
            <_Text style={styles.label}>Full Name</_Text>
            <_TextInput
              style={styles.input}
              value={staffForm.name}
              onChangeText={(text) => setStaffForm({ ...staffForm, name: text })}
            />
          </_View>

          <_View style={styles.formField}>
            <_Text style={styles.label}>Role</_Text>
            <_View style={styles.dropdownSelect}>
              <select
                value={staffForm.role}
                onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                style={styles.selectNative}
              >
                {STAFF_ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </_View>
          </_View>

          <_View style={styles.formField}>
            <_Text style={styles.label}>Account Status</_Text>
            <_Pressable
              style={[
                styles.statusToggleBtn,
                staffForm.isActive ? styles.statusToggleBtnActive : styles.statusToggleBtnInactive,
              ]}
              onPress={() => setStaffForm((prev) => ({ ...prev, isActive: !prev.isActive }))}
              accessibilityRole="switch"
              accessibilityState={{ checked: !!staffForm.isActive }}
            >
              <_View style={styles.statusTogglePill}>
                <_Icon
                  name={staffForm.isActive ? "check-circle" : "close-circle"}
                  size={16}
                  color={staffForm.isActive ? "#166534" : "#991B1B"}
                />
                <_Text
                  style={[
                    styles.statusToggleText,
                    staffForm.isActive
                      ? styles.statusToggleTextActive
                      : styles.statusToggleTextInactive,
                  ]}
                >
                  {staffForm.isActive ? "Active Account" : "Inactive / Suspended"}
                </_Text>
              </_View>
              <_View
                style={[
                  styles.toggleTrack,
                  staffForm.isActive ? styles.toggleTrackActive : styles.toggleTrackInactive,
                ]}
              >
                <_View
                  style={[
                    styles.toggleThumb,
                    staffForm.isActive ? styles.toggleThumbActive : styles.toggleThumbInactive,
                  ]}
                />
              </_View>
            </_Pressable>
          </_View>

          <_View style={styles.formField}>
            <_Text style={styles.label}>Phone Number</_Text>
            <_TextInput
              style={styles.input}
              placeholder="e.g. 9876543210"
              placeholderTextColor={COLORS.textMuted}
              value={staffForm.phone}
              keyboardType="phone-pad"
              maxLength={10}
              onChangeText={(text) =>
                setStaffForm({
                  ...staffForm,
                  phone: text.replace(/[^0-9]/g, "").slice(0, 10),
                })
              }
            />
          </_View>

          <_View style={styles.formField}>
            <_Text style={styles.label}>Email Address</_Text>
            <_TextInput
              style={styles.input}
              placeholder="e.g. ramesh@macrakitchen.com"
              placeholderTextColor={COLORS.textMuted}
              value={staffForm.email}
              keyboardType="email-address"
              autoCapitalize="none"
              onChangeText={(text) => setStaffForm({ ...staffForm, email: text })}
            />
          </_View>

          <_View style={styles.formField}>
            <_Text style={styles.label}>Date of Birth</_Text>
            <_View style={styles.dateInputWrap}>
              <input
                type="date"
                value={staffForm.dateOfBirth ? staffForm.dateOfBirth.slice(0, 10) : ""}
                max={new Date().toISOString().split("T")[0]}
                onChange={(e) => setStaffForm({ ...staffForm, dateOfBirth: e.target.value })}
                style={styles.datePickerNative}
              />
            </_View>
          </_View>

          <_View style={styles.formField}>
            <_View style={styles.sectionHeaderRow}>
              <_Text style={styles.label}>Assigned Kitchens / Stores</_Text>
              <_Button
                title="+ Assign to Kitchen"
                variant="secondary"
                size="sm"
                icon="plus"
                onPress={() => {
                  setEditStaffModalVisible(false);
                  handleOpenCreateAssignment(selectedStaff.id);
                }}
              />
            </_View>
            {selectedStaff &&
            (staffAssignmentsMap.get(String(selectedStaff.id)) || []).length > 0 ? (
              <_View style={styles.editAssignedStoreList}>
                {(staffAssignmentsMap.get(String(selectedStaff.id)) || []).map((st) => (
                  <_View key={st.storeId} style={styles.editAssignedStoreCard}>
                    <_View style={styles.editAssignedStoreCardLeft}>
                      <_Icon name="store" size={18} color={COLORS.primary} />
                      <_View style={{ marginLeft: 10 }}>
                        <_Text style={styles.editStoreName}>{st.storeName}</_Text>
                        <_Text style={styles.editStoreCode}>Code: {st.storeCode}</_Text>
                      </_View>
                    </_View>
                    <_Pressable
                      style={styles.removeStoreBtnElegant}
                      onPress={() => handleRemoveAssignment(st.assignmentId)}
                      accessibilityLabel={`Remove from ${st.storeName}`}
                      disabled={removingAssignmentId === st.assignmentId}
                    >
                      <_Icon name="close" size={14} color={COLORS.danger} />
                    </_Pressable>
                  </_View>
                ))}
              </_View>
            ) : (
              <_View style={styles.unassignedBoxSubtle}>
                <_Text style={styles.unassignedText}>No kitchens currently assigned</_Text>
              </_View>
            )}
          </_View>
        </_View>
      </_Modal>

      {/* MODAL 3: STAFF DETAIL */}
      <_Modal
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
          <_View style={styles.detailContainer}>
            <_View style={styles.detailHeader}>
              <_View style={styles.avatarLarge}>
                <_Text style={styles.avatarLargeText}>
                  {selectedStaff.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </_Text>
              </_View>
              <_View style={styles.detailTitleWrap}>
                <_Text style={styles.detailName}>{selectedStaff.name}</_Text>
                <_View style={styles.detailRoleRow}>
                  {renderRoleBadge(selectedStaff.role)}
                  <_Badge variant={selectedStaff.isActive ? "success" : "danger"} size="sm">
                    {selectedStaff.isActive ? "Active Account" : "Inactive"}
                  </_Badge>
                </_View>
              </_View>
            </_View>

            <_View style={styles.detailDivider} />

            <_View style={styles.detailFieldGrid}>
              <_View style={styles.detailFieldItem}>
                <_Text style={styles.detailFieldLabel}>Staff Identifier</_Text>
                <_Text style={styles.detailFieldValue}>{selectedStaff.staffCode}</_Text>
              </_View>
              <_View style={styles.detailFieldItem}>
                <_Text style={styles.detailFieldLabel}>Database ID</_Text>
                <_Text style={styles.detailFieldValue}>#{selectedStaff.id}</_Text>
              </_View>
              <_View style={styles.detailFieldItem}>
                <_Text style={styles.detailFieldLabel}>Phone Number</_Text>
                <_Text style={styles.detailFieldValue}>
                  {selectedStaff.phone || "Not recorded"}
                </_Text>
              </_View>
              <_View style={styles.detailFieldItem}>
                <_Text style={styles.detailFieldLabel}>Email</_Text>
                <_Text style={styles.detailFieldValue}>
                  {selectedStaff.email || "Not recorded"}
                </_Text>
              </_View>
              <_View style={styles.detailFieldItem}>
                <_Text style={styles.detailFieldLabel}>Date of Birth</_Text>
                <_Text style={styles.detailFieldValue}>
                  {selectedStaff.dateOfBirth
                    ? new Date(selectedStaff.dateOfBirth).toLocaleDateString()
                    : "Not recorded"}
                </_Text>
              </_View>
              <_View style={styles.detailFieldItem}>
                <_Text style={styles.detailFieldLabel}>Joined</_Text>
                <_Text style={styles.detailFieldValue}>
                  {new Date(selectedStaff.createdAt).toLocaleDateString()}
                </_Text>
              </_View>
              <_View style={styles.detailFieldItem}>
                <_Text style={styles.detailFieldLabel}>Last Updated</_Text>
                <_Text style={styles.detailFieldValue}>
                  {new Date(selectedStaff.updatedAt).toLocaleDateString()}
                </_Text>
              </_View>
            </_View>

            <_View style={styles.detailDivider} />

            <_Text style={styles.detailSectionTitle}>Kitchen / Store Assignments</_Text>
            {(() => {
              const assigned = staffAssignmentsMap.get(String(selectedStaff.id)) || [];
              if (assigned.length === 0) {
                return (
                  <_View style={styles.unassignedBox}>
                    <_Text style={styles.unassignedBoxText}>
                      No store assignments recorded for this staff member.
                    </_Text>
                  </_View>
                );
              }
              return (
                <_View style={styles.assignedStoreList}>
                  {assigned.map((st, i) => (
                    <_View key={i} style={styles.assignedStoreItem}>
                      <_Icon name="store" size={16} color={COLORS.primary} />
                      <_View style={{ flex: 1, marginLeft: 8 }}>
                        <_Text style={styles.assignedStoreItemTitle}>{st.storeName}</_Text>
                        <_Text style={styles.assignedStoreItemCode}>Code: {st.storeCode}</_Text>
                      </_View>
                      <_Badge variant="success" size="sm">
                        Active
                      </_Badge>
                    </_View>
                  ))}
                </_View>
              );
            })()}
          </_View>
        ) : null}
      </_Modal>

      {/* MODAL 4: CREATE STORE ASSIGNMENT */}
      <_Modal
        visible={createAssignmentModalVisible}
        onClose={() => {
          setCreateAssignmentModalVisible(false);
          setAssignStaffSearch("");
        }}
        title="Assign Staff to Kitchen / Store"
        subtitle="Links a staff member to an operational dark store in PostgreSQL"
        primaryActionTitle={formSubmitting ? "Assigning..." : "Confirm Assignment"}
        onPrimaryAction={handleCreateAssignment}
        maxWidth={480}
      >
        <_ScrollView
          style={styles.modalScrollBody}
          contentContainerStyle={styles.formContainer}
          nestedScrollEnabled={true}
          showsVerticalScrollIndicator={true}
        >
          {formError ? (
            <_View style={styles.formAlertDanger}>
              <_Icon name="alert-circle" size={16} color={COLORS.danger} />
              <_Text style={styles.formAlertTextDanger}>{formError}</_Text>
            </_View>
          ) : null}
          {formSuccess ? (
            <_View style={styles.formAlertSuccess}>
              <_Icon name="check-circle" size={16} color={COLORS.success} />
              <_Text style={styles.formAlertTextSuccess}>{formSuccess}</_Text>
            </_View>
          ) : null}

          <_View style={styles.formField}>
            <_Text style={styles.label}>
              Select Staff Member <_Text style={styles.required}>*</_Text>
            </_Text>
            <_View style={styles.modalSearchBox}>
              <_Icon name="search" size={15} color={COLORS.textMuted} />
              <_TextInput
                style={styles.modalSearchInput}
                placeholder="Search staff by name, code, or role..."
                placeholderTextColor={COLORS.textMuted}
                value={assignStaffSearch}
                onChangeText={setAssignStaffSearch}
              />
              {assignStaffSearch ? (
                <_Pressable
                  onPress={() => setAssignStaffSearch("")}
                  style={styles.modalSearchClearBtn}
                  accessibilityLabel="Clear search"
                >
                  <_Icon name="close" size={13} color={COLORS.textMuted} />
                </_Pressable>
              ) : null}
            </_View>
            <_ScrollView
              style={styles.selectionList3Items}
              nestedScrollEnabled={true}
              showsVerticalScrollIndicator={true}
            >
              {filteredStaffForAssignment.length === 0 ? (
                <_View style={styles.emptySearchItem}>
                  <_Text style={styles.emptySearchText}>No matching staff members found</_Text>
                </_View>
              ) : (
                filteredStaffForAssignment.map((s) => (
                  <_Pressable
                    key={s.id}
                    style={[
                      styles.selectionItem,
                      assignmentForm.staffId === String(s.id) && styles.selectionItemSelected,
                    ]}
                    onPress={() => handleSelectStaffForAssignment(s.id)}
                  >
                    <_View>
                      <_Text
                        style={[
                          styles.selectionItemTitle,
                          assignmentForm.staffId === String(s.id) &&
                            styles.selectionItemTitleSelected,
                        ]}
                      >
                        {s.name}
                      </_Text>
                      <_Text style={styles.selectionItemSub}>
                        {s.staffCode} • {s.role}
                      </_Text>
                    </_View>
                    {assignmentForm.staffId === String(s.id) ? (
                      <_Icon name="check-circle" size={16} color={COLORS.primary} />
                    ) : null}
                  </_Pressable>
                ))
              )}
            </_ScrollView>
          </_View>

          <_View style={styles.formField}>
            <_Text style={styles.label}>
              Select Kitchen / Store <_Text style={styles.required}>*</_Text>
            </_Text>
            <_ScrollView
              style={styles.selectionList}
              nestedScrollEnabled={true}
              showsVerticalScrollIndicator={true}
            >
              {stores.map((st) => (
                <_Pressable
                  key={st.id}
                  style={[
                    styles.selectionItem,
                    assignmentForm.storeId === String(st.id) && styles.selectionItemSelected,
                  ]}
                  onPress={() => setAssignmentForm({ ...assignmentForm, storeId: String(st.id) })}
                >
                  <_View>
                    <_Text
                      style={[
                        styles.selectionItemTitle,
                        assignmentForm.storeId === String(st.id) &&
                          styles.selectionItemTitleSelected,
                      ]}
                    >
                      {st.storeName}
                    </_Text>
                    <_Text style={styles.selectionItemSub}>
                      {st.storeCode} • {st.address}
                    </_Text>
                  </_View>
                  {assignmentForm.storeId === String(st.id) ? (
                    <_Icon name="check-circle" size={16} color={COLORS.primary} />
                  ) : null}
                </_Pressable>
              ))}
            </_ScrollView>
          </_View>
        </_ScrollView>
      </_Modal>

      {/* MODAL 5: AUTHENTICATION / SESSION MODAL */}
      <_Modal
        visible={authModalVisible}
        onClose={() => setAuthModalVisible(false)}
        title="Kitchen Staff Authentication"
        subtitle="OTP Verification via Macra Express Auth Endpoint"
        primaryActionTitle={formSubmitting ? "Verifying..." : "Verify & Sign In"}
        onPrimaryAction={handleVerifyAuth}
        maxWidth={440}
      >
        <_View style={styles.formContainer}>
          {currentUser ? (
            <_View style={styles.activeSessionBanner}>
              <_Icon name="check-circle" size={20} color={COLORS.success} />
              <_View style={{ flex: 1, marginLeft: 10 }}>
                <_Text style={styles.activeSessionTitle}>Signed in as {currentUser.name}</_Text>
                <_Text style={styles.activeSessionSub}>
                  Staff Code: {currentUser.staffCode} • Role: {currentUser.role}
                </_Text>
              </_View>
              <_Button title="Sign Out" variant="danger" size="sm" onPress={handleLogout} />
            </_View>
          ) : null}

          {formError ? (
            <_View style={styles.formAlertDanger}>
              <_Icon name="alert-circle" size={16} color={COLORS.danger} />
              <_Text style={styles.formAlertTextDanger}>{formError}</_Text>
            </_View>
          ) : null}
          {formSuccess ? (
            <_View style={styles.formAlertSuccess}>
              <_Icon name="check-circle" size={16} color={COLORS.success} />
              <_Text style={styles.formAlertTextSuccess}>{formSuccess}</_Text>
            </_View>
          ) : null}

          <_View style={styles.formField}>
            <_Text style={styles.label}>Phone or Email Identifier</_Text>
            <_TextInput
              style={styles.input}
              placeholder="e.g. 9999999999"
              placeholderTextColor={COLORS.textMuted}
              value={authForm.identifier}
              onChangeText={(text) => setAuthForm({ ...authForm, identifier: text })}
            />
          </_View>

          <_View style={styles.formField}>
            <_Text style={styles.label}>4-Digit OTP Code</_Text>
            <_TextInput
              style={styles.input}
              placeholder="e.g. 0000"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="number-pad"
              maxLength={4}
              value={authForm.otp}
              onChangeText={(text) => setAuthForm({ ...authForm, otp: text })}
            />
            <_Text style={styles.helperText}>Development default OTP is set to 0000.</_Text>
          </_View>
        </_View>
      </_Modal>

      {/* MODAL 6: DELETE STAFF CONFIRMATION */}
      <_Modal
        visible={deleteConfirmModalVisible}
        onClose={() => !isDeletingStaff && setDeleteConfirmModalVisible(false)}
        title="Delete Staff Member"
        subtitle={
          selectedStaff
            ? `Permanently remove ${selectedStaff.name} (${selectedStaff.staffCode})`
            : "Remove staff member"
        }
        primaryActionTitle={isDeletingStaff ? "Deleting..." : "Delete Staff"}
        primaryActionVariant="danger"
        primaryActionLoading={isDeletingStaff}
        onPrimaryAction={handleConfirmDeleteStaff}
        secondaryActionTitle="Cancel"
        maxWidth={460}
      >
        <_View style={styles.formContainer}>
          {formError ? (
            <_View style={styles.formAlertDanger}>
              <_Icon name="alert-circle" size={16} color={COLORS.danger} />
              <_Text style={styles.formAlertTextDanger}>{formError}</_Text>
            </_View>
          ) : null}
          <_Text style={styles.deleteConfirmText}>
            Are you sure you want to permanently delete{" "}
            <_Text style={{ fontWeight: "700", color: COLORS.textPrimary }}>
              {selectedStaff?.name}
            </_Text>{" "}
            ({selectedStaff?.staffCode})?
          </_Text>
          <_Text style={[styles.deleteConfirmSubtext, { marginTop: 8 }]}>
            This will permanently remove their profile, system credentials, and active kitchen store
            assignments from the database. This action cannot be undone.
          </_Text>
        </_View>
      </_Modal>
    </_ScrollView>
  );
}
