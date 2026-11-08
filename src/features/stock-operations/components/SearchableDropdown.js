import React, { useState, useMemo } from "react";
import {
  View as _View,
  Text as _Text,
  TextInput as _TextInput,
  Pressable as _Pressable,
  ScrollView as _ScrollView,
  StyleSheet,
  Platform,
} from "react-native";
import { COLORS } from "../../../theme/colors";
import { TYPOGRAPHY } from "../../../theme/typography";
import Icon from "../../../components/ui/Icon";

export default function SearchableDropdown({
  value,
  onSelect,
  items = [],
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  allowClear = false,
  disabled = false,
  getItemKey = (item) => item.id,
  getItemLabel = (item) => item.label,
  getItemSublabel = (item) => item.sublabel,
  emptyText = "No matching options found",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const selectedItem = useMemo(() => {
    if (!value) return null;
    return items.find((item) => String(getItemKey(item)) === String(value));
  }, [items, value, getItemKey]);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase().trim();
    return items.filter((item) => {
      const label = (getItemLabel(item) || "").toLowerCase();
      const sublabel = (getItemSublabel(item) || "").toLowerCase();
      return label.includes(q) || sublabel.includes(q);
    });
  }, [items, searchQuery, getItemLabel, getItemSublabel]);

  const handleSelect = (item) => {
    onSelect && onSelect(String(getItemKey(item)), item);
    setIsOpen(false);
    setSearchQuery("");
  };

  const handleClear = () => {
    onSelect && onSelect("", null);
    setIsOpen(false);
    setSearchQuery("");
  };

  return (
    <_View style={styles.container}>
      {/* Trigger Button */}
      <_Pressable
        style={[styles.trigger, isOpen && styles.triggerOpen, disabled && styles.triggerDisabled]}
        onPress={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        accessibilityRole="button"
      >
        <_View style={styles.triggerContent}>
          {selectedItem ? (
            <_Text style={styles.triggerValue} numberOfLines={1}>
              {getItemLabel(selectedItem)}
            </_Text>
          ) : (
            <_Text style={styles.triggerPlaceholder} numberOfLines={1}>
              {placeholder}
            </_Text>
          )}
        </_View>

        <_View style={styles.triggerActions}>
          {allowClear && selectedItem && !disabled ? (
            <_Pressable
              style={styles.clearBtn}
              onPress={(e) => {
                if (e && e.stopPropagation) e.stopPropagation();
                handleClear();
              }}
              accessibilityLabel="Clear selection"
            >
              <Icon name="close" size={13} color={COLORS.textMuted} />
            </_Pressable>
          ) : null}
          <Icon
            name={isOpen ? "chevron-up" : "chevron-down"}
            size={16}
            color={COLORS.textSecondary}
          />
        </_View>
      </_Pressable>

      {/* Click-outside backdrop */}
      {isOpen && (
        <_Pressable
          style={styles.backdrop}
          onPress={() => {
            setIsOpen(false);
            setSearchQuery("");
          }}
          accessibilityLabel="Close dropdown"
        />
      )}

      {/* Popover Menu */}
      {isOpen && (
        <_View style={styles.popover}>
          {/* Search Header */}
          <_View style={styles.searchHeader}>
            <Icon name="search" size={15} color={COLORS.textMuted} />
            <_TextInput
              style={styles.searchInput}
              placeholder={searchPlaceholder}
              placeholderTextColor={COLORS.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
            {searchQuery ? (
              <_Pressable
                onPress={() => setSearchQuery("")}
                style={styles.searchClearBtn}
                accessibilityLabel="Clear search"
              >
                <Icon name="close" size={13} color={COLORS.textMuted} />
              </_Pressable>
            ) : null}
          </_View>

          {/* Scrollable list with ~6 items visible (height 240px) */}
          <_ScrollView
            style={styles.scrollList}
            contentContainerStyle={styles.scrollListContent}
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
          >
            {filteredItems.length === 0 ? (
              <_View style={styles.emptyBox}>
                <_Text style={styles.emptyText}>{emptyText}</_Text>
              </_View>
            ) : (
              filteredItems.map((item) => {
                const key = String(getItemKey(item));
                const isSelected = String(value) === key;
                const label = getItemLabel(item);
                const sublabel = getItemSublabel(item);

                return (
                  <_Pressable
                    key={key}
                    style={[styles.itemRow, isSelected && styles.itemRowSelected]}
                    onPress={() => handleSelect(item)}
                  >
                    <_View style={styles.itemTextCol}>
                      <_Text
                        style={[styles.itemLabel, isSelected && styles.itemLabelSelected]}
                        numberOfLines={1}
                      >
                        {label}
                      </_Text>
                      {sublabel ? (
                        <_Text style={styles.itemSublabel} numberOfLines={1}>
                          {sublabel}
                        </_Text>
                      ) : null}
                    </_View>

                    {isSelected ? <Icon name="check" size={15} color={COLORS.primary} /> : null}
                  </_Pressable>
                );
              })
            )}
          </_ScrollView>

          {/* Footer showing item counts */}
          <_View style={styles.footerRow}>
            <_Text style={styles.footerText}>
              Showing {filteredItems.length} of {items.length} items (scroll for more)
            </_Text>
          </_View>
        </_View>
      )}
    </_View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    width: "100%",
  },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 12,
    height: 42,
    backgroundColor: COLORS.surface,
    ...(Platform.OS === "web" ? { cursor: "pointer" } : {}),
  },
  triggerOpen: {
    borderColor: COLORS.primary,
  },
  triggerDisabled: {
    backgroundColor: COLORS.surfaceSubtle,
    opacity: 0.6,
  },
  triggerContent: {
    flex: 1,
    marginRight: 8,
  },
  triggerValue: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    fontWeight: "500",
  },
  triggerPlaceholder: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textMuted,
  },
  triggerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  clearBtn: {
    padding: 4,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  backdrop: {
    ...(Platform.OS === "web"
      ? { position: "fixed", top: 0, left: 0, right: 0, bottom: 0 }
      : { ...StyleSheet.absoluteFillObject }),
    zIndex: 9998,
  },
  popover: {
    position: "absolute",
    top: 46,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    zIndex: 9999,
    elevation: 20,
    ...(Platform.OS === "web"
      ? {
          boxShadow:
            "0 10px 25px -5px rgba(15, 23, 42, 0.16), 0 8px 10px -6px rgba(15, 23, 42, 0.10)",
        }
      : {}),
    overflow: "hidden",
  },
  searchHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surfaceSubtle,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    backgroundColor: "transparent",
    paddingVertical: 2,
    paddingHorizontal: 0,
    ...(Platform.OS === "web" ? { outlineWidth: 0, borderWidth: 0 } : {}),
  },
  searchClearBtn: {
    padding: 2,
  },
  scrollList: {
    // 6 items @ 40px each = 240px max height
    maxHeight: 240,
    backgroundColor: COLORS.surface,
  },
  scrollListContent: {
    paddingVertical: 4,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    paddingHorizontal: 12,
    minHeight: 40,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.borderSubtle || "#F1F5F9",
    ...(Platform.OS === "web" ? { cursor: "pointer" } : {}),
  },
  itemRowSelected: {
    backgroundColor: COLORS.primaryLight || "#EFF6FF",
  },
  itemTextCol: {
    flex: 1,
    marginRight: 8,
  },
  itemLabel: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    fontWeight: "500",
  },
  itemLabelSelected: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  itemSublabel: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  emptyBox: {
    paddingVertical: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textMuted,
  },
  footerRow: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surfaceSubtle,
  },
  footerText: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    fontSize: 11,
  },
});
