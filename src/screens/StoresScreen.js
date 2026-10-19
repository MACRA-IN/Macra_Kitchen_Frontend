import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  useWindowDimensions,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { COLORS, SHADOWS } from "../theme/colors";
import { TYPOGRAPHY } from "../theme/typography";
import SectionHeading from "../components/common/SectionHeading";
import Card from "../components/common/Card";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import Icon from "../components/common/Icon";
import Modal from "../components/common/Modal";
import EmptyState from "../components/common/EmptyState";
import LoadingState from "../components/common/LoadingState";
import { fetchStores, createStore, updateStore } from "../services/stores.service";

export default function StoresScreen({
  selectedStore = "ALL",
  onSelectStore,
  onNavigateModule,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 992;
  const isTablet = width >= 640 && width < 992;

  // Data state
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL, ACTIVE, INACTIVE

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [activeStore, setActiveStore] = useState(null);

  // Form State
  const [formName, setFormName] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formLat, setFormLat] = useState("");
  const [formLng, setFormLng] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Feedback toast
  const [feedbackToast, setFeedbackToast] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchStores();
      setStores(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load dark stores from API");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const showToast = (message) => {
    setFeedbackToast(message);
    setTimeout(() => setFeedbackToast(null), 4000);
  };

  const openCreateModal = () => {
    setFormName("");
    setFormAddress("");
    setFormLat("");
    setFormLng("");
    setFormError("");
    setCreateModalOpen(true);
  };

  const openEditModal = (store) => {
    setActiveStore(store);
    setFormName(store.storeName || "");
    setFormAddress(store.address || "");
    setFormLat(store.latitude != null ? String(store.latitude) : "");
    setFormLng(store.longitude != null ? String(store.longitude) : "");
    setFormError("");
    setEditModalOpen(true);
  };

  const openDetailModal = (store) => {
    setActiveStore(store);
    setDetailModalOpen(true);
  };

  const handleCreateSubmit = async () => {
    if (!formName.trim()) {
      setFormError("Store name is required");
      return;
    }
    if (!formAddress.trim()) {
      setFormError("Address is required");
      return;
    }

    try {
      setIsSubmitting(true);
      setFormError("");
      await createStore({
        storeName: formName,
        address: formAddress,
        latitude: formLat ? Number(formLat) : undefined,
        longitude: formLng ? Number(formLng) : undefined,
      });
      setCreateModalOpen(false);
      showToast(`Dark store "${formName}" created successfully`);
      loadData();
    } catch (err) {
      setFormError(err.message || "Failed to create store");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async () => {
    if (!activeStore) return;
    if (!formName.trim()) {
      setFormError("Store name is required");
      return;
    }
    if (!formAddress.trim()) {
      setFormError("Address is required");
      return;
    }

    try {
      setIsSubmitting(true);
      setFormError("");
      await updateStore(activeStore.id, {
        storeName: formName,
        address: formAddress,
        latitude: formLat ? Number(formLat) : undefined,
        longitude: formLng ? Number(formLng) : undefined,
      });
      setEditModalOpen(false);
      showToast(`Dark store "${formName}" updated successfully`);
      loadData();
    } catch (err) {
      setFormError(err.message || "Failed to update store");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filtered stores
  const filteredStores = stores.filter((s) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      s.storeName.toLowerCase().includes(q) ||
      s.storeCode.toLowerCase().includes(q) ||
      s.address.toLowerCase().includes(q);

    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && s.isActive) ||
      (statusFilter === "INACTIVE" && !s.isActive);

    return matchesSearch && matchesStatus;
  });

  if (loading && !refreshing) {
    return <LoadingState message="Loading dark stores from database..." />;
  }

  if (error && stores.length === 0) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="alert-triangle" size={36} color={COLORS.critical} />
        <Text style={styles.errorTitle}>Failed to Connect to Database API</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <Button
          title="Retry Loading"
          variant="primary"
          size="md"
          onPress={loadData}
          style={styles.retryBtn}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={true}
    >
      {/* Toast */}
      {feedbackToast ? (
        <View style={styles.toast}>
          <Icon name="check-circle" size={15} color={COLORS.success} />
          <Text style={styles.toastText}>{feedbackToast}</Text>
          <Pressable onPress={() => setFeedbackToast(null)}>
            <Icon name="close" size={13} color={COLORS.textSecondary} />
          </Pressable>
        </View>
      ) : null}

      {/* Header Banner */}
      <View style={[styles.headerCard, SHADOWS.sm]}>
        <View style={styles.headerTextGroup}>
          <View style={styles.tagRow}>
            <View style={styles.accentDot} />
            <Text style={styles.eyebrow}>FACILITY MANAGEMENT</Text>
            <Text style={styles.divider}>·</Text>
            <Text style={styles.location}>
              {stores.length} {stores.length === 1 ? "Dark Store" : "Dark Stores"} Active
            </Text>
          </View>
          <Text style={styles.title}>Kitchens & Dark Stores</Text>
          <Text style={styles.subtitle}>
            Manage production kitchens, cloud delivery hubs, geolocation coordinates, and dispatch facilities.
          </Text>
        </View>

        <View style={styles.headerActionRow}>
          <Button
            title="+ Add Dark Store"
            variant="primary"
            size="md"
            iconLeft="plus"
            onPress={openCreateModal}
          />
          <Pressable
            onPress={handleRefresh}
            style={({ hovered, pressed }) => [
              styles.iconBtn,
              hovered && styles.iconBtnHovered,
              pressed && styles.iconBtnPressed,
            ]}
          >
            {refreshing ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : (
              <Icon name="refresh" size={16} color={COLORS.textSecondary} />
            )}
          </Pressable>
        </View>
      </View>

      {/* Search & Filter Bar */}
      <View style={styles.filterBar}>
        <View style={styles.searchBox}>
          <Icon name="search" size={15} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search stores by name, code, or address..."
            placeholderTextColor={COLORS.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <Pressable onPress={() => setSearchQuery("")}>
              <Icon name="close" size={14} color={COLORS.textMuted} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.statusChips}>
          {["ALL", "ACTIVE", "INACTIVE"].map((status) => {
            const isSel = statusFilter === status;
            return (
              <Pressable
                key={status}
                onPress={() => setStatusFilter(status)}
                style={[styles.statusChip, isSel && styles.statusChipSelected]}
              >
                <Text
                  style={[
                    styles.statusChipText,
                    isSel && styles.statusChipTextSelected,
                  ]}
                >
                  {status === "ALL" ? "All Statuses" : status === "ACTIVE" ? "Operational" : "Inactive"}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Stores List */}
      <SectionHeading
        title="Registered Dark Stores"
        subtitle={`Showing ${filteredStores.length} of ${stores.length} stores`}
      />

      {filteredStores.length === 0 ? (
        <Card style={styles.emptyCard}>
          <EmptyState
            title={searchQuery ? "No matching stores found" : "No dark stores in database"}
            subtitle={
              searchQuery
                ? `No stores match your search for "${searchQuery}". Clear query to see all.`
                : "No store records exist in PostgreSQL yet. Click '+ Add Dark Store' to create your first store."
            }
            actionTitle={searchQuery ? "Clear Search" : "+ Create Dark Store"}
            onAction={searchQuery ? () => setSearchQuery("") : openCreateModal}
          />
        </Card>
      ) : (
        <View
          style={[
            styles.storesGrid,
            isDesktop && styles.storesGridDesktop,
            isTablet && styles.storesGridTablet,
          ]}
        >
          {filteredStores.map((store) => {
            const isSelected =
              String(selectedStore) === String(store.id) ||
              selectedStore === store.storeCode;

            return (
              <Card
                key={store.id}
                style={[
                  styles.storeCard,
                  isSelected && styles.storeCardSelected,
                ]}
                headerStyle={styles.storeCardHeader}
                title={store.storeName}
                subtitle={store.address}
                rightAction={
                  <Badge
                    variant={store.isActive ? "success" : "neutral"}
                    size="sm"
                  >
                    {store.isActive ? "Operational" : "Inactive"}
                  </Badge>
                }
              >
                {/* Meta details */}
                <View style={styles.storeMetaGrid}>
                  <View style={styles.storeMetaItem}>
                    <Text style={styles.metaLabel}>Store Code</Text>
                    <Text style={styles.metaVal}>{store.storeCode}</Text>
                  </View>
                  <View style={styles.storeMetaItem}>
                    <Text style={styles.metaLabel}>Internal ID</Text>
                    <Text style={styles.metaVal}>#{store.id}</Text>
                  </View>
                  <View style={styles.storeMetaItem}>
                    <Text style={styles.metaLabel}>Coordinates</Text>
                    <Text style={styles.metaVal}>
                      {store.latitude != null && store.longitude != null
                        ? `${Number(store.latitude).toFixed(4)}, ${Number(store.longitude).toFixed(4)}`
                        : "Not configured"}
                    </Text>
                  </View>
                  <View style={styles.storeMetaItem}>
                    <Text style={styles.metaLabel}>Created</Text>
                    <Text style={styles.metaVal}>
                      {new Date(store.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                </View>

                {/* Actions row */}
                <View style={styles.cardActionsRow}>
                  <Button
                    title={isSelected ? "Active Filter" : "Filter Inventory"}
                    variant={isSelected ? "primary" : "secondary"}
                    size="sm"
                    iconLeft={isSelected ? "check" : "filter"}
                    onPress={() => {
                      if (onSelectStore) {
                        onSelectStore(isSelected ? "ALL" : String(store.id));
                      }
                      if (onNavigateModule) {
                        onNavigateModule("inventory");
                      }
                    }}
                    style={styles.cardBtn}
                  />

                  <Button
                    title="Edit"
                    variant="ghost"
                    size="sm"
                    iconLeft="edit"
                    onPress={() => openEditModal(store)}
                  />

                  <Button
                    title="Details"
                    variant="ghost"
                    size="sm"
                    onPress={() => openDetailModal(store)}
                  />
                </View>
              </Card>
            );
          })}
        </View>
      )}

      {/* CREATE STORE MODAL */}
      <Modal
        visible={createModalOpen}
        onClose={() => !isSubmitting && setCreateModalOpen(false)}
        title="Add New Dark Store"
        subtitle="Registers a physical kitchen location in the PostgreSQL database"
        primaryActionTitle={isSubmitting ? "Saving..." : "Create Store"}
        onPrimaryAction={handleCreateSubmit}
        secondaryActionTitle="Cancel"
      >
        <View style={styles.modalForm}>
          {formError ? (
            <View style={styles.formErrorBox}>
              <Icon name="alert-triangle" size={14} color={COLORS.critical} />
              <Text style={styles.formErrorText}>{formError}</Text>
            </View>
          ) : null}

          <Text style={styles.inputLabel}>
            Store Name <Text style={styles.requiredStar}>*</Text>
          </Text>
          <TextInput
            style={styles.textInput}
            placeholder="e.g. Macra Gachibowli Hub"
            placeholderTextColor={COLORS.textMuted}
            value={formName}
            onChangeText={setFormName}
            editable={!isSubmitting}
          />

          <Text style={styles.inputLabel}>
            Physical Address <Text style={styles.requiredStar}>*</Text>
          </Text>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            placeholder="Complete postal address or landmark..."
            placeholderTextColor={COLORS.textMuted}
            value={formAddress}
            onChangeText={setFormAddress}
            multiline
            numberOfLines={2}
            editable={!isSubmitting}
          />

          <View style={styles.coordsRow}>
            <View style={styles.coordCol}>
              <Text style={styles.inputLabel}>Latitude (Optional)</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. 17.4326"
                placeholderTextColor={COLORS.textMuted}
                value={formLat}
                onChangeText={setFormLat}
                keyboardType="numeric"
                editable={!isSubmitting}
              />
            </View>
            <View style={styles.coordCol}>
              <Text style={styles.inputLabel}>Longitude (Optional)</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. 78.4071"
                placeholderTextColor={COLORS.textMuted}
                value={formLng}
                onChangeText={setFormLng}
                keyboardType="numeric"
                editable={!isSubmitting}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* EDIT STORE MODAL */}
      <Modal
        visible={editModalOpen}
        onClose={() => !isSubmitting && setEditModalOpen(false)}
        title={`Edit Store: ${activeStore?.storeCode}`}
        subtitle="Update address or geolocation coordinates in the database"
        primaryActionTitle={isSubmitting ? "Updating..." : "Save Changes"}
        onPrimaryAction={handleEditSubmit}
        secondaryActionTitle="Cancel"
      >
        <View style={styles.modalForm}>
          {formError ? (
            <View style={styles.formErrorBox}>
              <Icon name="alert-triangle" size={14} color={COLORS.critical} />
              <Text style={styles.formErrorText}>{formError}</Text>
            </View>
          ) : null}

          <Text style={styles.inputLabel}>
            Store Name <Text style={styles.requiredStar}>*</Text>
          </Text>
          <TextInput
            style={styles.textInput}
            value={formName}
            onChangeText={setFormName}
            editable={!isSubmitting}
          />

          <Text style={styles.inputLabel}>
            Physical Address <Text style={styles.requiredStar}>*</Text>
          </Text>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            value={formAddress}
            onChangeText={setFormAddress}
            multiline
            numberOfLines={2}
            editable={!isSubmitting}
          />

          <View style={styles.coordsRow}>
            <View style={styles.coordCol}>
              <Text style={styles.inputLabel}>Latitude</Text>
              <TextInput
                style={styles.textInput}
                value={formLat}
                onChangeText={setFormLat}
                keyboardType="numeric"
                editable={!isSubmitting}
              />
            </View>
            <View style={styles.coordCol}>
              <Text style={styles.inputLabel}>Longitude</Text>
              <TextInput
                style={styles.textInput}
                value={formLng}
                onChangeText={setFormLng}
                keyboardType="numeric"
                editable={!isSubmitting}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* STORE DETAILS MODAL */}
      <Modal
        visible={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title={`Store Details: ${activeStore?.storeName}`}
        subtitle={`System identifier: ${activeStore?.storeCode}`}
        primaryActionTitle="Close"
        onPrimaryAction={() => setDetailModalOpen(false)}
      >
        {activeStore ? (
          <View style={styles.detailContainer}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Database ID:</Text>
              <Text style={styles.detailValue}>{activeStore.id}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Store Code:</Text>
              <Text style={styles.detailValue}>{activeStore.storeCode}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Store Name:</Text>
              <Text style={styles.detailValue}>{activeStore.storeName}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Full Address:</Text>
              <Text style={styles.detailValue}>{activeStore.address}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Latitude:</Text>
              <Text style={styles.detailValue}>
                {activeStore.latitude ?? "None"}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Longitude:</Text>
              <Text style={styles.detailValue}>
                {activeStore.longitude ?? "None"}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Status:</Text>
              <Text style={styles.detailValue}>
                {activeStore.isActive ? "Operational" : "Inactive"}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Registered On:</Text>
              <Text style={styles.detailValue}>
                {new Date(activeStore.createdAt).toLocaleString()}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Last Updated:</Text>
              <Text style={styles.detailValue}>
                {new Date(activeStore.updatedAt).toLocaleString()}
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
  headerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 20,
  },
  headerTextGroup: {
    flex: 1,
    minWidth: 260,
  },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  accentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },
  eyebrow: {
    ...TYPOGRAPHY.labelSmall,
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  divider: {
    color: COLORS.textMuted,
  },
  location: {
    ...TYPOGRAPHY.labelSmall,
    color: COLORS.textSecondary,
  },
  title: {
    ...TYPOGRAPHY.h2,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    maxWidth: 620,
  },
  headerActionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtnHovered: {
    backgroundColor: COLORS.surfaceSubtle,
    borderColor: COLORS.primaryBorder,
  },
  iconBtnPressed: {
    backgroundColor: COLORS.primaryLight,
  },
  filterBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },
  searchBox: {
    flex: 1,
    minWidth: 260,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 12,
    height: 38,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    outlineWidth: 0,
  },
  statusChips: {
    flexDirection: "row",
    gap: 6,
  },
  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statusChipSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primaryBorder,
  },
  statusChipText: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textSecondary,
  },
  statusChipTextSelected: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  storesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  storesGridDesktop: {
    marginHorizontal: 0,
  },
  storesGridTablet: {
    marginHorizontal: 0,
  },
  storeCard: {
    flex: 1,
    minWidth: 320,
    maxWidth: "100%",
    backgroundColor: COLORS.surface,
  },
  storeCardSelected: {
    borderColor: COLORS.primary,
    borderWidth: 1.5,
  },
  storeCardHeader: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    paddingBottom: 12,
  },
  storeMetaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    marginBottom: 12,
  },
  storeMetaItem: {
    width: "46%",
  },
  metaLabel: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
    marginBottom: 2,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  metaVal: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textPrimary,
  },
  cardActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  cardBtn: {
    flex: 1,
  },
  emptyCard: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  modalForm: {
    gap: 12,
  },
  inputLabel: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textPrimary,
    fontWeight: "500",
  },
  requiredStar: {
    color: COLORS.critical,
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
    outlineWidth: 0,
  },
  textArea: {
    minHeight: 60,
    textAlignVertical: "top",
  },
  coordsRow: {
    flexDirection: "row",
    gap: 12,
  },
  coordCol: {
    flex: 1,
  },
  formErrorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.dangerBg,
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.critical,
  },
  formErrorText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.dangerText,
    flex: 1,
  },
  detailContainer: {
    gap: 8,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  detailLabel: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  detailValue: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    fontWeight: "600",
    maxWidth: "60%",
    textAlign: "right",
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    backgroundColor: COLORS.background,
  },
  errorTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
    marginTop: 12,
    marginBottom: 6,
  },
  errorMessage: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textSecondary,
    textAlign: "center",
    maxWidth: 500,
    marginBottom: 20,
  },
  retryBtn: {
    minWidth: 160,
  },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.success,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
    ...SHADOWS.sm,
  },
  toastText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    flex: 1,
  },
});
