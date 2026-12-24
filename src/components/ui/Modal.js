import React, { useRef, useEffect } from "react";
import { Modal as RNModal, View, Text, Pressable, Animated, Platform } from "react-native";
import { COLORS } from "../../theme/colors";
import { useBreakpoint } from "../../theme/breakpoints";
import useVisualViewport from "../../hooks/useVisualViewport";
import Icon from "./Icon";
import Button from "./Button";
import { styles, SHADOWS } from "./Modal.styles";

export default function Modal({
  visible,
  onClose,
  title,
  subtitle,
  children,
  primaryActionTitle,
  onPrimaryAction,
  primaryActionVariant = "primary",
  primaryActionLoading = false,
  primaryActionDisabled = false,
  secondaryActionTitle = "Cancel",
  tertiaryActionTitle,
  onTertiaryAction,
  destructiveActionTitle,
  onDestructiveAction,
  destructiveActionLoading = false,
  destructiveActionDisabled = false,
  maxWidth = 480,
}) {
  const { isPhone } = useBreakpoint();
  // Follow the visible viewport so the keyboard never hides the header or the Save/Cancel footer.
  const viewport = useVisualViewport(visible);
  const scaleAnim = useRef(new Animated.Value(0.94)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      scaleAnim.setValue(0.94);
      fadeAnim.setValue(0);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 180,
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 90,
          useNativeDriver: Platform.OS !== "web",
        }),
      ]).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <RNModal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <View
        style={[
          styles.overlay,
          isPhone && styles.overlayPhone,
          viewport && {
            position: "absolute",
            left: 0,
            right: 0,
            top: viewport.offsetTop,
            height: viewport.height,
          },
        ]}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />
        <Animated.View
          style={[
            styles.dialog,
            isPhone && styles.dialogPhone,
            SHADOWS.lg,
            {
              maxWidth,
              opacity: fadeAnim,
              ...(Platform.OS === "web" ? {} : { transform: [{ scale: scaleAnim }] }),
            },
          ]}
        >
          <View style={styles.header}>
            <View style={styles.titleArea}>
              <Text style={styles.title}>{title}</Text>
              {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close dialog"
            >
              <Icon name="close" size={18} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.body}>{children}</View>

          {secondaryActionTitle ||
          primaryActionTitle ||
          tertiaryActionTitle ||
          destructiveActionTitle ? (
            <View style={[styles.footer, isPhone && styles.footerPhone]}>
              {destructiveActionTitle && onDestructiveAction ? (
                <View style={[styles.destructiveArea, isPhone && styles.footerGroupPhone]}>
                  <Button
                    title={destructiveActionTitle}
                    variant="danger"
                    size="md"
                    loading={destructiveActionLoading}
                    disabled={destructiveActionDisabled}
                    onPress={onDestructiveAction}
                    style={[styles.actionBtn, isPhone && styles.actionBtnPhone]}
                  />
                </View>
              ) : null}
              <View style={[styles.footerActionsRight, isPhone && styles.footerGroupPhone]}>
                {secondaryActionTitle ? (
                  <Button
                    title={secondaryActionTitle}
                    variant="secondary"
                    size="md"
                    onPress={onClose}
                    style={[styles.actionBtn, isPhone && styles.actionBtnPhone]}
                  />
                ) : null}
                {tertiaryActionTitle && onTertiaryAction ? (
                  <Button
                    title={tertiaryActionTitle}
                    variant="secondary"
                    size="md"
                    onPress={onTertiaryAction}
                    style={[styles.actionBtn, isPhone && styles.actionBtnPhone]}
                  />
                ) : null}
                {primaryActionTitle && onPrimaryAction ? (
                  <Button
                    title={primaryActionTitle}
                    variant={primaryActionVariant}
                    size="md"
                    loading={primaryActionLoading}
                    disabled={primaryActionDisabled}
                    onPress={onPrimaryAction}
                    style={[styles.actionBtn, isPhone && styles.actionBtnPhone]}
                  />
                ) : null}
              </View>
            </View>
          ) : null}
        </Animated.View>
      </View>
    </RNModal>
  );
}
