import { View as _View, Text as _Text, useWindowDimensions } from "react-native";
import { COLORS } from "../../../theme/colors";
import _Card from "../../../components/ui/Card";
import _Badge from "../../../components/ui/Badge";
import _Button from "../../../components/ui/Button";
import _DataTable from "../../../components/ui/DataTable";
import _Icon from "../../../components/ui/Icon";
import { styles } from "../DashboardScreen.styles";

export default function DashboardRecentActivity({
  lowStockWatchlist = [],
  recentMovements = [],
  navigate,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;

  return (
    <_View style={[styles.twoColContainer, isDesktop && styles.twoColDesktop]}>
      {/* Column 1: Low Stock Watchlist */}
      <_View style={styles.columnArea}>
        <_Card
          title="Low Stock Watchlist"
          subtitle="Inventory items below or at minimum reorder threshold"
          rightAction={
            <_Badge variant={lowStockWatchlist.length > 0 ? "warning" : "success"} size="sm">
              {lowStockWatchlist.length} Items
            </_Badge>
          }
        >
          <_DataTable
            columns={[
              {
                title: "Item / Category",
                dataIndex: "itemName",
                flex: 2,
                render: (item) => (
                  <_View>
                    <_Text style={styles.tableItemName}>
                      {item.item?.itemName || `Item #${item.itemId}`}
                    </_Text>
                    <_Text style={styles.tableItemSub}>
                      {item.item?.category || "General"} · {item.storeName}
                    </_Text>
                  </_View>
                ),
              },
              {
                title: "On Hand",
                dataIndex: "quantityOnHand",
                flex: 1,
                render: (item) => (
                  <_Text style={styles.tableQtyVal}>
                    {item.quantityOnHand} {item.item?.stockUnit || "units"}
                  </_Text>
                ),
              },
              {
                title: "Reorder At",
                dataIndex: "reorderLevel",
                flex: 1,
                render: (item) => (
                  <_Text style={styles.tableReorderVal}>
                    {item.reorderLevel} {item.item?.stockUnit || "units"}
                  </_Text>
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
                    <_Badge variant={isZero ? "danger" : "warning"} size="sm">
                      {isZero ? "Out of Stock" : "Low Stock"}
                    </_Badge>
                  );
                },
              },
            ]}
            data={lowStockWatchlist}
            emptyTitle="No low stock items"
            emptySubtitle="All tracked inventory levels currently satisfy safety buffers."
            renderMobileCard={(item) => (
              <_View style={styles.mobileCard}>
                <_View style={styles.mobileCardHeader}>
                  <_Text style={styles.mobileCardTitle}>
                    {item.item?.itemName || `Item #${item.itemId}`}
                  </_Text>
                  <_Badge variant="warning" size="sm">
                    Low Stock
                  </_Badge>
                </_View>
                <_Text style={styles.mobileCardMeta}>
                  {item.storeName} · {item.item?.category || "General"}
                </_Text>
                <_View style={styles.mobileStatRow}>
                  <_Text style={styles.mobileStatLabel}>Balance:</_Text>
                  <_Text style={styles.mobileStatValue}>
                    {item.quantityOnHand} (Threshold: {item.reorderLevel})
                  </_Text>
                </_View>
              </_View>
            )}
          />
        </_Card>
      </_View>

      {/* Column 2: Recent Movements */}
      <_View style={styles.columnArea}>
        <_Card
          title="Recent Stock Movements"
          subtitle="Live ledger mutations recorded in PostgreSQL"
          rightAction={
            <_Button
              title="View All"
              variant="ghost"
              size="sm"
              onPress={() => navigate && navigate("stock-history")}
            />
          }
        >
          {recentMovements.length === 0 ? (
            <_View style={styles.emptyMovements}>
              <_Icon name="clock" size={24} color={COLORS.textMuted} />
              <_Text style={styles.emptyMovementsTitle}>No movements recorded yet</_Text>
              <_Text style={styles.emptyMovementsSubtitle}>
                Stock transactions executed in Stock Operations will stream here in real time.
              </_Text>
              <_Button
                title="Execute Stock Operation"
                variant="secondary"
                size="sm"
                onPress={() => navigate && navigate("stock-operations")}
                style={{ marginTop: 10 }}
              />
            </_View>
          ) : (
            <_View style={styles.movementsList}>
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
                  <_View key={move.movementCode || idx}>
                    <_View style={styles.movementRow}>
                      <_View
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
                      <_View style={styles.movementInfo}>
                        <_View style={styles.movementTitleRow}>
                          <_Text style={styles.movementItemName}>{move.itemName}</_Text>
                          <_View style={[styles.qtyDeltaBadge, { backgroundColor: deltaBg }]}>
                            <_Text style={[styles.qtyDeltaText, { color: deltaColor }]}>
                              {prefix}
                              {deltaNum} {move.stockUnit}
                            </_Text>
                          </_View>
                        </_View>
                        <_Text style={styles.movementMeta}>
                          {move.movementType} · {move.storeName}
                        </_Text>
                        {move.reason ? (
                          <_Text style={styles.movementReason}>Reason: {move.reason}</_Text>
                        ) : null}
                      </_View>
                      <_Text style={styles.movementTimeAgo}>
                        {new Date(move.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </_Text>
                    </_View>
                    {idx < recentMovements.length - 1 ? (
                      <_View style={styles.movementDivider} />
                    ) : null}
                  </_View>
                );
              })}
            </_View>
          )}
        </_Card>
      </_View>
    </_View>
  );
}
