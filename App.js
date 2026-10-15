
import React from "react";
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";

const COLORS = {
  primary: "#173C35",
  background: "#F6F5F0",
  white: "#FFFFFF",
  text: "#202923",
  muted: "#78817B",
  border: "#E5E7E1",
  green: "#287A51",
  amber: "#B7791F",
  red: "#C2413B",
};

const stats = [
  { label: "Total Ingredients", value: "128", detail: "Across all kitchens" },
  { label: "Low Stock Items", value: "08", detail: "Need replenishment", color: COLORS.amber },
  { label: "Expiring Soon", value: "05", detail: "Within 3 days", color: COLORS.red },
  { label: "Open Issues", value: "03", detail: "Awaiting resolution", color: COLORS.green },
];

const kitchens = [
  { name: "Jubilee Hills Kitchen", location: "Hyderabad", status: "Operational", stock: "92%" },
  { name: "Madhapur Kitchen", location: "Hyderabad", status: "Operational", stock: "78%" },
  { name: "Gachibowli Kitchen", location: "Hyderabad", status: "Attention needed", stock: "54%" },
];

const movements = [
  { item: "Basmati Rice", kitchen: "Jubilee Hills", action: "Stock received", quantity: "+25 kg" },
  { item: "Mozzarella Cheese", kitchen: "Madhapur", action: "Stock consumed", quantity: "-3 kg" },
  { item: "Cooking Oil", kitchen: "Gachibowli", action: "Low stock alert", quantity: "4.5 L left" },
];

function SectionTitle({ title, subtitle }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

function StatCard({ item }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statLabel}>{item.label}</Text>
      <Text style={[styles.statValue, item.color ? { color: item.color } : null]}>
        {item.value}
      </Text>
      <Text style={styles.statDetail}>{item.detail}</Text>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>MACRA KITCHEN</Text>
            <Text style={styles.headerTitle}>Operations Dashboard</Text>
            <Text style={styles.headerSubtitle}>
              Your kitchens, inventory and operations in one place.
            </Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>MK</Text>
          </View>
        </View>

        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeEyebrow}>KITCHEN OPERATIONS</Text>
          <Text style={styles.welcomeTitle}>Good evening!</Text>
          <Text style={styles.welcomeText}>
            Here is a snapshot of your kitchen operations today.
          </Text>
          <Text style={styles.mockNotice}>DEMO DATA · NOT LIVE INVENTORY</Text>
        </View>

        <SectionTitle title="Overview" subtitle="Inventory and operational health" />

        <View style={styles.statsGrid}>
          {stats.map((item) => (
            <StatCard key={item.label} item={item} />
          ))}
        </View>

        <SectionTitle title="Your Kitchens" subtitle="Stock health by location" />

        {kitchens.map((kitchen) => (
          <View style={styles.kitchenCard} key={kitchen.name}>
            <View style={styles.kitchenTop}>
              <View style={styles.kitchenIcon}>
                <Text style={styles.kitchenIconText}>K</Text>
              </View>
              <View style={styles.kitchenInfo}>
                <Text style={styles.kitchenName}>{kitchen.name}</Text>
                <Text style={styles.kitchenLocation}>{kitchen.location}</Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  kitchen.status === "Operational"
                    ? styles.statusGood
                    : styles.statusWarning,
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    kitchen.status === "Operational"
                      ? { color: COLORS.green }
                      : { color: COLORS.amber },
                  ]}
                >
                  {kitchen.status}
                </Text>
              </View>
            </View>

            <View style={styles.stockRow}>
              <Text style={styles.stockLabel}>Stock health</Text>
              <Text style={styles.stockValue}>{kitchen.stock}</Text>
            </View>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: kitchen.stock },
                  kitchen.stock === "54%" ? { backgroundColor: COLORS.amber } : null,
                ]}
              />
            </View>
          </View>
        ))}

        <SectionTitle title="Recent Activity" subtitle="Latest inventory events" />

        <View style={styles.activityCard}>
          {movements.map((movement, index) => (
            <View key={movement.item}>
              <View style={styles.activityRow}>
                <View style={styles.activityDot} />
                <View style={styles.activityInfo}>
                  <Text style={styles.activityName}>{movement.item}</Text>
                  <Text style={styles.activityMeta}>
                    {movement.action} · {movement.kitchen}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.quantity,
                    movement.quantity.startsWith("-") ? { color: COLORS.red } : null,
                  ]}
                >
                  {movement.quantity}
                </Text>
              </View>
              {index < movements.length - 1 ? <View style={styles.separator} /> : null}
            </View>
          ))}
        </View>

        <Text style={styles.footer}>
          Macra Kitchen · Frontend prototype · Mock data only
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    padding: 20,
    paddingBottom: 40,
    maxWidth: 1100,
    width: "100%",
    alignSelf: "center",
  },
  header: {
    backgroundColor: COLORS.primary,
    margin: -20,
    marginBottom: 24,
    padding: 24,
    paddingTop: 30,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  brand: {
    color: "#B9D9C6",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 10,
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 25,
    fontWeight: "800",
  },
  headerSubtitle: {
    color: "#D5E3DC",
    fontSize: 13,
    marginTop: 8,
    lineHeight: 20,
    maxWidth: 430,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#315A4F",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: COLORS.white,
    fontWeight: "800",
  },
  welcomeCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 22,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  welcomeEyebrow: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  welcomeTitle: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: "800",
    marginTop: 10,
  },
  welcomeText: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
  },
  mockNotice: {
    color: COLORS.amber,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
    marginTop: 18,
  },
  sectionHeading: {
    marginBottom: 14,
    marginTop: 2,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: "800",
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 5,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 28,
  },
  statCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    padding: 16,
    flexGrow: 1,
    flexBasis: "45%",
    minWidth: 140,
  },
  statLabel: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "600",
  },
  statValue: {
    color: COLORS.primary,
    fontSize: 30,
    fontWeight: "800",
    marginTop: 12,
  },
  statDetail: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 6,
    lineHeight: 16,
  },
  kitchenCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  kitchenTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  kitchenIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#E7EFE9",
    alignItems: "center",
    justifyContent: "center",
  },
  kitchenIconText: {
    color: COLORS.primary,
    fontWeight: "800",
    fontSize: 16,
  },
  kitchenInfo: {
    flex: 1,
  },
  kitchenName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "800",
  },
  kitchenLocation: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusGood: {
    backgroundColor: "#E6F3EA",
  },
  statusWarning: {
    backgroundColor: "#FFF0D8",
  },
  statusText: {
    fontSize: 10,
    fontWeight: "800",
  },
  stockRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18,
    marginBottom: 8,
  },
  stockLabel: {
    color: COLORS.muted,
    fontSize: 12,
  },
  stockValue: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "800",
  },
  progressTrack: {
    height: 7,
    borderRadius: 8,
    backgroundColor: "#E8EBE5",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 8,
    backgroundColor: COLORS.green,
  },
  activityCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingHorizontal: 16,
  },
  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    gap: 10,
  },
  activityDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: COLORS.green,
  },
  activityInfo: {
    flex: 1,
  },
  activityName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
  },
  activityMeta: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },
  quantity: {
    color: COLORS.green,
    fontSize: 12,
    fontWeight: "800",
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  footer: {
    textAlign: "center",
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 28,
  },
});
