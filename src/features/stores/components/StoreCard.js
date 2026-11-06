import { View as _View, Text as _Text } from "react-native";
import Card from "../../../components/ui/Card";
import Badge from "../../../components/ui/Badge";
import Button from "../../../components/ui/Button";
import { styles } from "../StoresScreen.styles";

export default function StoreCard({
  store,
  isSelected = false,
  onSelectStore,
  onNavigateModule,
  onEdit,
  onDetail,
}) {
  return (
    <Card
      key={store.id}
      style={[styles.storeCard, isSelected && styles.storeCardSelected]}
      headerStyle={styles.storeCardHeader}
      title={store.storeName}
      subtitle={store.address}
      rightAction={
        <Badge variant={store.isActive ? "success" : "neutral"} size="sm">
          {store.isActive ? "Operational" : "Inactive"}
        </Badge>
      }
    >
      {/* Meta details */}
      <_View style={styles.storeMetaGrid}>
        <_View style={styles.storeMetaItem}>
          <_Text style={styles.metaLabel}>Store Code</_Text>
          <_Text style={styles.metaVal}>{store.storeCode}</_Text>
        </_View>
        <_View style={styles.storeMetaItem}>
          <_Text style={styles.metaLabel}>Internal ID</_Text>
          <_Text style={styles.metaVal}>#{store.id}</_Text>
        </_View>
        <_View style={styles.storeMetaItem}>
          <_Text style={styles.metaLabel}>Coordinates</_Text>
          <_Text style={styles.metaVal}>
            {store.latitude != null && store.longitude != null
              ? `${Number(store.latitude).toFixed(4)}, ${Number(store.longitude).toFixed(4)}`
              : "Not configured"}
          </_Text>
        </_View>
        <_View style={styles.storeMetaItem}>
          <_Text style={styles.metaLabel}>Created</_Text>
          <_Text style={styles.metaVal}>{new Date(store.createdAt).toLocaleDateString()}</_Text>
        </_View>
      </_View>

      {/* Actions row */}
      <_View style={styles.cardActionsRow}>
        <Button
          title={isSelected ? "Active Filter" : "Filter Inventory"}
          variant={isSelected ? "primary" : "secondary"}
          size="sm"
          iconLeft={isSelected ? "check" : "filter"}
          onPress={() => {
            if (onSelectStore) {
              onSelectStore(isSelected ? "ALL" : String(store.id));
            }
            if (onNavigateModule) {
              onNavigateModule("inventory");
            }
          }}
          style={styles.cardBtn}
        />

        <Button
          title="Edit"
          variant="ghost"
          size="sm"
          iconLeft="edit"
          onPress={() => onEdit(store)}
        />

        <Button title="Details" variant="ghost" size="sm" onPress={() => onDetail(store)} />
      </_View>
    </Card>
  );
}
