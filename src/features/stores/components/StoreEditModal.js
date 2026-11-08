import {
  View as _View,
  Text as _Text,
  TextInput as _TextInput,
  Pressable as _Pressable,
} from "react-native";
import { COLORS } from "../../../theme/colors";
import Modal from "../../../components/ui/Modal";
import Icon from "../../../components/ui/Icon";
import { styles } from "../StoresScreen.styles";

export default function StoreEditModal({
  visible,
  activeStore,
  onClose,
  onSubmit,
  isSubmitting,
  formName,
  setFormName,
  formAddress,
  setFormAddress,
  formLat,
  setFormLat,
  formLng,
  setFormLng,
  formIsActive,
  setFormIsActive,
  formError,
}) {
  return (
    <Modal
      visible={visible}
      onClose={() => !isSubmitting && onClose()}
      title={`Edit Store: ${activeStore?.storeCode}`}
      subtitle="Update address or geolocation coordinates in the database"
      primaryActionTitle={isSubmitting ? "Updating..." : "Save Changes"}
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
          Store Name <_Text style={styles.requiredStar}>*</_Text>
        </_Text>
        <_TextInput
          style={styles.textInput}
          value={formName}
          onChangeText={setFormName}
          editable={!isSubmitting}
        />

        <_Text style={styles.inputLabel}>
          Physical Address <_Text style={styles.requiredStar}>*</_Text>
        </_Text>
        <_TextInput
          style={[styles.textInput, styles.textArea]}
          value={formAddress}
          onChangeText={setFormAddress}
          multiline
          numberOfLines={2}
          editable={!isSubmitting}
        />

        <_View style={styles.coordsRow}>
          <_View style={styles.coordCol}>
            <_Text style={styles.inputLabel}>Latitude</_Text>
            <_TextInput
              style={styles.textInput}
              value={formLat}
              onChangeText={setFormLat}
              keyboardType="numeric"
              editable={!isSubmitting}
            />
          </_View>
          <_View style={styles.coordCol}>
            <_Text style={styles.inputLabel}>Longitude</_Text>
            <_TextInput
              style={styles.textInput}
              value={formLng}
              onChangeText={setFormLng}
              keyboardType="numeric"
              editable={!isSubmitting}
            />
          </_View>
        </_View>

        <_Text style={styles.inputLabel}>Store Operational Status</_Text>
        <_View style={styles.statusChips}>
          <_Pressable
            style={[styles.statusChip, formIsActive && styles.statusChipSelectedActive]}
            onPress={() => !isSubmitting && setFormIsActive(true)}
          >
            <_Text style={[styles.statusChipText, formIsActive && styles.statusChipTextActive]}>
              ● Operational (Active)
            </_Text>
          </_Pressable>
          <_Pressable
            style={[styles.statusChip, !formIsActive && styles.statusChipSelectedInactive]}
            onPress={() => !isSubmitting && setFormIsActive(false)}
          >
            <_Text style={[styles.statusChipText, !formIsActive && styles.statusChipTextInactive]}>
              ○ Inactive (Closed)
            </_Text>
          </_Pressable>
        </_View>
      </_View>
    </Modal>
  );
}
