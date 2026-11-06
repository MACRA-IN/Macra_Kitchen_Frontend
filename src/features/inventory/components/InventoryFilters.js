import {
  View as _View,
  Text as _Text,
  TextInput as _TextInput,
  Pressable as _Pressable,
} from "react-native";
import { COLORS } from "../../../theme/colors";
import Icon from "../../../components/ui/Icon";
import { styles } from "../InventoryScreen.styles";

const ITEM_TYPES = ["ALL", "INGREDIENT", "PACKAGING", "OTHER"];

export default function InventoryFilters({
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
}) {
  return (
    <_View style={styles.filterBar}>
      <_View style={styles.searchBox}>
        <Icon name="search" size={15} color={COLORS.textMuted} />
        <_TextInput
          style={styles.searchInput}
          placeholder="Search by SKU name, code, or category..."
          placeholderTextColor={COLORS.textMuted}
          value={searchQuery}
          onChangeText={onSearchChange}
        />
        {searchQuery ? (
          <_Pressable onPress={() => onSearchChange("")}>
            <Icon name="close" size={14} color={COLORS.textMuted} />
          </_Pressable>
        ) : null}
      </_View>

      <_View style={styles.typeChips}>
        {ITEM_TYPES.map((type) => {
          const isSel = typeFilter === type;
          return (
            <_Pressable
              key={type}
              onPress={() => onTypeFilterChange(type)}
              style={[styles.chip, isSel && styles.chipSelected]}
            >
              <_Text style={[styles.chipText, isSel && styles.chipTextSelected]}>
                {type === "ALL" ? "All Types" : type}
              </_Text>
            </_Pressable>
          );
        })}
      </_View>
    </_View>
  );
}
