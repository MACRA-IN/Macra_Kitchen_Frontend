import React, { useState } from "react";
import {
  Modal as RNModal,
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  Platform,
  Linking,
} from "react-native";
import { COLORS } from "../../../theme/colors";
import Icon from "../../../components/ui/Icon";
import Button from "../../../components/ui/Button";
import { formatINR, ORDER_STATUS_CONFIG } from "../../../services/orders.service";
import styles from "../OrdersScreen.styles";

export default function OrderDetailsDrawer({ visible, order, onClose, onUpdateStatus }) {
  const [itemImageErrors, setItemImageErrors] = useState({});

  if (!visible || !order) return null;

  const statusConfig = ORDER_STATUS_CONFIG[order.status] || ORDER_STATUS_CONFIG.NEW;
  const statusBadgeStyle = styles[`statusBadge_${order.status}`] || styles.statusBadge_NEW;
  const statusDotStyle = styles[`statusDot_${order.status}`] || styles.statusDot_NEW;
  const statusTextStyle = styles[`statusText_${order.status}`] || styles.statusText_NEW;

  const handleCall = () => {
    if (order.customer?.phone) {
      const telUrl = `tel:${order.customer.phone.replace(/[^0-9+]/g, "")}`;
      if (Platform.OS === "web") {
        if (typeof window !== "undefined") {
          window.open(telUrl, "_self");
        }
      } else {
        Linking.openURL(telUrl).catch(() => {});
      }
    }
  };

  const handleItemImageError = (dishId) => {
    setItemImageErrors((prev) => ({ ...prev, [dishId]: true }));
  };

  return (
    <RNModal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.drawerOverlay}>
        <Pressable
          style={styles.drawerBackdrop}
          onPress={onClose}
          accessibilityLabel="Close details drawer backdrop"
        />

        <View style={styles.drawerContainer} testID="order-details-drawer">
          {/* Section A: Order Header */}
          <View style={styles.drawerHeader}>
            <View style={styles.drawerHeaderLeft}>
              <View style={styles.orderIdGroup}>
                <Text style={styles.drawerOrderId}>{order.id}</Text>
                <View style={[styles.statusBadge, statusBadgeStyle]}>
                  <View style={[styles.statusDot, statusDotStyle]} />
                  <Text style={[styles.statusText, statusTextStyle]}>{statusConfig.label}</Text>
                </View>
              </View>
              <Text style={styles.drawerHeaderMeta}>
                {order.orderDate} • {order.orderTime} • {order.storeName}
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              style={styles.drawerCloseBtn}
              accessibilityRole="button"
              accessibilityLabel="Close order details"
            >
              <Icon name="x" size={16} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          {/* Drawer Body Scroll */}
          <ScrollView
            style={styles.drawerBody}
            contentContainerStyle={styles.drawerScrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Section B: Customer Details */}
            <View style={styles.drawerSection}>
              <Text style={styles.drawerSectionTitle}>Customer Details</Text>
              <View style={styles.customerCard}>
                <View style={styles.customerCardRow}>
                  <View>
                    <Text style={styles.customerNameText}>{order.customer.name}</Text>
                    <Text style={styles.customerPhoneText}>{order.customer.phone}</Text>
                  </View>
                  <Pressable
                    onPress={handleCall}
                    style={styles.customerPhoneLink}
                    accessibilityRole="button"
                    accessibilityLabel={`Call ${order.customer.name}`}
                  >
                    <Icon name="phone" size={12} color={COLORS.primary} />
                    <Text style={styles.customerPhoneLinkText}>Call Customer</Text>
                  </Pressable>
                </View>
                <Text style={styles.customerAddressText}>
                  {order.delivery?.address || order.customer.address}
                </Text>
              </View>
            </View>

            {/* Section F: Special Instructions (if present) */}
            {Boolean(order.specialInstructions) && (
              <View style={styles.drawerSection}>
                <Text style={styles.drawerSectionTitle}>Special Instructions</Text>
                <View style={styles.instructionsCallout}>
                  <Icon name="alert-circle" size={16} color={COLORS.warning} />
                  <Text style={styles.instructionsText}>{order.specialInstructions}</Text>
                </View>
              </View>
            )}

            {/* Section C: Ordered Dishes */}
            <View style={styles.drawerSection}>
              <Text style={styles.drawerSectionTitle}>Ordered Items ({order.items.length})</Text>
              <View style={styles.drawerDishesList}>
                {order.items.map((item) => {
                  const hasImgError = itemImageErrors[item.dishId];
                  return (
                    <View key={item.dishId} style={styles.drawerDishItem}>
                      <View style={styles.drawerDishThumb}>
                        {item.image && !hasImgError ? (
                          <Image
                            source={{ uri: item.image }}
                            style={styles.drawerDishThumbImg}
                            onError={() => handleItemImageError(item.dishId)}
                            resizeMode="cover"
                            accessibilityLabel={item.name}
                          />
                        ) : (
                          <View style={styles.foodThumbnailFallback}>
                            <Icon name="package" size={18} color={COLORS.primary} />
                          </View>
                        )}
                      </View>
                      <View style={styles.drawerDishInfo}>
                        <Text style={styles.drawerDishName}>{item.name}</Text>
                        <Text style={styles.drawerDishPricing}>
                          {item.quantity} × {formatINR(item.price)}
                        </Text>
                      </View>
                      <Text style={styles.drawerDishTotal}>
                        {formatINR(item.quantity * item.price)}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Section D: Bill Summary */}
            <View style={styles.drawerSection}>
              <Text style={styles.drawerSectionTitle}>Bill Summary</Text>
              <View style={styles.billCard}>
                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Item Subtotal</Text>
                  <Text style={styles.billValue}>{formatINR(order.pricing.subtotal)}</Text>
                </View>
                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Taxes & Fees (GST 5%)</Text>
                  <Text style={styles.billValue}>{formatINR(order.pricing.tax)}</Text>
                </View>
                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Delivery Charges</Text>
                  <Text style={styles.billValue}>
                    {order.pricing.deliveryCharge === 0
                      ? "FREE"
                      : formatINR(order.pricing.deliveryCharge)}
                  </Text>
                </View>
                {order.pricing.discount > 0 && (
                  <View style={styles.billRow}>
                    <Text style={styles.billLabel}>Discount Applied</Text>
                    <Text style={styles.billValue}>-{formatINR(order.pricing.discount)}</Text>
                  </View>
                )}
                <View style={styles.billDivider} />
                <View style={styles.billRow}>
                  <Text style={styles.billTotalLabel}>Final Amount</Text>
                  <Text style={styles.billTotalValue}>{formatINR(order.pricing.total)}</Text>
                </View>
              </View>
            </View>

            {/* Section E: Delivery Details */}
            <View style={styles.drawerSection}>
              <Text style={styles.drawerSectionTitle}>Delivery & Handover</Text>
              <View style={styles.customerCard}>
                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Delivery Partner</Text>
                  <Text style={styles.billValue}>
                    {order.delivery?.partner || "Macra In-house Fleet"}
                  </Text>
                </View>
                {order.delivery?.riderName && (
                  <View style={styles.billRow}>
                    <Text style={styles.billLabel}>Assigned Rider</Text>
                    <Text style={styles.billValue}>
                      {order.delivery.riderName} ({order.delivery.riderPhone})
                    </Text>
                  </View>
                )}
                {order.delivery?.estimatedHandover && (
                  <View style={styles.billRow}>
                    <Text style={styles.billLabel}>Estimated Handover</Text>
                    <Text style={styles.billValue}>{order.delivery.estimatedHandover}</Text>
                  </View>
                )}
                {order.delivery?.instructions && (
                  <View style={styles.customerBlock}>
                    <Text style={styles.billLabel}>Rider Drop Instructions</Text>
                    <Text style={styles.customerAddressText}>{order.delivery.instructions}</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Section G: Order Timeline */}
            <View style={styles.drawerSection}>
              <Text style={styles.drawerSectionTitle}>Order Timeline</Text>
              <View style={styles.timelineContainer}>
                {order.timeline?.map((step, idx) => {
                  const isCompleted = step.status === "COMPLETED";
                  const isActive = step.status === "ACTIVE";
                  const isPending = step.status === "PENDING";
                  const isLast = idx === order.timeline.length - 1;

                  return (
                    <View key={step.stage} style={styles.timelineStep}>
                      <View style={styles.timelineIndicatorBox}>
                        {isCompleted && (
                          <View style={styles.timelineDotCompleted}>
                            <Icon name="check" size={10} color={COLORS.textInverse} />
                          </View>
                        )}
                        {isActive && <View style={styles.timelineDotActive} />}
                        {isPending && <View style={styles.timelineDotPending} />}
                        {!isLast && <View style={styles.timelineLine} />}
                      </View>

                      <View style={styles.timelineStepContent}>
                        <Text
                          style={[
                            styles.timelineStepTitle,
                            isActive && styles.timelineStepTitleActive,
                            isPending && styles.timelineStepTitlePending,
                          ]}
                        >
                          {step.stage}
                        </Text>
                        {step.time && <Text style={styles.timelineStepTime}>{step.time}</Text>}
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          {/* Section H: Kitchen Actions Footer */}
          <View style={styles.drawerFooter}>
            <View style={styles.drawerActionRow}>
              {statusConfig.nextAction && statusConfig.nextStatus ? (
                <Button
                  title={statusConfig.nextAction}
                  variant="primary"
                  iconLeft="check"
                  size="md"
                  onPress={() => onUpdateStatus(order.id, statusConfig.nextStatus)}
                  style={styles.drawerPrimaryBtn}
                />
              ) : null}
              <Button
                title="Close"
                variant="secondary"
                size="md"
                onPress={onClose}
                style={styles.drawerCloseOutlineBtn}
              />
            </View>
          </View>
        </View>
      </View>
    </RNModal>
  );
}
