import React from "react";
import {
  View as _View,
  Text as _Text,
  ScrollView as _ScrollView,
  TextInput as _TextInput,
  Pressable as _Pressable,
} from "react-native";
import { COLORS } from "../../theme/colors";
import SectionHeading from "../../components/ui/SectionHeading";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import LoadingState from "../../components/ui/LoadingState";
import { useStockOperations, OPERATIONS } from "./hooks/useStockOperations";
import OperationsHeader from "./components/OperationsHeader";
import OperationTypeSelector from "./components/OperationTypeSelector";
import OperationConfirmModal from "./components/OperationConfirmModal";
import { styles } from "./StockOperationsScreen.styles";

export default function StockOperationsScreen({
  selectedStore = "ALL",
  onSelectStore: _onSelectStore,
  onNavigateModule,
  initialOperation = "RECEIPT",
  currentStaff,
}) {
  const {
    activeType,
    setActiveType,
    stores,
    items,
    staffList,
    loadingRefs,
    refError,
    formStoreId,
    setFormStoreId,
    formItemId,
    setFormItemId,
    formQuantity,
    setFormQuantity,
    formReason,
    setFormReason,
    formStaffId,
    setFormStaffId,
    currentBalance,
    checkingBalance,
    isSubmitting,
    formError,
    setFormError,
    successResult,
    setSuccessResult,
    confirmModalOpen,
    setConfirmModalOpen,
    selectedItem,
    selectedStoreObj,
    loadReferenceData,
    validateAndProceed,
    executeOperation,
    resetForm,
  } = useStockOperations({
    selectedStore,
    initialOperation,
    currentStaff,
  });

  if (loadingRefs) {
    return <LoadingState message="Loading stores and items catalog..." />;
  }

  if (refError && stores.length === 0) {
    return (
      <_View style={styles.errorContainer}>
        <Icon name="alert-triangle" size={36} color={COLORS.critical} />
        <_Text style={styles.errorTitle}>Failed to Connect to Database API</_Text>
        <_Text style={styles.errorMessage}>{refError}</_Text>
        <Button title="Retry Loading" variant="primary" size="md" onPress={loadReferenceData} />
      </_View>
    );
  }

  return (
    <_ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={true}
    >
      {/* Header Banner */}
      <OperationsHeader
        storeCount={stores.length}
        itemCount={items.length}
        onNavigateModule={onNavigateModule}
      />

      {/* Operation Type Selection Tabs */}
      <OperationTypeSelector
        activeType={activeType}
        onSelectType={(type) => {
          setActiveType(type);
          setFormError("");
          setSuccessResult(null);
        }}
      />

      {/* Form Card */}
      <SectionHeading
        title="2. Transaction Parameters"
        subtitle="Provide store, item, delta quantity, and justification reason"
      />

      <Card style={styles.formCard}>
        {/* Error Alert */}
        {formError ? (
          <_View style={styles.alertError}>
            <Icon name="alert-triangle" size={16} color={COLORS.critical} />
            <_Text style={styles.alertErrorText}>{formError}</_Text>
          </_View>
        ) : null}

        {/* Success Alert */}
        {successResult ? (
          <_View style={styles.alertSuccess}>
            <Icon name="check-circle" size={18} color={COLORS.success} />
            <_View style={styles.alertSuccessTextGroup}>
              <_Text style={styles.alertSuccessTitle}>
                Transaction Recorded Successfully: {successResult.movementCode}
              </_Text>
              <_Text style={styles.alertSuccessBody}>
                Resulting balance in {selectedStoreObj?.storeName}:{" "}
                <_Text style={{ fontWeight: "700" }}>
                  {successResult.resultingQuantity} {selectedItem?.stockUnit || "units"}
                </_Text>{" "}
                (delta:{" "}
                {successResult.quantityDelta > 0
                  ? `+${successResult.quantityDelta}`
                  : successResult.quantityDelta}
                ).
              </_Text>
            </_View>
          </_View>
        ) : null}

        <_View style={styles.formRow}>
          {/* Target Dark Store */}
          <_View style={styles.formCol}>
            <_Text style={styles.fieldLabel}>
              Target Kitchen / Store <_Text style={styles.requiredStar}>*</_Text>
            </_Text>
            <_View style={styles.pickerBox}>
              {stores.length === 0 ? (
                <_Text style={styles.pickerEmpty}>No stores available</_Text>
              ) : (
                <_View style={styles.chipsRow}>
                  {stores.map((s) => {
                    const isSel = String(formStoreId) === String(s.id);
                    return (
                      <_Pressable
                        key={s.id}
                        onPress={() => setFormStoreId(String(s.id))}
                        style={[styles.selectPill, isSel && styles.selectPillSelected]}
                      >
                        <_Text
                          style={[styles.selectPillText, isSel && styles.selectPillTextSelected]}
                        >
                          {s.storeName} ({s.storeCode})
                        </_Text>
                      </_Pressable>
                    );
                  })}
                </_View>
              )}
            </_View>
          </_View>

          {/* Target SKU */}
          <_View style={styles.formCol}>
            <_Text style={styles.fieldLabel}>
              Catalog Item <_Text style={styles.requiredStar}>*</_Text>
            </_Text>
            <_View style={styles.pickerBox}>
              {items.length === 0 ? (
                <_Text style={styles.pickerEmpty}>No catalog items found</_Text>
              ) : (
                <_View style={styles.chipsRow}>
                  {items.map((it) => {
                    const isSel = String(formItemId) === String(it.id);
                    return (
                      <_Pressable
                        key={it.id}
                        onPress={() => setFormItemId(String(it.id))}
                        style={[styles.selectPill, isSel && styles.selectPillSelected]}
                      >
                        <_Text
                          style={[styles.selectPillText, isSel && styles.selectPillTextSelected]}
                        >
                          {it.itemName} ({it.stockUnit})
                        </_Text>
                      </_Pressable>
                    );
                  })}
                </_View>
              )}
            </_View>
          </_View>
        </_View>

        {/* Balance Status Banner */}
        {selectedItem && selectedStoreObj ? (
          <_View style={styles.balanceStatusBanner}>
            <Icon name="archive" size={15} color={COLORS.primary} />
            {/* prettier-ignore */}
            <_Text style={styles.balanceBannerText}>
              Current balance for <_Text style={{ fontWeight: "600" }}>{selectedItem.itemName}</_Text>{" "}
              at <_Text style={{ fontWeight: "600" }}>{selectedStoreObj.storeName}</_Text>:{" "}
              {checkingBalance ? (
                "Checking ledger..."
              ) : currentBalance !== null ? (
                <_Text style={{ fontWeight: "700", color: COLORS.textPrimary }}>
                  {currentBalance} {selectedItem.stockUnit}
                </_Text>
              ) : (
                "0 (Unstocked)"
              )}
            </_Text>
          </_View>
        ) : null}

        <_View style={styles.formRow}>
          {/* Quantity */}
          <_View style={styles.formCol}>
            <_Text style={styles.fieldLabel}>
              Quantity Delta <_Text style={styles.requiredStar}>*</_Text>
              {selectedItem ? ` (${selectedItem.stockUnit})` : ""}
            </_Text>
            <_TextInput
              style={styles.textInput}
              placeholder="e.g. 5, 20.5"
              placeholderTextColor={COLORS.textMuted}
              value={formQuantity}
              onChangeText={setFormQuantity}
              keyboardType="numeric"
              editable={!isSubmitting}
            />
            <_Text style={styles.fieldHelp}>
              {activeType === "RECEIPT"
                ? "Will be added to store balance"
                : "Will be deducted from store balance"}
            </_Text>
          </_View>

          {/* Authorizing Staff */}
          <_View style={styles.formCol}>
            <_Text style={styles.fieldLabel}>Authorized Staff (Optional)</_Text>
            {staffList.length > 0 ? (
              <_View style={styles.chipsRow}>
                {staffList.map((stf) => {
                  const isSel = String(formStaffId) === String(stf.id);
                  return (
                    <_Pressable
                      key={stf.id}
                      onPress={() => setFormStaffId(String(stf.id))}
                      style={[styles.selectPill, isSel && styles.selectPillSelected]}
                    >
                      <_Text
                        style={[styles.selectPillText, isSel && styles.selectPillTextSelected]}
                      >
                        {stf.name} ({stf.role})
                      </_Text>
                    </_Pressable>
                  );
                })}
              </_View>
            ) : (
              <_TextInput
                style={styles.textInput}
                placeholder="Manager Staff ID"
                placeholderTextColor={COLORS.textMuted}
                value={formStaffId}
                onChangeText={setFormStaffId}
                editable={!isSubmitting}
              />
            )}
          </_View>
        </_View>

        {/* Business Reason */}
        <_View style={{ marginTop: 12 }}>
          <_Text style={styles.fieldLabel}>
            Business Reason / Reference <_Text style={styles.requiredStar}>*</_Text>
          </_Text>
          <_TextInput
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
        </_View>

        {/* Submit Actions */}
        <_View style={styles.submitRow}>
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
            onPress={resetForm}
          />
        </_View>
      </Card>

      {/* CONFIRMATION MODAL FOR CONSEQUENTIAL ACTIONS */}
      <OperationConfirmModal
        visible={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        activeType={activeType}
        isSubmitting={isSubmitting}
        onConfirm={executeOperation}
        formQuantity={formQuantity}
        selectedItem={selectedItem}
        selectedStoreObj={selectedStoreObj}
        formReason={formReason}
      />
    </_ScrollView>
  );
}
