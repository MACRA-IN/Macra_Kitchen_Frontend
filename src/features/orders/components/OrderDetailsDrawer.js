import React, { useEffect, useState } from "react";
import {
  Modal as RNModal,
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  Platform,
  Linking,
  TextInput,
} from "react-native";
import { COLORS } from "../../../theme/colors";
import Icon from "../../../components/ui/Icon";
import Button from "../../../components/ui/Button";
import {
  formatINR,
  ORDER_STATUS_CONFIG,
  REJECTABLE_STATUSES,
  REJECTION_REASONS,
  isDeliveryFailed,
  paymentText,
} from "../../../services/orders.service";
import styles from "../OrdersScreen.styles";

export default function OrderDetailsDrawer({
  visible,
  order,
  actionError,
  onClose,
  onOpenKot,
  onUpdateStatus,
}) {
  const [itemImageErrors, setItemImageErrors] = useState({});
  const [rejecting, setRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState(null);

  useEffect(() => {
    setRejecting(false);
    setRejectReason("");
    setSubmitting(false);
    setLocalError(null);
  }, [order?.id, visible]);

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

  const handleItemImageError = (itemKey) => {
    setItemImageErrors((prev) => ({ ...prev, [itemKey]: true }));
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
                    <Text style={styles.customerNameText}>{order.customer?.name || order.customerName || "Customer"}</Text>
                    <Text style={styles.customerPhoneText}>{order.customer?.phone || order.customerPhone || "—"}</Text>
                  </View>
                  <Pressable
                    onPress={handleCall}
                    style={styles.customerPhoneLink}
                    accessibilityRole="button"
                    accessibilityLabel={`Call ${order.customer?.name || order.customerName || "Customer"}`}
                  >
                    <Icon name="phone" size={12} color={COLORS.primary} />
                    <Text style={styles.customerPhoneLinkText}>Call Customer</Text>
                  </Pressable>
                </View>
                <Text style={styles.customerAddressText}>
                  {order.delivery?.address || order.customer?.address || order.deliveryAddress || ""}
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
                {order.items.map((item, idx) => {
                  const itemKey = item.id || item.dishId || item.productId || idx;
                  const unitPrice = item.unitPrice ?? item.price ?? 0;
                  const lineTotal = item.total ?? (item.quantity || 1) * unitPrice;
                  const hasImgError = itemImageErrors[itemKey];
                  return (
                    <View key={itemKey} style={styles.drawerDishItem}>
                      <View style={styles.drawerDishThumb}>
                        {item.image && !hasImgError ? (
                          <Image
                            source={{ uri: item.image }}
                            style={styles.drawerDishThumbImg}
                            onError={() => handleItemImageError(itemKey)}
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
                          {item.quantity} × {formatINR(unitPrice)}
                        </Text>
                      </View>
                      <Text style={styles.drawerDishTotal}>{formatINR(lineTotal)}</Text>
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
                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Payment</Text>
                  <Text style={styles.billValue}>{paymentText(order)}</Text>
                </View>
                {isDeliveryFailed(order) ? (
                  <Text style={[styles.billLabel, { color: COLORS.danger, marginTop: 6 }]}>
                    The rider reported this delivery as failed.
                  </Text>
                ) : null}
                {order.rejectionReason ? (
                  <Text style={[styles.billLabel, { color: COLORS.danger, marginTop: 6 }]}>
                    Rejected: {order.rejectionReason}
                  </Text>
                ) : null}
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
                  const isCancelledStep = Boolean(step.cancelled) || step.stage === "Cancelled";
                  const isCompleted = Boolean(step.completed) || step.status === "COMPLETED";
                  const isActive =
                    !isCompleted && (Boolean(step.active) || step.status === "ACTIVE");
                  const isPending = !isCompleted && !isActive;
                  const isLast = idx === order.timeline.length - 1;

                  return (
                    <View key={step.stage} style={styles.timelineStep}>
                      <View style={styles.timelineIndicatorBox}>
                        {isCancelledStep ? (
                          <View style={styles.timelineDotCancelled}>
                            <Icon name="x" size={10} color={COLORS.textInverse} />
                          </View>
                        ) : isCompleted ? (
                          <View style={styles.timelineDotCompleted}>
                            <Icon name="check" size={10} color={COLORS.textInverse} />
                          </View>
                        ) : isActive ? (
                          <View style={styles.timelineDotActive}>
                            <View style={styles.timelineDotActiveCore} />
                          </View>
                        ) : (
                          <View style={styles.timelineDotPending} />
                        )}
                        {!isLast && (
                          <View
                            style={[
                              styles.timelineLine,
                              isCompleted && !isCancelledStep && styles.timelineLineCompleted,
                            ]}
                          />
                        )}
                      </View>

                      <View
                        style={[
                          styles.timelineStepContent,
                          isLast && styles.timelineStepContentLast,
                        ]}
                      >
                        <View style={styles.timelineStepTextCol}>
                          <Text
                            style={[
                              styles.timelineStepTitle,
                              isActive && styles.timelineStepTitleActive,
                              isPending && styles.timelineStepTitlePending,
                              isCancelledStep && styles.timelineStepTitleCancelled,
                            ]}
                          >
                            {step.stage}
                          </Text>
                          {isActive && (
                            <Text style={styles.timelineStepSubActive}>In progress</Text>
                          )}
                        </View>
                        {step.time ? (
                          <Text style={styles.timelineStepTime}>{step.time}</Text>
                        ) : null}
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
            {/* Section H: Customer Review (when submitted) */}
            {order.review ? (
              <View style={styles.drawerSection}>
                <Text style={styles.drawerSectionTitle}>Customer Review</Text>
                <View style={styles.customerCard}>
                  <View style={styles.billRow}>
                    <Text style={styles.billLabel}>Food Rating</Text>
                    <Text style={[styles.billValue, { color: COLORS.warningText }]}>
                      {order.review.foodRating != null
                        ? `${order.review.foodRating} / 5`
                        : "Not rated"}
                    </Text>
                  </View>
                  <View style={styles.billRow}>
                    <Text style={styles.billLabel}>Rider Rating</Text>
                    <Text style={styles.billValue}>
                      {order.review.riderRating != null
                        ? `${order.review.riderRating} / 5`
                        : "Not rated"}
                    </Text>
                  </View>
                  {Array.isArray(order.review.foodTags) && order.review.foodTags.length > 0 ? (
                    <Text style={[styles.billLabel, { marginTop: 4 }]}>
                      Tags: {order.review.foodTags.join(" · ")}
                    </Text>
                  ) : null}
                  {order.review.comment ? (
                    <Text style={[styles.instructionsText, { marginTop: 6, fontStyle: "italic" }]}>
                      "{order.review.comment}"
                    </Text>
                  ) : null}
                </View>
              </View>
            ) : null}
          </ScrollView>

          {/* Section H: Kitchen Actions Footer */}
          <View style={styles.drawerFooter}>
            {!rejecting &&
            ["NEW", "CONFIRMED", "PREPARING"].includes(order.status) &&
            order.delivery?.status === "AT_PICKUP" ? (
              <View
                style={[
                  styles.instructionsCallout,
                  {
                    marginBottom: 10,
                    backgroundColor: COLORS.warningBg,
                    borderColor: COLORS.warning,
                  },
                ]}
              >
                <Icon name="clock" size={16} color={COLORS.warningText} />
                <Text style={[styles.instructionsText, { color: COLORS.warningText }]}>
                  {order.delivery?.riderName
                    ? `Rider ${order.delivery.riderName} arrived · Waiting for kitchen to mark order ready before pickup.`
                    : "Rider arrived · Waiting for kitchen to mark order ready before pickup."}
                </Text>
              </View>
            ) : null}
            {!rejecting && order.status === "READY" ? (
              <View
                style={[
                  styles.instructionsCallout,
                  {
                    marginBottom: 10,
                    backgroundColor: COLORS.successBg,
                    borderColor: COLORS.successBorder,
                  },
                ]}
              >
                <Icon name="truck" size={16} color={COLORS.success} />
                <Text style={[styles.instructionsText, { color: COLORS.successText }]}>
                  {order.delivery?.riderName
                    ? `Ready for pickup · Waiting for ${order.delivery.riderName} (${order.delivery.riderPhone || "Rider"}) to collect.`
                    : "Ready for pickup · Assigning / waiting for a rider to collect."}
                </Text>
              </View>
            ) : null}
            {!rejecting && order.status === "OUT_FOR_DELIVERY" ? (
              <View
                style={[
                  styles.instructionsCallout,
                  {
                    marginBottom: 10,
                    backgroundColor: COLORS.infoBg,
                    borderColor: COLORS.infoBorder,
                  },
                ]}
              >
                <Icon name="truck" size={16} color={COLORS.primaryHover} />
                <Text style={[styles.instructionsText, { color: COLORS.primaryHover }]}>
                  Picked up by {order.delivery?.riderName || "rider"} and out for delivery.
                </Text>
              </View>
            ) : null}
            {rejecting ? (
              <View style={{ marginBottom: 10 }}>
                <Text style={styles.drawerSectionTitle}>
                  Reason for rejecting (shown to the customer)
                </Text>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginVertical: 8 }}>
                  {REJECTION_REASONS.map((preset) => (
                    <Pressable
                      key={preset}
                      onPress={() => setRejectReason(preset)}
                      accessibilityRole="button"
                      style={{
                        paddingHorizontal: 10,
                        paddingVertical: 6,
                        borderRadius: 14,
                        borderWidth: 1,
                        borderColor: rejectReason === preset ? COLORS.danger : COLORS.border,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          color: rejectReason === preset ? COLORS.danger : COLORS.textPrimary,
                        }}
                      >
                        {preset}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <View style={styles.searchInputWrap}>
                  <TextInput
                    value={rejectReason}
                    onChangeText={setRejectReason}
                    placeholder="Or type a reason"
                    maxLength={300}
                    style={styles.searchInput}
                    accessibilityLabel="Rejection reason"
                  />
                </View>
              </View>
            ) : null}
            {actionError || localError ? (
              <View
                style={{
                  backgroundColor: COLORS.dangerBg,
                  borderWidth: 1,
                  borderColor: COLORS.dangerBorder,
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  marginBottom: 10,
                }}
              >
                <Text style={{ color: COLORS.danger, fontSize: 12, fontWeight: "600" }}>
                  {actionError || localError}
                </Text>
              </View>
            ) : null}
            <View style={styles.drawerActionRow}>
              {rejecting ? (
                <>
                  <Button
                    title={submitting ? "Rejecting..." : "Confirm Reject"}
                    variant="danger"
                    size="md"
                    disabled={!rejectReason.trim() || submitting}
                    onPress={async () => {
                      if (submitting) return;
                      setSubmitting(true);
                      setLocalError(null);
                      try {
                        const updated = await onUpdateStatus(order.id, "CANCELLED", {
                          reason: rejectReason.trim(),
                        });
                        if (updated) {
                          setRejecting(false);
                          setRejectReason("");
                        } else if (!actionError) {
                          setLocalError("Could not reject the order. Please try again.");
                        }
                      } catch (err) {
                        setLocalError(
                          err?.message || "Could not reject the order. Please try again."
                        );
                      } finally {
                        setSubmitting(false);
                      }
                    }}
                    style={styles.drawerPrimaryBtn}
                  />
                  <Button
                    title="Back"
                    variant="secondary"
                    size="md"
                    onPress={() => {
                      setLocalError(null);
                      setRejecting(false);
                    }}
                    style={styles.drawerCloseOutlineBtn}
                  />
                </>
              ) : null}
              {!rejecting && statusConfig.nextAction && statusConfig.nextStatus ? (
                <Button
                  title={statusConfig.nextAction}
                  variant="primary"
                  iconLeft="check"
                  size="md"
                  loading={submitting}
                  disabled={submitting}
                  onPress={async () => {
                    if (submitting) return;
                    setSubmitting(true);
                    try {
                      await onUpdateStatus(order.id, statusConfig.nextStatus);
                    } finally {
                      setSubmitting(false);
                    }
                  }}
                  style={styles.drawerPrimaryBtn}
                />
              ) : null}
              {!rejecting && REJECTABLE_STATUSES.includes(order.status) ? (
                <Button
                  title="Reject"
                  variant="secondary"
                  size="md"
                  disabled={submitting}
                  onPress={() => setRejecting(true)}
                  style={styles.drawerCloseOutlineBtn}
                />
              ) : null}
              {!rejecting && onOpenKot ? (
                <Button
                  title="KOT / Print"
                  variant="outline"
                  size="md"
                  onPress={() => onOpenKot(order)}
                  style={styles.drawerCloseOutlineBtn}
                />
              ) : null}
              {!rejecting ? (
                <Button
                  title="Close"
                  variant="secondary"
                  size="md"
                  onPress={onClose}
                  style={styles.drawerCloseOutlineBtn}
                />
              ) : null}
            </View>
          </View>
        </View>
      </View>
    </RNModal>
  );
}
