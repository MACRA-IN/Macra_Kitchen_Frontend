import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { COLORS, SHADOWS } from "../theme/colors";
import { TYPOGRAPHY } from "../theme/typography";
import SummaryCard from "../components/common/SummaryCard";
import Card from "../components/common/Card";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import DataTable from "../components/common/DataTable";
import Icon from "../components/common/Icon";
import Modal from "../components/common/Modal";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import { fetchSuppliers, createSupplier, updateSupplier } from "../services/suppliers.service";

export default function SuppliersScreen({ onNavigateModule }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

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
  const [selectedSupplier, setSelectedSupplier] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    supplierName: "",
    contactName: "",
    phone: "",
    email: "",
    address: "",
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
      console.warn("Failed to load suppliers:", err);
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

  // Data Table Columns
  const columns = [
    {
      key: "code",
      title: "Vendor Code",
      width: 120,
      render: (row) => <Text style={styles.codeText}>{row.supplierCode || `#${row.id}`}</Text>,
    },
    {
      key: "name",
      title: "Supplier Name",
      width: 200,
      render: (row) => (
        <View>
          <Text style={styles.cellPrimaryText}>{row.supplierName}</Text>
          <Text style={styles.cellSubText}>
            Registered {new Date(row.createdAt).toLocaleDateString()}
          </Text>
        </View>
      ),
    },
    {
      key: "contact",
      title: "Contact Person",
      width: 160,
      render: (row) => (
        <Text style={styles.contactNameText}>
          {row.contactName ? row.contactName : "Direct Vendor"}
        </Text>
      ),
    },
    {
      key: "communication",
      title: "Contact Details",
      width: 180,
      render: (row) => (
        <View>
          {row.phone ? <Text style={styles.phoneText}>📞 {row.phone}</Text> : null}
          {row.email ? (
            <Text style={styles.emailText} numberOfLines={1}>
              ✉️ {row.email}
            </Text>
          ) : null}
          {!row.phone && !row.email ? (
            <Text style={styles.unspecifiedText}>No direct contact</Text>
          ) : null}
        </View>
      ),
    },
    {
      key: "address",
      title: "Location / Address",
      width: 170,
      render: (row) => (
        <Text style={styles.addressText} numberOfLines={2}>
          {row.address || "Unspecified"}
        </Text>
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
        <View style={styles.rowActions}>
          <Pressable
            style={styles.actionIconBtn}
            onPress={() => handleOpenDetail(row)}
            accessibilityLabel="View supplier details"
          >
            <Icon name="eye" size={15} color={COLORS.textSecondary} />
          </Pressable>
          <Pressable
            style={styles.actionIconBtn}
            onPress={() => handleOpenEdit(row)}
            accessibilityLabel="Edit supplier"
          >
            <Icon name="edit" size={15} color={COLORS.primary} />
          </Pressable>
        </View>
      ),
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.pageHeader}>
        <View>
          <Text style={styles.pageTitle}>Suppliers Directory</Text>
          <Text style={styles.pageSubtitle}>
            Verified vendor network, procurement contracts, and supplier contacts from PostgreSQL.
          </Text>
        </View>

        <View style={styles.headerActions}>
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
        </View>
      </View>

      {/* KPI Cards */}
      <View style={styles.kpiGrid}>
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
      </View>

      {/* Main Table Card */}
      <Card style={styles.tableCard}>
        {/* Filters */}
        <View style={styles.filterBar}>
          <View style={styles.searchWrap}>
            <Icon name="search" size={16} color={COLORS.textSecondary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by vendor name, code, contact person, or address..."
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

          <View style={styles.statusFilterRow}>
            {["ALL", "ACTIVE", "INACTIVE"].map((st) => (
              <Pressable
                key={st}
                style={[styles.filterPill, statusFilter === st && styles.filterPillActive]}
                onPress={() => setStatusFilter(st)}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    statusFilter === st && styles.filterPillTextActive,
                  ]}
                >
                  {st === "ALL" ? "All Suppliers" : st}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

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
      <Modal
        visible={createModalVisible}
        onClose={() => setCreateModalVisible(false)}
        title="Add Vendor / Supplier"
        subtitle="Registers a new supplier in the PostgreSQL database"
        primaryActionTitle={formSubmitting ? "Creating..." : "Create Supplier"}
        onPrimaryAction={handleCreateSupplier}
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
              Business / Supplier Name <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Hyderabad Fresh Farm Organics"
              placeholderTextColor={COLORS.textMuted}
              value={formData.supplierName}
              onChangeText={(text) => setFormData({ ...formData, supplierName: text })}
            />
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>Contact Person</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Suresh Varma"
              placeholderTextColor={COLORS.textMuted}
              value={formData.contactName}
              onChangeText={(text) => setFormData({ ...formData, contactName: text })}
            />
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 9849012345"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="phone-pad"
              value={formData.phone}
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
            />
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. orders@freshfarm.in"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
            />
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>Address / Warehouse Location</Text>
            <TextInput
              style={[styles.input, { height: 60, textAlignVertical: "top", paddingTop: 8 }]}
              placeholder="e.g. Shed 4, Gachibowli Industrial Area, Hyderabad"
              placeholderTextColor={COLORS.textMuted}
              multiline
              value={formData.address}
              onChangeText={(text) => setFormData({ ...formData, address: text })}
            />
          </View>
        </View>
      </Modal>

      {/* MODAL 2: EDIT SUPPLIER */}
      <Modal
        visible={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        title="Edit Supplier"
        subtitle={selectedSupplier ? `Updating ${selectedSupplier.supplierCode}` : ""}
        primaryActionTitle={formSubmitting ? "Saving..." : "Save Changes"}
        onPrimaryAction={handleUpdateSupplier}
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
            <Text style={styles.label}>Supplier Name</Text>
            <TextInput
              style={styles.input}
              value={formData.supplierName}
              onChangeText={(text) => setFormData({ ...formData, supplierName: text })}
            />
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>Contact Person</Text>
            <TextInput
              style={styles.input}
              value={formData.contactName}
              onChangeText={(text) => setFormData({ ...formData, contactName: text })}
            />
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              value={formData.phone}
              keyboardType="phone-pad"
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
            />
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              value={formData.email}
              keyboardType="email-address"
              autoCapitalize="none"
              onChangeText={(text) => setFormData({ ...formData, email: text })}
            />
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>Address</Text>
            <TextInput
              style={[styles.input, { height: 60, textAlignVertical: "top", paddingTop: 8 }]}
              multiline
              value={formData.address}
              onChangeText={(text) => setFormData({ ...formData, address: text })}
            />
          </View>
        </View>
      </Modal>

      {/* MODAL 3: SUPPLIER DETAIL */}
      <Modal
        visible={detailModalVisible}
        onClose={() => setDetailModalVisible(false)}
        title="Supplier Profile"
        subtitle={selectedSupplier ? selectedSupplier.supplierCode : ""}
        primaryActionTitle="Edit Supplier"
        onPrimaryAction={() => {
          setDetailModalVisible(false);
          handleOpenEdit(selectedSupplier);
        }}
        secondaryActionTitle="Close"
        maxWidth={460}
      >
        {selectedSupplier ? (
          <View style={styles.detailContainer}>
            <View style={styles.detailHeader}>
              <View style={styles.avatarLarge}>
                <Text style={styles.avatarLargeText}>
                  {selectedSupplier.supplierName.slice(0, 2).toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.detailName}>{selectedSupplier.supplierName}</Text>
                <View style={{ flexDirection: "row", gap: 6, marginTop: 4 }}>
                  <Badge variant={selectedSupplier.isActive ? "success" : "danger"} size="sm">
                    {selectedSupplier.isActive ? "Active Account" : "Inactive"}
                  </Badge>
                  <Badge variant="primary" size="sm">
                    Verified Vendor
                  </Badge>
                </View>
              </View>
            </View>

            <View style={styles.detailDivider} />

            <View style={styles.detailFieldGrid}>
              <View style={styles.detailFieldItem}>
                <Text style={styles.detailFieldLabel}>Vendor Code</Text>
                <Text style={styles.detailFieldValue}>{selectedSupplier.supplierCode}</Text>
              </View>
              <View style={styles.detailFieldItem}>
                <Text style={styles.detailFieldLabel}>Database ID</Text>
                <Text style={styles.detailFieldValue}>#{selectedSupplier.id}</Text>
              </View>
              <View style={styles.detailFieldItem}>
                <Text style={styles.detailFieldLabel}>Contact Person</Text>
                <Text style={styles.detailFieldValue}>
                  {selectedSupplier.contactName || "Direct Vendor"}
                </Text>
              </View>
              <View style={styles.detailFieldItem}>
                <Text style={styles.detailFieldLabel}>Phone Number</Text>
                <Text style={styles.detailFieldValue}>
                  {selectedSupplier.phone || "Not recorded"}
                </Text>
              </View>
              <View style={styles.detailFieldItem}>
                <Text style={styles.detailFieldLabel}>Email</Text>
                <Text style={styles.detailFieldValue}>
                  {selectedSupplier.email || "Not recorded"}
                </Text>
              </View>
              <View style={styles.detailFieldItem}>
                <Text style={styles.detailFieldLabel}>Registered Date</Text>
                <Text style={styles.detailFieldValue}>
                  {new Date(selectedSupplier.createdAt).toLocaleDateString()}
                </Text>
              </View>
            </View>

            <View style={styles.detailDivider} />

            <View>
              <Text style={styles.detailSectionTitle}>Warehouse / Office Address</Text>
              <Text style={styles.detailAddressText}>
                {selectedSupplier.address || "No physical address recorded in database."}
              </Text>
            </View>
          </View>
        ) : null}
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
  pageTitle: {
    ...TYPOGRAPHY.pageTitle,
    color: COLORS.text,
  },
  pageSubtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginTop: 4,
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
  statusFilterRow: {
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
    fontWeight: "600",
    color: COLORS.text,
  },
  cellSubText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  contactNameText: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    fontSize: 13,
  },
  phoneText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.text,
  },
  emailText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  unspecifiedText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    fontStyle: "italic",
  },
  addressText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    lineHeight: 16,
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
  detailName: {
    ...TYPOGRAPHY.sectionTitle,
    fontSize: 16,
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
    marginBottom: 4,
  },
  detailAddressText: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    fontSize: 13,
  },
});
