import React from "react";
import { View as _View, Text as _Text } from "react-native";
import { COLORS } from "../../../theme/colors";
import Icon from "../../../components/ui/Icon";
import Modal from "../../../components/ui/Modal";
import { styles } from "../StockOperationsScreen.styles";

export default function OperationConfirmModal({
  visible,
  onClose,
  activeType,
  isSubmitting,
  onConfirm,
  formQuantity,
  selectedItem,
  selectedStoreObj,
  formReason,
}) {
  return (
    <Modal
      visible={visible}
      onClose={onClose}
      title={`Confirm Consequential ${activeType}`}
      subtitle="This operation permanently adjusts store inventory ledgers"
      primaryActionTitle={isSubmitting ? "Executing..." : "Confirm & Commit"}
      onPrimaryAction={onConfirm}
      secondaryActionTitle="Cancel"
    >
      <_View style={styles.confirmBox}>
        <Icon name="alert-triangle" size={24} color={COLORS.warning} style={{ marginBottom: 8 }} />
        <_Text style={styles.confirmText}>
          You are about to record a <_Text style={{ fontWeight: "700" }}>{activeType}</_Text> of{" "}
          <_Text style={{ fontWeight: "700" }}>
            {formQuantity} {selectedItem?.stockUnit}
          </_Text>{" "}
          of <_Text style={{ fontWeight: "700" }}>{selectedItem?.itemName}</_Text> at{" "}
          <_Text style={{ fontWeight: "700" }}>{selectedStoreObj?.storeName}</_Text>.
        </_Text>
        <_Text style={styles.confirmSub}>Reason: &quot;{formReason}&quot;</_Text>
      </_View>
    </Modal>
  );
}
