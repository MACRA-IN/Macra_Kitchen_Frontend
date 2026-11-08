import {
  View as _View,
  Text as _Text,
  TextInput as _TextInput,
  Pressable as _Pressable,
} from "react-native";
import { COLORS } from "../../../theme/colors";
import Icon from "../../../components/ui/Icon";
import CalendarPicker from "../../inventory/components/CalendarPicker";
import { styles } from "../StockHistoryScreen.styles";

const MOVEMENT_TYPES = ["ALL", "RECEIPT", "CONSUMPTION", "WASTAGE", "ADJUSTMENT"];

export default function StockHistoryFilters({
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  dateFilter,
  onDateFilterChange,
}) {
  return (
    <_View style={styles.filterBar}>
      <_View style={styles.searchBox}>
        <Icon name="search" size={15} color={COLORS.textMuted} />
        <_TextInput
          style={styles.searchInput}
          placeholder="Search by code, SKU, store, or reason..."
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

      <_View style={styles.dateFilterContainer}>
        <CalendarPicker
          value={dateFilter}
          onChange={onDateFilterChange}
          placeholder="Filter by Date"
          allowClear
          compact
        />
      </_View>

      <_View style={styles.typeChips}>
        {MOVEMENT_TYPES.map((t) => {
          const isSel = typeFilter === t;
          return (
            <_Pressable
              key={t}
              onPress={() => onTypeFilterChange(t)}
              style={[styles.chip, isSel && styles.chipSelected]}
            >
              <_Text style={[styles.chipText, isSel && styles.chipTextSelected]}>
                {t === "ALL" ? "All Operations" : t}
              </_Text>
            </_Pressable>
          );
        })}
      </_View>
    </_View>
  );
}
