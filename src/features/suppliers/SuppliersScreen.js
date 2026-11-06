import {
  View as _View,
  Text as _Text,
  ScrollView as _ScrollView,
  TextInput as _TextInput,
  Pressable as _Pressable,
} from "react-native";
import { COLORS } from "../../theme/colors";
import SummaryCard from "../../components/ui/SummaryCard";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import DataTable from "../../components/ui/DataTable";
import Icon from "../../components/ui/Icon";
import LoadingState from "../../components/ui/LoadingState";
import EmptyState from "../../components/ui/EmptyState";
import { useSuppliers } from "./hooks/useSuppliers";
import SupplierCreateModal from "./components/SupplierCreateModal";
import SupplierEditModal from "./components/SupplierEditModal";
import SupplierDetailModal from "./components/SupplierDetailModal";
import { styles } from "./SuppliersScreen.styles";

export default function SuppliersScreen({ onNavigateModule: _onNavigateModule }) {
  const {
    suppliers: _suppliers,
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
  } = useSuppliers();

  // Data Table Columns
  const columns = [
    {
      key: "code",
      title: "Vendor Code",
      width: 120,
      render: (row) => <_Text style={styles.codeText}>{row.supplierCode || `#${row.id}`}</_Text>,
    },
    {
      key: "name",
      title: "Supplier Name",
      width: 200,
      render: (row) => (
        <_View>
          <_Text style={styles.cellPrimaryText}>{row.supplierName}</_Text>
          <_Text style={styles.cellSubText}>
            Registered {new Date(row.createdAt).toLocaleDateString()}
          </_Text>
        </_View>
      ),
    },
    {
      key: "contact",
      title: "Contact Person",
      width: 160,
      render: (row) => (
        <_Text style={styles.contactNameText}>
          {row.contactName ? row.contactName : "Direct Vendor"}
        </_Text>
      ),
    },
    {
      key: "communication",
      title: "Contact Details",
      width: 180,
      render: (row) => (
        <_View>
          {row.phone ? <_Text style={styles.phoneText}>📞 {row.phone}</_Text> : null}
          {row.email ? (
            <_Text style={styles.emailText} numberOfLines={1}>
              ✉️ {row.email}
            </_Text>
          ) : null}
          {!row.phone && !row.email ? (
            <_Text style={styles.unspecifiedText}>No direct contact</_Text>
          ) : null}
        </_View>
      ),
    },
    {
      key: "address",
      title: "Location / Address",
      width: 170,
      render: (row) => (
        <_Text style={styles.addressText} numberOfLines={2}>
          {row.address || "Unspecified"}
        </_Text>
      ),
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
      width: 100,
      align: "right",
      render: (row) => (
        <_View style={styles.rowActions}>
          <_Pressable
            style={styles.actionIconBtn}
            onPress={() => handleOpenDetail(row)}
            accessibilityLabel="View supplier details"
          >
            <Icon name="eye" size={15} color={COLORS.textSecondary} />
          </_Pressable>
          <_Pressable
            style={styles.actionIconBtn}
            onPress={() => handleOpenEdit(row)}
            accessibilityLabel="Edit supplier"
          >
            <Icon name="edit" size={15} color={COLORS.primary} />
          </_Pressable>
        </_View>
      ),
    },
  ];

  return (
    <_ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <_View style={styles.pageHeader}>
        <_View>
          <_Text style={styles.pageTitle}>Suppliers Directory</_Text>
          <_Text style={styles.pageSubtitle}>
            Verified vendor network, procurement contracts, and supplier contacts from PostgreSQL.
          </_Text>
        </_View>

        <_View style={styles.headerActions}>
          <Button
            title="Refresh"
            variant="secondary"
            size="md"
            icon="repeat"
            onPress={loadSuppliers}
            disabled={isLoading}
          />
          <Button
            title="Add Supplier"
            variant="primary"
            size="md"
            icon="plus"
            onPress={handleOpenCreate}
          />
        </_View>
      </_View>

      {/* KPI Cards */}
      <_View style={styles.kpiGrid}>
        <SummaryCard
          title="Total Suppliers"
          value={isLoading ? "..." : String(totalSuppliersCount)}
          subtitle="Registered vendor accounts"
          icon="truck"
          status={totalSuppliersCount > 0 ? "success" : "neutral"}
          style={styles.kpiCard}
        />
        <SummaryCard
          title="Active Vendors"
          value={isLoading ? "..." : String(activeSuppliersCount)}
          subtitle="Approved for procurement"
          icon="check-circle"
          status="primary"
          style={styles.kpiCard}
        />
        <SummaryCard
          title="With Direct Phone"
          value={isLoading ? "..." : String(withPhoneCount)}
          subtitle="Verified hotline available"
          icon="phone"
          status="neutral"
          style={styles.kpiCard}
        />
        <SummaryCard
          title="Email Connected"
          value={isLoading ? "..." : String(withEmailCount)}
          subtitle="Digital dispatch available"
          icon="file-text"
          status="neutral"
          style={styles.kpiCard}
        />
      </_View>

      {/* Main Table Card */}
      <Card style={styles.tableCard}>
        {/* Filters */}
        <_View style={styles.filterBar}>
          <_View style={styles.searchWrap}>
            <Icon name="search" size={16} color={COLORS.textSecondary} />
            <_TextInput
              style={styles.searchInput}
              placeholder="Search by vendor name, code, contact person, or address..."
              placeholderTextColor={COLORS.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery ? (
              <_Pressable onPress={() => setSearchQuery("")}>
                <Icon name="close" size={14} color={COLORS.textSecondary} />
              </_Pressable>
            ) : null}
          </_View>

          <_View style={styles.statusFilterRow}>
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
                  {st === "ALL" ? "All Suppliers" : st}
                </_Text>
              </_Pressable>
            ))}
          </_View>
        </_View>

        {/* Content */}
        {isLoading ? (
          <LoadingState message="Loading supplier directory from database..." />
        ) : error ? (
          <EmptyState
            title="Database Connection Error"
            description={error}
            icon="alert-circle"
            actionLabel="Retry"
            onAction={loadSuppliers}
          />
        ) : filteredSuppliers.length === 0 ? (
          <EmptyState
            title="No suppliers found"
            description={
              searchQuery || statusFilter !== "ALL"
                ? "No suppliers match your current filter parameters."
                : "No suppliers currently exist in the database."
            }
            icon="truck"
            actionLabel={searchQuery || statusFilter !== "ALL" ? "Reset Filters" : "Add Supplier"}
            onAction={
              searchQuery || statusFilter !== "ALL"
                ? () => {
                    setSearchQuery("");
                    setStatusFilter("ALL");
                  }
                : handleOpenCreate
            }
          />
        ) : (
          <DataTable
            columns={columns}
            data={filteredSuppliers}
            keyExtractor={(item) => String(item.id)}
          />
        )}
      </Card>

      {/* MODAL 1: ADD SUPPLIER */}
      <SupplierCreateModal
        visible={createModalVisible}
        onClose={() => setCreateModalVisible(false)}
        onSubmit={handleCreateSupplier}
        formSubmitting={formSubmitting}
        formData={formData}
        setFormData={setFormData}
        formError={formError}
        formSuccess={formSuccess}
      />

      {/* MODAL 2: EDIT SUPPLIER */}
      <SupplierEditModal
        visible={editModalVisible}
        selectedSupplier={selectedSupplier}
        onClose={() => setEditModalVisible(false)}
        onSubmit={handleUpdateSupplier}
        formSubmitting={formSubmitting}
        formData={formData}
        setFormData={setFormData}
        formError={formError}
        formSuccess={formSuccess}
      />

      {/* MODAL 3: SUPPLIER DETAIL */}
      <SupplierDetailModal
        visible={detailModalVisible}
        selectedSupplier={selectedSupplier}
        onClose={() => setDetailModalVisible(false)}
        onEdit={handleOpenEdit}
      />
    </_ScrollView>
  );
}
