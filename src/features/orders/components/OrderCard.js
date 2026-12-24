import React, { useState } from "react";
import { View, Text, Pressable, Image } from "react-native";
import { COLORS } from "../../../theme/colors";
import Icon from "../../../components/ui/Icon";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import {
  formatINR,
  ORDER_STATUS_CONFIG,
  paymentText,
  isDeliveryFailed,
} from "../../../services/orders.service";
import styles from "../OrdersScreen.styles";
import { useBreakpoint } from "../../../theme/breakpoints";

export default function OrderCard({ order, isSelected, onSelect, onOpenKot }) {
  const [imageError, setImageError] = useState(false);
  const { isPhone } = useBreakpoint();

  const statusConfig = ORDER_STATUS_CONFIG[order.status] || ORDER_STATUS_CONFIG.NEW;
  const statusBadgeStyle = styles[`statusBadge_${order.status}`] || styles.statusBadge_NEW;
  const statusDotStyle = styles[`statusDot_${order.status}`] || styles.statusDot_NEW;
  const statusTextStyle = styles[`statusText_${order.status}`] || styles.statusText_NEW;

  // Primary image thumbnail from first item or default food image
  const thumbnailUri = order.items?.[0]?.image || null;

  // Items preview
  const displayItems = order.items?.slice(0, 2) || [];
  const remainingCount = (order.items?.length || 0) - displayItems.length;

  return (
    <Card
      style={[styles.orderCard, isSelected && styles.orderCardSelected]}
      testID={`order-card-${order.id}`}
    >
      {/* Top Meta Bar */}
      <View style={styles.orderCardTop}>
        <View style={styles.orderIdGroup}>
          <Text style={styles.orderIdText}>{order.id}</Text>
          <View style={styles.storeBadge}>
            <Text style={styles.storeBadgeText}>{order.storeName}</Text>
          </View>
        </View>

        <View style={styles.orderCardTopRight}>
          <Text style={styles.orderTimeText}>
            {order.timeSlot} • {order.orderTime}
          </Text>
          {/* Status Badge */}
          <View style={[styles.statusBadge, statusBadgeStyle]}>
            <View style={[styles.statusDot, statusDotStyle]} />
            <Text style={[styles.statusText, statusTextStyle]}>{statusConfig.label}</Text>
          </View>
        </View>
      </View>

      {/* Main Order Content Row */}
      <View style={styles.orderCardMiddle}>
        {/* Left: Food Image Thumbnail */}
        <View style={styles.foodThumbnailWrap}>
          {thumbnailUri && !imageError ? (
            <Image
              source={{ uri: thumbnailUri }}
              style={styles.foodThumbnailImage}
              onError={() => setImageError(true)}
              resizeMode="cover"
              accessibilityLabel={`${order.items?.[0]?.name || "Dish"} photo`}
            />
          ) : (
            <View style={styles.foodThumbnailFallback}>
              <Icon name="package" size={24} color={COLORS.primary} />
            </View>
          )}
        </View>

        {/* Customer Column */}
        <View style={styles.customerBlock}>
          <Text style={styles.customerNameText} numberOfLines={1}>
            {order.customer?.name || order.customerName || "Customer"}
          </Text>
          <Text style={styles.customerPhoneText}>
            {order.customer?.phone || order.customerPhone || "—"}
          </Text>
          <Text style={styles.customerAddressText} numberOfLines={1}>
            {order.customer?.area || order.customer?.address || order.deliveryAddress || ""}
          </Text>
        </View>

        {/* Ordered Items Column */}
        <View style={styles.itemsBlock}>
          {displayItems.map((item, idx) => (
            <View
              key={`${item.id || item.dishId || item.productId || idx}-${idx}`}
              style={styles.dishItemRow}
            >
              <Text style={styles.dishQtyBadge}>{item.quantity}×</Text>
              <Text style={styles.dishNameText} numberOfLines={1}>
                {item.name}
              </Text>
            </View>
          ))}
          {remainingCount > 0 && (
            <Text style={styles.moreItemsText}>
              +{remainingCount} more item{remainingCount > 1 ? "s" : ""}
            </Text>
          )}
        </View>

        {/* Right Action Section: Price & View Details Button */}
        <View style={[styles.orderCardRightSection, isPhone && styles.orderCardRightSectionPhone]}>
          <View style={[styles.priceBlock, isPhone && styles.priceBlockPhone]}>
            <Text style={styles.priceTotalText}>{formatINR(order.pricing.total)}</Text>
            <Text style={styles.paymentStatusBadge}>
              {paymentText(order)}
              {isDeliveryFailed(order) ? " • Delivery failed" : ""}
            </Text>
          </View>

          <View
            style={{ flexDirection: "row", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}
          >
            {onOpenKot ? (
              <Button
                title="KOT"
                variant="secondary"
                size="sm"
                onPress={() => onOpenKot(order)}
                accessibilityLabel={`Open KOT for ${order.id}`}
              />
            ) : null}
            <Button
              title="View Details"
              variant="outline"
              size="sm"
              iconRight="chevron-right"
              onPress={() => onSelect(order)}
              style={styles.viewDetailsBtn}
              accessibilityLabel={`View details for ${order.id}`}
            />
          </View>
        </View>
      </View>
    </Card>
  );
}
