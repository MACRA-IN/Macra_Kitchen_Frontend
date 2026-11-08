import {
  View as _View,
  Text as _Text,
  ActivityIndicator as _ActivityIndicator,
} from "react-native";
import { COLORS } from "../../../theme/colors";
import Modal from "../../../components/ui/Modal";
import { styles } from "../InventoryScreen.styles";

export default function InventoryDetailModal({
  visible,
  detailedItem,
  loadingDetail,
  onClose,
  onAdjust,
}) {
  return (
    <Modal
      visible={visible}
      onClose={onClose}
      title={detailedItem ? detailedItem.itemName : "Item Details"}
      subtitle={detailedItem ? `SKU: ${detailedItem.itemCode}` : "Loading..."}
      primaryActionTitle="Close"
      onPrimaryAction={onClose}
      secondaryActionTitle={onAdjust && detailedItem ? "Adjust Stock" : undefined}
      onSecondaryAction={onAdjust && detailedItem ? () => onAdjust(detailedItem) : undefined}
    >
      {loadingDetail ? (
        <_ActivityIndicator size="large" color={COLORS.primary} style={styles.detailLoadingBox} />
      ) : detailedItem ? (
        <_View style={styles.detailBody}>
          <_View style={styles.detailRow}>
            <_Text style={styles.detailLabel}>Item Code:</_Text>
            <_Text style={styles.detailVal}>{detailedItem.itemCode}</_Text>
          </_View>
          <_View style={styles.detailRow}>
            <_Text style={styles.detailLabel}>Type:</_Text>
            <_Text style={styles.detailVal}>{detailedItem.itemType}</_Text>
          </_View>
          <_View style={styles.detailRow}>
            <_Text style={styles.detailLabel}>Category:</_Text>
            <_Text style={styles.detailVal}>{detailedItem.category || "None"}</_Text>
          </_View>
          <_View style={styles.detailRow}>
            <_Text style={styles.detailLabel}>Stock Unit:</_Text>
            <_Text style={styles.detailVal}>{detailedItem.stockUnit}</_Text>
          </_View>
          <_View style={styles.detailRow}>
            <_Text style={styles.detailLabel}>Perishability:</_Text>
            <_Text style={styles.detailVal}>
              {detailedItem.isPerishable ? "Perishable" : "Shelf-Stable"}
            </_Text>
          </_View>

          <_Text style={styles.detailSectionTitle}>Store Stock Balances:</_Text>
          {detailedItem.inventories && detailedItem.inventories.length > 0 ? (
            detailedItem.inventories.map((inv) => (
              <_View key={inv.id} style={styles.subCard}>
                <_Text style={styles.subCardTitle}>Store #{inv.storeId}</_Text>
                <_Text style={styles.subCardBody}>
                  On Hand: {inv.quantityOnHand} {detailedItem.stockUnit} · Reorder Level:{" "}
                  {inv.reorderLevel} {detailedItem.stockUnit}
                </_Text>
              </_View>
            ))
          ) : (
            <_Text style={styles.noDataNote}>
              No store has logged an initial stock receipt for this item yet.
            </_Text>
          )}
        </_View>
      ) : null}
    </Modal>
  );
}
