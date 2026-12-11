import React from "react";
import { View, Text } from "react-native";
import { COLORS } from "../../../theme/colors";
import Icon from "../../../components/ui/Icon";
import Card from "../../../components/ui/Card";
import styles from "../OrdersScreen.styles";

export default function OrdersSummaryCards({ metrics }) {
  const { total = 0, newOrders = 0, preparing = 0, ready = 0 } = metrics || {};

  return (
    <View style={styles.metricsGrid}>
      {/* 1. Total Orders */}
      <Card style={styles.metricCard}>
        <View style={styles.metricHeader}>
          <Text style={styles.metricLabel}>Total Orders</Text>
          <View style={[styles.metricIconWrap, { backgroundColor: COLORS.primaryLight }]}>
            <Icon name="orders" size={18} color={COLORS.primary} />
          </View>
        </View>
        <Text style={styles.metricValue}>{total}</Text>
        <Text style={styles.metricSub}>Recorded orders across channels</Text>
      </Card>

      {/* 2. New Orders */}
      <Card style={styles.metricCard}>
        <View style={styles.metricHeader}>
          <Text style={styles.metricLabel}>New Orders</Text>
          <View style={[styles.metricIconWrap, { backgroundColor: COLORS.infoBg }]}>
            <Icon name="check" size={18} color={COLORS.primary} />
          </View>
        </View>
        <Text style={[styles.metricValue, { color: COLORS.primary }]}>{newOrders}</Text>
        <Text style={styles.metricSub}>Awaiting kitchen acceptance</Text>
      </Card>

      {/* 3. Preparing */}
      <Card style={styles.metricCard}>
        <View style={styles.metricHeader}>
          <Text style={styles.metricLabel}>Preparing</Text>
          <View style={[styles.metricIconWrap, { backgroundColor: COLORS.warningBg }]}>
            <Icon name="clock" size={18} color={COLORS.warning} />
          </View>
        </View>
        <Text style={[styles.metricValue, { color: COLORS.warning }]}>{preparing}</Text>
        <Text style={styles.metricSub}>Currently cooking & assembling</Text>
      </Card>

      {/* 4. Ready for Pickup */}
      <Card style={styles.metricCard}>
        <View style={styles.metricHeader}>
          <Text style={styles.metricLabel}>Ready for Pickup</Text>
          <View style={[styles.metricIconWrap, { backgroundColor: COLORS.successBg }]}>
            <Icon name="truck" size={18} color={COLORS.success} />
          </View>
        </View>
        <Text style={[styles.metricValue, { color: COLORS.success }]}>{ready}</Text>
        <Text style={styles.metricSub}>Ready for delivery handover</Text>
      </Card>
    </View>
  );
}
