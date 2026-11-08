import React from "react";
import { View as _View, Text as _Text, TextInput as _TextInput, Platform } from "react-native";
import { COLORS } from "../../../theme/colors";
import Modal from "../../../components/ui/Modal";
import Icon from "../../../components/ui/Icon";
import { styles } from "../InventoryScreen.styles";

export default function InventoryAdjustModal({
  visible,
  item,
  stores = [],
  storeId,
  setStoreId,
  currentQuantity = 0,
  actualQuantity,
  setActualQuantity,
  reason,
  setReason,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}) {
  const currentNum = Number(currentQuantity || 0);
  const actualNum =
    actualQuantity !== "" && !isNaN(Number(actualQuantity)) ? Number(actualQuantity) : null;
  const diff = actualNum !== null ? actualNum - currentNum : 0;

  return (
    <Modal
      visible={visible}
      onClose={() => !isSubmitting && onClose()}
      title="Adjust Stock & Correct Balance"
      subtitle={`Correct data entry mistakes, shelf count variances, or cycle audits for ${item?.itemName || "Item"}`}
      primaryActionTitle={isSubmitting ? "Adjusting..." : "Save Correction"}
      onPrimaryAction={onSubmit}
      secondaryActionTitle="Cancel"
      maxWidth={520}
    >
      <_View style={styles.modalForm}>
        {error ? (
          <_View style={styles.formErrorBox}>
            <Icon name="alert-triangle" size={14} color={COLORS.critical} />
            <_Text style={styles.formErrorText}>{error}</_Text>
          </_View>
        ) : null}

        {/* Current Balance Summary Card */}
        <_View style={styles.adjustCard}>
          <_View style={styles.adjustCurrentRow}>
            <_Text style={styles.adjustCurrentLabel}>Target Item</_Text>
            <_Text style={styles.adjustCurrentVal}>
              {item?.itemName} ({item?.itemCode})
            </_Text>
          </_View>
          <_View style={styles.adjustCurrentRow}>
            <_Text style={styles.adjustCurrentLabel}>Current System Balance</_Text>
            <_Text style={styles.adjustCurrentVal}>
              {currentNum} {item?.stockUnit || "units"}
            </_Text>
          </_View>
          {actualNum !== null && (
            <_View style={styles.adjustCurrentRow}>
              <_Text style={styles.adjustCurrentLabel}>Adjustment Variance</_Text>
              <_Text
                style={[
                  styles.adjustDiffText,
                  {
                    color:
                      diff < 0
                        ? COLORS.dangerText
                        : diff > 0
                          ? COLORS.successText
                          : COLORS.textMuted,
                  },
                ]}
              >
                {diff > 0 ? `+${diff}` : diff} {item?.stockUnit || "units"} (
                {diff < 0
                  ? "Reduction / Typo Correction"
                  : diff > 0
                    ? "Surplus Addition"
                    : "No Change"}
                )
              </_Text>
            </_View>
          )}
        </_View>

        {/* Target Store */}
        {stores && stores.length > 0 ? (
          <_View style={styles.formFieldGroup}>
            <_Text style={styles.inputLabel}>Dark Store / Kitchen</_Text>
            {Platform.OS === "web" ? (
              <_View style={styles.dropdownSelect}>
                <select
                  value={storeId}
                  onChange={(e) => setStoreId && setStoreId(e.target.value)}
                  disabled={isSubmitting}
                  style={styles.selectNative}
                >
                  {stores.map((s) => (
                    <option key={s.id} value={String(s.id)}>
                      {s.storeName} ({s.storeCode})
                    </option>
                  ))}
                </select>
              </_View>
            ) : (
              <_TextInput
                style={styles.textInput}
                value={storeId}
                onChangeText={setStoreId}
                editable={!isSubmitting}
              />
            )}
          </_View>
        ) : null}

        {/* Actual Physical Count */}
        <_View style={styles.formFieldGroup}>
          <_Text style={styles.inputLabel}>
            Actual Physical Count <_Text style={styles.requiredStar}>*</_Text>
          </_Text>
          <_TextInput
            style={styles.textInput}
            placeholder={`Enter correct count (e.g. 25 if mistakenly entered 250)`}
            placeholderTextColor={COLORS.textMuted}
            value={actualQuantity}
            onChangeText={setActualQuantity}
            keyboardType="numeric"
            editable={!isSubmitting}
          />
        </_View>

        {/* Reason */}
        <_View style={styles.formFieldGroup}>
          <_Text style={styles.inputLabel}>Reason for Adjustment</_Text>
          <_TextInput
            style={styles.textInput}
            placeholder="e.g. Typo correction / Data entry mistake"
            placeholderTextColor={COLORS.textMuted}
            value={reason}
            onChangeText={setReason}
            editable={!isSubmitting}
          />
        </_View>
      </_View>
    </Modal>
  );
}
