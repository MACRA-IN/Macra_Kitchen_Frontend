import { View as _View, Text as _Text, useWindowDimensions } from "react-native";
import { COLORS } from "../../../theme/colors";
import _SectionHeading from "../../../components/ui/SectionHeading";
import _Card from "../../../components/ui/Card";
import _Badge from "../../../components/ui/Badge";
import _Button from "../../../components/ui/Button";
import _HealthMeter from "../../../components/ui/HealthMeter";
import { styles } from "../DashboardScreen.styles";

export default function DashboardKitchensGrid({
  kitchenSummaries = [],
  selectedStore = "ALL",
  onSelectStore,
  navigate,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const isTablet = width >= 680 && width < 1024;

  return (
    <>
      <_SectionHeading
        title="Kitchen Stock-Health Summaries"
        subtitle="Dark store locations, inventory coverage, and open bottleneck counts"
        rightComponent={
          selectedStore !== "ALL" ? (
            <_Button
              title="Show All Kitchens"
              variant="ghost"
              size="sm"
              onPress={() => onSelectStore("ALL")}
            />
          ) : (
            <_Button
              title="Manage Stores"
              variant="ghost"
              size="sm"
              onPress={() => navigate && navigate("kitchens")}
            />
          )
        }
      />

      {kitchenSummaries.length === 0 ? (
        <_Card style={styles.emptyCard}>
          <_Text style={styles.emptyCardTitle}>No dark stores registered</_Text>
          <_Text style={styles.emptyCardSubtitle}>
            Create your first store in the Stores &amp; Kitchens module.
          </_Text>
          <_Button
            title="+ Add Dark Store"
            variant="primary"
            size="sm"
            onPress={() => navigate && navigate("kitchens")}
            style={{ marginTop: 12 }}
          />
        </_Card>
      ) : (
        <_View
          style={[
            styles.kitchensGrid,
            isDesktop && styles.kitchensGridDesktop,
            isTablet && styles.kitchensGridTablet,
          ]}
        >
          {kitchenSummaries.map((kitchen) => {
            const isSelected =
              String(selectedStore) === String(kitchen.id) || selectedStore === kitchen.storeCode;

            return (
              <_Card
                key={kitchen.id}
                style={[styles.kitchenCard, isSelected && styles.kitchenCardSelected]}
                headerStyle={styles.kitchenCardHeader}
                title={kitchen.storeName}
                subtitle={kitchen.address}
                rightAction={
                  <_Badge variant={kitchen.isActive ? "success" : "neutral"} size="sm">
                    {kitchen.isActive ? "Operational" : "Inactive"}
                  </_Badge>
                }
              >
                {/* Health Meter */}
                {kitchen.healthScore !== null ? (
                  <_HealthMeter
                    percentage={kitchen.healthScore}
                    label="Stock Health Level"
                    style={styles.healthMeter}
                  />
                ) : (
                  <_View style={styles.unstockedNotice}>
                    <_Text style={styles.unstockedText}>
                      No inventory balances tracked yet for this location.
                    </_Text>
                  </_View>
                )}

                {/* Kitchen Operational Details */}
                <_View style={styles.kitchenMetaGrid}>
                  <_View style={styles.kitchenMetaItem}>
                    <_Text style={styles.kitchenMetaLabel}>Store Code</_Text>
                    <_Text style={styles.kitchenMetaVal}>{kitchen.storeCode}</_Text>
                  </_View>
                  <_View style={styles.kitchenMetaItem}>
                    <_Text style={styles.kitchenMetaLabel}>Tracked SKUs</_Text>
                    <_Text style={styles.kitchenMetaVal}>{kitchen.inventoryCount} Items</_Text>
                  </_View>
                  <_View style={styles.kitchenMetaItem}>
                    <_Text style={styles.kitchenMetaLabel}>Open Issues</_Text>
                    <_Text
                      style={[
                        styles.kitchenMetaVal,
                        kitchen.openIssuesCount > 0
                          ? { color: COLORS.critical, fontWeight: "600" }
                          : { color: COLORS.successText },
                      ]}
                    >
                      {kitchen.openIssuesCount > 0
                        ? `${kitchen.openIssuesCount} Pending`
                        : "0 Clean"}
                    </_Text>
                  </_View>
                </_View>

                <_View style={styles.kitchenCardActions}>
                  <_Button
                    title={isSelected ? "Active Filter" : "Filter This Store"}
                    variant={isSelected ? "primary" : "secondary"}
                    size="sm"
                    onPress={() => onSelectStore(isSelected ? "ALL" : String(kitchen.id))}
                    style={styles.kitchenActionBtn}
                  />
                  <_Button
                    title="Open Inventory"
                    variant="ghost"
                    size="sm"
                    onPress={() => {
                      onSelectStore(String(kitchen.id));
                      if (navigate) navigate("inventory");
                    }}
                  />
                </_View>
              </_Card>
            );
          })}
        </_View>
      )}
    </>
  );
}
