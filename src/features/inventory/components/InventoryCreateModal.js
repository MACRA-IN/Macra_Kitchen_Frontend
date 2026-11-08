import React, { useRef } from "react";
import {
  View as _View,
  Text as _Text,
  TextInput as _TextInput,
  Pressable as _Pressable,
  ScrollView as _ScrollView,
  Platform,
} from "react-native";
import { COLORS } from "../../../theme/colors";
import Modal from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import Icon from "../../../components/ui/Icon";
import { styles } from "../InventoryScreen.styles";

export default function InventoryCreateModal({
  visible,
  onClose,
  onSubmit,
  onSubmitAndAddAnother,
  onBulkSubmit,
  createMode = "single",
  setCreateMode,
  inwardDate,
  setInwardDate,
  inwardStoreId,
  setInwardStoreId,
  stores = [],
  bulkRows = [],
  addBulkRow,
  removeBulkRow,
  updateBulkRow,
  isSubmitting,
  formName,
  setFormName,
  formType,
  setFormType,
  formCategory,
  setFormCategory,
  formUnit,
  setFormUnit,
  formQuantity,
  setFormQuantity,
  formExpiryDate,
  setFormExpiryDate,
  formPerishable,
  setFormPerishable,
  formError,
}) {
  const isBulk = createMode === "bulk";
  const filledBulkCount = bulkRows.filter((r) => r.itemName && r.itemName.trim().length > 0).length;
  const dateInputRef = useRef(null);

  return (
    <Modal
      visible={visible}
      onClose={() => !isSubmitting && onClose()}
      title={isBulk ? "Bulk Add Inventory Items" : "Add Inventory Item"}
      subtitle={
        isBulk
          ? "Add multiple inventory items and inward delivery batches in a single operation"
          : "Register a new catalog item and record incoming stock delivery"
      }
      primaryActionTitle={
        isSubmitting
          ? "Saving..."
          : isBulk
            ? `Add All (${filledBulkCount || bulkRows.length}) Items`
            : "Add to Catalog"
      }
      onPrimaryAction={isBulk ? onBulkSubmit : onSubmit}
      tertiaryActionTitle={!isBulk && !isSubmitting ? "+ Save & Add Another" : undefined}
      onTertiaryAction={!isBulk ? onSubmitAndAddAnother : undefined}
      secondaryActionTitle="Cancel"
      maxWidth={isBulk ? 1040 : 560}
    >
      <_View style={styles.modalForm}>
        {/* Mode Switcher */}
        <_View style={styles.createModeSwitcher}>
          <_Pressable
            style={[styles.createModeTab, !isBulk && styles.createModeTabActive]}
            onPress={() => setCreateMode && setCreateMode("single")}
            disabled={isSubmitting}
          >
            <_Text style={[styles.createModeTabText, !isBulk && styles.createModeTabTextActive]}>
              Single Item Entry
            </_Text>
          </_Pressable>
          <_Pressable
            style={[styles.createModeTab, isBulk && styles.createModeTabActive]}
            onPress={() => setCreateMode && setCreateMode("bulk")}
            disabled={isSubmitting}
          >
            <_Text style={[styles.createModeTabText, isBulk && styles.createModeTabTextActive]}>
              Bulk Add (Multiple Items)
            </_Text>
          </_Pressable>
        </_View>

        {/* Top-Level Inward Delivery Date (Editable, Defaults to Today, with Interactive Calendar Picker) */}
        <_View style={styles.inwardMetaRow}>
          <_View style={styles.inwardMetaCol}>
            <_Text style={styles.inwardMetaLabel}>Stock Received Date</_Text>
            {Platform.OS === "web" ? (
              <_Pressable
                style={styles.dateInputWrapper}
                onPress={() => {
                  if (dateInputRef.current?.showPicker) {
                    dateInputRef.current.showPicker();
                  }
                }}
              >
                <Icon name="calendar" size={15} color={COLORS.primary} />
                <input
                  ref={dateInputRef}
                  type="date"
                  value={inwardDate}
                  onChange={(e) => setInwardDate && setInwardDate(e.target.value)}
                  disabled={isSubmitting}
                  style={styles.nativeDateInput}
                />
              </_Pressable>
            ) : (
              <_View style={styles.dateInputWrapper}>
                <Icon name="calendar" size={15} color={COLORS.primary} />
                <_TextInput
                  style={styles.dateInput}
                  value={inwardDate}
                  onChangeText={setInwardDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={COLORS.textMuted}
                  editable={!isSubmitting}
                />
              </_View>
            )}
            <_Text style={styles.inwardMetaHint}>
              Defaults to today. Click calendar to select date if stock arrived earlier.
            </_Text>
          </_View>
        </_View>

        {formError ? (
          <_View style={styles.formErrorBox}>
            <Icon name="alert-triangle" size={14} color={COLORS.critical} />
            <_Text style={styles.formErrorText}>{formError}</_Text>
          </_View>
        ) : null}

        {isBulk ? (
          /* Bulk Add Mode */
          <_View style={styles.bulkContainer}>
            <_Text style={styles.bulkHeaderHint}>
              Add multiple items below. All rows receive the Inward Date set above.
            </_Text>

            <_ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.bulkTableScrollContainer}
            >
              <_View style={styles.bulkTableInner}>
                {/* Table Column Headings */}
                <_View style={styles.bulkTableHeader}>
                  <_Text style={[styles.bulkTableColHead, styles.bulkColIdx]}>#</_Text>
                  <_Text style={[styles.bulkTableColHead, styles.bulkColName]}>Item Name *</_Text>
                  <_Text style={[styles.bulkTableColHead, styles.bulkColType]}>Type</_Text>
                  <_Text style={[styles.bulkTableColHead, styles.bulkColCategory]}>Category</_Text>
                  <_Text style={[styles.bulkTableColHead, styles.bulkColUnit]}>Unit *</_Text>
                  <_Text style={[styles.bulkTableColHead, styles.bulkColQty]}>Qty</_Text>
                  <_Text style={[styles.bulkTableColHead, styles.bulkColExpiry]}>Expiry Date</_Text>
                  <_Text style={[styles.bulkTableColHead, styles.bulkColPerishable]}>
                    Perishable?
                  </_Text>
                  <_View style={styles.bulkColDelete} />
                </_View>

                <_ScrollView style={styles.bulkScrollView} nestedScrollEnabled>
                  <_View style={styles.bulkRowsWrapper}>
                    {bulkRows.map((row, idx) => (
                      <_View key={row.id || idx} style={styles.bulkRow}>
                        {/* Index */}
                        <_View style={styles.bulkColIdx}>
                          <_Text style={styles.bulkRowIdxText}>{idx + 1}</_Text>
                        </_View>

                        {/* Name */}
                        <_View style={styles.bulkColName}>
                          <_TextInput
                            style={styles.bulkTextInput}
                            placeholder="Item Name *"
                            placeholderTextColor={COLORS.textMuted}
                            value={row.itemName}
                            onChangeText={(val) =>
                              updateBulkRow && updateBulkRow(idx, "itemName", val)
                            }
                            editable={!isSubmitting}
                          />
                        </_View>

                        {/* Type Dropdown */}
                        <_View style={styles.bulkColType}>
                          {Platform.OS === "web" ? (
                            <_View style={styles.dropdownSelectSmall}>
                              <select
                                value={row.itemType}
                                onChange={(e) =>
                                  updateBulkRow && updateBulkRow(idx, "itemType", e.target.value)
                                }
                                disabled={isSubmitting}
                                style={styles.selectNativeSmall}
                              >
                                <option value="INGREDIENT">Ingredient</option>
                                <option value="PACKAGING">Packaging</option>
                                <option value="OTHER">Other</option>
                              </select>
                            </_View>
                          ) : (
                            <_Pressable
                              onPress={() =>
                                updateBulkRow &&
                                updateBulkRow(
                                  idx,
                                  "itemType",
                                  row.itemType === "INGREDIENT"
                                    ? "PACKAGING"
                                    : row.itemType === "PACKAGING"
                                      ? "OTHER"
                                      : "INGREDIENT"
                                )
                              }
                              style={[styles.toggleBtn, styles.bulkToggleBtn]}
                              disabled={isSubmitting}
                            >
                              <_Text style={styles.toggleText}>{row.itemType}</_Text>
                            </_Pressable>
                          )}
                        </_View>

                        {/* Category */}
                        <_View style={styles.bulkColCategory}>
                          <_TextInput
                            style={styles.bulkTextInput}
                            placeholder="Category"
                            placeholderTextColor={COLORS.textMuted}
                            value={row.category}
                            onChangeText={(val) =>
                              updateBulkRow && updateBulkRow(idx, "category", val)
                            }
                            editable={!isSubmitting}
                          />
                        </_View>

                        {/* Unit */}
                        <_View style={styles.bulkColUnit}>
                          <_TextInput
                            style={styles.bulkTextInput}
                            placeholder="Unit *"
                            placeholderTextColor={COLORS.textMuted}
                            value={row.stockUnit}
                            onChangeText={(val) =>
                              updateBulkRow && updateBulkRow(idx, "stockUnit", val)
                            }
                            editable={!isSubmitting}
                          />
                        </_View>

                        {/* Qty */}
                        <_View style={styles.bulkColQty}>
                          <_TextInput
                            style={styles.bulkTextInput}
                            placeholder="Qty"
                            placeholderTextColor={COLORS.textMuted}
                            value={row.quantity}
                            onChangeText={(val) =>
                              updateBulkRow && updateBulkRow(idx, "quantity", val)
                            }
                            keyboardType="numeric"
                            editable={!isSubmitting}
                          />
                        </_View>

                        {/* Expiry Date */}
                        <_View style={styles.bulkColExpiry}>
                          {Platform.OS === "web" ? (
                            <input
                              type="date"
                              value={row.expiryDate}
                              onChange={(e) =>
                                updateBulkRow && updateBulkRow(idx, "expiryDate", e.target.value)
                              }
                              disabled={isSubmitting}
                              style={styles.nativeDateInputSmall}
                            />
                          ) : (
                            <_TextInput
                              style={styles.bulkTextInput}
                              placeholder="YYYY-MM-DD"
                              placeholderTextColor={COLORS.textMuted}
                              value={row.expiryDate}
                              onChangeText={(val) =>
                                updateBulkRow && updateBulkRow(idx, "expiryDate", val)
                              }
                              editable={!isSubmitting}
                            />
                          )}
                        </_View>

                        {/* Perishable */}
                        <_View style={styles.bulkColPerishable}>
                          <_Pressable
                            onPress={() =>
                              updateBulkRow && updateBulkRow(idx, "isPerishable", !row.isPerishable)
                            }
                            style={[
                              styles.bulkToggleBtn,
                              row.isPerishable && styles.bulkToggleBtnActive,
                            ]}
                            disabled={isSubmitting}
                          >
                            <Icon
                              name={row.isPerishable ? "check" : "close"}
                              size={11}
                              color={row.isPerishable ? COLORS.warningText : COLORS.textMuted}
                            />
                            <_Text
                              style={[
                                styles.bulkPerishableText,
                                row.isPerishable && styles.bulkPerishableTextActive,
                              ]}
                              numberOfLines={1}
                            >
                              {row.isPerishable ? "Perishable" : "Shelf-stable"}
                            </_Text>
                          </_Pressable>
                        </_View>

                        {/* Delete action */}
                        <_View style={styles.bulkColDelete}>
                          {bulkRows.length > 1 ? (
                            <_Pressable
                              style={styles.bulkRowDeleteBtn}
                              onPress={() => removeBulkRow && removeBulkRow(idx)}
                              disabled={isSubmitting}
                              accessibilityLabel={`Remove item ${idx + 1}`}
                            >
                              <Icon name="close" size={14} color={COLORS.dangerText} />
                            </_Pressable>
                          ) : null}
                        </_View>
                      </_View>
                    ))}
                  </_View>
                </_ScrollView>
              </_View>
            </_ScrollView>

            <Button
              title="+ Add Another Item"
              variant="secondary"
              size="sm"
              iconLeft="plus"
              onPress={addBulkRow}
              disabled={isSubmitting}
              style={styles.bulkAddAnotherBtn}
            />
          </_View>
        ) : (
          /* Single Item Mode (Spacious Layout) */
          <_View style={styles.modalForm}>
            {/* Item Name */}
            <_View style={styles.formFieldGroup}>
              <_Text style={styles.inputLabel}>
                Item Name <_Text style={styles.requiredStar}>*</_Text>
              </_Text>
              <_TextInput
                style={styles.textInput}
                placeholder="e.g. Chicken Masala 100g, Basmati Rice, Olive Oil"
                placeholderTextColor={COLORS.textMuted}
                value={formName}
                onChangeText={setFormName}
                editable={!isSubmitting}
              />
            </_View>

            {/* Item Type (Dropdown) & Category */}
            <_View style={styles.fieldRow}>
              <_View style={styles.fieldCol}>
                <_Text style={styles.inputLabel}>Item Type</_Text>
                {Platform.OS === "web" ? (
                  <_View style={styles.dropdownSelect}>
                    <select
                      value={formType}
                      onChange={(e) => setFormType && setFormType(e.target.value)}
                      disabled={isSubmitting}
                      style={styles.selectNative}
                    >
                      <option value="INGREDIENT">INGREDIENT (Raw food / Prep)</option>
                      <option value="PACKAGING">PACKAGING (Boxes, Wraps, Pouches)</option>
                      <option value="OTHER">OTHER (Cleaning, Disposables)</option>
                    </select>
                  </_View>
                ) : (
                  <_View style={styles.typeSelector}>
                    {["INGREDIENT", "PACKAGING", "OTHER"].map((t) => (
                      <_Pressable
                        key={t}
                        onPress={() => setFormType(t)}
                        style={[styles.typeOption, formType === t && styles.typeOptionSelected]}
                        disabled={isSubmitting}
                      >
                        <_Text
                          style={[
                            styles.typeOptionText,
                            formType === t && styles.typeOptionTextSelected,
                          ]}
                        >
                          {t}
                        </_Text>
                      </_Pressable>
                    ))}
                  </_View>
                )}
              </_View>

              <_View style={styles.fieldCol}>
                <_Text style={styles.inputLabel}>Category (Optional)</_Text>
                <_TextInput
                  style={styles.textInput}
                  placeholder="e.g. Spices & Masalas, Grains, Dairy"
                  placeholderTextColor={COLORS.textMuted}
                  value={formCategory}
                  onChangeText={setFormCategory}
                  editable={!isSubmitting}
                />
              </_View>
            </_View>

            {/* Quantity Received & Stock Unit */}
            <_View style={styles.fieldRow}>
              <_View style={styles.fieldCol}>
                <_Text style={styles.inputLabel}>Initial Quantity Received</_Text>
                <_TextInput
                  style={styles.textInput}
                  placeholder="e.g. 50 (or leave 0)"
                  placeholderTextColor={COLORS.textMuted}
                  value={formQuantity}
                  onChangeText={setFormQuantity}
                  keyboardType="numeric"
                  editable={!isSubmitting}
                />
              </_View>

              <_View style={styles.fieldCol}>
                <_Text style={styles.inputLabel}>
                  Stock Unit <_Text style={styles.requiredStar}>*</_Text>
                </_Text>
                <_TextInput
                  style={styles.textInput}
                  placeholder="kg, ltr, pcs, packets"
                  placeholderTextColor={COLORS.textMuted}
                  value={formUnit}
                  onChangeText={setFormUnit}
                  editable={!isSubmitting}
                />
              </_View>
            </_View>

            {/* Perishable Toggle & Product Expiry Date */}
            <_View style={styles.fieldRow}>
              <_View style={styles.fieldCol}>
                <_Text style={styles.inputLabel}>Perishable Good?</_Text>
                <_Pressable
                  onPress={() => setFormPerishable(!formPerishable)}
                  style={[styles.toggleBtn, formPerishable && styles.toggleBtnActive]}
                  disabled={isSubmitting}
                >
                  <Icon
                    name={formPerishable ? "check" : "close"}
                    size={14}
                    color={formPerishable ? COLORS.successText : COLORS.textMuted}
                  />
                  <_Text style={[styles.toggleText, formPerishable && styles.toggleTextActive]}>
                    {formPerishable ? "Yes (3-5 days use)" : "No (Shelf-stable)"}
                  </_Text>
                </_Pressable>
              </_View>

              <_View style={styles.fieldCol}>
                <_Text style={styles.inputLabel}>Product Expiry Date</_Text>
                {Platform.OS === "web" ? (
                  <_View style={styles.dateInputWrapper}>
                    <Icon name="calendar" size={15} color={COLORS.textSecondary} />
                    <input
                      type="date"
                      value={formExpiryDate}
                      onChange={(e) => setFormExpiryDate && setFormExpiryDate(e.target.value)}
                      disabled={isSubmitting}
                      style={styles.nativeDateInput}
                    />
                  </_View>
                ) : (
                  <_View style={styles.dateInputWrapper}>
                    <Icon name="calendar" size={15} color={COLORS.textSecondary} />
                    <_TextInput
                      style={styles.dateInput}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor={COLORS.textMuted}
                      value={formExpiryDate}
                      onChangeText={setFormExpiryDate}
                      editable={!isSubmitting}
                    />
                  </_View>
                )}
              </_View>
            </_View>

            {/* System Defaults Summary */}
            <_View style={styles.systemDefaultsCard}>
              <_View style={styles.systemDefaultsGroup}>
                <_Text style={styles.systemDefaultsTitle}>System Inventory Defaults</_Text>
                <_Text style={styles.systemDefaultsText}>
                  Default Reorder Alert: 10 {formUnit || "units"} · Status: Active
                </_Text>
              </_View>
              <_Text style={styles.systemDefaultsBadge}>SYSTEM DEFAULT</_Text>
            </_View>
          </_View>
        )}
      </_View>
    </Modal>
  );
}
