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
import LoadingState from "../components/common/LoadingState";
import { fetchStores } from "../services/stores.service";
import { fetchItems, fetchStoreInventory } from "../services/inventory.service";
import { fetchStaff } from "../services/catalog.service";
import {
  recordReceipt,
  recordConsumption,
  recordWastage,
  recordAdjustment,
} from "../services/stock-operations.service";

const OPERATIONS = [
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

export default function StockOperationsScreen({
  selectedStore = "ALL",
  onSelectStore,
  onNavigateModule,
  initialOperation = "RECEIPT",
  currentStaff,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 992;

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
        if (selectedStore !== "ALL" && validStores.some((s) => String(s.id) === String(selectedStore))) {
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

  if (loadingRefs) {
    return <LoadingState message="Loading stores and items catalog..." />;
  }

  if (refError && stores.length === 0) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="alert-triangle" size={36} color={COLORS.critical} />
        <Text style={styles.errorTitle}>Failed to Connect to Database API</Text>
        <Text style={styles.errorMessage}>{refError}</Text>
        <Button
          title="Retry Loading"
          variant="primary"
          size="md"
          onPress={loadReferenceData}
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
      {/* Header Banner */}
      <View style={[styles.headerCard, SHADOWS.sm]}>
        <View style={styles.headerTextGroup}>
          <View style={styles.tagRow}>
            <View style={styles.accentDot} />
            <Text style={styles.eyebrow}>INVENTORY LEDGER MUTATIONS</Text>
            <Text style={styles.divider}>·</Text>
            <Text style={styles.location}>
              {stores.length} Stores Available · {items.length} SKUs in Catalog
            </Text>
          </View>
          <Text style={styles.title}>Stock Movement Operations</Text>
          <Text style={styles.subtitle}>
            Execute real ledger transactions. Receipts increment on-hand balances; consumption, wastage, and adjustments debit available stock.
          </Text>
        </View>

        <View style={styles.headerActionRow}>
          <Button
            title="View Stock History"
            variant="secondary"
            size="md"
            iconLeft="clock"
            onPress={() => onNavigateModule && onNavigateModule("stock-history")}
          />
          <Button
            title="View Inventory"
            variant="ghost"
            size="md"
            iconLeft="archive"
            onPress={() => onNavigateModule && onNavigateModule("inventory")}
          />
        </View>
      </View>

      {/* Operation Type Selection Tabs */}
      <SectionHeading
        title="1. Select Operation Type"
        subtitle="Choose the inventory movement transaction you wish to record"
      />

      <View style={styles.operationsGrid}>
        {OPERATIONS.map((op) => {
          const isSelected = activeType === op.type;
          return (
            <Pressable
              key={op.type}
              onPress={() => {
                setActiveType(op.type);
                setFormError("");
                setSuccessResult(null);
              }}
              style={[
                styles.opCard,
                isSelected && styles.opCardSelected,
              ]}
            >
              <View
                style={[
                  styles.opIconCircle,
                  { backgroundColor: op.bgColor },
                ]}
              >
                <Icon name={op.icon} size={18} color={op.color} strokeWidth={2} />
              </View>

              <View style={styles.opTextGroup}>
                <View style={styles.opTitleRow}>
                  <Text
                    style={[
                      styles.opTitle,
                      isSelected && styles.opTitleSelected,
                    ]}
                  >
                    {op.title}
                  </Text>
                  <Badge variant={op.badgeVariant} size="sm">
                    {op.type}
                  </Badge>
                </View>
                <Text style={styles.opDesc} numberOfLines={2}>
                  {op.desc}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Form Card */}
      <SectionHeading
        title="2. Transaction Parameters"
        subtitle="Provide store, item, delta quantity, and justification reason"
      />

      <Card style={styles.formCard}>
        {/* Error Alert */}
        {formError ? (
          <View style={styles.alertError}>
            <Icon name="alert-triangle" size={16} color={COLORS.critical} />
            <Text style={styles.alertErrorText}>{formError}</Text>
          </View>
        ) : null}

        {/* Success Alert */}
        {successResult ? (
          <View style={styles.alertSuccess}>
            <Icon name="check-circle" size={18} color={COLORS.success} />
            <View style={styles.alertSuccessTextGroup}>
              <Text style={styles.alertSuccessTitle}>
                Transaction Recorded Successfully: {successResult.movementCode}
              </Text>
              <Text style={styles.alertSuccessBody}>
                Resulting balance in {selectedStoreObj?.storeName}:{" "}
                <Text style={{ fontWeight: "700" }}>
                  {successResult.resultingQuantity} {selectedItem?.stockUnit || "units"}
                </Text>{" "}
                (delta: {successResult.quantityDelta > 0 ? `+${successResult.quantityDelta}` : successResult.quantityDelta}).
              </Text>
            </View>
          </View>
        ) : null}

        <View style={styles.formRow}>
          {/* Target Dark Store */}
          <View style={styles.formCol}>
            <Text style={styles.fieldLabel}>
              Target Kitchen / Store <Text style={styles.requiredStar}>*</Text>
            </Text>
            <View style={styles.pickerBox}>
              {stores.length === 0 ? (
                <Text style={styles.pickerEmpty}>No stores available</Text>
              ) : (
                <View style={styles.chipsRow}>
                  {stores.map((s) => {
                    const isSel = String(formStoreId) === String(s.id);
                    return (
                      <Pressable
                        key={s.id}
                        onPress={() => setFormStoreId(String(s.id))}
                        style={[
                          styles.selectPill,
                          isSel && styles.selectPillSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.selectPillText,
                            isSel && styles.selectPillTextSelected,
                          ]}
                        >
                          {s.storeName} ({s.storeCode})
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          </View>

          {/* Target SKU */}
          <View style={styles.formCol}>
            <Text style={styles.fieldLabel}>
              Catalog Item <Text style={styles.requiredStar}>*</Text>
            </Text>
            <View style={styles.pickerBox}>
              {items.length === 0 ? (
                <Text style={styles.pickerEmpty}>No catalog items found</Text>
              ) : (
                <View style={styles.chipsRow}>
                  {items.map((it) => {
                    const isSel = String(formItemId) === String(it.id);
                    return (
                      <Pressable
                        key={it.id}
                        onPress={() => setFormItemId(String(it.id))}
                        style={[
                          styles.selectPill,
                          isSel && styles.selectPillSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.selectPillText,
                            isSel && styles.selectPillTextSelected,
                          ]}
                        >
                          {it.itemName} ({it.stockUnit})
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Balance Status Banner */}
        {selectedItem && selectedStoreObj ? (
          <View style={styles.balanceStatusBanner}>
            <Icon name="archive" size={15} color={COLORS.primary} />
            <Text style={styles.balanceBannerText}>
              Current balance for{" "}
              <Text style={{ fontWeight: "600" }}>{selectedItem.itemName}</Text> at{" "}
              <Text style={{ fontWeight: "600" }}>{selectedStoreObj.storeName}</Text>:{" "}
              {checkingBalance ? (
                "Checking ledger..."
              ) : currentBalance !== null ? (
                <Text style={{ fontWeight: "700", color: COLORS.textPrimary }}>
                  {currentBalance} {selectedItem.stockUnit}
                </Text>
              ) : (
                "0 (Unstocked)"
              )}
            </Text>
          </View>
        ) : null}

        <View style={styles.formRow}>
          {/* Quantity */}
          <View style={styles.formCol}>
            <Text style={styles.fieldLabel}>
              Quantity Delta <Text style={styles.requiredStar}>*</Text>
              {selectedItem ? ` (${selectedItem.stockUnit})` : ""}
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. 5, 20.5"
              placeholderTextColor={COLORS.textMuted}
              value={formQuantity}
              onChangeText={setFormQuantity}
              keyboardType="numeric"
              editable={!isSubmitting}
            />
            <Text style={styles.fieldHelp}>
              {activeType === "RECEIPT"
                ? "Will be added to store balance"
                : "Will be deducted from store balance"}
            </Text>
          </View>

          {/* Authorizing Staff */}
          <View style={styles.formCol}>
            <Text style={styles.fieldLabel}>Authorized Staff (Optional)</Text>
            {staffList.length > 0 ? (
              <View style={styles.chipsRow}>
                {staffList.map((stf) => {
                  const isSel = String(formStaffId) === String(stf.id);
                  return (
                    <Pressable
                      key={stf.id}
                      onPress={() => setFormStaffId(String(stf.id))}
                      style={[
                        styles.selectPill,
                        isSel && styles.selectPillSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.selectPillText,
                          isSel && styles.selectPillTextSelected,
                        ]}
                      >
                        {stf.name} ({stf.role})
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <TextInput
                style={styles.textInput}
                placeholder="Manager Staff ID"
                placeholderTextColor={COLORS.textMuted}
                value={formStaffId}
                onChangeText={setFormStaffId}
                editable={!isSubmitting}
              />
            )}
          </View>
        </View>

        {/* Business Reason */}
        <View style={{ marginTop: 12 }}>
          <Text style={styles.fieldLabel}>
            Business Reason / Reference <Text style={styles.requiredStar}>*</Text>
          </Text>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            placeholder={
              activeType === "RECEIPT"
                ? "e.g. PO-8921 Delivery verified from Fresh Farms"
                : activeType === "CONSUMPTION"
                ? "e.g. Daily lunch prep batch #4 for rice bowls"
                : activeType === "WASTAGE"
                ? "e.g. Damaged during refrigerated storage transfer"
                : "e.g. Weekly physical inventory count reconciliation"
            }
            placeholderTextColor={COLORS.textMuted}
            value={formReason}
            onChangeText={setFormReason}
            multiline
            numberOfLines={2}
            editable={!isSubmitting}
          />
        </View>

        {/* Submit Actions */}
        <View style={styles.submitRow}>
          <Button
            title={
              isSubmitting
                ? "Submitting..."
                : `Commit ${OPERATIONS.find((o) => o.type === activeType)?.title}`
            }
            variant="primary"
            size="lg"
            disabled={isSubmitting}
            onPress={validateAndProceed}
            style={styles.submitBtn}
          />

          <Button
            title="Reset Form"
            variant="ghost"
            size="lg"
            disabled={isSubmitting}
            onPress={() => {
              setFormQuantity("");
              setFormReason("");
              setFormError("");
              setSuccessResult(null);
            }}
          />
        </View>
      </Card>

      {/* CONFIRMATION MODAL FOR CONSEQUENTIAL ACTIONS */}
      <Modal
        visible={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        title={`Confirm Consequential ${activeType}`}
        subtitle="This operation permanently adjusts store inventory ledgers"
        primaryActionTitle={isSubmitting ? "Executing..." : "Confirm & Commit"}
        onPrimaryAction={executeOperation}
        secondaryActionTitle="Cancel"
      >
        <View style={styles.confirmBox}>
          <Icon
            name="alert-triangle"
            size={24}
            color={COLORS.warning}
            style={{ marginBottom: 8 }}
          />
          <Text style={styles.confirmText}>
            You are about to record a{" "}
            <Text style={{ fontWeight: "700" }}>{activeType}</Text> of{" "}
            <Text style={{ fontWeight: "700" }}>
              {formQuantity} {selectedItem?.stockUnit}
            </Text>{" "}
            of <Text style={{ fontWeight: "700" }}>{selectedItem?.itemName}</Text> at{" "}
            <Text style={{ fontWeight: "700" }}>{selectedStoreObj?.storeName}</Text>.
          </Text>
          <Text style={styles.confirmSub}>Reason: &quot;{formReason}&quot;</Text>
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
    flexWrap: "wrap",
  },
  operationsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  opCard: {
    flex: 1,
    minWidth: 240,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    flexDirection: "row",
    gap: 12,
  },
  opCardSelected: {
    borderColor: COLORS.primary,
    borderWidth: 2,
    backgroundColor: COLORS.primaryLight,
  },
  opIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  opTextGroup: {
    flex: 1,
  },
  opTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  opTitle: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  opTitleSelected: {
    color: COLORS.primary,
  },
  opDesc: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
  },
  formCard: {
    backgroundColor: COLORS.surface,
    padding: 24,
  },
  formRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 12,
  },
  formCol: {
    flex: 1,
    minWidth: 280,
  },
  fieldLabel: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textPrimary,
    fontWeight: "600",
    marginBottom: 6,
  },
  requiredStar: {
    color: COLORS.critical,
  },
  fieldHelp: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
    outlineWidth: 0,
  },
  textArea: {
    minHeight: 64,
    textAlignVertical: "top",
  },
  pickerBox: {
    minHeight: 40,
    justifyContent: "center",
  },
  pickerEmpty: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textMuted,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  selectPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  selectPillSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  selectPillText: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textSecondary,
  },
  selectPillTextSelected: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  balanceStatusBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.primaryLight,
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    marginBottom: 16,
  },
  balanceBannerText: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.primaryDark,
    flex: 1,
  },
  submitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  submitBtn: {
    minWidth: 200,
  },
  alertError: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.dangerBg,
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.critical,
    marginBottom: 16,
  },
  alertErrorText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.dangerText,
    flex: 1,
  },
  alertSuccess: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: COLORS.successBg,
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.success,
    marginBottom: 16,
  },
  alertSuccessTextGroup: {
    flex: 1,
  },
  alertSuccessTitle: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.successText,
    fontWeight: "700",
  },
  alertSuccessBody: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.successText,
    marginTop: 2,
  },
  confirmBox: {
    padding: 12,
    alignItems: "center",
    textAlign: "center",
  },
  confirmText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    textAlign: "center",
    marginBottom: 8,
  },
  confirmSub: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textSecondary,
    fontStyle: "italic",
    textAlign: "center",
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
});
