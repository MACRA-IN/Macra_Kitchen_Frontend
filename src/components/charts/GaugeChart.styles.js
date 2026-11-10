import { StyleSheet } from "react-native";
import { COLORS } from "../../theme/colors";

export default StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
  },
  gaugeWrapper: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  centerOverlay: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    top: "32%",
  },
  scoreText: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  labelText: {
    fontSize: 10,
    fontWeight: "600",
    color: COLORS.textSecondary,
    textTransform: "uppercase",
    marginTop: 2,
  },
  tierBadge: {
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  tierText: {
    fontSize: 10,
    fontWeight: "700",
  },
});
