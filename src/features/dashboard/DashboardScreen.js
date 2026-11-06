import { View as _View, Text as _Text, ScrollView as _ScrollView } from "react-native";
import { COLORS } from "../../theme/colors";
import _Button from "../../components/ui/Button";
import _Icon from "../../components/ui/Icon";
import _LoadingState from "../../components/ui/LoadingState";
import { useDashboard } from "./hooks/useDashboard";
import _DashboardHero from "./components/DashboardHero";
import _DashboardKpiGrid from "./components/DashboardKpiGrid";
import _DashboardQuickActions from "./components/DashboardQuickActions";
import _DashboardKitchensGrid from "./components/DashboardKitchensGrid";
import _DashboardRecentActivity from "./components/DashboardRecentActivity";
import { styles } from "./DashboardScreen.styles";

export default function DashboardScreen({
  selectedStore = "ALL",
  onSelectStore,
  onNavigateModule,
  onNavigateToModule,
  isRefreshing = false,
  quickActionModalVisible: _quickActionModalVisible = false,
  onCloseQuickActionModal,
}) {
  const navigate = onNavigateModule || onNavigateToModule;

  const {
    data,
    loading,
    error,
    quickActions,
    fetchLiveDashboard,
    metrics,
    kitchenSummaries,
    recentMovements,
    lowStockWatchlist,
    lastUpdated,
  } = useDashboard({
    selectedStore,
    isRefreshing,
  });

  if (loading && !data) {
    return <_LoadingState message="Connecting to Macra Kitchen backend API..." />;
  }

  if (error && !data) {
    return (
      <_View style={styles.errorContainer}>
        <_Icon name="alert-triangle" size={40} color={COLORS.critical} />
        <_Text style={styles.errorTitle}>Dashboard API Connection Failed</_Text>
        <_Text style={styles.errorMessage}>{error}</_Text>
        <_Button
          title="Retry Connection"
          variant="primary"
          size="md"
          onPress={fetchLiveDashboard}
          style={styles.retryBtn}
        />
      </_View>
    );
  }

  return (
    <_ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={true}
    >
      {/* Enterprise Overview Hero Section */}
      <_DashboardHero
        selectedStore={selectedStore}
        kitchenCount={kitchenSummaries.length}
        lastUpdated={lastUpdated}
      />

      {/* KPI Metric Summary Cards Grid */}
      <_DashboardKpiGrid metrics={metrics} navigate={navigate} />

      {/* Quick-Action Links Bar */}
      <_DashboardQuickActions
        quickActions={quickActions}
        navigate={navigate}
        onCloseQuickActionModal={onCloseQuickActionModal}
      />

      {/* Kitchen Stock-Health Summaries */}
      <_DashboardKitchensGrid
        kitchenSummaries={kitchenSummaries}
        selectedStore={selectedStore}
        onSelectStore={onSelectStore}
        navigate={navigate}
      />

      {/* Two Column Layout: Watchlists and Activity */}
      <_DashboardRecentActivity
        lowStockWatchlist={lowStockWatchlist}
        recentMovements={recentMovements}
        navigate={navigate}
      />

      {/* Footer Info */}
      <_View style={styles.footerNote}>
        <_Text style={styles.footerText}>
          Macra Kitchen Inventory Management System · Production Backend Connected · Neon PostgreSQL
        </_Text>
      </_View>
    </_ScrollView>
  );
}
