import React from "react";
import { View, Text, StyleSheet, Pressable, useWindowDimensions } from "react-native";
import { COLORS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";
import EmptyState from "./EmptyState";

/**
 * Responsive Enterprise DataTable Component
 * Precision table layout on desktop/tablet, structured card list on mobile.
 */
export default function DataTable({
  columns = [],
  data = [],
  keyExtractor = (item, index) => item.id || index.toString(),
  emptyTitle = "No records found",
  emptySubtitle = "There are no entries to display at this time.",
  renderMobileCard,
  style,
}) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  if (!data || data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        subtitle={emptySubtitle}
        icon="archive"
      />
    );
  }

  // Mobile card list
  if (isMobile && renderMobileCard) {
    return (
      <View style={[styles.mobileList, style]}>
        {data.map((item, index) => (
          <View key={keyExtractor(item, index)} style={styles.mobileCardWrapper}>
            {renderMobileCard(item, index)}
          </View>
        ))}
      </View>
    );
  }

  // Desktop / Tablet table
  return (
    <View style={[styles.tableContainer, style]}>
      {/* Table Header */}
      <View style={styles.tableHeaderRow}>
        {columns.map((col, idx) => (
          <View
            key={col.key || idx}
            style={[
              styles.headerCell,
              col.flex ? { flex: col.flex } : { width: col.width || 120 },
              col.align === "right" && styles.alignRight,
              col.align === "center" && styles.alignCenter,
            ]}
          >
            <Text style={styles.headerText}>{col.title}</Text>
          </View>
        ))}
      </View>

      {/* Table Rows */}
      {data.map((item, rowIdx) => {
        const isEven = rowIdx % 2 === 0;
        return (
          <Pressable
            key={keyExtractor(item, rowIdx)}
            style={({ hovered }) => [
              styles.tableRow,
              isEven ? styles.rowEven : styles.rowOdd,
              hovered && styles.rowHovered,
              rowIdx === data.length - 1 && styles.lastRow,
            ]}
          >
            {columns.map((col, colIdx) => (
              <View
                key={col.key || colIdx}
                style={[
                  styles.cell,
                  col.flex ? { flex: col.flex } : { width: col.width || 120 },
                  col.align === "right" && styles.alignRight,
                  col.align === "center" && styles.alignCenter,
                ]}
              >
                {col.render ? (
                  col.render(item, rowIdx)
                ) : (
                  <Text style={styles.cellText}>{item[col.dataIndex]}</Text>
                )}
              </View>
            ))}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tableContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  tableHeaderRow: {
    flexDirection: "row",
    backgroundColor: COLORS.surfaceSubtle,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  headerCell: {
    justifyContent: "center",
  },
  headerText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    alignItems: "center",
  },
  rowEven: {
    backgroundColor: COLORS.surface,
  },
  rowOdd: {
    backgroundColor: "#FBFDFB",
  },
  rowHovered: {
    backgroundColor: "#F1F5F9",
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  cell: {
    justifyContent: "center",
  },
  cellText: {
    ...TYPOGRAPHY.body,
    fontSize: 13,
  },
  alignRight: {
    alignItems: "flex-end",
    textAlign: "right",
  },
  alignCenter: {
    alignItems: "center",
    textAlign: "center",
  },
  mobileList: {
    gap: 10,
  },
  mobileCardWrapper: {
    marginBottom: 6,
  },
});
