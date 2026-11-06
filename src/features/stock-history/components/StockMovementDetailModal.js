import { View as _View, Text as _Text } from "react-native";
import Modal from "../../../components/ui/Modal";
import { styles } from "../StockHistoryScreen.styles";

export default function StockMovementDetailModal({ activeMovement, onClose }) {
  return (
    <Modal
      visible={!!activeMovement}
      onClose={onClose}
      title={`Audit Trail: ${activeMovement?.movementCode}`}
      subtitle="Immutable ledger transaction stored in PostgreSQL"
      primaryActionTitle="Close"
      onPrimaryAction={onClose}
    >
      {activeMovement ? (
        <_View style={styles.modalDetailGrid}>
          <_View style={styles.modalDetailRow}>
            <_Text style={styles.modalLabel}>Movement Code:</_Text>
            <_Text style={styles.modalValue}>{activeMovement.movementCode}</_Text>
          </_View>
          <_View style={styles.modalDetailRow}>
            <_Text style={styles.modalLabel}>Operation Type:</_Text>
            <_Text style={styles.modalValue}>{activeMovement.movementType}</_Text>
          </_View>
          <_View style={styles.modalDetailRow}>
            <_Text style={styles.modalLabel}>Inventory SKU:</_Text>
            <_Text style={styles.modalValue}>
              {activeMovement.itemName} ({activeMovement.itemCode})
            </_Text>
          </_View>
          <_View style={styles.modalDetailRow}>
            <_Text style={styles.modalLabel}>Kitchen / Store:</_Text>
            <_Text style={styles.modalValue}>
              {activeMovement.storeName} ({activeMovement.storeCode})
            </_Text>
          </_View>
          <_View style={styles.modalDetailRow}>
            <_Text style={styles.modalLabel}>Quantity Delta:</_Text>
            <_Text style={styles.modalValue}>
              {activeMovement.quantityDelta > 0
                ? `+${activeMovement.quantityDelta}`
                : activeMovement.quantityDelta}{" "}
              {activeMovement.stockUnit}
            </_Text>
          </_View>
          <_View style={styles.modalDetailRow}>
            <_Text style={styles.modalLabel}>Previous Balance:</_Text>
            <_Text style={styles.modalValue}>
              {activeMovement.previousQuantity} {activeMovement.stockUnit}
            </_Text>
          </_View>
          <_View style={styles.modalDetailRow}>
            <_Text style={styles.modalLabel}>Resulting Balance:</_Text>
            <_Text style={styles.modalValue}>
              {activeMovement.resultingQuantity} {activeMovement.stockUnit}
            </_Text>
          </_View>
          <_View style={styles.modalDetailRow}>
            <_Text style={styles.modalLabel}>Business Reason:</_Text>
            <_Text style={styles.modalValue}>{activeMovement.reason || "None"}</_Text>
          </_View>
          <_View style={styles.modalDetailRow}>
            <_Text style={styles.modalLabel}>Idempotency Key:</_Text>
            <_Text style={[styles.modalValue, { fontSize: 11 }]}>
              {activeMovement.idempotencyKey || "N/A"}
            </_Text>
          </_View>
          <_View style={styles.modalDetailRow}>
            <_Text style={styles.modalLabel}>Recorded Timestamp:</_Text>
            <_Text style={styles.modalValue}>
              {new Date(activeMovement.createdAt).toLocaleString()}
            </_Text>
          </_View>
        </_View>
      ) : null}
    </Modal>
  );
}
