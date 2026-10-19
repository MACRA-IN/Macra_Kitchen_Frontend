import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { COLORS, SHADOWS } from "../theme/colors";
import { TYPOGRAPHY } from "../theme/typography";
import Icon from "../components/common/Icon";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import Card from "../components/common/Card";

export default function PlaceholderScreen({ module, onBackToDashboard }) {
  if (!module) return null;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={[styles.heroCard, SHADOWS.sm]}>
        <View style={styles.iconCircle}>
          <Icon name={module.icon} size={28} color={COLORS.primary} strokeWidth={2} />
        </View>

        <Badge variant="primary" size="md" style={styles.statusBadge}>
          Planned Phase 2 · In Development
        </Badge>

        <Text style={styles.title}>{module.title}</Text>
        <Text style={styles.category}>{module.category} Module</Text>

        <Text style={styles.description}>{module.description}</Text>

        <View style={styles.buttonRow}>
          <Button
            title="Return to Dashboard"
            variant="primary"
            size="md"
            iconLeft="grid"
            onPress={onBackToDashboard}
            style={styles.backBtn}
          />
        </View>
      </View>

      {/* Backend Integration Details */}
      <Card
        title="Architecture & Planned Integration"
        subtitle="Associated backend database entities and workflows"
      >
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Target Backend Models:</Text>
          <Text style={styles.infoValue}>
            {module.backendEntity || "Prisma Relational Schema"}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>State in Prototype:</Text>
          <Text style={styles.infoValue}>
            Mock / Placeholder (No active API connection yet)
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Authentication Scope:</Text>
          <Text style={styles.infoValue}>
            Role-gated (Kitchen Staff, Chef, Manager)
          </Text>
        </View>

        <View style={styles.noticeBox}>
          <Icon name="info" size={16} color={COLORS.infoText} />
          <Text style={styles.noticeText}>
            This module is reserved for Phase 2 development. To preserve system
            stability, mock data is only wired into the Dashboard Overview.
          </Text>
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    padding: 20,
    maxWidth: 800,
    width: "100%",
    alignSelf: "center",
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    padding: 28,
    alignItems: "center",
    textAlign: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  statusBadge: {
    marginBottom: 10,
  },
  title: {
    ...TYPOGRAPHY.pageTitle,
    textAlign: "center",
  },
  category: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginTop: 2,
    marginBottom: 10,
  },
  description: {
    ...TYPOGRAPHY.bodySecondary,
    textAlign: "center",
    maxWidth: 480,
    lineHeight: 20,
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
  },
  backBtn: {
    minWidth: 160,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  infoLabel: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 13,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  infoValue: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 13,
    color: COLORS.textPrimary,
    fontWeight: "500",
    maxWidth: "60%",
    textAlign: "right",
  },
  noticeBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.infoBg,
    borderRadius: 6,
    padding: 10,
    marginTop: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.infoBorder,
  },
  noticeText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: COLORS.infoText,
    flex: 1,
    lineHeight: 16,
  },
});
