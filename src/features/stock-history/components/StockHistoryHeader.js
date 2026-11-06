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
import { styles } from "../StockHistoryScreen.styles";

export default function StockHistoryHeader({
  transactionCount = 0,
  refreshing = false,
  onRefresh,
  onNewOperation,
}) {
  return (
    <_View style={[styles.headerCard, SHADOWS.sm]}>
      <_View style={styles.headerTextGroup}>
        <_View style={styles.tagRow}>
          <_View style={styles.accentDot} />
          <_Text style={styles.eyebrow}>AUDIT TRAILS & INVENTORY LOGS</_Text>
          <_Text style={styles.divider}>·</_Text>
          <_Text style={styles.location}>{transactionCount} Persisted Transactions</_Text>
        </_View>
        <_Text style={styles.title}>Stock Movement History</_Text>
        <_Text style={styles.subtitle}>
          Immutable ledger records for supplier receipts, daily kitchen preparation consumption,
          spoilage wastage, and audits.
        </_Text>
      </_View>

      <_View style={styles.headerActionRow}>
        <Button
          title="+ New Operation"
          variant="primary"
          size="md"
          iconLeft="plus"
          onPress={onNewOperation}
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
