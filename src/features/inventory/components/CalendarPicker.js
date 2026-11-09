import React, { useState, useEffect } from "react";
import {
  View as _View,
  Text as _Text,
  TextInput as _TextInput,
  Pressable as _Pressable,
  StyleSheet,
  Platform,
} from "react-native";
import { COLORS } from "../../../theme/colors";
import { SHADOWS } from "../../../theme/shadows";
import { TYPOGRAPHY } from "../../../theme/typography";
import Icon from "../../../components/ui/Icon";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function parseDateString(str) {
  if (!str || typeof str !== "string") return null;
  const parts = str.trim().split("-");
  if (parts.length === 3) {
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
      return { year, month, day };
    }
  }
  return null;
}

function formatDateString(year, month, day) {
  const m = String(month + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

export default function CalendarPicker({
  value,
  onChange,
  placeholder = "YYYY-MM-DD",
  disabled = false,
  compact = false,
  allowClear = false,
  style,
}) {
  const today = new Date();
  const todayStr = formatDateString(today.getFullYear(), today.getMonth(), today.getDate());

  const parsed = parseDateString(value);
  const [isOpen, setIsOpen] = useState(false);
  const [viewYear, setViewYear] = useState(parsed ? parsed.year : today.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed ? parsed.month : today.getMonth());

  useEffect(() => {
    const p = parseDateString(value);
    if (p) {
      setViewYear(p.year);
      setViewMonth(p.month);
    }
  }, [value]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDay = (day) => {
    const newDateStr = formatDateString(viewYear, viewMonth, day);
    onChange && onChange(newDateStr);
    setIsOpen(false);
  };

  const handleSelectToday = () => {
    const t = new Date();
    setViewYear(t.getFullYear());
    setViewMonth(t.getMonth());
    const str = formatDateString(t.getFullYear(), t.getMonth(), t.getDate());
    onChange && onChange(str);
    setIsOpen(false);
  };

  // Calendar matrix calculation
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const blanks = Array.from({ length: firstDayOfWeek });
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <_View style={[styles.container, style]}>
      <_Pressable
        style={[
          styles.inputWrapper,
          compact && styles.inputWrapperCompact,
          isOpen && styles.inputWrapperFocused,
        ]}
        onPress={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
      >
        <_TextInput
          style={[styles.textInput, compact && styles.textInputCompact]}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textMuted}
          editable={!disabled}
        />

        {allowClear && value && !disabled ? (
          <_Pressable
            style={styles.clearBtn}
            onPress={(e) => {
              if (e && e.stopPropagation) e.stopPropagation();
              onChange && onChange("");
            }}
            accessibilityLabel="Clear date"
          >
            <Icon name="close" size={13} color={COLORS.textMuted} />
          </_Pressable>
        ) : null}

        <_Pressable
          onPress={() => !disabled && setIsOpen(!isOpen)}
          style={styles.calendarIconBtn}
          accessibilityLabel="Open calendar date picker"
        >
          <Icon name="calendar" size={compact ? 14 : 16} color={COLORS.primary} />
        </_Pressable>
      </_Pressable>

      {isOpen && (
        <_Pressable
          style={styles.backdrop}
          onPress={() => setIsOpen(false)}
          accessibilityLabel="Close calendar"
        />
      )}

      {isOpen && (
        <_View style={[styles.calendarPopover, SHADOWS.lg]}>
          {/* Calendar Header with Month/Year & Prev/Next buttons */}
          <_View style={styles.calendarHeader}>
            <_Pressable
              style={styles.navBtn}
              onPress={handlePrevMonth}
              accessibilityLabel="Previous month"
            >
              <_Text style={styles.navBtnText}>‹</_Text>
            </_Pressable>

            <_Text style={styles.monthTitle}>
              {MONTH_NAMES[viewMonth]} {viewYear}
            </_Text>

            <_Pressable
              style={styles.navBtn}
              onPress={handleNextMonth}
              accessibilityLabel="Next month"
            >
              <_Text style={styles.navBtnText}>›</_Text>
            </_Pressable>
          </_View>

          {/* Day of Week Labels */}
          <_View style={styles.daysHeaderRow}>
            {DAY_LABELS.map((label, idx) => (
              <_View key={idx} style={styles.dayCol}>
                <_Text style={styles.dayLabelText}>{label}</_Text>
              </_View>
            ))}
          </_View>

          {/* Days Grid */}
          <_View style={styles.daysGrid}>
            {blanks.map((_, idx) => (
              <_View key={`b-${idx}`} style={styles.dayCol} />
            ))}

            {days.map((day) => {
              const currentStr = formatDateString(viewYear, viewMonth, day);
              const isSelected = currentStr === value;
              const isCurrentToday = currentStr === todayStr;

              return (
                <_View key={day} style={styles.dayCol}>
                  <_Pressable
                    style={[
                      styles.dayBtn,
                      isCurrentToday && !isSelected && styles.dayBtnToday,
                      isSelected && styles.dayBtnSelected,
                    ]}
                    onPress={() => handleSelectDay(day)}
                  >
                    <_Text
                      style={[
                        styles.dayBtnText,
                        isCurrentToday && !isSelected && styles.dayBtnTextToday,
                        isSelected && styles.dayBtnTextSelected,
                      ]}
                    >
                      {day}
                    </_Text>
                  </_Pressable>
                </_View>
              );
            })}
          </_View>

          {/* Quick Action Footer */}
          <_View style={styles.calendarFooter}>
            <_Pressable style={styles.todayBtn} onPress={handleSelectToday}>
              <_Text style={styles.todayBtnText}>Today</_Text>
            </_Pressable>
            <_Pressable style={styles.closeBtn} onPress={() => setIsOpen(false)}>
              <_Text style={styles.closeBtnText}>Done</_Text>
            </_Pressable>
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
    zIndex: 1000,
  },
  backdrop: {
    ...(Platform.OS === "web"
      ? { position: "fixed", top: 0, left: 0, right: 0, bottom: 0 }
      : { ...StyleSheet.absoluteFillObject }),
    zIndex: 9998,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 10,
    height: 38,
    gap: 8,
    width: "100%",
    maxWidth: "100%",
  },
  inputWrapperCompact: {
    height: 36,
    paddingHorizontal: 6,
    gap: 2,
    width: "100%",
    maxWidth: "100%",
  },
  inputWrapperFocused: {
    borderColor: COLORS.primary,
  },
  clearBtn: {
    padding: 3,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  calendarIconBtn: {
    padding: 2,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  textInput: {
    flex: 1,
    minWidth: 0,
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textPrimary,
    backgroundColor: "transparent",
    paddingVertical: 0,
    ...(Platform.OS === "web" ? { outlineWidth: 0, borderWidth: 0 } : {}),
  },
  textInputCompact: {
    ...TYPOGRAPHY.captionMedium,
    fontSize: 12,
    minWidth: 0,
  },
  calendarPopover: {
    position: "absolute",
    top: 42,
    left: 0,
    width: 285,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    zIndex: 99999,
    elevation: 20,
    ...(Platform.OS === "web"
      ? {
          boxShadow:
            "0 10px 25px -5px rgba(15, 23, 42, 0.18), 0 8px 10px -6px rgba(15, 23, 42, 0.12)",
        }
      : {}),
  },
  calendarHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  monthTitle: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textPrimary,
    fontWeight: "700",
  },
  navBtn: {
    width: 28,
    height: 28,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.surfaceSubtle,
  },
  navBtnText: {
    fontSize: 18,
    color: COLORS.textPrimary,
    lineHeight: 20,
    fontWeight: "600",
  },
  daysHeaderRow: {
    flexDirection: "row",
    marginBottom: 6,
  },
  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCol: {
    width: "14.28%",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 2,
  },
  dayLabelText: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    fontWeight: "600",
    fontSize: 11,
  },
  dayBtn: {
    width: 30,
    height: 30,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  dayBtnToday: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  dayBtnSelected: {
    backgroundColor: COLORS.primary,
  },
  dayBtnText: {
    ...TYPOGRAPHY.captionMedium,
    color: COLORS.textPrimary,
    fontSize: 12,
  },
  dayBtnTextToday: {
    color: COLORS.primary,
    fontWeight: "700",
  },
  dayBtnTextSelected: {
    color: COLORS.textInverse,
    fontWeight: "700",
  },
  calendarFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  todayBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    backgroundColor: COLORS.surfaceSubtle,
  },
  todayBtnText: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.primary,
    fontWeight: "600",
  },
  closeBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  closeBtnText: {
    ...TYPOGRAPHY.captionSmall,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
});
