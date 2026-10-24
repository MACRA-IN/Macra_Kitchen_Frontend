import React, { useState, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  useWindowDimensions,
  Animated,
  Platform,
} from "react-native";
import { COLORS } from "../../theme/colors";
import Sidebar from "./Sidebar";
import Header from "./Header";
import MobileDrawer from "./MobileDrawer";
import DashboardScreen from "../../screens/DashboardScreen";
import StoresScreen from "../../screens/StoresScreen";
import InventoryScreen from "../../screens/InventoryScreen";
import StockOperationsScreen from "../../screens/StockOperationsScreen";
import StockHistoryScreen from "../../screens/StockHistoryScreen";
import StaffScreen from "../../screens/StaffScreen";
import SuppliersScreen from "../../screens/SuppliersScreen";
import PurchasingScreen from "../../screens/PurchasingScreen";
import RecipesScreen from "../../screens/RecipesScreen";
import PreparedComponentsScreen from "../../screens/PreparedComponentsScreen";
import KitchenIssuesScreen from "../../screens/KitchenIssuesScreen";
import SOPsChecklistsScreen from "../../screens/SOPsChecklistsScreen";
import ReportsScreen from "../../screens/ReportsScreen";
import PlaceholderScreen from "../../screens/PlaceholderScreen";
import { getNavigationModules } from "../../services/dashboardService";
import { fetchStores } from "../../services/stores.service";
import { fetchIssues } from "../../services/kitchen-issues.service";
import { injectGlobalWebStyles } from "../../theme/injectGlobalStyles";

export default function AppShell() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 992;

  // Active state
  const [activeModuleId, setActiveModuleId] = useState("dashboard");
  const [selectedStore, setSelectedStore] = useState("ALL");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [quickActionModalOpen, setQuickActionModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [stores, setStores] = useState([]);
  const [openIssuesCount, setOpenIssuesCount] = useState(0);

  // Transition Animations
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  // Initialize global web transitions & landing effects
  useEffect(() => {
    injectGlobalWebStyles();
  }, []);

  // Smooth screen transition on active module change
  useEffect(() => {
    fadeAnim.setValue(0);
    slideAnim.setValue(8);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: Platform.OS !== "web",
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 220,
        useNativeDriver: Platform.OS !== "web",
      }),
    ]).start();
  }, [activeModuleId]);

  // Load stores for header filter options
  useEffect(() => {
    fetchStores()
      .then((data) => {
        if (Array.isArray(data)) setStores(data);
      })
      .catch((err) => console.warn("Failed to load stores for header:", err.message));
  }, []);

  // Sync genuine open issues count for sidebar badge
  useEffect(() => {
    fetchIssues({ status: "OPEN" })
      .then((data) => {
        if (Array.isArray(data)) setOpenIssuesCount(data.length);
      })
      .catch(() => {});
  }, [isRefreshing, activeModuleId]);

  const navigationModules = getNavigationModules();
  const activeModule =
    navigationModules.find((m) => m.id === activeModuleId) ||
    navigationModules[0];

  const handleRefresh = () => {
    setIsRefreshing(true);
    Promise.all([
      fetchStores().then((data) => { if (Array.isArray(data)) setStores(data); }).catch(() => {}),
      fetchIssues({ status: "OPEN" }).then((data) => { if (Array.isArray(data)) setOpenIssuesCount(data.length); }).catch(() => {})
    ]).finally(() => {
      setTimeout(() => setIsRefreshing(false), 500);
    });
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
            openIssuesCount={openIssuesCount}
          />
        ) : null}

        {/* Mobile Navigation Drawer */}
        {!isDesktop ? (
          <MobileDrawer
            visible={mobileDrawerOpen}
            onClose={() => setMobileDrawerOpen(false)}
            activeModuleId={activeModuleId}
            onSelectModule={setActiveModuleId}
            openIssuesCount={openIssuesCount}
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
            onOpenQuickAction={() => {
              setActiveModuleId("stock-operations");
            }}
            isMobile={!isDesktop}
            stores={stores}
          />

          <Animated.View style={[styles.screenWrapper, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            {activeModuleId === "dashboard" ? (
              <DashboardScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={setActiveModuleId}
                isRefreshing={isRefreshing}
                quickActionModalVisible={quickActionModalOpen}
                onCloseQuickActionModal={() => setQuickActionModalOpen(false)}
              />
            ) : activeModuleId === "kitchens" ? (
              <StoresScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={setActiveModuleId}
              />
            ) : activeModuleId === "inventory" ? (
              <InventoryScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={setActiveModuleId}
              />
            ) : activeModuleId === "stock-operations" ? (
              <StockOperationsScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={setActiveModuleId}
              />
            ) : activeModuleId === "stock-history" ? (
              <StockHistoryScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={setActiveModuleId}
              />
            ) : activeModuleId === "staff" ? (
              <StaffScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={setActiveModuleId}
              />
            ) : activeModuleId === "suppliers" ? (
              <SuppliersScreen
                onNavigateModule={setActiveModuleId}
              />
            ) : activeModuleId === "purchasing" ? (
              <PurchasingScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={setActiveModuleId}
              />
            ) : activeModuleId === "recipes" ? (
              <RecipesScreen
                onNavigateModule={setActiveModuleId}
              />
            ) : activeModuleId === "prepared-components" ? (
              <PreparedComponentsScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={setActiveModuleId}
              />
            ) : activeModuleId === "kitchen-issues" ? (
              <KitchenIssuesScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={setActiveModuleId}
              />
            ) : activeModuleId === "sops-checklists" ? (
              <SOPsChecklistsScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={setActiveModuleId}
              />
            ) : activeModuleId === "reports-alerts" ? (
              <ReportsScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={setActiveModuleId}
              />
            ) : (
              <PlaceholderScreen
                module={activeModule}
                onBackToDashboard={() => setActiveModuleId("dashboard")}
              />
            )}
          </Animated.View>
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
