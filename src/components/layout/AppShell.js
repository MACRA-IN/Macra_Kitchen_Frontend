import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  useWindowDimensions,
  Animated,
  Platform,
  ActivityIndicator,
} from "react-native";
import { COLORS } from "../../theme/colors";
import Sidebar from "./Sidebar";
import Header from "./Header";
import MobileDrawer from "./MobileDrawer";
import LoginScreen from "../../screens/LoginScreen";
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
import { getNavigationModules } from "../../services/dashboard.service";
import { fetchStores } from "../../services/stores.service";
import { fetchIssues } from "../../services/kitchen-issues.service";
import {
  fetchCurrentUser,
  getActiveStaffProfile,
  isAuthenticated,
  logoutStaff,
  subscribeAuth,
} from "../../services/auth.service";
import { injectGlobalWebStyles } from "../../theme/injectGlobalStyles";

export default function AppShell() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 992;

  // Authentication State
  const [authChecking, setAuthChecking] = useState(true);
  const [currentStaff, setCurrentStaff] = useState(getActiveStaffProfile());

  // Operations State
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

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = subscribeAuth((staff) => {
      setCurrentStaff(staff);
    });
    return unsubscribe;
  }, []);

  // Verify and refresh live user context from backend on mount
  useEffect(() => {
    async function initAuth() {
      if (isAuthenticated()) {
        try {
          const freshStaff = await fetchCurrentUser();
          setCurrentStaff(freshStaff);
          if (
            freshStaff &&
            freshStaff.role !== "SUPER_ADMIN" &&
            freshStaff.role !== "ORGANIZATION_ADMIN" &&
            freshStaff.currentStoreId
          ) {
            setSelectedStore(freshStaff.currentStoreId);
          }
        } catch {
          // Token expired or invalid
          logoutStaff();
          setCurrentStaff(null);
        }
      } else {
        setCurrentStaff(null);
      }
      setAuthChecking(false);
    }
    initAuth();
  }, []);

  // Load stores for header filter options
  useEffect(() => {
    if (currentStaff) {
      fetchStores()
        .then((data) => {
          if (Array.isArray(data)) setStores(data);
        })
        .catch((err) => console.warn("Failed to load stores for header:", err.message));
    }
  }, [currentStaff]);

  // Sync open issues count for sidebar badge
  useEffect(() => {
    if (currentStaff) {
      fetchIssues({ status: "OPEN" })
        .then((data) => {
          if (Array.isArray(data)) setOpenIssuesCount(data.length);
        })
        .catch(() => {});
    }
  }, [isRefreshing, activeModuleId, currentStaff]);

  // Dynamic modules permitted for current role
  const navigationModules = getNavigationModules(currentStaff);

  // Ensure activeModule is valid for this role; redirect to first allowed module if unauthorized
  useEffect(() => {
    if (currentStaff && navigationModules.length > 0) {
      const isAllowed = navigationModules.some((m) => m.id === activeModuleId);
      if (!isAllowed) {
        setActiveModuleId(navigationModules[0].id);
      }
    }
  }, [currentStaff, navigationModules, activeModuleId]);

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

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    Promise.all([
      fetchCurrentUser().then((fresh) => {
        if (fresh) setCurrentStaff(fresh);
      }).catch(() => {}),
      fetchStores().then((data) => {
        if (Array.isArray(data)) setStores(data);
      }).catch(() => {}),
      fetchIssues({ status: "OPEN" }).then((data) => {
        if (Array.isArray(data)) setOpenIssuesCount(data.length);
      }).catch(() => {}),
    ]).finally(() => {
      setTimeout(() => setIsRefreshing(false), 500);
    });
  }, []);

  const handleLogout = () => {
    logoutStaff();
    setCurrentStaff(null);
  };

  const handleLoginSuccess = (staff) => {
    setCurrentStaff(staff);
    if (
      staff &&
      staff.role !== "SUPER_ADMIN" &&
      staff.role !== "ORGANIZATION_ADMIN" &&
      staff.currentStoreId
    ) {
      setSelectedStore(staff.currentStoreId);
    } else {
      setSelectedStore("ALL");
    }
  };

  // 1. Initial Auth Loading State
  if (authChecking) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  // 2. Unauthenticated State: Show Unified Role-Based Login Screen
  if (!currentStaff) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  // 3. Authenticated State: Operations Console
  const activeModule =
    navigationModules.find((m) => m.id === activeModuleId) ||
    navigationModules[0] ||
    { id: "dashboard", title: "Dashboard" };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />

      <View style={styles.shellContainer}>
        {/* Desktop Sidebar */}
        {isDesktop ? (
          <Sidebar
            activeModuleId={activeModule.id}
            onSelectModule={setActiveModuleId}
            openIssuesCount={openIssuesCount}
            onLogout={handleLogout}
            currentStaff={currentStaff}
          />
        ) : null}

        {/* Mobile Navigation Drawer */}
        {!isDesktop ? (
          <MobileDrawer
            isOpen={mobileDrawerOpen}
            onClose={() => setMobileDrawerOpen(false)}
            activeModuleId={activeModule.id}
            onSelectModule={(id) => {
              setActiveModuleId(id);
              setMobileDrawerOpen(false);
            }}
            openIssuesCount={openIssuesCount}
            onLogout={handleLogout}
            currentStaff={currentStaff}
          />
        ) : null}

        {/* Main Content Area */}
        <View style={styles.mainLayout}>
          <Header
            activeTitle={activeModule.title}
            selectedStore={selectedStore}
            onSelectStore={setSelectedStore}
            onOpenMobileMenu={() => setMobileDrawerOpen(true)}
            onRefresh={handleRefresh}
            isMobile={!isDesktop}
            stores={stores}
            currentStaff={currentStaff}
          />

          <Animated.View
            style={[
              styles.contentView,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            {activeModule.id === "dashboard" && (
              <DashboardScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateToModule={setActiveModuleId}
                currentStaff={currentStaff}
              />
            )}
            {activeModule.id === "kitchens" && (
              <StoresScreen selectedStore={selectedStore} currentStaff={currentStaff} />
            )}
            {activeModule.id === "inventory" && (
              <InventoryScreen selectedStore={selectedStore} currentStaff={currentStaff} />
            )}
            {activeModule.id === "stock-operations" && (
              <StockOperationsScreen selectedStore={selectedStore} currentStaff={currentStaff} />
            )}
            {activeModule.id === "stock-history" && (
              <StockHistoryScreen selectedStore={selectedStore} currentStaff={currentStaff} />
            )}
            {activeModule.id === "staff" && (
              <StaffScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                currentStaff={currentStaff}
              />
            )}
            {activeModule.id === "suppliers" && (
              <SuppliersScreen selectedStore={selectedStore} currentStaff={currentStaff} />
            )}
            {activeModule.id === "purchasing" && (
              <PurchasingScreen selectedStore={selectedStore} currentStaff={currentStaff} />
            )}
            {activeModule.id === "recipes" && (
              <RecipesScreen selectedStore={selectedStore} currentStaff={currentStaff} />
            )}
            {activeModule.id === "prepared-components" && (
              <PreparedComponentsScreen selectedStore={selectedStore} currentStaff={currentStaff} />
            )}
            {activeModule.id === "kitchen-issues" && (
              <KitchenIssuesScreen selectedStore={selectedStore} currentStaff={currentStaff} />
            )}
            {activeModule.id === "sops-checklists" && (
              <SOPsChecklistsScreen selectedStore={selectedStore} currentStaff={currentStaff} />
            )}
            {activeModule.id === "reports-alerts" && (
              <ReportsScreen selectedStore={selectedStore} currentStaff={currentStaff} />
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
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },
  shellContainer: {
    flex: 1,
    flexDirection: "row",
    height: "100%",
  },
  mainLayout: {
    flex: 1,
    flexDirection: "column",
    height: "100%",
    backgroundColor: COLORS.background,
    overflow: "hidden",
  },
  contentView: {
    flex: 1,
    position: "relative",
  },
});
