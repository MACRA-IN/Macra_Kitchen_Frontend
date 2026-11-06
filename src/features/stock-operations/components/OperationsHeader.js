import React from "react";
import { View as _View, Text as _Text } from "react-native";
import { SHADOWS } from "../../../theme/colors";
import Button from "../../../components/ui/Button";
import { styles } from "../StockOperationsScreen.styles";

export default function OperationsHeader({ storeCount = 0, itemCount = 0, onNavigateModule }) {
  return (
    <_View style={[styles.headerCard, SHADOWS.sm]}>
      <_View style={styles.headerTextGroup}>
        <_View style={styles.tagRow}>
          <_View style={styles.accentDot} />
          <_Text style={styles.eyebrow}>INVENTORY LEDGER MUTATIONS</_Text>
          <_Text style={styles.divider}>·</_Text>
          <_Text style={styles.location}>
            {storeCount} Stores Available · {itemCount} SKUs in Catalog
          </_Text>
        </_View>
        <_Text style={styles.title}>Stock Movement Operations</_Text>
        <_Text style={styles.subtitle}>
          Execute real ledger transactions. Receipts increment on-hand balances; consumption,
          wastage, and adjustments debit available stock.
        </_Text>
      </_View>

      <_View style={styles.headerActionRow}>
        <Button
          title="View Stock History"
          variant="secondary"
          size="md"
          iconLeft="clock"
          onPress={() => onNavigateModule && onNavigateModule("stock-history")}
        />
        <Button
          title="View Inventory"
          variant="ghost"
          size="md"
          iconLeft="archive"
          onPress={() => onNavigateModule && onNavigateModule("inventory")}
        />
      </_View>
    </_View>
  );
}
