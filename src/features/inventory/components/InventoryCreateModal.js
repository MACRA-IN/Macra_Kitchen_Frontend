import {
  View as _View,
  Text as _Text,
  TextInput as _TextInput,
  Pressable as _Pressable,
} from "react-native";
import { COLORS } from "../../../theme/colors";
import Modal from "../../../components/ui/Modal";
import Icon from "../../../components/ui/Icon";
import { styles } from "../InventoryScreen.styles";

export default function InventoryCreateModal({
  visible,
  onClose,
  onSubmit,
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
  return (
    <Modal
      visible={visible}
      onClose={() => !isSubmitting && onClose()}
      title="Add Inventory Item"
      subtitle="Register a new item or ingredient in the central catalog"
      primaryActionTitle={isSubmitting ? "Saving..." : "Add to Catalog"}
      onPrimaryAction={onSubmit}
      secondaryActionTitle="Cancel"
    >
      <_View style={styles.modalForm}>
        {formError ? (
          <_View style={styles.formErrorBox}>
            <Icon name="alert-triangle" size={14} color={COLORS.critical} />
            <_Text style={styles.formErrorText}>{formError}</_Text>
          </_View>
        ) : null}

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
    </Modal>
  );
}
