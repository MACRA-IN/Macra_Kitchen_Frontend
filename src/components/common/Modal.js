import React from "react";
import {
  Modal as RNModal,
  View,
  Text,
  StyleSheet,
  Pressable,
} from "react-native";
import { COLORS, SHADOWS } from "../../theme/colors";
import { TYPOGRAPHY } from "../../theme/typography";
import Icon from "./Icon";
import Button from "./Button";

export default function Modal({
  visible,
  onClose,
  title,
  subtitle,
  children,
  primaryActionTitle,
  onPrimaryAction,
  secondaryActionTitle = "Cancel",
  maxWidth = 480,
}) {
  if (!visible) return null;

  return (
    <RNModal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.dialog, SHADOWS.lg, { maxWidth }]}>
          <View style={styles.header}>
            <View style={styles.titleArea}>
              <Text style={styles.title}>{title}</Text>
              {subtitle ? (
                <Text style={styles.subtitle}>{subtitle}</Text>
              ) : null}
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close dialog"
            >
              <Icon name="close" size={16} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.body}>{children}</View>

          <View style={styles.footer}>
            <Button
              title={secondaryActionTitle}
              variant="secondary"
              size="md"
              onPress={onClose}
              style={styles.actionBtn}
            />
            {primaryActionTitle && onPrimaryAction ? (
              <Button
                title={primaryActionTitle}
                variant="primary"
                size="md"
                onPress={onPrimaryAction}
                style={styles.actionBtn}
              />
            ) : null}
          </View>
        </View>
      </View>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  dialog: {
    width: "100%",
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  titleArea: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    ...TYPOGRAPHY.sectionTitle,
    fontSize: 15,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
    color: COLORS.textSecondary,
  },
  closeBtn: {
    padding: 4,
    borderRadius: 4,
  },
  body: {
    padding: 18,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: COLORS.surfaceSubtle,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  actionBtn: {
    minWidth: 84,
  },
});
