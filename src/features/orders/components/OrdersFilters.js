import React, { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { COLORS } from "../../../theme/colors";
import Icon from "../../../components/ui/Icon";
import Card from "../../../components/ui/Card";
import { ORDER_STATUS_TABS, TIME_SLOT_OPTIONS } from "../constants";
import styles from "../OrdersScreen.styles";

export default function OrdersFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  timeSlotFilter,
  onTimeSlotChange,
  statusCounts = {},
}) {
  const [slotDropdownOpen, setSlotDropdownOpen] = useState(false);

  const selectedSlot =
    TIME_SLOT_OPTIONS.find((slot) => slot.value === timeSlotFilter) || TIME_SLOT_OPTIONS[0];

  return (
    <Card style={styles.filterCard} contentStyle={styles.filterCardContent}>
      {/* 1. Search Bar on top and Slot dropdown beside search box */}
      <View style={styles.filterTopRow}>
        <View style={styles.searchInputWrap}>
          <Icon name="search" size={16} color={COLORS.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by Order ID (#MK-1024), customer, phone, or dish..."
            placeholderTextColor={COLORS.textMuted}
            value={search}
            onChangeText={onSearchChange}
            autoCapitalize="none"
            clearButtonMode="while-editing"
          />
          {Boolean(search) && (
            <Pressable
              onPress={() => onSearchChange("")}
              style={styles.clearSearchBtn}
              hitSlop={8}
              accessibilityLabel="Clear search"
            >
              <Icon name="x" size={16} color={COLORS.textSecondary} />
            </Pressable>
          )}
        </View>

        {/* Slot dropdown beside search box */}
        <View style={styles.slotDropdownContainer}>
          <Pressable
            style={[
              styles.slotDropdownTrigger,
              slotDropdownOpen && styles.slotDropdownTriggerActive,
            ]}
            onPress={() => setSlotDropdownOpen((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={`Time slot: ${selectedSlot.label}`}
          >
            <Icon name="clock" size={14} color={COLORS.primary} />
            <Text style={styles.slotDropdownValue}>{selectedSlot.label}</Text>
            <Icon
              name={slotDropdownOpen ? "chevron-up" : "chevron-down"}
              size={14}
              color={COLORS.textSecondary}
            />
          </Pressable>

          {slotDropdownOpen && (
            <Pressable
              style={styles.slotBackdrop}
              onPress={() => setSlotDropdownOpen(false)}
              accessibilityLabel="Close slot options"
            />
          )}

          <View
            style={[styles.slotDropdownMenu, !slotDropdownOpen && styles.slotDropdownMenuHidden]}
          >
            {TIME_SLOT_OPTIONS.map((slot) => {
              const isSelected = timeSlotFilter === slot.value;
              return (
                <Pressable
                  key={slot.value}
                  style={[styles.slotMenuItem, isSelected && styles.slotMenuItemActive]}
                  onPress={() => {
                    onTimeSlotChange(slot.value);
                    setSlotDropdownOpen(false);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={slot.label}
                >
                  <Text
                    style={[styles.slotMenuItemText, isSelected && styles.slotMenuItemTextActive]}
                  >
                    {slot.label}
                  </Text>
                  {isSelected && <Icon name="check" size={14} color={COLORS.primary} />}
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      {/* Subtle Divider Line */}
      <View style={styles.filterDivider} />

      {/* 2. Below search bar: Order Status Filter Tabs (All Orders, New, Confirmed, Preparing, Ready, Delivered, Cancelled) */}
      <View style={styles.statusTabsRow}>
        <View style={styles.statusTabsList}>
          {ORDER_STATUS_TABS.map((tab) => {
            const isActive = statusFilter === tab.value;
            const count = statusCounts[tab.value] ?? 0;
            return (
              <Pressable
                key={tab.value}
                onPress={() => onStatusChange(tab.value)}
                style={[styles.filterChip, isActive && styles.filterChipActive]}
                accessibilityRole="button"
                accessibilityLabel={`${tab.label} filter, ${count} orders`}
              >
                <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>
                  {tab.label}
                </Text>
                <View
                  style={[
                    styles.filterChipCountBadge,
                    isActive && styles.filterChipCountBadgeActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterChipCountText,
                      isActive && styles.filterChipCountTextActive,
                    ]}
                  >
                    {count}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </Card>
  );
}
