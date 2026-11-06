import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
  useWindowDimensions,
  Platform,
} from "react-native";
import { COLORS } from "../theme/colors";
import { TYPOGRAPHY } from "../theme/typography";
import Icon from "../components/common/Icon";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Modal from "../components/common/Modal";
import EmptyState from "../components/common/EmptyState";
import LoadingState from "../components/common/LoadingState";
import {
  fetchPreparedComponents,
  fetchPreparedBatches,
  createPreparedComponent,
  createPreparedBatch,
  consumePreparedBatch,
  wastePreparedBatch,
} from "../services/prepared-components.service";
import { fetchRecipes } from "../services/recipes.service";
import { fetchStores } from "../services/stores.service";

export default function PreparedComponentsScreen({
  selectedStore,
  onSelectStore,
  onNavigateModule,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 992;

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

  // Helper for batch expiry status display
  const getExpiryBadge = (useByAt, status) => {
    if (status === "DEPLETED") return <Badge label="DEPLETED" variant="neutral" size="sm" />;
    if (status === "EXPIRED") return <Badge label="EXPIRED" variant="danger" size="sm" />;
    if (!useByAt) return <Badge label="NO EXPIRY SET" variant="neutral" size="sm" />;

    const now = new Date();
    const expiry = new Date(useByAt);
    const diffHours = (expiry - now) / (1000 * 60 * 60);

    if (diffHours < 0) {
      return <Badge label="EXPIRED" variant="danger" size="sm" />;
    } else if (diffHours <= 24) {
      return (
        <Badge label={`EXPIRING SOON (${Math.round(diffHours)}h)`} variant="warning" size="sm" />
      );
    } else {
      return (
        <Badge label={`VALID (${Math.round(diffHours / 24)}d left)`} variant="success" size="sm" />
      );
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Top Banner & Control Bar */}
      <View style={styles.headerRow}>
        <View style={styles.titleArea}>
          <Text style={styles.screenTitle}>Prepared Components & Production Batches</Text>
          <Text style={styles.screenSubtitle}>
            Pre-prepped sub-recipes, kitchen batch tracking, use-by controls, and atomic ingredient
            consumption.
          </Text>
        </View>

        <View style={styles.headerActions}>
          <Button
            title="+ New Component"
            variant="secondary"
            size="md"
            onPress={() => {
              setCompError(null);
              setNewCompModalOpen(true);
            }}
          />
          <Button
            title="+ Start Prep Batch"
            variant="primary"
            size="md"
            icon="plus"
            onPress={() => {
              setBatchError(null);
              setStartBatchModalOpen(true);
            }}
          />
        </View>
      </View>

      {/* Navigation Tabs */}
      <View style={styles.tabsContainer}>
        <Pressable
          style={[styles.tabButton, activeTab === "batches" && styles.tabButtonActive]}
          onPress={() => setActiveTab("batches")}
        >
          <Icon
            name="layers"
            size={16}
            color={activeTab === "batches" ? COLORS.primary : COLORS.textSecondary}
          />
          <Text style={[styles.tabText, activeTab === "batches" && styles.tabTextActive]}>
            Active Kitchen Batches ({batches.length})
          </Text>
        </Pressable>

        <Pressable
          style={[styles.tabButton, activeTab === "catalog" && styles.tabButtonActive]}
          onPress={() => setActiveTab("catalog")}
        >
          <Icon
            name="archive"
            size={16}
            color={activeTab === "catalog" ? COLORS.primary : COLORS.textSecondary}
          />
          <Text style={[styles.tabText, activeTab === "catalog" && styles.tabTextActive]}>
            Master Component Catalog ({components.length})
          </Text>
        </Pressable>
      </View>

      {/* ================= TAB 1: PRODUCTION BATCHES ================= */}
      {activeTab === "batches" ? (
        <View>
          {/* Batches Filter Card */}
          <Card style={styles.filterCard}>
            <View style={styles.filterBar}>
              <View style={styles.statusButtons}>
                {[
                  { id: "ALL", label: "All Statuses" },
                  { id: "ACTIVE", label: "Active Stock" },
                  { id: "DEPLETED", label: "Depleted" },
                ].map((btn) => {
                  const selected = batchStatusFilter === btn.id;
                  return (
                    <Pressable
                      key={btn.id}
                      style={[styles.filterChip, selected && styles.filterChipSelected]}
                      onPress={() => setBatchStatusFilter(btn.id)}
                    >
                      <Text
                        style={[styles.filterChipText, selected && styles.filterChipTextSelected]}
                      >
                        {btn.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.storeFilterNotice}>
                Store: {selectedStore === "ALL" ? "All Kitchens" : `Kitchen #${selectedStore}`}
              </Text>
            </View>
          </Card>

          {/* Batches Content */}
          {batchesLoading ? (
            <LoadingState message="Loading prepared batches from PostgreSQL..." />
          ) : batchesError ? (
            <Card style={styles.errorCard}>
              <Icon name="alert-triangle" size={20} color={COLORS.critical} />
              <Text style={styles.errorText}>{batchesError}</Text>
              <Button
                title="Retry"
                variant="secondary"
                size="sm"
                onPress={loadBatches}
                style={{ marginTop: 8 }}
              />
            </Card>
          ) : batches.length === 0 ? (
            <EmptyState
              icon="layers"
              title="No Production Batches Found"
              subtitle="There are no active or historical prepared component batches recorded for the selected kitchen. Click below to start a production batch."
              actionTitle="+ Start Preparation Batch"
              onAction={() => {
                setBatchError(null);
                setStartBatchModalOpen(true);
              }}
            />
          ) : (
            <View style={styles.batchesGrid}>
              {batches.map((b) => {
                const compName = b.component?.componentName || "Unknown Component";
                const unit = b.component?.stockUnit || "units";
                const storeName = b.store?.storeName || `Store #${b.storeId}`;
                const preparedQty = Number(b.quantityPrepared);
                const remainingQty = Number(b.quantityRemaining);
                const prepDate = new Date(b.preparedAt).toLocaleString();
                const useByDate = b.useByAt ? new Date(b.useByAt).toLocaleString() : "None";
                const isActiveBatch = b.batchStatus === "ACTIVE" && remainingQty > 0;

                return (
                  <Card key={b.id} style={styles.batchCard}>
                    {/* Header */}
                    <View style={styles.cardHeader}>
                      <View style={styles.batchTopRow}>
                        <Text style={styles.batchCode}>{b.batchCode}</Text>
                        {getExpiryBadge(b.useByAt, b.batchStatus)}
                      </View>
                      <Text style={styles.componentNameTitle} numberOfLines={1}>
                        {compName}
                      </Text>
                      <Text style={styles.storeSubText}>Kitchen: {storeName}</Text>
                    </View>

                    {/* Stock Quantities Bar */}
                    <View style={styles.qtyBox}>
                      <View style={styles.qtyCol}>
                        <Text style={styles.qtyLabel}>Remaining Stock</Text>
                        <Text
                          style={[
                            styles.qtyVal,
                            { color: remainingQty > 0 ? COLORS.primary : COLORS.textMuted },
                          ]}
                        >
                          {remainingQty.toFixed(2)} {unit}
                        </Text>
                      </View>

                      <View style={styles.qtyDivider} />

                      <View style={styles.qtyCol}>
                        <Text style={styles.qtyLabel}>Initial Output</Text>
                        <Text style={styles.qtyVal}>
                          {preparedQty.toFixed(2)} {unit}
                        </Text>
                      </View>
                    </View>

                    {/* Timestamps */}
                    <View style={styles.timestampsBox}>
                      <Text style={styles.tsText}>Prepared: {prepDate}</Text>
                      <Text style={styles.tsText}>Use-By: {useByDate}</Text>
                      <Text style={styles.tsStaff}>
                        By: {b.preparedBy?.name || "Kitchen Staff"} ({b.preparedBy?.role || "CHEF"})
                      </Text>
                    </View>

                    {/* Operational Action Buttons */}
                    {isActiveBatch ? (
                      <View style={styles.batchActions}>
                        <Button
                          title="Record Usage"
                          variant="primary"
                          size="sm"
                          icon="repeat"
                          onPress={() => {
                            setActiveBatchAction(b);
                            setUsageQty("");
                            setUsageReason("");
                            setActionError(null);
                            setConsumeModalOpen(true);
                          }}
                        />
                        <Button
                          title="Log Spoilage"
                          variant="neutral"
                          size="sm"
                          icon="alert-triangle"
                          onPress={() => {
                            setActiveBatchAction(b);
                            setUsageQty("");
                            setUsageReason("");
                            setActionError(null);
                            setWasteModalOpen(true);
                          }}
                        />
                      </View>
                    ) : null}
                  </Card>
                );
              })}
            </View>
          )}
        </View>
      ) : null}

      {/* ================= TAB 2: MASTER COMPONENTS CATALOG ================= */}
      {activeTab === "catalog" ? (
        <View>
          {/* Catalog Filter Card */}
          <Card style={styles.filterCard}>
            <View style={styles.searchBox}>
              <Icon name="search" size={16} color={COLORS.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search master components by code or name..."
                placeholderTextColor={COLORS.textMuted}
                value={componentSearch}
                onChangeText={setComponentSearch}
              />
              {componentSearch ? (
                <Pressable onPress={() => setComponentSearch("")}>
                  <Icon name="close" size={14} color={COLORS.textMuted} />
                </Pressable>
              ) : null}
            </View>
          </Card>

          {/* Components Content */}
          {componentsLoading ? (
            <LoadingState message="Loading master prepared components..." />
          ) : componentsError ? (
            <Card style={styles.errorCard}>
              <Icon name="alert-triangle" size={20} color={COLORS.critical} />
              <Text style={styles.errorText}>{componentsError}</Text>
              <Button
                title="Retry"
                variant="secondary"
                size="sm"
                onPress={loadComponents}
                style={{ marginTop: 8 }}
              />
            </Card>
          ) : components.length === 0 ? (
            <EmptyState
              icon="archive"
              title="No Prepared Components Defined"
              subtitle="No sub-recipe components exist in the catalog. Add master components such as sauces, doughs, or marinated prep items."
              actionTitle="+ Add Prepared Component"
              onAction={() => {
                setCompError(null);
                setNewCompModalOpen(true);
              }}
            />
          ) : (
            <View style={styles.componentsTableCard}>
              <View style={styles.tableHeaderRow}>
                <Text style={[styles.tableTh, { flex: 1.2 }]}>Item Code</Text>
                <Text style={[styles.tableTh, { flex: 2 }]}>Component Name</Text>
                <Text style={[styles.tableTh, { flex: 1 }]}>Stock Unit</Text>
                <Text style={[styles.tableTh, { flex: 1, textAlign: "right" }]}>
                  Active Batches
                </Text>
                <Text style={[styles.tableTh, { flex: 1.2, textAlign: "right" }]}>
                  Total In Stock
                </Text>
                <Text style={[styles.tableTh, { flex: 1.2, textAlign: "center" }]}>Action</Text>
              </View>

              {components.map((c) => (
                <View key={c.id} style={styles.tableRow}>
                  <Text style={[styles.tableTd, styles.codeFont, { flex: 1.2 }]}>
                    {c.componentCode}
                  </Text>
                  <Text style={[styles.tableTd, { flex: 2, fontWeight: "600" }]}>
                    {c.componentName}
                  </Text>
                  <Text style={[styles.tableTd, { flex: 1, color: COLORS.textSecondary }]}>
                    {c.stockUnit}
                  </Text>
                  <Text style={[styles.tableTd, { flex: 1, textAlign: "right" }]}>
                    {c.activeBatchesCount || 0} batches
                  </Text>
                  <Text
                    style={[styles.tableTd, { flex: 1.2, textAlign: "right", fontWeight: "700" }]}
                  >
                    {Number(c.totalRemaining || 0).toFixed(2)} {c.stockUnit}
                  </Text>
                  <View style={{ flex: 1.2, alignItems: "center" }}>
                    <Button
                      title="Prepare"
                      variant="primary"
                      size="sm"
                      onPress={() => {
                        setBatchForm((p) => ({ ...p, componentId: c.id }));
                        setBatchError(null);
                        setStartBatchModalOpen(true);
                      }}
                    />
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      ) : null}

      {/* ================= MODAL 1: NEW PREPARED COMPONENT ================= */}
      <Modal
        visible={newCompModalOpen}
        onClose={() => setNewCompModalOpen(false)}
        title="Create Prepared Component Item"
        subtitle="Register a new standardized prepped item into the catalog."
        maxWidth={460}
        primaryActionTitle={compSubmitting ? "Creating..." : "Save Component"}
        onPrimaryAction={handleCreateComponentSubmit}
        secondaryActionTitle="Cancel"
      >
        <View>
          {compError ? (
            <View style={styles.formAlertError}>
              <Icon name="alert-triangle" size={16} color={COLORS.critical} />
              <Text style={styles.formAlertText}>{compError}</Text>
            </View>
          ) : null}

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Component Name *</Text>
            <TextInput
              style={styles.formInput}
              placeholder="e.g. Tomato Pizza Sauce Base"
              placeholderTextColor={COLORS.textMuted}
              value={compForm.componentName}
              onChangeText={(val) => setCompForm((p) => ({ ...p, componentName: val }))}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Stock Unit of Measure *</Text>
            <TextInput
              style={styles.formInput}
              placeholder="e.g. kg, litres, portions, trays"
              placeholderTextColor={COLORS.textMuted}
              value={compForm.stockUnit}
              onChangeText={(val) => setCompForm((p) => ({ ...p, stockUnit: val }))}
            />
          </View>
        </View>
      </Modal>

      {/* ================= MODAL 2: START PRODUCTION BATCH ================= */}
      <Modal
        visible={startBatchModalOpen}
        onClose={() => setStartBatchModalOpen(false)}
        title="Start Kitchen Production Batch"
        subtitle="Create a tracked batch with use-by expiry and optional inventory deduction."
        maxWidth={520}
        primaryActionTitle={batchSubmitting ? "Creating Batch..." : "Produce Batch"}
        onPrimaryAction={handleStartBatchSubmit}
        secondaryActionTitle="Cancel"
      >
        <ScrollView style={{ maxHeight: 460 }} showsVerticalScrollIndicator={false}>
          {batchError ? (
            <View style={styles.formAlertError}>
              <Icon name="alert-triangle" size={16} color={COLORS.critical} />
              <Text style={styles.formAlertText}>{batchError}</Text>
            </View>
          ) : null}

          {/* Component Selection */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Prepared Component *</Text>
            {Platform.OS === "web" ? (
              <select
                style={styles.webSelect}
                value={batchForm.componentId}
                onChange={(e) => setBatchForm((p) => ({ ...p, componentId: e.target.value }))}
              >
                <option value="">-- Choose Prepared Component --</option>
                {components.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.componentName} ({c.componentCode}) [{c.stockUnit}]
                  </option>
                ))}
              </select>
            ) : (
              <TextInput
                style={styles.formInput}
                placeholder="Component ID"
                value={batchForm.componentId}
                onChangeText={(val) => setBatchForm((p) => ({ ...p, componentId: val }))}
              />
            )}
          </View>

          {/* Store Selection */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Production Kitchen / Dark Store *</Text>
            {Platform.OS === "web" ? (
              <select
                style={styles.webSelect}
                value={batchForm.storeId}
                onChange={(e) => setBatchForm((p) => ({ ...p, storeId: e.target.value }))}
              >
                <option value="">-- Choose Kitchen Store --</option>
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.storeName} ({s.storeCode})
                  </option>
                ))}
              </select>
            ) : (
              <TextInput
                style={styles.formInput}
                placeholder="Store ID"
                value={batchForm.storeId}
                onChangeText={(val) => setBatchForm((p) => ({ ...p, storeId: val }))}
              />
            )}
          </View>

          {/* Quantity & Shelf Life */}
          <View style={styles.formRow}>
            <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.formLabel}>Batch Quantity *</Text>
              <TextInput
                style={styles.formInput}
                keyboardType="numeric"
                placeholder="e.g. 10.0"
                placeholderTextColor={COLORS.textMuted}
                value={batchForm.quantityPrepared}
                onChangeText={(val) => setBatchForm((p) => ({ ...p, quantityPrepared: val }))}
              />
            </View>

            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={styles.formLabel}>Shelf Life (Hours)</Text>
              <TextInput
                style={styles.formInput}
                keyboardType="numeric"
                placeholder="48"
                placeholderTextColor={COLORS.textMuted}
                value={batchForm.hoursValid}
                onChangeText={(val) => setBatchForm((p) => ({ ...p, hoursValid: val }))}
              />
            </View>
          </View>

          {/* Recipe Link & Inventory Consumption */}
          <View style={styles.recipeLinkBox}>
            <Text style={styles.recipeLinkTitle}>Recipe Ingredient Deductions (Optional)</Text>
            <Text style={styles.recipeLinkSubtitle}>
              Link a standardized recipe to automatically calculate and deduct raw ingredients from
              store inventory.
            </Text>

            <View style={[styles.formGroup, { marginTop: 8 }]}>
              <Text style={styles.formLabel}>Associated Master Recipe</Text>
              {Platform.OS === "web" ? (
                <select
                  style={styles.webSelect}
                  value={batchForm.recipeId}
                  onChange={(e) => setBatchForm((p) => ({ ...p, recipeId: e.target.value }))}
                >
                  <option value="">-- No recipe linkage (standalone batch) --</option>
                  {recipes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.product?.name || r.recipeCode} (v{r.versionNumber})
                    </option>
                  ))}
                </select>
              ) : (
                <TextInput
                  style={styles.formInput}
                  placeholder="Recipe ID"
                  value={batchForm.recipeId}
                  onChangeText={(val) => setBatchForm((p) => ({ ...p, recipeId: val }))}
                />
              )}
            </View>

            {batchForm.recipeId ? (
              <Pressable
                style={styles.toggleRow}
                onPress={() =>
                  setBatchForm((p) => ({ ...p, consumeIngredients: !p.consumeIngredients }))
                }
              >
                <View
                  style={[styles.checkbox, batchForm.consumeIngredients && styles.checkboxActive]}
                >
                  {batchForm.consumeIngredients ? (
                    <Icon name="check-square" size={14} color="#FFF" />
                  ) : null}
                </View>
                <Text style={styles.toggleText}>
                  Atomically deduct required ingredient stock from store inventory
                </Text>
              </Pressable>
            ) : null}
          </View>
        </ScrollView>
      </Modal>

      {/* ================= MODAL 3: RECORD BATCH USAGE ================= */}
      <Modal
        visible={consumeModalOpen}
        onClose={() => setConsumeModalOpen(false)}
        title="Record Batch Usage"
        subtitle={`Batch: ${activeBatchAction?.batchCode || ""} • ${activeBatchAction?.component?.componentName || ""}`}
        maxWidth={460}
        primaryActionTitle={actionSubmitting ? "Recording..." : "Confirm Usage"}
        onPrimaryAction={handleConsumeSubmit}
        secondaryActionTitle="Cancel"
      >
        <View>
          {actionError ? (
            <View style={styles.formAlertError}>
              <Icon name="alert-triangle" size={16} color={COLORS.critical} />
              <Text style={styles.formAlertText}>{actionError}</Text>
            </View>
          ) : null}

          <View style={styles.infoBanner}>
            <Text style={styles.infoBannerText}>
              Available Remaining: {Number(activeBatchAction?.quantityRemaining || 0).toFixed(2)}{" "}
              {activeBatchAction?.component?.stockUnit}
            </Text>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Consumed Quantity *</Text>
            <TextInput
              style={styles.formInput}
              keyboardType="numeric"
              placeholder={`Max ${Number(activeBatchAction?.quantityRemaining || 0).toFixed(2)}`}
              placeholderTextColor={COLORS.textMuted}
              value={usageQty}
              onChangeText={setUsageQty}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Usage Purpose / Station</Text>
            <TextInput
              style={styles.formInput}
              placeholder="e.g. Dinner rush prep, line station replenishment"
              placeholderTextColor={COLORS.textMuted}
              value={usageReason}
              onChangeText={setUsageReason}
            />
          </View>
        </View>
      </Modal>

      {/* ================= MODAL 4: RECORD BATCH WASTAGE ================= */}
      <Modal
        visible={wasteModalOpen}
        onClose={() => setWasteModalOpen(false)}
        title="Log Spoilage / Wastage"
        subtitle={`Batch: ${activeBatchAction?.batchCode || ""} • ${activeBatchAction?.component?.componentName || ""}`}
        maxWidth={460}
        primaryActionTitle={actionSubmitting ? "Logging..." : "Log Wastage"}
        onPrimaryAction={handleWasteSubmit}
        secondaryActionTitle="Cancel"
      >
        <View>
          {actionError ? (
            <View style={styles.formAlertError}>
              <Icon name="alert-triangle" size={16} color={COLORS.critical} />
              <Text style={styles.formAlertText}>{actionError}</Text>
            </View>
          ) : null}

          <View style={styles.infoBanner}>
            <Text style={styles.infoBannerText}>
              Available to Waste: {Number(activeBatchAction?.quantityRemaining || 0).toFixed(2)}{" "}
              {activeBatchAction?.component?.stockUnit}
            </Text>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Wasted Quantity *</Text>
            <TextInput
              style={styles.formInput}
              keyboardType="numeric"
              placeholder={`Max ${Number(activeBatchAction?.quantityRemaining || 0).toFixed(2)}`}
              placeholderTextColor={COLORS.textMuted}
              value={usageQty}
              onChangeText={setUsageQty}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Wastage Reason / Cause *</Text>
            <TextInput
              style={styles.formInput}
              placeholder="e.g. Exceeded shelf life, cold chain deviation, sour taste"
              placeholderTextColor={COLORS.textMuted}
              value={usageReason}
              onChangeText={setUsageReason}
            />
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
    padding: 20,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 16,
  },
  titleArea: {
    flex: 1,
    minWidth: 260,
  },
  screenTitle: {
    ...TYPOGRAPHY.pageTitle,
    fontSize: 20,
    color: COLORS.textPrimary,
  },
  screenSubtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  tabsContainer: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 4,
  },
  tabButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 6,
  },
  tabButtonActive: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: 13,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.primary,
    fontWeight: "700",
  },
  filterCard: {
    padding: 12,
    marginBottom: 16,
  },
  filterBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
  },
  statusButtons: {
    flexDirection: "row",
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  filterChipSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primaryBorder,
  },
  filterChipText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  filterChipTextSelected: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  storeFilterNotice: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    height: 36,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textPrimary,
    marginLeft: 8,
    outlineWidth: 0,
  },
  batchesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  batchCard: {
    flex: 1,
    minWidth: 300,
    maxWidth: 520,
    padding: 16,
    justifyContent: "space-between",
  },
  cardHeader: {
    marginBottom: 12,
  },
  batchTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  batchCode: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.textPrimary,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  componentNameTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  storeSubText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  qtyBox: {
    flexDirection: "row",
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: 6,
    padding: 10,
    alignItems: "center",
    marginBottom: 12,
  },
  qtyCol: {
    flex: 1,
    alignItems: "center",
  },
  qtyDivider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.border,
  },
  qtyLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: COLORS.textSecondary,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  qtyVal: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  timestampsBox: {
    backgroundColor: "#F8FAFC",
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: 12,
    gap: 2,
  },
  tsText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  tsStaff: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  batchActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  componentsTableCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  tableHeaderRow: {
    flexDirection: "row",
    backgroundColor: COLORS.surfaceSubtle,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tableTh: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.textSecondary,
    textTransform: "uppercase",
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  tableTd: {
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  codeFont: {
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
    color: COLORS.primary,
    fontWeight: "600",
  },
  errorCard: {
    padding: 20,
    alignItems: "center",
  },
  errorText: {
    fontSize: 13,
    color: COLORS.critical,
    marginTop: 6,
    textAlign: "center",
  },

  // Modal Form Styles
  formGroup: {
    marginBottom: 12,
  },
  formRow: {
    flexDirection: "row",
  },
  formLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  formInput: {
    height: 38,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    fontSize: 13,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
    outlineWidth: 0,
  },
  webSelect: {
    height: 38,
    borderRadius: 6,
    borderColor: COLORS.border,
    borderWidth: 1,
    paddingHorizontal: 10,
    fontSize: 13,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
    width: "100%",
  },
  recipeLinkBox: {
    backgroundColor: COLORS.surfaceSubtle,
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 6,
  },
  recipeLinkTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  recipeLinkSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  checkboxActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  toggleText: {
    fontSize: 12,
    color: COLORS.textPrimary,
    fontWeight: "500",
    flex: 1,
  },
  infoBanner: {
    backgroundColor: COLORS.primaryLight,
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    marginBottom: 12,
  },
  infoBannerText: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: "600",
    textAlign: "center",
  },
  formAlertError: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
    gap: 8,
  },
  formAlertText: {
    fontSize: 12,
    color: COLORS.dangerText,
    flex: 1,
  },
});
