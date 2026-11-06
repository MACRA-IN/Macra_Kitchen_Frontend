import { View as _View, Text as _Text } from "react-native";
import { SHADOWS } from "../../../theme/colors";
import { styles } from "../DashboardScreen.styles";

export default function DashboardHero({ selectedStore = "ALL", kitchenCount = 0, lastUpdated }) {
  return (
    <_View style={[styles.heroCard, SHADOWS.sm]}>
      <_View style={styles.heroTextGroup}>
        <_View style={styles.heroTagRow}>
          <_View style={styles.heroAccentDot} />
          <_Text style={styles.heroEyebrow}>KITCHEN OPERATIONS SUMMARY</_Text>
          <_Text style={styles.heroDivider}>·</_Text>
          <_Text style={styles.heroLocation}>
            {selectedStore === "ALL"
              ? `All Kitchens (${kitchenCount} Dark Stores)`
              : `Filtered Store #${selectedStore}`}
          </_Text>
        </_View>
        <_Text style={styles.heroTitle}>Inventory & Production Dashboard</_Text>
        <_Text style={styles.heroSubtitle}>
          Live metrics aggregated from PostgreSQL through the Macra Kitchen API. Real-time balances,
          threshold alerts, and operations ledgers.
        </_Text>
      </_View>

      <_View style={styles.liveSyncBadge}>
        <_View style={styles.liveDot} />
        <_Text style={styles.liveSyncText}>Database Connected</_Text>
        {lastUpdated ? <_Text style={styles.syncTime}>· {lastUpdated}</_Text> : null}
      </_View>
    </_View>
  );
}
