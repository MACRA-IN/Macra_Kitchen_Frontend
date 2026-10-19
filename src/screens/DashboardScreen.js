import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  Pressable,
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
import Modal from "../components/common/Modal";
import {
  getDashboardMetrics,
  getKitchenHealthSummaries,
  getRecentMovements,
  getLowStockWatchlist,
  getExpiringBatches,
  getKitchenIssues,
  getQuickActions,
} from "../services/dashboardService";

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

  // Active quick action in modal
  const [activeActionId, setActiveActionId] = useState("receive-po");
  const [feedbackToast, setFeedbackToast] = useState(null);

  // Load data based on selected store filter
  const metrics = getDashboardMetrics(selectedStore);
  const kitchens = getKitchenHealthSummaries(selectedStore);
  const movements = getRecentMovements(selectedStore, 6);
  const lowStockItems = getLowStockWatchlist(selectedStore);
  const expiringBatches = getExpiringBatches(selectedStore);
  const kitchenIssues = getKitchenIssues(selectedStore);
  const quickActions = getQuickActions();

  // Show a temporary feedback notification
  const handleTriggerAction = (actionTitle) => {
    setFeedbackToast(`Action initiated: "${actionTitle}" recorded for demo.`);
    if (onCloseQuickActionModal) onCloseQuickActionModal();
    setTimeout(() => {
      setFeedbackToast(null);
    }, 4000);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={true}
    >
      {/* Toast Notification */}
      {feedbackToast ? (
        <View style={styles.toast}>
          <Icon name="check-circle" size={15} color={COLORS.success} />
          <Text style={styles.toastText}>{feedbackToast}</Text>
          <Pressable onPress={() => setFeedbackToast(null)}>
            <Icon name="close" size={13} color={COLORS.textSecondary} />
          </Pressable>
        </View>
      ) : null}

      {/* Compact Enterprise Overview Hero Section */}
      <View style={[styles.heroCard, SHADOWS.sm]}>
        <View style={styles.heroTextGroup}>
          <View style={styles.heroTagRow}>
            <View style={styles.heroAccentDot} />
            <Text style={styles.heroEyebrow}>KITCHEN OPERATIONS SUMMARY</Text>
            <Text style={styles.heroDivider}>·</Text>
            <Text style={styles.heroLocation}>
              {selectedStore === "ALL"
                ? "All 4 Cloud Kitchens"
                : `Store: ${selectedStore}`}
            </Text>
          </View>
          <Text style={styles.heroTitle}>Inventory & Production Dashboard</Text>
          <Text style={styles.heroSubtitle}>
            Real-time stock balances, reorder threshold alerts, batch expiries,
            and operational health across dark store kitchens.
          </Text>
        </View>

        <View style={styles.demoBadge}>
          <Text style={styles.demoBadgeText}>Demo Environment</Text>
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
          value={metrics.totalIngredients.value}
          detail={metrics.totalIngredients.detail}
          badgeText={metrics.totalIngredients.badge}
          icon="archive"
          urgency="default"
          onPress={() => onNavigateModule && onNavigateModule("inventory")}
        />
        <SummaryCard
          label="Low Stock Items"
          value={metrics.lowStockItems.value}
          detail={metrics.lowStockItems.detail}
          badgeText={metrics.lowStockItems.badge}
          icon="alert-triangle"
          urgency="warning"
          onPress={() => onNavigateModule && onNavigateModule("inventory")}
        />
        <SummaryCard
          label="Expiring Soon"
          value={metrics.expiringSoon.value}
          detail={metrics.expiringSoon.detail}
          badgeText={metrics.expiringSoon.badge}
          icon="clock"
          urgency="danger"
          onPress={() =>
            onNavigateModule && onNavigateModule("stock-operations")
          }
        />
        <SummaryCard
          label="Open Issues"
          value={metrics.openIssues.value}
          detail={metrics.openIssues.detail}
          badgeText={metrics.openIssues.badge}
          icon="issues"
          urgency="danger"
          onPress={() => onNavigateModule && onNavigateModule("kitchen-issues")}
        />
      </View>

      {/* Quick-Action Links Bar */}
      <SectionHeading
        title="Quick Operational Actions"
        subtitle="Commonly performed inventory, prep, and compliance floor operations"
      />

      <View style={styles.quickActionsGrid}>
        {quickActions.map((action) => (
          <Pressable
            key={action.id}
            onPress={() => {
              setActiveActionId(action.id);
              handleTriggerAction(action.label);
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
        subtitle="Capacity, stock balance, and supervisor coverage by dark store"
        rightComponent={
          selectedStore !== "ALL" ? (
            <Button
              title="Show All Kitchens"
              variant="ghost"
              size="sm"
              onPress={() => onSelectStore("ALL")}
            />
          ) : null
        }
      />

      <View
        style={[
          styles.kitchensGrid,
          isDesktop && styles.kitchensGridDesktop,
          isTablet && styles.kitchensGridTablet,
        ]}
      >
        {kitchens.map((kitchen) => {
          const isSelected = selectedStore === kitchen.storeCode;
          const isOperational = kitchen.status === "OPERATIONAL";

          return (
            <Card
              key={kitchen.storeCode}
              style={[
                styles.kitchenCard,
                isSelected && styles.kitchenCardSelected,
              ]}
              headerStyle={styles.kitchenCardHeader}
              title={kitchen.storeName}
              subtitle={kitchen.address}
              rightAction={
                <Badge
                  variant={isOperational ? "success" : "warning"}
                  size="sm"
                >
                  {isOperational ? "Operational" : "Attention"}
                </Badge>
              }
            >
              {/* Health Meter */}
              <HealthMeter
                percentage={kitchen.healthScore}
                label="Stock Health Level"
                style={styles.healthMeter}
              />

              {/* Kitchen Operational Details */}
              <View style={styles.kitchenMetaGrid}>
                <View style={styles.kitchenMetaItem}>
                  <Text style={styles.kitchenMetaLabel}>Store Code</Text>
                  <Text style={styles.kitchenMetaVal}>{kitchen.storeCode}</Text>
                </View>
                <View style={styles.kitchenMetaItem}>
                  <Text style={styles.kitchenMetaLabel}>Manager</Text>
                  <Text style={styles.kitchenMetaVal}>
                    {kitchen.managerName}
                  </Text>
                </View>
                <View style={styles.kitchenMetaItem}>
                  <Text style={styles.kitchenMetaLabel}>Staff on Duty</Text>
                  <Text style={styles.kitchenMetaVal}>
                    {kitchen.staffCount} Staff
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
                    onSelectStore(isSelected ? "ALL" : kitchen.storeCode)
                  }
                  style={styles.kitchenActionBtn}
                />
              </View>
            </Card>
          );
        })}
      </View>

      {/* Two Column Layout: Watchlists and Activity */}
      <View
        style={[
          styles.twoColContainer,
          isDesktop && styles.twoColDesktop,
        ]}
      >
        {/* Column 1: Low Stock & Expiring Batches Watchlists */}
        <View style={styles.columnArea}>
          {/* Low Stock Watchlist */}
          <Card
            title="Low Stock Watchlist"
            subtitle="Inventory items below minimum reorder point"
            rightAction={
              <Badge variant="warning" size="sm">
                {lowStockItems.length} Urgent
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
                      <Text style={styles.tableItemName}>{item.itemName}</Text>
                      <Text style={styles.tableItemSub}>
                        {item.category} · {item.storeName}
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
                      {item.quantityOnHand} {item.stockUnit}
                    </Text>
                  ),
                },
                {
                  title: "Reorder At",
                  dataIndex: "reorderLevel",
                  flex: 1,
                  render: (item) => (
                    <Text style={styles.tableReorderVal}>
                      {item.reorderLevel} {item.stockUnit}
                    </Text>
                  ),
                },
                {
                  title: "Status",
                  dataIndex: "status",
                  flex: 1,
                  align: "right",
                  render: (item) => (
                    <Badge
                      variant={
                        item.status === "CRITICAL" ? "danger" : "warning"
                      }
                      size="sm"
                    >
                      {item.status === "CRITICAL" ? "Critical" : "Low Stock"}
                    </Badge>
                  ),
                },
              ]}
              data={lowStockItems}
              emptyTitle="No low stock items"
              emptySubtitle="All ingredient levels currently satisfy configured safety buffers."
              renderMobileCard={(item) => (
                <View style={styles.mobileCard}>
                  <View style={styles.mobileCardHeader}>
                    <Text style={styles.mobileCardTitle}>{item.itemName}</Text>
                    <Badge
                      variant={
                        item.status === "CRITICAL" ? "danger" : "warning"
                      }
                      size="sm"
                    >
                      {item.status}
                    </Badge>
                  </View>
                  <Text style={styles.mobileCardMeta}>
                    {item.storeName} · {item.category}
                  </Text>
                  <View style={styles.mobileStatRow}>
                    <Text style={styles.mobileStatLabel}>Balance:</Text>
                    <Text style={styles.mobileStatValue}>
                      {item.quantityOnHand} {item.stockUnit} (Reorder threshold:{" "}
                      {item.reorderLevel} {item.stockUnit})
                    </Text>
                  </View>
                </View>
              )}
            />
          </Card>

          {/* Expiring Batches Watchlist */}
          <Card
            title="Expiring Batches (Within 72h)"
            subtitle="Batches requiring expedited preparation or quarantine"
            rightAction={
              <Badge variant="danger" size="sm">
                {expiringBatches.length} Batches
              </Badge>
            }
          >
            <DataTable
              columns={[
                {
                  title: "Batch & Item",
                  dataIndex: "itemName",
                  flex: 2,
                  render: (item) => (
                    <View>
                      <Text style={styles.tableItemName}>{item.itemName}</Text>
                      <Text style={styles.tableItemSub}>
                        {item.batchCode} · {item.storeName}
                      </Text>
                    </View>
                  ),
                },
                {
                  title: "Remaining",
                  dataIndex: "quantityRemaining",
                  flex: 1,
                  render: (item) => (
                    <Text style={styles.tableQtyVal}>
                      {item.quantityRemaining} {item.stockUnit}
                    </Text>
                  ),
                },
                {
                  title: "Expires",
                  dataIndex: "expiryAt",
                  flex: 1,
                  align: "right",
                  render: (item) => (
                    <Badge
                      variant={item.hoursLeft < 24 ? "danger" : "warning"}
                      size="sm"
                    >
                      {item.expiryAt}
                    </Badge>
                  ),
                },
              ]}
              data={expiringBatches}
              emptyTitle="No expiring batches"
              emptySubtitle="No inventory batches expiring within the 72-hour window."
              renderMobileCard={(item) => (
                <View style={styles.mobileCard}>
                  <View style={styles.mobileCardHeader}>
                    <Text style={styles.mobileCardTitle}>{item.itemName}</Text>
                    <Badge
                      variant={item.hoursLeft < 24 ? "danger" : "warning"}
                      size="sm"
                    >
                      {item.expiryAt}
                    </Badge>
                  </View>
                  <Text style={styles.mobileCardMeta}>
                    {item.batchCode} · {item.storeName}
                  </Text>
                  <Text style={styles.mobileStatValue}>
                    Remaining: {item.quantityRemaining} {item.stockUnit}
                  </Text>
                </View>
              )}
            />
          </Card>
        </View>

        {/* Column 2: Recent Movements & Open Issues */}
        <View style={styles.columnArea}>
          {/* Recent Inventory Movements */}
          <Card
            title="Recent Stock Movements"
            subtitle="Receipts, kitchen prep consumption, and audits"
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
            <View style={styles.movementsList}>
              {movements.map((move, idx) => {
                const isPositive = move.quantityDelta > 0;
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
                              {move.quantityDelta} {move.stockUnit}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.movementMeta}>
                          {move.movementType} · {move.storeName} ·{" "}
                          {move.staffName}
                        </Text>
                        {move.reason ? (
                          <Text style={styles.movementReason}>
                            Reason: {move.reason}
                          </Text>
                        ) : null}
                      </View>
                      <Text style={styles.movementTimeAgo}>
                        {move.timeAgo}
                      </Text>
                    </View>
                    {idx < movements.length - 1 ? (
                      <View style={styles.movementDivider} />
                    ) : null}
                  </View>
                );
              })}
            </View>
          </Card>

          {/* Open Kitchen Issues */}
          <Card
            title="Open Kitchen Issues"
            subtitle="Reported shortages, temperature deviations, and faults"
            rightAction={
              <Badge variant="danger" size="sm">
                {kitchenIssues.length} Open
              </Badge>
            }
          >
            <View style={styles.issuesList}>
              {kitchenIssues.map((issue, idx) => (
                <View key={issue.issueCode || idx} style={styles.issueItem}>
                  <View style={styles.issueTopRow}>
                    <Badge
                      variant={
                        issue.issueType === "SHORTAGE"
                          ? "warning"
                          : issue.issueType === "EQUIPMENT"
                          ? "danger"
                          : "info"
                      }
                      size="sm"
                    >
                      {issue.issueType}
                    </Badge>
                    <Text style={styles.issueCode}>{issue.issueCode}</Text>
                    <Text style={styles.issueTime}>{issue.reportedAt}</Text>
                  </View>

                  <Text style={styles.issueDesc}>{issue.description}</Text>

                  <View style={styles.issueFooter}>
                    <Text style={styles.issueMeta}>
                      {issue.storeName} · By {issue.reportedByName}
                    </Text>
                    <Button
                      title="Inspect"
                      variant="ghost"
                      size="sm"
                      onPress={() =>
                        onNavigateModule && onNavigateModule("kitchen-issues")
                      }
                    />
                  </View>
                </View>
              ))}
            </View>
          </Card>
        </View>
      </View>

      {/* Footer Info */}
      <View style={styles.footerNote}>
        <Text style={styles.footerText}>
          Macra Kitchen Inventory & Operations System · Enterprise SaaS
          Architecture · Mock Data Mode
        </Text>
      </View>

      {/* Quick Action Interactive Modal */}
      <Modal
        visible={quickActionModalVisible}
        onClose={onCloseQuickActionModal}
        title="Execute Quick Kitchen Action"
        subtitle="Record operational inventory events with immediate ledger update"
        primaryActionTitle="Submit Action"
        onPrimaryAction={() =>
          handleTriggerAction(
            quickActions.find((a) => a.id === activeActionId)?.label || "Action"
          )
        }
      >
        <View style={styles.modalForm}>
          <Text style={styles.modalLabel}>Action Type:</Text>
          <View style={styles.actionSelectRow}>
            {quickActions.map((act) => {
              const isSelected = activeActionId === act.id;
              return (
                <Pressable
                  key={act.id}
                  onPress={() => setActiveActionId(act.id)}
                  style={[
                    styles.modalActionPill,
                    isSelected && styles.modalActionPillSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.modalActionPillText,
                      isSelected && styles.modalActionPillTextSelected,
                    ]}
                  >
                    {act.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.modalLabel}>Target Kitchen / Dark Store:</Text>
          <View style={styles.modalStoreBox}>
            <Text style={styles.modalStoreText}>
              {selectedStore === "ALL"
                ? "Macra Jubilee Hills (Default)"
                : selectedStore}
            </Text>
          </View>

          <Text style={styles.modalLabel}>Staff Verification:</Text>
          <View style={styles.modalStoreBox}>
            <Text style={styles.modalStoreText}>
              Vikram Sen (Manager / KS000001)
            </Text>
          </View>

          <Text style={styles.modalNote}>
            * Simulating an idempotent stock mutation. No live database writes
            are made.
          </Text>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 60,
    maxWidth: 1360,
    width: "100%",
    alignSelf: "center",
  },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    marginBottom: 16,
    gap: 8,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.success,
  },
  toastText: {
    flex: 1,
    ...TYPOGRAPHY.body,
    fontWeight: "500",
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
  },
  heroTextGroup: {
    flex: 1,
    minWidth: 260,
  },
  heroTagRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  heroAccentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
    marginRight: 6,
  },
  heroEyebrow: {
    fontFamily: TYPOGRAPHY.fontFamily,
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.8,
  },
  heroDivider: {
    color: COLORS.borderStrong,
    marginHorizontal: 6,
  },
  heroLocation: {
    fontFamily: TYPOGRAPHY.fontFamily,
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "500",
  },
  heroTitle: {
    ...TYPOGRAPHY.pageTitle,
    fontSize: 18,
    lineHeight: 24,
    marginBottom: 3,
  },
  heroSubtitle: {
    ...TYPOGRAPHY.bodySecondary,
    maxWidth: 680,
  },
  demoBadge: {
    backgroundColor: COLORS.surfaceSubtle,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  demoBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: "500",
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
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
    gap: 10,
    marginBottom: 20,
  },
  quickActionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    flex: 1,
    minWidth: 190,
  },
  quickActionCardHovered: {
    borderColor: COLORS.primaryBorder,
    backgroundColor: "#FAFBFD",
  },
  quickActionCardPressed: {
    backgroundColor: COLORS.surfaceHover,
  },
  quickActionIconBox: {
    width: 32,
    height: 32,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  quickActionTextGroup: {
    flex: 1,
  },
  quickActionTitle: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  quickActionDesc: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  quickActionChevron: {
    marginLeft: 4,
  },
  kitchensGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },
  kitchensGridDesktop: {
    flexDirection: "row",
  },
  kitchensGridTablet: {
    flexDirection: "row",
  },
  kitchenCard: {
    flex: 1,
    minWidth: 260,
    marginBottom: 0,
  },
  kitchenCardSelected: {
    borderColor: COLORS.primary,
    borderWidth: 1.5,
  },
  kitchenCardHeader: {
    paddingVertical: 10,
  },
  healthMeter: {
    marginVertical: 8,
  },
  kitchenMetaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    marginTop: 8,
    gap: 8,
  },
  kitchenMetaItem: {
    width: "47%",
  },
  kitchenMetaLabel: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 10,
    color: COLORS.textMuted,
    textTransform: "uppercase",
    fontWeight: "600",
  },
  kitchenMetaVal: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textPrimary,
    marginTop: 1,
  },
  kitchenCardActions: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    paddingTop: 10,
  },
  kitchenActionBtn: {
    width: "100%",
  },
  twoColContainer: {
    flexDirection: "column",
    gap: 14,
  },
  twoColDesktop: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  columnArea: {
    flex: 1,
    gap: 14,
  },
  tableItemName: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  tableItemSub: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  tableQtyVal: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textPrimary,
    fontVariant: ["tabular-nums"],
  },
  tableReorderVal: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: COLORS.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  mobileCard: {
    backgroundColor: COLORS.surface,
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  mobileCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  mobileCardTitle: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  mobileCardMeta: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  mobileStatRow: {
    flexDirection: "row",
    gap: 4,
  },
  mobileStatLabel: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  mobileStatValue: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: COLORS.textPrimary,
    fontWeight: "500",
    fontVariant: ["tabular-nums"],
  },
  movementsList: {
    gap: 8,
  },
  movementRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 2,
  },
  movementTypeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 6,
    marginRight: 8,
  },
  movementInfo: {
    flex: 1,
  },
  movementTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 1,
  },
  movementItemName: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  qtyDeltaBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  qtyDeltaText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  movementMeta: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  movementReason: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  movementTimeAgo: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: COLORS.textMuted,
    marginLeft: 8,
  },
  movementDivider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginVertical: 6,
  },
  issuesList: {
    gap: 8,
  },
  issueItem: {
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: 6,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  issueTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  issueCode: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  issueTime: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: COLORS.textMuted,
    marginLeft: "auto",
  },
  issueDesc: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: COLORS.textPrimary,
    lineHeight: 16,
    fontWeight: "400",
  },
  issueFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  issueMeta: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  footerNote: {
    alignItems: "center",
    marginTop: 28,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  modalForm: {
    gap: 8,
  },
  modalLabel: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  actionSelectRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  modalActionPill: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 4,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalActionPillSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primaryBorder,
  },
  modalActionPillText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 12,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  modalActionPillTextSelected: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  modalStoreBox: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalStoreText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 13,
    color: COLORS.textPrimary,
    fontWeight: "500",
  },
  modalNote: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 8,
    fontStyle: "italic",
  },
});
