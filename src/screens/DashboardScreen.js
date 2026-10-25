import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { COLORS, SHADOWS } from "../theme/colors";
import { TYPOGRAPHY } from "../theme/typography";
import SummaryCard from "../components/common/SummaryCard";
import SectionHeading from "../components/common/SectionHeading";
import Card from "../components/common/Card";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import HealthMeter from "../components/common/HealthMeter";
import DataTable from "../components/common/DataTable";
import Icon from "../components/common/Icon";
import LoadingState from "../components/common/LoadingState";
import {
  loadDashboardData,
  getQuickActions,
} from "../services/dashboard.service";

export default function DashboardScreen({
  selectedStore = "ALL",
  onSelectStore,
  onNavigateModule,
  isRefreshing = false,
  quickActionModalVisible = false,
  onCloseQuickActionModal,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const isTablet = width >= 680 && width < 1024;
  const isMobile = width < 680;

  // Live state
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const quickActions = getQuickActions();

  const fetchLiveDashboard = useCallback(async () => {
    try {
      setError(null);
      const res = await loadDashboardData(selectedStore);
      setData(res);
    } catch (err) {
      setError(err.message || "Failed to load dashboard data from backend API");
    } finally {
      setLoading(false);
    }
  }, [selectedStore]);

  useEffect(() => {
    fetchLiveDashboard();
  }, [fetchLiveDashboard]);

  // Triggered when parent requests refresh
  useEffect(() => {
    if (isRefreshing) {
      fetchLiveDashboard();
    }
  }, [isRefreshing, fetchLiveDashboard]);

  if (loading && !data) {
    return <LoadingState message="Connecting to Macra Kitchen backend API..." />;
  }

  if (error && !data) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="alert-triangle" size={40} color={COLORS.critical} />
        <Text style={styles.errorTitle}>Dashboard API Connection Failed</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <Button
          title="Retry Connection"
          variant="primary"
          size="md"
          onPress={fetchLiveDashboard}
          style={styles.retryBtn}
        />
      </View>
    );
  }

  const {
    metrics,
    kitchenSummaries = [],
    recentMovements = [],
    lowStockWatchlist = [],
    openIssues = [],
    lastUpdated,
  } = data || {};

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={true}
    >
      {/* Enterprise Overview Hero Section */}
      <View style={[styles.heroCard, SHADOWS.sm]}>
        <View style={styles.heroTextGroup}>
          <View style={styles.heroTagRow}>
            <View style={styles.heroAccentDot} />
            <Text style={styles.heroEyebrow}>KITCHEN OPERATIONS SUMMARY</Text>
            <Text style={styles.heroDivider}>·</Text>
            <Text style={styles.heroLocation}>
              {selectedStore === "ALL"
                ? `All Kitchens (${kitchenSummaries.length} Dark Stores)`
                : `Filtered Store #${selectedStore}`}
            </Text>
          </View>
          <Text style={styles.heroTitle}>Inventory & Production Dashboard</Text>
          <Text style={styles.heroSubtitle}>
            Live metrics aggregated from PostgreSQL through the Macra Kitchen API. Real-time balances, threshold alerts, and operations ledgers.
          </Text>
        </View>

        <View style={styles.liveSyncBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveSyncText}>Database Connected</Text>
          {lastUpdated ? (
            <Text style={styles.syncTime}>· {lastUpdated}</Text>
          ) : null}
        </View>
      </View>

      {/* KPI Metric Summary Cards Grid */}
      <SectionHeading
        title="Key Operational Metrics"
        subtitle="Current inventory balances, replenishment needs, and open floor issues"
      />

      <View
        style={[
          styles.kpiGrid,
          isDesktop && styles.kpiGridDesktop,
          isTablet && styles.kpiGridTablet,
          isMobile && styles.kpiGridMobile,
        ]}
      >
        <SummaryCard
          label="Total Ingredients"
          value={metrics?.totalIngredients?.value ?? 0}
          detail={metrics?.totalIngredients?.detail ?? "No items"}
          badgeText={metrics?.totalIngredients?.badge ?? "Catalog"}
          icon="archive"
          urgency="default"
          onPress={() => onNavigateModule && onNavigateModule("inventory")}
        />
        <SummaryCard
          label="Low Stock Items"
          value={metrics?.lowStockItems?.value ?? 0}
          detail={metrics?.lowStockItems?.detail ?? "All levels healthy"}
          badgeText={metrics?.lowStockItems?.badge ?? "Normal"}
          icon="alert-triangle"
          urgency={metrics?.lowStockItems?.urgency ?? "default"}
          onPress={() => onNavigateModule && onNavigateModule("inventory")}
        />
        <SummaryCard
          label="Expiring Soon"
          value={metrics?.expiringSoon?.value ?? 0}
          detail={metrics?.expiringSoon?.detail ?? "No expiring batches"}
          badgeText={metrics?.expiringSoon?.badge ?? "Clean"}
          icon="clock"
          urgency={metrics?.expiringSoon?.urgency ?? "default"}
          onPress={() => onNavigateModule && onNavigateModule("stock-history")}
        />
        <SummaryCard
          label="Open Issues"
          value={metrics?.openIssues?.value ?? 0}
          detail={metrics?.openIssues?.detail ?? "No pending bottlenecks"}
          badgeText={metrics?.openIssues?.badge ?? "Clean"}
          icon="issues"
          urgency={metrics?.openIssues?.urgency ?? "default"}
          onPress={() => onNavigateModule && onNavigateModule("kitchen-issues")}
        />
      </View>

      {/* Quick-Action Links Bar */}
      <SectionHeading
        title="Quick Operational Actions"
        subtitle="Direct pathways to ledger mutations and inventory workflows"
      />

      <View style={styles.quickActionsGrid}>
        {quickActions.map((action) => (
          <Pressable
            key={action.id}
            onPress={() => {
              if (onCloseQuickActionModal) onCloseQuickActionModal();
              if (onNavigateModule) onNavigateModule(action.moduleId);
            }}
            style={({ hovered, pressed }) => [
              styles.quickActionCard,
              hovered && styles.quickActionCardHovered,
              pressed && styles.quickActionCardPressed,
            ]}
            accessibilityRole="button"
          >
            <View
              style={[
                styles.quickActionIconBox,
                { backgroundColor: action.bgColor },
              ]}
            >
              <Icon
                name={action.icon}
                size={16}
                color={action.color}
                strokeWidth={2}
              />
            </View>
            <View style={styles.quickActionTextGroup}>
              <Text style={styles.quickActionTitle}>{action.label}</Text>
              <Text style={styles.quickActionDesc} numberOfLines={1}>
                {action.description}
              </Text>
            </View>
            <Icon
              name="chevronRight"
              size={13}
              color={COLORS.textMuted}
              style={styles.quickActionChevron}
            />
          </Pressable>
        ))}
      </View>

      {/* Kitchen Stock-Health Summaries */}
      <SectionHeading
        title="Kitchen Stock-Health Summaries"
        subtitle="Dark store locations, inventory coverage, and open bottleneck counts"
        rightComponent={
          selectedStore !== "ALL" ? (
            <Button
              title="Show All Kitchens"
              variant="ghost"
              size="sm"
              onPress={() => onSelectStore("ALL")}
            />
          ) : (
            <Button
              title="Manage Stores"
              variant="ghost"
              size="sm"
              onPress={() => onNavigateModule && onNavigateModule("kitchens")}
            />
          )
        }
      />

      {kitchenSummaries.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyCardTitle}>No dark stores registered</Text>
          <Text style={styles.emptyCardSubtitle}>
            Create your first store in the Stores &amp; Kitchens module.
          </Text>
          <Button
            title="+ Add Dark Store"
            variant="primary"
            size="sm"
            onPress={() => onNavigateModule && onNavigateModule("kitchens")}
            style={{ marginTop: 12 }}
          />
        </Card>
      ) : (
        <View
          style={[
            styles.kitchensGrid,
            isDesktop && styles.kitchensGridDesktop,
            isTablet && styles.kitchensGridTablet,
          ]}
        >
          {kitchenSummaries.map((kitchen) => {
            const isSelected =
              String(selectedStore) === String(kitchen.id) ||
              selectedStore === kitchen.storeCode;

            return (
              <Card
                key={kitchen.id}
                style={[
                  styles.kitchenCard,
                  isSelected && styles.kitchenCardSelected,
                ]}
                headerStyle={styles.kitchenCardHeader}
                title={kitchen.storeName}
                subtitle={kitchen.address}
                rightAction={
                  <Badge
                    variant={kitchen.isActive ? "success" : "neutral"}
                    size="sm"
                  >
                    {kitchen.isActive ? "Operational" : "Inactive"}
                  </Badge>
                }
              >
                {/* Health Meter */}
                {kitchen.healthScore !== null ? (
                  <HealthMeter
                    percentage={kitchen.healthScore}
                    label="Stock Health Level"
                    style={styles.healthMeter}
                  />
                ) : (
                  <View style={styles.unstockedNotice}>
                    <Text style={styles.unstockedText}>
                      No inventory balances tracked yet for this location.
                    </Text>
                  </View>
                )}

                {/* Kitchen Operational Details */}
                <View style={styles.kitchenMetaGrid}>
                  <View style={styles.kitchenMetaItem}>
                    <Text style={styles.kitchenMetaLabel}>Store Code</Text>
                    <Text style={styles.kitchenMetaVal}>{kitchen.storeCode}</Text>
                  </View>
                  <View style={styles.kitchenMetaItem}>
                    <Text style={styles.kitchenMetaLabel}>Tracked SKUs</Text>
                    <Text style={styles.kitchenMetaVal}>
                      {kitchen.inventoryCount} Items
                    </Text>
                  </View>
                  <View style={styles.kitchenMetaItem}>
                    <Text style={styles.kitchenMetaLabel}>Open Issues</Text>
                    <Text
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
                    </Text>
                  </View>
                </View>

                <View style={styles.kitchenCardActions}>
                  <Button
                    title={isSelected ? "Active Filter" : "Filter This Store"}
                    variant={isSelected ? "primary" : "secondary"}
                    size="sm"
                    onPress={() =>
                      onSelectStore(isSelected ? "ALL" : String(kitchen.id))
                    }
                    style={styles.kitchenActionBtn}
                  />
                  <Button
                    title="Open Inventory"
                    variant="ghost"
                    size="sm"
                    onPress={() => {
                      onSelectStore(String(kitchen.id));
                      if (onNavigateModule) onNavigateModule("inventory");
                    }}
                  />
                </View>
              </Card>
            );
          })}
        </View>
      )}

      {/* Two Column Layout: Watchlists and Activity */}
      <View
        style={[
          styles.twoColContainer,
          isDesktop && styles.twoColDesktop,
        ]}
      >
        {/* Column 1: Low Stock Watchlist */}
        <View style={styles.columnArea}>
          <Card
            title="Low Stock Watchlist"
            subtitle="Inventory items below or at minimum reorder threshold"
            rightAction={
              <Badge
                variant={lowStockWatchlist.length > 0 ? "warning" : "success"}
                size="sm"
              >
                {lowStockWatchlist.length} Items
              </Badge>
            }
          >
            <DataTable
              columns={[
                {
                  title: "Item / Category",
                  dataIndex: "itemName",
                  flex: 2,
                  render: (item) => (
                    <View>
                      <Text style={styles.tableItemName}>
                        {item.item?.itemName || `Item #${item.itemId}`}
                      </Text>
                      <Text style={styles.tableItemSub}>
                        {item.item?.category || "General"} · {item.storeName}
                      </Text>
                    </View>
                  ),
                },
                {
                  title: "On Hand",
                  dataIndex: "quantityOnHand",
                  flex: 1,
                  render: (item) => (
                    <Text style={styles.tableQtyVal}>
                      {item.quantityOnHand} {item.item?.stockUnit || "units"}
                    </Text>
                  ),
                },
                {
                  title: "Reorder At",
                  dataIndex: "reorderLevel",
                  flex: 1,
                  render: (item) => (
                    <Text style={styles.tableReorderVal}>
                      {item.reorderLevel} {item.item?.stockUnit || "units"}
                    </Text>
                  ),
                },
                {
                  title: "Status",
                  dataIndex: "id",
                  flex: 1,
                  align: "right",
                  render: (item) => {
                    const isZero = Number(item.quantityOnHand) === 0;
                    return (
                      <Badge variant={isZero ? "danger" : "warning"} size="sm">
                        {isZero ? "Out of Stock" : "Low Stock"}
                      </Badge>
                    );
                  },
                },
              ]}
              data={lowStockWatchlist}
              emptyTitle="No low stock items"
              emptySubtitle="All tracked inventory levels currently satisfy safety buffers."
              renderMobileCard={(item) => (
                <View style={styles.mobileCard}>
                  <View style={styles.mobileCardHeader}>
                    <Text style={styles.mobileCardTitle}>
                      {item.item?.itemName || `Item #${item.itemId}`}
                    </Text>
                    <Badge variant="warning" size="sm">
                      Low Stock
                    </Badge>
                  </View>
                  <Text style={styles.mobileCardMeta}>
                    {item.storeName} · {item.item?.category || "General"}
                  </Text>
                  <View style={styles.mobileStatRow}>
                    <Text style={styles.mobileStatLabel}>Balance:</Text>
                    <Text style={styles.mobileStatValue}>
                      {item.quantityOnHand} (Threshold: {item.reorderLevel})
                    </Text>
                  </View>
                </View>
              )}
            />
          </Card>
        </View>

        {/* Column 2: Recent Movements */}
        <View style={styles.columnArea}>
          <Card
            title="Recent Stock Movements"
            subtitle="Live ledger mutations recorded in PostgreSQL"
            rightAction={
              <Button
                title="View All"
                variant="ghost"
                size="sm"
                onPress={() =>
                  onNavigateModule && onNavigateModule("stock-history")
                }
              />
            }
          >
            {recentMovements.length === 0 ? (
              <View style={styles.emptyMovements}>
                <Icon name="clock" size={24} color={COLORS.textMuted} />
                <Text style={styles.emptyMovementsTitle}>
                  No movements recorded yet
                </Text>
                <Text style={styles.emptyMovementsSubtitle}>
                  Stock transactions executed in Stock Operations will stream here in real time.
                </Text>
                <Button
                  title="Execute Stock Operation"
                  variant="secondary"
                  size="sm"
                  onPress={() =>
                    onNavigateModule && onNavigateModule("stock-operations")
                  }
                  style={{ marginTop: 10 }}
                />
              </View>
            ) : (
              <View style={styles.movementsList}>
                {recentMovements.map((move, idx) => {
                  const deltaNum = Number(move.quantityDelta);
                  const isPositive = deltaNum > 0;
                  const isWastage = move.movementType === "WASTAGE";

                  let deltaColor = COLORS.textPrimary;
                  let deltaBg = COLORS.surfaceSubtle;
                  let prefix = "";

                  if (isPositive) {
                    deltaColor = COLORS.successText;
                    deltaBg = COLORS.successBg;
                    prefix = "+";
                  } else if (isWastage) {
                    deltaColor = COLORS.dangerText;
                    deltaBg = COLORS.dangerBg;
                  } else {
                    deltaColor = COLORS.textSecondary;
                  }

                  return (
                    <View key={move.movementCode || idx}>
                      <View style={styles.movementRow}>
                        <View
                          style={[
                            styles.movementTypeDot,
                            {
                              backgroundColor: isPositive
                                ? COLORS.success
                                : isWastage
                                ? COLORS.critical
                                : COLORS.primary,
                            },
                          ]}
                        />
                        <View style={styles.movementInfo}>
                          <View style={styles.movementTitleRow}>
                            <Text style={styles.movementItemName}>
                              {move.itemName}
                            </Text>
                            <View
                              style={[
                                styles.qtyDeltaBadge,
                                { backgroundColor: deltaBg },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.qtyDeltaText,
                                  { color: deltaColor },
                                ]}
                              >
                                {prefix}
                                {deltaNum} {move.stockUnit}
                              </Text>
                            </View>
                          </View>
                          <Text style={styles.movementMeta}>
                            {move.movementType} · {move.storeName}
                          </Text>
                          {move.reason ? (
                            <Text style={styles.movementReason}>
                              Reason: {move.reason}
                            </Text>
                          ) : null}
                        </View>
                        <Text style={styles.movementTimeAgo}>
                          {new Date(move.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </Text>
                      </View>
                      {idx < recentMovements.length - 1 ? (
                        <View style={styles.movementDivider} />
                      ) : null}
                    </View>
                  );
                })}
              </View>
            )}
          </Card>
        </View>
      </View>

      {/* Footer Info */}
      <View style={styles.footerNote}>
        <Text style={styles.footerText}>
          Macra Kitchen Inventory Management System · Production Backend Connected · Neon PostgreSQL
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    padding: 24,
    paddingBottom: 48,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 24,
  },
  heroTextGroup: {
    flex: 1,
    minWidth: 280,
  },
  heroTagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  heroAccentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },
  heroEyebrow: {
    ...TYPOGRAPHY.labelSmall,
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  heroDivider: {
    color: COLORS.textMuted,
  },
  heroLocation: {
    ...TYPOGRAPHY.labelSmall,
    color: COLORS.textSecondary,
  },
  heroTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  heroSubtitle: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    maxWidth: 680,
  },
  liveSyncBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 6,
    backgroundColor: COLORS.successBg,
    borderWidth: 1,
    borderColor: COLORS.success,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: COLORS.success,
  },
  liveSyncText: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.successText,
    fontWeight: "600",
  },
  syncTime: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.successText,
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 24,
  },
  kpiGridDesktop: {
    flexDirection: "row",
  },
  kpiGridTablet: {
    flexDirection: "row",
  },
  kpiGridMobile: {
    flexDirection: "column",
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  quickActionCard: {
    flex: 1,
    minWidth: 220,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    ...SHADOWS.sm,
  },
  quickActionCardHovered: {
    borderColor: COLORS.primaryBorder,
    backgroundColor: COLORS.surfaceSubtle,
  },
  quickActionCardPressed: {
    backgroundColor: COLORS.primaryLight,
  },
  quickActionIconBox: {
    width: 32,
    height: 32,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  quickActionTextGroup: {
    flex: 1,
  },
  quickActionTitle: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  quickActionDesc: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  quickActionChevron: {
    marginLeft: 4,
  },
  kitchensGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 24,
  },
  kitchensGridDesktop: {
    marginHorizontal: 0,
  },
  kitchensGridTablet: {
    marginHorizontal: 0,
  },
  kitchenCard: {
    flex: 1,
    minWidth: 300,
    maxWidth: "100%",
  },
  kitchenCardSelected: {
    borderColor: COLORS.primary,
    borderWidth: 1.5,
  },
  kitchenCardHeader: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    paddingBottom: 12,
  },
  healthMeter: {
    marginVertical: 12,
  },
  unstockedNotice: {
    padding: 10,
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginVertical: 12,
  },
  unstockedText: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
    fontStyle: "italic",
  },
  kitchenMetaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    marginBottom: 12,
  },
  kitchenMetaItem: {
    width: "46%",
  },
  kitchenMetaLabel: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
    marginBottom: 2,
    textTransform: "uppercase",
  },
  kitchenMetaVal: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textPrimary,
  },
  kitchenCardActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  kitchenActionBtn: {
    flex: 1,
  },
  twoColContainer: {
    flexDirection: "column",
    gap: 16,
    marginBottom: 24,
  },
  twoColDesktop: {
    flexDirection: "row",
  },
  columnArea: {
    flex: 1,
    minWidth: 320,
    gap: 16,
  },
  tableItemName: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  tableItemSub: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  tableQtyVal: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  tableReorderVal: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
  },
  movementsList: {
    paddingVertical: 4,
  },
  movementRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingVertical: 8,
  },
  movementTypeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
  },
  movementInfo: {
    flex: 1,
  },
  movementTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  movementItemName: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  qtyDeltaBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  qtyDeltaText: {
    ...TYPOGRAPHY.captionSmall,
    fontWeight: "600",
  },
  movementMeta: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  movementReason: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
    fontStyle: "italic",
    marginTop: 2,
  },
  movementTimeAgo: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
  },
  movementDivider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginVertical: 4,
  },
  emptyMovements: {
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyMovementsTitle: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    fontWeight: "600",
    marginTop: 8,
  },
  emptyMovementsSubtitle: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 4,
    maxWidth: 300,
  },
  emptyCard: {
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  emptyCardTitle: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  emptyCardSubtitle: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  mobileCard: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  mobileCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  mobileCardTitle: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  mobileCardMeta: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    marginVertical: 2,
  },
  mobileStatRow: {
    flexDirection: "row",
    gap: 4,
  },
  mobileStatLabel: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
  },
  mobileStatValue: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  footerNote: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    alignItems: "center",
  },
  footerText: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    backgroundColor: COLORS.background,
  },
  errorTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
    marginTop: 12,
    marginBottom: 6,
  },
  errorMessage: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textSecondary,
    textAlign: "center",
    maxWidth: 500,
    marginBottom: 20,
  },
  retryBtn: {
    minWidth: 160,
  },
});
