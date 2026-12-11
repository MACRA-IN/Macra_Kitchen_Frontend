import { useEffect, useState } from "react";
import {
  View as _View,
  Text as _Text,
  ActivityIndicator as _ActivityIndicator,
  StyleSheet,
} from "react-native";
import { COLORS } from "../../../theme/colors";
import { fetchKitchenCoverage, formatRadius, zoneColor } from "../../../services/coverage.service";

/** Read-only delivery radius and zones for one store. */
export default function StoreCoverage({ storeCode }) {
  const [state, setState] = useState({ status: "loading", coverage: null, error: null });

  useEffect(() => {
    let alive = true;
    fetchKitchenCoverage(storeCode)
      .then((coverage) => alive && setState({ status: "ready", coverage, error: null }))
      .catch(
        (err) =>
          alive &&
          setState({
            status: "error",
            coverage: null,
            error: err?.message || "Could not load the delivery area.",
          })
      );
    return () => {
      alive = false;
    };
  }, [storeCode]);

  const { status, coverage, error } = state;

  return (
    <_View style={s.box} accessibilityLabel="Delivery area">
      <_Text style={s.title}>Delivery area</_Text>
      {status === "loading" ? (
        <_ActivityIndicator
          size="small"
          color={COLORS.primary}
          style={{ alignSelf: "flex-start" }}
        />
      ) : status === "error" ? (
        <_Text style={s.error}>{error}</_Text>
      ) : !coverage?.configured ? (
        <_Text style={s.muted}>
          No delivery radius set yet. Customers are matched by the kitchen's service zone.
        </_Text>
      ) : (
        <>
          <_Text style={s.value}>
            {formatRadius(coverage.radiusMeters)} radius{coverage.enabled ? "" : " (turned off)"}
          </_Text>
          <_View style={s.zones}>
            {coverage.zones.map((z) => (
              <_View key={z.zone} style={[s.zone, { borderColor: zoneColor(z.zone) }]}>
                <_View style={[s.dot, { backgroundColor: zoneColor(z.zone) }]} />
                <_Text style={s.zoneText}>
                  Zone {z.zone}: {z.innerMeters ? formatRadius(z.innerMeters) : "0"}–
                  {formatRadius(z.outerMeters)}
                </_Text>
              </_View>
            ))}
          </_View>
          {coverage.updatedAt ? (
            <_Text style={s.muted}>
              Last changed {new Date(coverage.updatedAt).toLocaleString()}
            </_Text>
          ) : null}
        </>
      )}
      <_Text style={s.muted}>Set by a Super Admin in Macra Admin.</_Text>
    </_View>
  );
}

const s = StyleSheet.create({
  box: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceSubtle,
    gap: 8,
  },
  title: { fontSize: 14, fontWeight: "600", color: COLORS.textPrimary },
  value: { fontSize: 16, fontWeight: "600", color: COLORS.textPrimary },
  zones: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  zone: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: COLORS.surface,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  zoneText: { fontSize: 12, fontWeight: "500", color: COLORS.textPrimary },
  muted: { fontSize: 12, color: COLORS.textSecondary },
  error: { fontSize: 13, color: COLORS.critical },
});
