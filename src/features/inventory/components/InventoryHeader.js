import {
  View as _View,
  Text as _Text,
  Pressable as _Pressable,
  ActivityIndicator as _ActivityIndicator,
} from "react-native";
import { COLORS } from "../../../theme/colors";
import { SHADOWS } from "../../../theme/shadows";
import Button from "../../../components/ui/Button";
import Icon from "../../../components/ui/Icon";
import { styles } from "../InventoryScreen.styles";

export default function InventoryHeader({
  selectedStore = "ALL",
  refreshing = false,
  onRefresh,
  onAddItem,
  onBulkAdd,
  onStockOperations,
}) {
  return (
    <_View style={[styles.headerCard, SHADOWS.sm]}>
      <_View style={styles.headerTextGroup}>
        <_View style={styles.tagRow}>
          <_View style={styles.accentDot} />
          <_Text style={styles.eyebrow}>INVENTORY CATALOG & BALANCES</_Text>
          <_Text style={styles.divider}>·</_Text>
          <_Text style={styles.location}>
            {selectedStore === "ALL" ? "All Kitchens" : `Store #${selectedStore}`}
          </_Text>
        </_View>
        <_Text style={styles.title}>Inventory Management</_Text>
        <_Text style={styles.subtitle}>
          Live catalog specifications, stock balances, reorder points, and unit tracking backed by
          PostgreSQL.
        </_Text>
      </_View>

      <_View style={styles.headerActionRow}>
        <Button title="Add Item" variant="primary" size="md" iconLeft="plus" onPress={onAddItem} />
        {onBulkAdd ? (
          <Button
            title="Bulk Add"
            variant="secondary"
            size="md"
            iconLeft="plus"
            onPress={onBulkAdd}
          />
        ) : null}
        <Button
          title="Stock Operations"
          variant="secondary"
          size="md"
          iconLeft="repeat"
          onPress={onStockOperations}
        />
        <_Pressable
          onPress={onRefresh}
          style={({ hovered, pressed }) => [
            styles.iconBtn,
            hovered && styles.iconBtnHovered,
            pressed && styles.iconBtnPressed,
          ]}
        >
          {refreshing ? (
            <_ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <Icon name="refresh" size={16} color={COLORS.textSecondary} />
          )}
        </_Pressable>
      </_View>
    </_View>
  );
}
