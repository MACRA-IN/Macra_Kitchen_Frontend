import {
  View as _View,
  Text as _Text,
  TextInput as _TextInput,
  Pressable as _Pressable,
  ScrollView as _ScrollView,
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
  formPerishable,
  setFormPerishable,
  formError,
}) {
  const isBulk = createMode === "bulk";
  const filledBulkCount = bulkRows.filter((r) => r.itemName && r.itemName.trim().length > 0).length;

  return (
    <Modal
      visible={visible}
      onClose={() => !isSubmitting && onClose()}
      title={isBulk ? "Bulk Add Inventory Items" : "Add Inventory Item"}
      subtitle={
        isBulk
          ? "Enter multiple items and add them all to the central catalog at once"
          : "Register a new item or ingredient in the central catalog"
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
      maxWidth={isBulk ? 680 : 520}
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
              Add your items below. Click &quot;+ Add Another Item&quot; to insert additional rows.
            </_Text>

            <_ScrollView style={styles.bulkScrollView} nestedScrollEnabled>
              <_View style={styles.bulkRowsWrapper}>
                {bulkRows.map((row, idx) => (
                  <_View key={row.id || idx} style={styles.bulkRowCard}>
                    <_View style={styles.bulkRowTop}>
                      <_Text style={styles.bulkRowIndexBadge}>Item #{idx + 1}</_Text>
                      {bulkRows.length > 1 ? (
                        <_Pressable
                          style={styles.bulkRowDeleteBtn}
                          onPress={() => removeBulkRow && removeBulkRow(idx)}
                          disabled={isSubmitting}
                        >
                          <Icon name="close" size={14} color={COLORS.dangerText} />
                        </_Pressable>
                      ) : null}
                    </_View>

                    <_TextInput
                      style={styles.textInput}
                      placeholder={`Item #${idx + 1} Name (e.g. Basmati Rice, Olive Oil) *`}
                      placeholderTextColor={COLORS.textMuted}
                      value={row.itemName}
                      onChangeText={(val) => updateBulkRow && updateBulkRow(idx, "itemName", val)}
                      editable={!isSubmitting}
                    />

                    <_View style={styles.bulkInputsRow}>
                      <_View style={styles.bulkColCategory}>
                        <_TextInput
                          style={styles.textInput}
                          placeholder="Category (e.g. Grains)"
                          placeholderTextColor={COLORS.textMuted}
                          value={row.category}
                          onChangeText={(val) =>
                            updateBulkRow && updateBulkRow(idx, "category", val)
                          }
                          editable={!isSubmitting}
                        />
                      </_View>

                      <_View style={styles.bulkColUnit}>
                        <_TextInput
                          style={styles.textInput}
                          placeholder="Unit (kg, ltr, pcs) *"
                          placeholderTextColor={COLORS.textMuted}
                          value={row.stockUnit}
                          onChangeText={(val) =>
                            updateBulkRow && updateBulkRow(idx, "stockUnit", val)
                          }
                          editable={!isSubmitting}
                        />
                      </_View>

                      <_View style={styles.bulkColType}>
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
                      </_View>

                      <_View style={styles.bulkColPerishable}>
                        <_Pressable
                          onPress={() =>
                            updateBulkRow && updateBulkRow(idx, "isPerishable", !row.isPerishable)
                          }
                          style={[
                            styles.toggleBtn,
                            row.isPerishable && styles.toggleBtnActive,
                            styles.bulkToggleBtn,
                          ]}
                          disabled={isSubmitting}
                        >
                          <Icon
                            name={row.isPerishable ? "check" : "close"}
                            size={12}
                            color={row.isPerishable ? COLORS.warningText : COLORS.textMuted}
                          />
                          <_Text
                            style={[
                              styles.toggleText,
                              row.isPerishable && styles.toggleTextActive,
                              styles.bulkPerishableText,
                            ]}
                          >
                            {row.isPerishable ? "Perishable" : "Shelf-stable"}
                          </_Text>
                        </_Pressable>
                      </_View>
                    </_View>
                  </_View>
                ))}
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
          /* Single Item Mode */
          <_View>
            <_Text style={styles.inputLabel}>
              Item Name <_Text style={styles.requiredStar}>*</_Text>
            </_Text>
            <_TextInput
              style={styles.textInput}
              placeholder="e.g. Basmati Rice, Olive Oil, Meal Box"
              placeholderTextColor={COLORS.textMuted}
              value={formName}
              onChangeText={setFormName}
              editable={!isSubmitting}
            />

            <_Text style={styles.inputLabel}>Item Type</_Text>
            <_View style={styles.typeSelector}>
              {["INGREDIENT", "PACKAGING", "OTHER"].map((t) => (
                <_Pressable
                  key={t}
                  onPress={() => setFormType(t)}
                  style={[styles.typeOption, formType === t && styles.typeOptionSelected]}
                  disabled={isSubmitting}
                >
                  <_Text
                    style={[styles.typeOptionText, formType === t && styles.typeOptionTextSelected]}
                  >
                    {t}
                  </_Text>
                </_Pressable>
              ))}
            </_View>

            <_Text style={styles.inputLabel}>Category (Optional)</_Text>
            <_TextInput
              style={styles.textInput}
              placeholder="e.g. Grains, Dairy, Packaging, Spices"
              placeholderTextColor={COLORS.textMuted}
              value={formCategory}
              onChangeText={setFormCategory}
              editable={!isSubmitting}
            />

            <_View style={styles.unitRow}>
              <_View style={styles.unitCol}>
                <_Text style={styles.inputLabel}>
                  Stock Unit <_Text style={styles.requiredStar}>*</_Text>
                </_Text>
                <_TextInput
                  style={styles.textInput}
                  placeholder="kg, ltr, pcs, pack"
                  placeholderTextColor={COLORS.textMuted}
                  value={formUnit}
                  onChangeText={setFormUnit}
                  editable={!isSubmitting}
                />
              </_View>

              <_View style={styles.unitCol}>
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
                    {formPerishable ? "Yes (Perishable)" : "No (Shelf-stable)"}
                  </_Text>
                </_Pressable>
              </_View>
            </_View>
          </_View>
        )}
      </_View>
    </Modal>
  );
}
