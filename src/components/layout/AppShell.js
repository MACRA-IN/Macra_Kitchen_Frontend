import React, { useState } from "react";
import {
  View,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { COLORS } from "../../theme/colors";
import Sidebar from "./Sidebar";
import Header from "./Header";
import MobileDrawer from "./MobileDrawer";
import DashboardScreen from "../../screens/DashboardScreen";
import PlaceholderScreen from "../../screens/PlaceholderScreen";
import { getNavigationModules } from "../../services/dashboardService";

export default function AppShell() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 992;

  // Active state
  const [activeModuleId, setActiveModuleId] = useState("dashboard");
  const [selectedStore, setSelectedStore] = useState("ALL");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [quickActionModalOpen, setQuickActionModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const navigationModules = getNavigationModules();
  const activeModule =
    navigationModules.find((m) => m.id === activeModuleId) ||
    navigationModules[0];

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 400);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.surface}
      />

      <View style={styles.shellContainer}>
        {/* Desktop Sidebar */}
        {isDesktop ? (
          <Sidebar
            activeModuleId={activeModuleId}
            onSelectModule={setActiveModuleId}
          />
        ) : null}

        {/* Mobile Navigation Drawer */}
        {!isDesktop ? (
          <MobileDrawer
            visible={mobileDrawerOpen}
            onClose={() => setMobileDrawerOpen(false)}
            activeModuleId={activeModuleId}
            onSelectModule={setActiveModuleId}
          />
        ) : null}

        {/* Main Content Area */}
        <View style={styles.mainArea}>
          <Header
            activeTitle={activeModule ? activeModule.title : "Dashboard"}
            selectedStore={selectedStore}
            onSelectStore={setSelectedStore}
            onOpenMobileMenu={() => setMobileDrawerOpen(true)}
            onRefresh={handleRefresh}
            onOpenQuickAction={() => setQuickActionModalOpen(true)}
            isMobile={!isDesktop}
          />

          <View style={styles.screenWrapper}>
            {activeModuleId === "dashboard" ? (
              <DashboardScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={setActiveModuleId}
                isRefreshing={isRefreshing}
                quickActionModalVisible={quickActionModalOpen}
                onCloseQuickActionModal={() => setQuickActionModalOpen(false)}
              />
            ) : (
              <PlaceholderScreen
                module={activeModule}
                onBackToDashboard={() => setActiveModuleId("dashboard")}
              />
            )}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  shellContainer: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: COLORS.background,
    overflow: "hidden",
  },
  mainArea: {
    flex: 1,
    flexDirection: "column",
    backgroundColor: COLORS.background,
    height: "100%",
  },
  screenWrapper: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
