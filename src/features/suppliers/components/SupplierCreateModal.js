import { View as _View, Text as _Text, TextInput as _TextInput } from "react-native";
import { COLORS } from "../../../theme/colors";
import Modal from "../../../components/ui/Modal";
import Icon from "../../../components/ui/Icon";
import { styles } from "../SuppliersScreen.styles";

export default function SupplierCreateModal({
  visible,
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
      title="Add Vendor / Supplier"
      subtitle="Registers a new supplier in the PostgreSQL database"
      primaryActionTitle={formSubmitting ? "Creating..." : "Create Supplier"}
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
          <_Text style={styles.label}>
            Business / Supplier Name <_Text style={styles.required}>*</_Text>
          </_Text>
          <_TextInput
            style={styles.input}
            placeholder="e.g. Hyderabad Fresh Farm Organics"
            placeholderTextColor={COLORS.textMuted}
            value={formData.supplierName}
            onChangeText={(text) => setFormData({ ...formData, supplierName: text })}
          />
        </_View>

        <_View style={styles.formField}>
          <_Text style={styles.label}>Contact Person</_Text>
          <_TextInput
            style={styles.input}
            placeholder="e.g. Suresh Varma"
            placeholderTextColor={COLORS.textMuted}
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
            keyboardType="phone-pad"
            maxLength={10}
            value={formData.phone}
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
            keyboardType="email-address"
            autoCapitalize="none"
            value={formData.email}
            onChangeText={(text) => setFormData({ ...formData, email: text })}
          />
        </_View>

        <_View style={styles.formField}>
          <_Text style={styles.label}>Address / Warehouse Location</_Text>
          <_TextInput
            style={[styles.input, { height: 60, textAlignVertical: "top", paddingTop: 8 }]}
            placeholder="e.g. Shed 4, Gachibowli Industrial Area, Hyderabad"
            placeholderTextColor={COLORS.textMuted}
            multiline
            value={formData.address}
            onChangeText={(text) => setFormData({ ...formData, address: text })}
          />
        </_View>
      </_View>
    </Modal>
  );
}
