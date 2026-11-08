import {
  View as _View,
  Text as _Text,
  TextInput as _TextInput,
  Pressable as _Pressable,
} from "react-native";
import { COLORS } from "../../../theme/colors";
import Modal from "../../../components/ui/Modal";
import Icon from "../../../components/ui/Icon";
import { styles } from "../SuppliersScreen.styles";

export default function SupplierEditModal({
  visible,
  selectedSupplier,
  onClose,
  onSubmit,
  formSubmitting,
  formData,
  setFormData,
  formError,
  formSuccess,
}) {
  return (
    <Modal
      visible={visible}
      onClose={onClose}
      title="Edit Supplier"
      subtitle={selectedSupplier ? `Updating ${selectedSupplier.supplierCode}` : ""}
      primaryActionTitle={formSubmitting ? "Saving..." : "Save Changes"}
      onPrimaryAction={onSubmit}
      maxWidth={480}
    >
      <_View style={styles.formContainer}>
        {formError ? (
          <_View style={styles.formAlertDanger}>
            <Icon name="alert-circle" size={16} color={COLORS.danger} />
            <_Text style={styles.formAlertTextDanger}>{formError}</_Text>
          </_View>
        ) : null}
        {formSuccess ? (
          <_View style={styles.formAlertSuccess}>
            <Icon name="check-circle" size={16} color={COLORS.success} />
            <_Text style={styles.formAlertTextSuccess}>{formSuccess}</_Text>
          </_View>
        ) : null}

        <_View style={styles.formField}>
          <_Text style={styles.label}>Supplier Status</_Text>
          <_Pressable
            style={[
              styles.statusToggleBtn,
              formData.isActive ? styles.statusToggleBtnActive : styles.statusToggleBtnInactive,
            ]}
            onPress={() => setFormData((prev) => ({ ...prev, isActive: !prev.isActive }))}
            accessibilityRole="switch"
            accessibilityState={{ checked: !!formData.isActive }}
          >
            <_View style={styles.statusTogglePill}>
              <Icon
                name={formData.isActive ? "check-circle" : "close-circle"}
                size={16}
                color={formData.isActive ? "#166534" : "#991B1B"}
              />
              <_Text
                style={[
                  styles.statusToggleText,
                  formData.isActive
                    ? styles.statusToggleTextActive
                    : styles.statusToggleTextInactive,
                ]}
              >
                {formData.isActive ? "Active Vendor" : "Inactive / Suspended"}
              </_Text>
            </_View>
            <_View
              style={[
                styles.toggleTrack,
                formData.isActive ? styles.toggleTrackActive : styles.toggleTrackInactive,
              ]}
            >
              <_View
                style={[
                  styles.toggleThumb,
                  formData.isActive ? styles.toggleThumbActive : styles.toggleThumbInactive,
                ]}
              />
            </_View>
          </_Pressable>
        </_View>

        <_View style={styles.formField}>
          <_Text style={styles.label}>Supplier Name</_Text>
          <_TextInput
            style={styles.input}
            value={formData.supplierName}
            onChangeText={(text) => setFormData({ ...formData, supplierName: text })}
          />
        </_View>

        <_View style={styles.formField}>
          <_Text style={styles.label}>Contact Person</_Text>
          <_TextInput
            style={styles.input}
            value={formData.contactName}
            onChangeText={(text) => setFormData({ ...formData, contactName: text })}
          />
        </_View>

        <_View style={styles.formField}>
          <_Text style={styles.label}>Phone Number</_Text>
          <_TextInput
            style={styles.input}
            placeholder="e.g. 9849012345"
            placeholderTextColor={COLORS.textMuted}
            value={formData.phone}
            keyboardType="phone-pad"
            maxLength={10}
            onChangeText={(text) =>
              setFormData({
                ...formData,
                phone: text.replace(/[^0-9]/g, "").slice(0, 10),
              })
            }
          />
        </_View>

        <_View style={styles.formField}>
          <_Text style={styles.label}>Email Address</_Text>
          <_TextInput
            style={styles.input}
            placeholder="e.g. orders@freshfarm.in"
            placeholderTextColor={COLORS.textMuted}
            value={formData.email}
            keyboardType="email-address"
            autoCapitalize="none"
            onChangeText={(text) => setFormData({ ...formData, email: text })}
          />
        </_View>

        <_View style={styles.formField}>
          <_Text style={styles.label}>Address</_Text>
          <_TextInput
            style={[styles.input, { height: 60, textAlignVertical: "top", paddingTop: 8 }]}
            multiline
            value={formData.address}
            onChangeText={(text) => setFormData({ ...formData, address: text })}
          />
        </_View>
      </_View>
    </Modal>
  );
}
