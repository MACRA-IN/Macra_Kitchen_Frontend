import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  useWindowDimensions,
  Animated,
  Platform,
  ActivityIndicator,
} from "react-native";
import { COLORS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";
import Modal from "../ui/Modal";
import Icon from "../ui/Icon";
import LoginScreen from "../../screens/LoginScreen";
import DashboardScreen from "../../screens/DashboardScreen";
import OrdersScreen from "../../screens/OrdersScreen";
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
import { getNavigationModules, getQuickActions } from "../../services/dashboard.service";
import { fetchStores } from "../../services/stores.service";
import { fetchIssues } from "../../services/kitchen-issues.service";
import {
  fetchCurrentUser,
  getActiveStaffProfile,
  isAuthenticated,
  logoutStaff,
  subscribeAuth,
} from "../../services/auth.service";
import { hydrateWebAuth } from "../../services/api-client";
import { injectGlobalWebStyles } from "../../theme/injectGlobalStyles";
import MobileDrawer from "./MobileDrawer";
import Header from "./Header";
import Sidebar from "./Sidebar";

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
  const [stockOperationType, setStockOperationType] = useState("RECEIPT");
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
      hydrateWebAuth();
      const restored = getActiveStaffProfile();
      if (restored) setCurrentStaff(restored);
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
        } catch (err) {
          // Only clear session on actual auth rejection, not transient network blips on reload
          if (err?.status === 401 || err?.status === 403) {
            logoutStaff();
            setCurrentStaff(null);
          }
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

  // Dynamic modules permitted for current role (memoized to prevent infinite re-render loops)
  const navigationModules = useMemo(
    () => getNavigationModules(currentStaff),
    [currentStaff?.id, currentStaff?.role]
  );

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
      fetchCurrentUser()
        .then((fresh) => {
          if (fresh) setCurrentStaff(fresh);
        })
        .catch(() => {}),
      fetchStores()
        .then((data) => {
          if (Array.isArray(data)) setStores(data);
        })
        .catch(() => {}),
      fetchIssues({ status: "OPEN" })
        .then((data) => {
          if (Array.isArray(data)) setOpenIssuesCount(data.length);
        })
        .catch(() => {}),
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

  const handleNavigateModule = useCallback((moduleId, operationType) => {
    if (operationType) {
      setStockOperationType(operationType);
    }
    setActiveModuleId(moduleId);
  }, []);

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
  const activeModule = navigationModules.find((m) => m.id === activeModuleId) ||
    navigationModules[0] || { id: "dashboard", title: "Dashboard" };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />

      <View style={styles.shellContainer}>
        {/* Desktop Sidebar */}
        {isDesktop ? (
          <Sidebar
            activeModuleId={activeModule.id}
            onSelectModule={handleNavigateModule}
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
              handleNavigateModule(id);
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
            onOpenQuickAction={() => setQuickActionModalOpen(true)}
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
                onNavigateModule={handleNavigateModule}
                onNavigateToModule={handleNavigateModule}
                currentStaff={currentStaff}
                isRefreshing={isRefreshing}
              />
            )}
            {activeModule.id === "orders" && (
              <OrdersScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={handleNavigateModule}
                currentStaff={currentStaff}
                isRefreshing={isRefreshing}
              />
            )}
            {activeModule.id === "kitchens" && (
              <StoresScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={handleNavigateModule}
                currentStaff={currentStaff}
              />
            )}
            {activeModule.id === "inventory" && (
              <InventoryScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={handleNavigateModule}
                currentStaff={currentStaff}
              />
            )}
            {activeModule.id === "stock-operations" && (
              <StockOperationsScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={handleNavigateModule}
                initialOperation={stockOperationType}
                currentStaff={currentStaff}
              />
            )}
            {activeModule.id === "stock-history" && (
              <StockHistoryScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={handleNavigateModule}
                currentStaff={currentStaff}
              />
            )}
            {activeModule.id === "staff" && (
              <StaffScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={handleNavigateModule}
                currentStaff={currentStaff}
              />
            )}
            {activeModule.id === "suppliers" && (
              <SuppliersScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={handleNavigateModule}
                currentStaff={currentStaff}
              />
            )}
            {activeModule.id === "purchasing" && (
              <PurchasingScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={handleNavigateModule}
                currentStaff={currentStaff}
              />
            )}
            {activeModule.id === "recipes" && (
              <RecipesScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={handleNavigateModule}
                currentStaff={currentStaff}
              />
            )}
            {activeModule.id === "prepared-components" && (
              <PreparedComponentsScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={handleNavigateModule}
                currentStaff={currentStaff}
              />
            )}
            {activeModule.id === "kitchen-issues" && (
              <KitchenIssuesScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={handleNavigateModule}
                currentStaff={currentStaff}
              />
            )}
            {activeModule.id === "sops-checklists" && (
              <SOPsChecklistsScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={handleNavigateModule}
                currentStaff={currentStaff}
              />
            )}
            {activeModule.id === "reports-alerts" && (
              <ReportsScreen
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                onNavigateModule={handleNavigateModule}
                currentStaff={currentStaff}
              />
            )}
          </Animated.View>
        </View>
      </View>

      {/* Quick Operational Actions Global Modal */}
      <Modal
        visible={quickActionModalOpen}
        onClose={() => setQuickActionModalOpen(false)}
        title="Quick Operational Actions"
        subtitle="Direct pathways to ledger mutations and inventory workflows"
        maxWidth={500}
      >
        <View style={styles.modalActionsList}>
          {getQuickActions().map((action) => (
            <Pressable
              key={action.id}
              style={({ hovered, pressed }) => [
                styles.modalActionItem,
                hovered && styles.modalActionItemHovered,
                pressed && styles.modalActionItemPressed,
              ]}
              onPress={() => {
                setQuickActionModalOpen(false);
                handleNavigateModule(action.moduleId, action.operation);
              }}
              accessibilityRole="button"
            >
              <View style={[styles.modalActionIconBox, { backgroundColor: action.bgColor }]}>
                <Icon name={action.icon} size={18} color={action.color} strokeWidth={2} />
              </View>
              <View style={styles.modalActionTextGroup}>
                <Text style={styles.modalActionTitle}>{action.label}</Text>
                <Text style={styles.modalActionDesc}>{action.description}</Text>
              </View>
              <Icon name="chevronRight" size={14} color={COLORS.textMuted} />
            </Pressable>
          ))}
          <Pressable
            style={({ hovered, pressed }) => [
              styles.modalActionItem,
              hovered && styles.modalActionItemHovered,
              pressed && styles.modalActionItemPressed,
            ]}
            onPress={() => {
              setQuickActionModalOpen(false);
              handleNavigateModule("kitchen-issues");
            }}
            accessibilityRole="button"
          >
            <View style={[styles.modalActionIconBox, { backgroundColor: "#FEF2F2" }]}>
              <Icon name="issues" size={18} color={COLORS.critical} strokeWidth={2} />
            </View>
            <View style={styles.modalActionTextGroup}>
              <Text style={styles.modalActionTitle}>Report Kitchen Issue</Text>
              <Text style={styles.modalActionDesc}>
                Log equipment failure, shortage, or floor bottleneck
              </Text>
            </View>
            <Icon name="chevronRight" size={14} color={COLORS.textMuted} />
          </Pressable>
        </View>
      </Modal>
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
  modalActionsList: {
    gap: 8,
    marginTop: 4,
  },
  modalActionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    cursor: Platform.OS === "web" ? "pointer" : "default",
  },
  modalActionItemHovered: {
    backgroundColor: COLORS.surfaceSubtle,
    borderColor: COLORS.primaryLight,
  },
  modalActionItemPressed: {
    backgroundColor: COLORS.surfaceSubtle,
    transform: [{ scale: 0.99 }],
  },
  modalActionIconBox: {
    width: 38,
    height: 38,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  modalActionTextGroup: {
    flex: 1,
  },
  modalActionTitle: {
    ...TYPOGRAPHY.labelMedium,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  modalActionDesc: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
