import { View as _View, Text as _Text, TextInput as _TextInput } from "react-native";
import { COLORS } from "../../../theme/colors";
import Modal from "../../../components/ui/Modal";
import Icon from "../../../components/ui/Icon";
import { styles } from "../StoresScreen.styles";

export default function StoreCreateModal({
  visible,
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
  formError,
}) {
  return (
    <Modal
      visible={visible}
      onClose={() => !isSubmitting && onClose()}
      title="Add New Dark Store"
      subtitle="Registers a physical kitchen location in the PostgreSQL database"
      primaryActionTitle={isSubmitting ? "Saving..." : "Create Store"}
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
          placeholder="e.g. Macra Gachibowli Hub"
          placeholderTextColor={COLORS.textMuted}
          value={formName}
          onChangeText={setFormName}
          editable={!isSubmitting}
        />

        <_Text style={styles.inputLabel}>
          Physical Address <_Text style={styles.requiredStar}>*</_Text>
        </_Text>
        <_TextInput
          style={[styles.textInput, styles.textArea]}
          placeholder="Complete postal address or landmark..."
          placeholderTextColor={COLORS.textMuted}
          value={formAddress}
          onChangeText={setFormAddress}
          multiline
          numberOfLines={2}
          editable={!isSubmitting}
        />

        <_View style={styles.coordsRow}>
          <_View style={styles.coordCol}>
            <_Text style={styles.inputLabel}>Latitude (Optional)</_Text>
            <_TextInput
              style={styles.textInput}
              placeholder="e.g. 17.4326"
              placeholderTextColor={COLORS.textMuted}
              value={formLat}
              onChangeText={setFormLat}
              keyboardType="numeric"
              editable={!isSubmitting}
            />
          </_View>
          <_View style={styles.coordCol}>
            <_Text style={styles.inputLabel}>Longitude (Optional)</_Text>
            <_TextInput
              style={styles.textInput}
              placeholder="e.g. 78.4071"
              placeholderTextColor={COLORS.textMuted}
              value={formLng}
              onChangeText={setFormLng}
              keyboardType="numeric"
              editable={!isSubmitting}
            />
          </_View>
        </_View>
      </_View>
    </Modal>
  );
}
