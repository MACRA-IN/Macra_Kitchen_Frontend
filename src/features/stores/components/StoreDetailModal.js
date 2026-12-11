import { View as _View, Text as _Text } from "react-native";
import Modal from "../../../components/ui/Modal";
import { styles } from "../StoresScreen.styles";
import StoreCoverage from "./StoreCoverage";

export default function StoreDetailModal({ visible, activeStore, onClose }) {
  return (
    <Modal
      visible={visible}
      onClose={onClose}
      title={`Store Details: ${activeStore?.storeName}`}
      subtitle={`System identifier: ${activeStore?.storeCode}`}
      primaryActionTitle="Close"
      onPrimaryAction={onClose}
    >
      {activeStore ? (
        <_View style={styles.detailContainer}>
          <_View style={styles.detailRow}>
            <_Text style={styles.detailLabel}>Database ID:</_Text>
            <_Text style={styles.detailValue}>{activeStore.id}</_Text>
          </_View>
          <_View style={styles.detailRow}>
            <_Text style={styles.detailLabel}>Store Code:</_Text>
            <_Text style={styles.detailValue}>{activeStore.storeCode}</_Text>
          </_View>
          <_View style={styles.detailRow}>
            <_Text style={styles.detailLabel}>Store Name:</_Text>
            <_Text style={styles.detailValue}>{activeStore.storeName}</_Text>
          </_View>
          <_View style={styles.detailRow}>
            <_Text style={styles.detailLabel}>Full Address:</_Text>
            <_Text style={styles.detailValue}>{activeStore.address}</_Text>
          </_View>
          <_View style={styles.detailRow}>
            <_Text style={styles.detailLabel}>Latitude:</_Text>
            <_Text style={styles.detailValue}>{activeStore.latitude ?? "None"}</_Text>
          </_View>
          <_View style={styles.detailRow}>
            <_Text style={styles.detailLabel}>Longitude:</_Text>
            <_Text style={styles.detailValue}>{activeStore.longitude ?? "None"}</_Text>
          </_View>
          <_View style={styles.detailRow}>
            <_Text style={styles.detailLabel}>Status:</_Text>
            <_Text style={styles.detailValue}>
              {activeStore.isActive ? "Operational" : "Inactive"}
            </_Text>
          </_View>
          <_View style={styles.detailRow}>
            <_Text style={styles.detailLabel}>Registered On:</_Text>
            <_Text style={styles.detailValue}>
              {new Date(activeStore.createdAt).toLocaleString()}
            </_Text>
          </_View>
          <_View style={styles.detailRow}>
            <_Text style={styles.detailLabel}>Last Updated:</_Text>
            <_Text style={styles.detailValue}>
              {new Date(activeStore.updatedAt).toLocaleString()}
            </_Text>
          </_View>
          {activeStore.storeCode ? <StoreCoverage storeCode={activeStore.storeCode} /> : null}
        </_View>
      ) : null}
    </Modal>
  );
}
