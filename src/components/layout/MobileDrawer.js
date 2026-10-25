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
  isOpen,
  onClose,
  activeModuleId,
  onSelectModule,
  openIssuesCount = 0,
  onLogout,
  currentStaff = null,
}) {
  const isDrawerVisible = visible !== undefined ? visible : isOpen;
  if (!isDrawerVisible) return null;

  return (
    <Modal
      transparent
      animationType="fade"
      visible={Boolean(isDrawerVisible)}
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
            onLogout={onLogout}
            currentStaff={currentStaff}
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
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  sidebarInner: {
    width: "100%",
    borderRightWidth: 0,
  },
});
