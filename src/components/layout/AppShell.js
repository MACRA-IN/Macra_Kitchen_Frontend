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
import PrinterSettingsScreen from "../../features/printers/PrinterSettingsScreen";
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
import { subscribeOrderEvents } from "../../services/orders.service";
import {
  fetchCurrentUser,
  getActiveStaffProfile,
  isAuthenticated,
  logoutStaff,
  subscribeAuth,
} from "../../services/auth.service";
import { hydrateWebAuth } from "../../services/api-client";
import { getInitialModuleId, navigateTo, subscribeToPopState } from "../../navigation/router";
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
  const [activeModuleId, setActiveModuleIdState] = useState(() => getInitialModuleId());
  const setActiveModuleId = useCallback((nextId) => {
    setActiveModuleIdState(nextId);
    if (nextId && nextId !== "login") {
      navigateTo(nextId);
    }
  }, []);
  const [selectedStore, setSelectedStore] = useState("ALL");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [quickActionModalOpen, setQuickActionModalOpen] = useState(false);
  const [stockOperationType, setStockOperationType] = useState("RECEIPT");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [stores, setStores] = useState([]);
  const [openIssuesCount, setOpenIssuesCount] = useState(0);
  const [orderAlert, setOrderAlert] = useState(null);
  const alertTimerRef = useRef(null);

  // Transition Animations
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  // Initialize global web transitions & landing effects + URL history sync
  useEffect(() => {
    injectGlobalWebStyles();
    const unsubPop = subscribeToPopState((moduleId) => {
      if (moduleId && moduleId !== "login") {
        setActiveModuleIdState(moduleId);
      }
    });
    return unsubPop;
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

  // Global real-time order notifications across all Kitchen tabs
  useEffect(() => {
    if (!currentStaff) return undefined;
    let audioCtx = null;
    const unlockAudio = () => {
      if (Platform.OS !== "web" || typeof window === "undefined") return;
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      } catch {}
    };
    if (Platform.OS === "web" && typeof window !== "undefined") {
      window.addEventListener("pointerdown", unlockAudio, { once: true });
      window.addEventListener("keydown", unlockAudio, { once: true });
      if ("Notification" in window && window.Notification.permission === "default") {
        window.Notification.requestPermission().catch(() => {});
      }
    }
    const playTone = () => {
      if (Platform.OS !== "web" || typeof window === "undefined") return;
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
        const now = audioCtx.currentTime;
        [
          [880, 0, 0.14],
          [1174.66, 0.16, 0.24],
        ].forEach(([freq, offset, dur]) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + offset);
          gain.gain.setValueAtTime(0.14, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + dur + 0.02);
        });
      } catch {}
    };

    const unsub = subscribeOrderEvents(({ event, payload }) => {
      const code = payload?.orderCode || payload?.orderId || "Order";
      const st = String(payload?.status || "").toUpperCase();
      let title = null;
      let subtitle = null;
      if (event === "order:created" || (event === "order:paid" && st === "CONFIRMED")) {
        title = `New order #${code}`;
        subtitle =
          payload?.totalAmount != null
            ? `₹${payload.totalAmount} · Tap to view in Orders`
            : "Tap to accept in Orders";
      } else if (event === "order:ready" || st === "READY_FOR_PICKUP") {
        title = `Order #${code} ready`;
        subtitle = "Marked ready for rider pickup";
      } else if (event === "order:cancelled" || st === "CANCELLED") {
        title = `Order #${code} cancelled`;
        subtitle = payload?.reason || "Order status updated";
      } else if (event === "kitchen:alert") {
        title = payload?.title || "Admin Kitchen Alert";
        subtitle = payload?.body || "New operational alert from Admin";
      }
      if (!title) return;
      playTone();
      if (
        Platform.OS === "web" &&
        typeof window !== "undefined" &&
        "Notification" in window &&
        window.Notification.permission === "granted"
      ) {
        try {
          new window.Notification(title, { body: subtitle, icon: "/icons/icon-192.png" });
        } catch {}
      }
      setOrderAlert({ title, subtitle });
      if (alertTimerRef.current) clearTimeout(alertTimerRef.current);
      alertTimerRef.current = setTimeout(() => setOrderAlert(null), 5000);
    });
    return () => {
      unsub();
      if (alertTimerRef.current) clearTimeout(alertTimerRef.current);
    };
  }, [currentStaff]);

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

          {orderAlert ? (
            <Pressable
              onPress={() => {
                setOrderAlert(null);
                handleNavigateModule("orders");
              }}
              style={styles.orderAlertBanner}
              accessibilityRole="button"
            >
              <Icon name="bell" size={16} color="#FFFFFF" />
              <View style={styles.orderAlertTextWrap}>
                <Text style={styles.orderAlertTitle}>{orderAlert.title}</Text>
                <Text style={styles.orderAlertSub}>{orderAlert.subtitle}</Text>
              </View>
              <Icon name="chevronRight" size={16} color="#FFFFFF" />
            </Pressable>
          ) : null}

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
            {activeModule.id === "printers" && <PrinterSettingsScreen />}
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
  orderAlertBanner: {
    position: "absolute",
    top: 68,
    left: 16,
    right: 16,
    marginLeft: "auto",
    zIndex: 90,
    backgroundColor: "#111827",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    maxWidth: 380,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  orderAlertTextWrap: {
    flex: 1,
  },
  orderAlertTitle: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  orderAlertSub: {
    color: "#F9A8D4",
    fontSize: 12,
    marginTop: 1,
  },
});
