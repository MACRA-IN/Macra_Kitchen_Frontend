import React, { useEffect, useRef } from "react";
import { Animated, Platform, StyleSheet, View } from "react-native";

export function SkeletonBox({ width = "100%", height = 16, borderRadius = 8, style }) {
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.88,
          duration: 650,
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 650,
          useNativeDriver: Platform.OS !== "web",
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);

  return <Animated.View style={[styles.block, { width, height, borderRadius, opacity }, style]} />;
}

export default function KitchenSkeleton({ variant = "table" }) {
  if (variant === "dashboard") {
    return (
      <View style={styles.container}>
        <View style={styles.kpiGrid}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={styles.kpiCard}>
              <SkeletonBox width="50%" height={12} />
              <SkeletonBox width="38%" height={26} style={{ marginTop: 10 }} />
              <SkeletonBox width="70%" height={10} style={{ marginTop: 8 }} />
            </View>
          ))}
        </View>
        <View style={styles.tableCard}>
          <SkeletonBox width="30%" height={18} style={{ marginBottom: 14 }} />
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={styles.tableRow}>
              <SkeletonBox width="22%" height={14} />
              <SkeletonBox width="32%" height={14} />
              <SkeletonBox width="18%" height={22} borderRadius={11} />
              <SkeletonBox width="18%" height={14} />
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.tableCard}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={styles.tableRow}>
            <SkeletonBox width="24%" height={14} />
            <SkeletonBox width="34%" height={14} />
            <SkeletonBox width="16%" height={20} borderRadius={10} />
            <SkeletonBox width="14%" height={28} borderRadius={8} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: "#E2E8F0",
    overflow: "hidden",
  },
  container: {
    padding: 16,
    gap: 14,
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  kpiCard: {
    flex: 1,
    minWidth: 150,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
  },
  tableCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
    gap: 12,
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingVertical: 6,
  },
});
