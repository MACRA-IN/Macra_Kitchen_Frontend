import React from "react";
import { View, Text } from "react-native";
import { COLORS } from "../../../theme/colors";
import Icon from "../../../components/ui/Icon";
import Card from "../../../components/ui/Card";
import styles from "../OrdersScreen.styles";
import { useBreakpoint } from "../../../theme/breakpoints";

export default function OrdersSummaryCards({ metrics }) {
  const { isPhone } = useBreakpoint();
  const cardStyle = isPhone ? [styles.metricCard, styles.metricCardPhone] : styles.metricCard;
  const contentStyle = isPhone ? styles.metricContentPhone : undefined;
  const valueStyle = isPhone ? [styles.metricValue, styles.metricValuePhone] : styles.metricValue;
  const { total = 0, newOrders = 0, preparing = 0, ready = 0 } = metrics || {};

  return (
    <View style={styles.metricsGrid}>
      {/* 1. Total Orders */}
      <Card style={cardStyle} contentStyle={contentStyle}>
        <View style={styles.metricHeader}>
          <Text style={styles.metricLabel}>Total Orders</Text>
          <View style={[styles.metricIconWrap, { backgroundColor: COLORS.primaryLight }]}>
            <Icon name="orders" size={18} color={COLORS.primary} />
          </View>
        </View>
        <Text style={valueStyle}>{total}</Text>
        <Text style={styles.metricSub} numberOfLines={2}>
          Recorded orders across channels
        </Text>
      </Card>

      {/* 2. New Orders */}
      <Card style={cardStyle} contentStyle={contentStyle}>
        <View style={styles.metricHeader}>
          <Text style={styles.metricLabel}>New Orders</Text>
          <View style={[styles.metricIconWrap, { backgroundColor: COLORS.infoBg }]}>
            <Icon name="check" size={18} color={COLORS.primary} />
          </View>
        </View>
        <Text style={[valueStyle, { color: COLORS.primary }]}>{newOrders}</Text>
        <Text style={styles.metricSub} numberOfLines={2}>
          Awaiting kitchen acceptance
        </Text>
      </Card>

      {/* 3. Preparing */}
      <Card style={cardStyle} contentStyle={contentStyle}>
        <View style={styles.metricHeader}>
          <Text style={styles.metricLabel}>Preparing</Text>
          <View style={[styles.metricIconWrap, { backgroundColor: COLORS.warningBg }]}>
            <Icon name="clock" size={18} color={COLORS.warning} />
          </View>
        </View>
        <Text style={[valueStyle, { color: COLORS.warning }]}>{preparing}</Text>
        <Text style={styles.metricSub} numberOfLines={2}>
          Currently cooking & assembling
        </Text>
      </Card>

      {/* 4. Ready for Pickup */}
      <Card style={cardStyle} contentStyle={contentStyle}>
        <View style={styles.metricHeader}>
          <Text style={styles.metricLabel}>Ready for Pickup</Text>
          <View style={[styles.metricIconWrap, { backgroundColor: COLORS.successBg }]}>
            <Icon name="truck" size={18} color={COLORS.success} />
          </View>
        </View>
        <Text style={[valueStyle, { color: COLORS.success }]}>{ready}</Text>
        <Text style={styles.metricSub} numberOfLines={2}>
          Ready for delivery handover
        </Text>
      </Card>
    </View>
  );
}
