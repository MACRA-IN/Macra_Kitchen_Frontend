import { View as _View, useWindowDimensions } from "react-native";
import _SectionHeading from "../../../components/ui/SectionHeading";
import _SummaryCard from "../../../components/ui/SummaryCard";
import { styles } from "../DashboardScreen.styles";

export default function DashboardKpiGrid({ metrics, navigate }) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const isTablet = width >= 680 && width < 1024;
  const isMobile = width < 680;

  return (
    <>
      <_SectionHeading
        title="Key Operational Metrics"
        subtitle="Current inventory balances, replenishment needs, and open floor issues"
      />

      <_View
        style={[
          styles.kpiGrid,
          isDesktop && styles.kpiGridDesktop,
          isTablet && styles.kpiGridTablet,
          isMobile && styles.kpiGridMobile,
        ]}
      >
        <_SummaryCard
          label="Total Ingredients"
          value={metrics?.totalIngredients?.value ?? 0}
          detail={metrics?.totalIngredients?.detail ?? "No items"}
          badgeText={metrics?.totalIngredients?.badge ?? "Catalog"}
          icon="archive"
          urgency="default"
          onPress={() => navigate && navigate("inventory")}
        />
        <_SummaryCard
          label="Low Stock Items"
          value={metrics?.lowStockItems?.value ?? 0}
          detail={metrics?.lowStockItems?.detail ?? "All levels healthy"}
          badgeText={metrics?.lowStockItems?.badge ?? "Normal"}
          icon="alert-triangle"
          urgency={metrics?.lowStockItems?.urgency ?? "default"}
          onPress={() => navigate && navigate("inventory")}
        />
        <_SummaryCard
          label="Expiring Soon"
          value={metrics?.expiringSoon?.value ?? 0}
          detail={metrics?.expiringSoon?.detail ?? "No expiring batches"}
          badgeText={metrics?.expiringSoon?.badge ?? "Clean"}
          icon="clock"
          urgency={metrics?.expiringSoon?.urgency ?? "default"}
          onPress={() => navigate && navigate("stock-history")}
        />
        <_SummaryCard
          label="Open Issues"
          value={metrics?.openIssues?.value ?? 0}
          detail={metrics?.openIssues?.detail ?? "No pending bottlenecks"}
          badgeText={metrics?.openIssues?.badge ?? "Clean"}
          icon="issues"
          urgency={metrics?.openIssues?.urgency ?? "default"}
          onPress={() => navigate && navigate("kitchen-issues")}
        />
      </_View>
    </>
  );
}
