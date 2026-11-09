import { StyleSheet } from "react-native";
import { COLORS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";

export const styles = StyleSheet.create({
  tableContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  tableHeaderRow: {
    flexDirection: "row",
    backgroundColor: COLORS.surfaceSubtle,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  headerCell: {
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  headerText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    alignItems: "center",
  },
  rowEven: {
    backgroundColor: COLORS.surface,
  },
  rowOdd: {
    backgroundColor: COLORS.surfaceAlt,
  },
  rowHovered: {
    backgroundColor: COLORS.surfaceHover,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  cell: {
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  cellText: {
    ...TYPOGRAPHY.body,
    fontSize: 13,
  },
  alignRight: {
    alignItems: "flex-end",
    textAlign: "right",
  },
  alignCenter: {
    alignItems: "center",
    textAlign: "center",
  },
  mobileList: {
    gap: 10,
  },
  mobileCardWrapper: {
    marginBottom: 6,
  },
});
