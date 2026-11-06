import { View as _View, Text as _Text } from "react-native";
import Modal from "../../../components/ui/Modal";
import Badge from "../../../components/ui/Badge";
import { styles } from "../SuppliersScreen.styles";

export default function SupplierDetailModal({ visible, selectedSupplier, onClose, onEdit }) {
  return (
    <Modal
      visible={visible}
      onClose={onClose}
      title="Supplier Profile"
      subtitle={selectedSupplier ? selectedSupplier.supplierCode : ""}
      primaryActionTitle="Edit Supplier"
      onPrimaryAction={() => {
        onClose();
        onEdit(selectedSupplier);
      }}
      secondaryActionTitle="Close"
      maxWidth={460}
    >
      {selectedSupplier ? (
        <_View style={styles.detailContainer}>
          <_View style={styles.detailHeader}>
            <_View style={styles.avatarLarge}>
              <_Text style={styles.avatarLargeText}>
                {selectedSupplier.supplierName.slice(0, 2).toUpperCase()}
              </_Text>
            </_View>
            <_View style={{ flex: 1 }}>
              <_Text style={styles.detailName}>{selectedSupplier.supplierName}</_Text>
              <_View style={{ flexDirection: "row", gap: 6, marginTop: 4 }}>
                <Badge variant={selectedSupplier.isActive ? "success" : "danger"} size="sm">
                  {selectedSupplier.isActive ? "Active Account" : "Inactive"}
                </Badge>
                <Badge variant="primary" size="sm">
                  Verified Vendor
                </Badge>
              </_View>
            </_View>
          </_View>

          <_View style={styles.detailDivider} />

          <_View style={styles.detailFieldGrid}>
            <_View style={styles.detailFieldItem}>
              <_Text style={styles.detailFieldLabel}>Vendor Code</_Text>
              <_Text style={styles.detailFieldValue}>{selectedSupplier.supplierCode}</_Text>
            </_View>
            <_View style={styles.detailFieldItem}>
              <_Text style={styles.detailFieldLabel}>Database ID</_Text>
              <_Text style={styles.detailFieldValue}>#{selectedSupplier.id}</_Text>
            </_View>
            <_View style={styles.detailFieldItem}>
              <_Text style={styles.detailFieldLabel}>Contact Person</_Text>
              <_Text style={styles.detailFieldValue}>
                {selectedSupplier.contactName || "Direct Vendor"}
              </_Text>
            </_View>
            <_View style={styles.detailFieldItem}>
              <_Text style={styles.detailFieldLabel}>Phone Number</_Text>
              <_Text style={styles.detailFieldValue}>
                {selectedSupplier.phone || "Not recorded"}
              </_Text>
            </_View>
            <_View style={styles.detailFieldItem}>
              <_Text style={styles.detailFieldLabel}>Email</_Text>
              <_Text style={styles.detailFieldValue}>
                {selectedSupplier.email || "Not recorded"}
              </_Text>
            </_View>
            <_View style={styles.detailFieldItem}>
              <_Text style={styles.detailFieldLabel}>Registered Date</_Text>
              <_Text style={styles.detailFieldValue}>
                {new Date(selectedSupplier.createdAt).toLocaleDateString()}
              </_Text>
            </_View>
          </_View>

          <_View style={styles.detailDivider} />

          <_View>
            <_Text style={styles.detailSectionTitle}>Warehouse / Office Address</_Text>
            <_Text style={styles.detailAddressText}>
              {selectedSupplier.address || "No physical address recorded in database."}
            </_Text>
          </_View>
        </_View>
      ) : null}
    </Modal>
  );
}
