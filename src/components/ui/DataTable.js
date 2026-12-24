import React from "react";
import { View, Text, Pressable, ScrollView, useWindowDimensions } from "react-native";
import EmptyState from "./EmptyState";
import { styles } from "./DataTable.styles";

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
    return <EmptyState title={emptyTitle} subtitle={emptySubtitle} icon="archive" />;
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

  // Phones without a custom card: build a readable card from the column definitions.
  // First column is the card title, the actions column spans the bottom, the rest are label/value rows.
  if (isMobile) {
    const isActions = (col) => col.key === "actions" || /^actions?$/i.test(String(col.title || ""));
    const [titleCol, ...restCols] = columns;
    const fieldCols = restCols.filter((col) => !isActions(col));
    const actionCols = restCols.filter(isActions);
    const renderValue = (col, item, rowIdx) =>
      col.render ? (
        col.render(item, rowIdx)
      ) : (
        <Text style={styles.cellText}>{item[col.dataIndex] ?? "—"}</Text>
      );
    return (
      <View style={[styles.mobileList, style]}>
        {data.map((item, rowIdx) => (
          <View key={keyExtractor(item, rowIdx)} style={styles.autoCard}>
            {titleCol ? (
              <View style={styles.autoCardTitle}>{renderValue(titleCol, item, rowIdx)}</View>
            ) : null}
            {fieldCols.map((col, colIdx) => (
              <View key={col.key || colIdx} style={styles.autoCardRow}>
                <Text style={styles.autoCardLabel}>{col.title}</Text>
                <View style={styles.autoCardValue}>{renderValue(col, item, rowIdx)}</View>
              </View>
            ))}
            {actionCols.map((col, colIdx) => (
              <View key={col.key || `actions-${colIdx}`} style={styles.autoCardActions}>
                {renderValue(col, item, rowIdx)}
              </View>
            ))}
          </View>
        ))}
      </View>
    );
  }

  // Desktop / Tablet table. When the columns need more room than the screen has (tablets),
  // the table scrolls sideways inside its card instead of clipping columns and actions.
  const minTableWidth =
    columns.reduce((sum, col) => sum + (col.flex ? col.minWidth || 120 : col.width || 120), 0) + 28;
  const needsScroll = width < minTableWidth + 64;
  const table = (
    <View style={[styles.tableContainer, needsScroll ? { minWidth: minTableWidth } : style]}>
      {/* Table Header */}
      <View style={styles.tableHeaderRow}>
        {columns.map((col, idx) => (
          <View
            key={col.key || idx}
            style={[
              styles.headerCell,
              col.flex ? { flex: col.flex } : { width: col.width || 120 },
              col.minWidth ? { minWidth: col.minWidth } : null,
              col.maxWidth ? { maxWidth: col.maxWidth } : null,
              col.align === "right" && styles.alignRight,
              col.align === "center" && styles.alignCenter,
            ]}
          >
            <Text style={[styles.headerText, col.align === "right" && { textAlign: "right" }]}>
              {col.title}
            </Text>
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
                  col.minWidth ? { minWidth: col.minWidth } : null,
                  col.maxWidth ? { maxWidth: col.maxWidth } : null,
                  col.align === "right" && styles.alignRight,
                  col.align === "center" && styles.alignCenter,
                ]}
              >
                {col.render ? (
                  col.render(item, rowIdx)
                ) : (
                  <Text style={[styles.cellText, col.align === "right" && { textAlign: "right" }]}>
                    {item[col.dataIndex]}
                  </Text>
                )}
              </View>
            ))}
          </Pressable>
        );
      })}
    </View>
  );

  if (!needsScroll) return table;
  return (
    <ScrollView
      horizontal
      style={[styles.tableScroller, style]}
      contentContainerStyle={styles.tableScrollContent}
    >
      {table}
    </ScrollView>
  );
}
