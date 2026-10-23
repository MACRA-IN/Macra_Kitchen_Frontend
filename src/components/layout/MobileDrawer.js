import React from "react";
import {
  Modal,
  View,
  StyleSheet,
  Pressable,
} from "react-native";
import { COLORS } from "../../theme/colors";
import Sidebar from "./Sidebar";

export default function MobileDrawer({
  visible,
  onClose,
  activeModuleId,
  onSelectModule,
  openIssuesCount = 0,
}) {
  if (!visible) return null;

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close Navigation Menu"
        />
        <View style={styles.drawerContainer}>
          <Sidebar
            activeModuleId={activeModuleId}
            onSelectModule={onSelectModule}
            onCloseMobile={onClose}
            openIssuesCount={openIssuesCount}
            style={styles.sidebarInner}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "rgba(15, 23, 42, 0.45)",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  drawerContainer: {
    width: 260,
    height: "100%",
    backgroundColor: COLORS.sidebarBackground,
    zIndex: 20,
    elevation: 16,
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
  },
  sidebarInner: {
    width: "100%",
  },
});
