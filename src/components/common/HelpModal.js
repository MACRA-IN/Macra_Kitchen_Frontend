import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
} from "react-native";
import { COLORS } from "../../theme/colors";
import Icon from "./Icon";
import Badge from "./Badge";

export default function HelpModal({ visible, onClose, onSelectModule }) {
  const [activeTab, setActiveTab] = useState("guide"); // "guide" | "contacts" | "shortcuts" | "diagnostics"

  const guides = [
    {
      title: "Dynamic Kitchen Scoping & Staff Reassignment",
      desc: "Chefs, Kitchen Managers, and Inventory Staff only see data for their currently assigned dark store. When a Super Admin reassigns a staff member (e.g., from Gachibowli to HiTech City), their session updates live and re-scopes inventory, orders, and checklists immediately.",
      icon: "store",
      color: "#2563EB",
      moduleId: "kitchens",
    },
    {
      title: "Batch Preparation & Automatic BOM Deduction",
      desc: "When preparing recipes or sub-recipes in Prepared Components, the system automatically deducts proportional raw ingredients from the active kitchen's stock based on the standard Bill of Materials (BOM).",
      icon: "layers",
      color: "#059669",
      moduleId: "prepared-components",
    },
    {
      title: "HACCP Food Safety Checklists & Audits",
      desc: "Daily Opening, Mid-Shift, and Closing hygiene checklists must be submitted with digital timestamps. Temperature alerts and failed hygiene checks automatically generate critical kitchen tickets.",
      icon: "check-square",
      color: "#D97706",
      moduleId: "sops-checklists",
    },
    {
      title: "Kitchen Issues & Equipment Escalation",
      desc: "Report equipment breakdowns, temperature excursions, or ingredient quality failures directly. Supervisors receive real-time notifications and tickets remain tracked until resolved.",
      icon: "alert-triangle",
      color: "#DC2626",
      moduleId: "kitchen-issues",
    },
  ];

  const shortcuts = [
    { key: "Shift + D", action: "Jump to Executive Dashboard" },
    { key: "Shift + I", action: "Open Inventory Stock Overview" },
    { key: "Shift + S", action: "Open Stock Operations (Inward/Wastage/Audit)" },
    { key: "Shift + P", action: "Open Purchase Orders & Receiving" },
    { key: "Shift + K", action: "Open Kitchen Issues & Equipment Alerts" },
    { key: "Shift + C", action: "Open HACCP Checklists & Audit Logs" },
    { key: "Esc", action: "Close active modal dialog" },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={styles.headerTitleRow}>
              <View style={styles.headerIconWrap}>
                <Icon name="help-circle" size={20} color="#059669" />
              </View>
              <View>
                <Text style={styles.modalTitle}>Kitchen Operations Help & Support</Text>
                <Text style={styles.modalSubtitle}>
                  Operational protocols, emergency contacts & workstation shortcuts
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close help modal"
            >
              <Icon name="close" size={20} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* Navigation Tabs */}
          <View style={styles.tabNavRow}>
            <TouchableOpacity
              style={[styles.tabBtn, activeTab === "guide" && styles.tabBtnActive]}
              onPress={() => setActiveTab("guide")}
            >
              <Icon
                name="book-open"
                size={16}
                color={activeTab === "guide" ? COLORS.primary : "#64748B"}
              />
              <Text
                style={[
                  styles.tabBtnText,
                  activeTab === "guide" && styles.tabBtnTextActive,
                ]}
              >
                Operations Guide
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.tabBtn,
                activeTab === "contacts" && styles.tabBtnActive,
              ]}
              onPress={() => setActiveTab("contacts")}
            >
              <Icon
                name="phone"
                size={16}
                color={activeTab === "contacts" ? COLORS.primary : "#64748B"}
              />
              <Text
                style={[
                  styles.tabBtnText,
                  activeTab === "contacts" && styles.tabBtnTextActive,
                ]}
              >
                Emergency Contacts
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.tabBtn,
                activeTab === "shortcuts" && styles.tabBtnActive,
              ]}
              onPress={() => setActiveTab("shortcuts")}
            >
              <Icon
                name="grid"
                size={16}
                color={activeTab === "shortcuts" ? COLORS.primary : "#64748B"}
              />
              <Text
                style={[
                  styles.tabBtnText,
                  activeTab === "shortcuts" && styles.tabBtnTextActive,
                ]}
              >
                Shortcuts
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.tabBtn,
                activeTab === "diagnostics" && styles.tabBtnActive,
              ]}
              onPress={() => setActiveTab("diagnostics")}
            >
              <Icon
                name="activity"
                size={16}
                color={activeTab === "diagnostics" ? COLORS.primary : "#64748B"}
              />
              <Text
                style={[
                  styles.tabBtnText,
                  activeTab === "diagnostics" && styles.tabBtnTextActive,
                ]}
              >
                Diagnostics
              </Text>
            </TouchableOpacity>
          </View>

          {/* Content Scroll View */}
          <ScrollView
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
          >
            {/* 1. OPERATIONS GUIDE TAB */}
            {activeTab === "guide" && (
              <View style={styles.tabSection}>
                <Text style={styles.sectionHeading}>Standard Operating Procedures</Text>
                <Text style={styles.sectionSub}>
                  Core operational principles powering Macra Kitchen dark store terminals.
                </Text>

                <View style={styles.guideList}>
                  {guides.map((g, idx) => (
                    <View key={idx} style={styles.guideCard}>
                      <View
                        style={[
                          styles.guideIconWrap,
                          { backgroundColor: `${g.color}15` },
                        ]}
                      >
                        <Icon name={g.icon} size={20} color={g.color} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.guideTitle}>{g.title}</Text>
                        <Text style={styles.guideDesc}>{g.desc}</Text>
                        {onSelectModule ? (
                          <TouchableOpacity
                            style={styles.guideLink}
                            onPress={() => {
                              onClose();
                              onSelectModule(g.moduleId);
                            }}
                          >
                            <Text style={styles.guideLinkText}>
                              Open module →
                            </Text>
                          </TouchableOpacity>
                        ) : null}
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* 2. EMERGENCY CONTACTS TAB */}
            {activeTab === "contacts" && (
              <View style={styles.tabSection}>
                <Text style={styles.sectionHeading}>24/7 Kitchen Escalation Hotlines</Text>
                <Text style={styles.sectionSub}>
                  Use for urgent facility outages, cold-chain temperature violations, or POS/IT failure.
                </Text>

                <View style={styles.contactList}>
                  <View style={styles.contactCard}>
                    <View style={styles.contactHeader}>
                      <View style={styles.contactIconWrap}>
                        <Icon name="phone" size={18} color="#2563EB" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.contactTitle}>
                          Central Kitchen Operations Dispatch
                        </Text>
                        <Text style={styles.contactMeta}>
                          Direct Line for dark store inventory emergencies
                        </Text>
                      </View>
                      <Badge variant="primary" size="sm">24/7 Live</Badge>
                    </View>
                    <Text style={styles.contactValue}>+91 98765 43210</Text>
                  </View>

                  <View style={styles.contactCard}>
                    <View style={styles.contactHeader}>
                      <View style={styles.contactIconWrap}>
                        <Icon name="shield" size={18} color="#059669" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.contactTitle}>
                          Food Safety & HACCP Compliance Officer
                        </Text>
                        <Text style={styles.contactMeta}>
                          Health department audit & hygiene protocol escalation
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.contactValue}>haccp@macrakitchen.com</Text>
                  </View>

                  <View style={styles.contactCard}>
                    <View style={styles.contactHeader}>
                      <View style={styles.contactIconWrap}>
                        <Icon name="settings" size={18} color="#D97706" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.contactTitle}>
                          IT & Cloud Infrastructure Helpdesk
                        </Text>
                        <Text style={styles.contactMeta}>
                          Kitchen terminal connectivity, thermal printer, or sensor issues
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.contactValue}>tech-support@macrakitchen.com</Text>
                  </View>
                </View>
              </View>
            )}

            {/* 3. SHORTCUTS TAB */}
            {activeTab === "shortcuts" && (
              <View style={styles.tabSection}>
                <Text style={styles.sectionHeading}>Keyboard Shortcuts</Text>
                <Text style={styles.sectionSub}>
                  Rapid workstation navigation shortcuts for kitchen station managers.
                </Text>

                <View style={styles.shortcutTable}>
                  {shortcuts.map((sc, i) => (
                    <View key={i} style={styles.shortcutRow}>
                      <View style={styles.keyBadge}>
                        <Text style={styles.keyText}>{sc.key}</Text>
                      </View>
                      <Text style={styles.actionText}>{sc.action}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* 4. DIAGNOSTICS TAB */}
            {activeTab === "diagnostics" && (
              <View style={styles.tabSection}>
                <Text style={styles.sectionHeading}>System Diagnostics & Telemetry</Text>

                <View style={styles.diagCard}>
                  <View style={styles.diagRow}>
                    <Text style={styles.diagKey}>Backend Services</Text>
                    <View style={styles.statusIndicator}>
                      <View style={styles.greenDot} />
                      <Text style={styles.statusTextGreen}>Operational</Text>
                    </View>
                  </View>

                  <View style={styles.diagRow}>
                    <Text style={styles.diagKey}>Database Scoping Engine</Text>
                    <Text style={styles.diagVal}>PostgreSQL • RBAC Active</Text>
                  </View>

                  <View style={styles.diagRow}>
                    <Text style={styles.diagKey}>Application Version</Text>
                    <Text style={styles.diagVal}>v2.4.0 (Enterprise Console)</Text>
                  </View>

                  <View style={styles.diagRow}>
                    <Text style={styles.diagKey}>Telemetry Sync Interval</Text>
                    <Text style={styles.diagVal}>30 seconds (Live Polling)</Text>
                  </View>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Footer */}
          <View style={styles.modalFooter}>
            <Text style={styles.footerNote}>
              Macra Kitchen Enterprise • Multi-Branch dark store management
            </Text>
            <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
              <Text style={styles.doneBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalContainer: {
    width: "100%",
    maxWidth: 620,
    maxHeight: "90%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.15,
    shadowRadius: 32,
    elevation: 8,
    overflow: "hidden",
    flexDirection: "column",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#ECFDF5",
    justifyContent: "center",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  modalSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  closeBtn: {
    padding: 8,
    borderRadius: 8,
  },
  tabNavRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 16,
    gap: 8,
    flexWrap: "wrap",
  },
  tabBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabBtnActive: {
    borderBottomColor: COLORS.primary,
    backgroundColor: "#FFFFFF",
  },
  tabBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
  },
  tabBtnTextActive: {
    color: COLORS.primary,
  },
  contentContainer: {
    padding: 24,
  },
  tabSection: {
    gap: 16,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0F172A",
  },
  sectionSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: -4,
  },
  guideList: {
    gap: 12,
  },
  guideCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 16,
  },
  guideIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 2,
  },
  guideTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 4,
  },
  guideDesc: {
    fontSize: 12,
    color: "#475569",
    lineHeight: 18,
  },
  guideLink: {
    marginTop: 8,
    alignSelf: "flex-start",
  },
  guideLinkText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.primary,
  },
  contactList: {
    gap: 12,
  },
  contactCard: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  contactHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  contactIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },
  contactTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F172A",
  },
  contactMeta: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  contactValue: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.primary,
    marginTop: 2,
    marginLeft: 48,
  },
  shortcutTable: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    overflow: "hidden",
  },
  shortcutRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    gap: 16,
  },
  keyBadge: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    minWidth: 70,
    alignItems: "center",
  },
  keyText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
    fontFamily: "monospace",
  },
  actionText: {
    fontSize: 13,
    color: "#334155",
    fontWeight: "500",
  },
  diagCard: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  diagRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  diagKey: {
    fontSize: 12,
    color: "#64748B",
  },
  diagVal: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0F172A",
  },
  statusIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#16A34A",
  },
  statusTextGreen: {
    fontSize: 12,
    fontWeight: "600",
    color: "#16A34A",
  },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
  },
  footerNote: {
    fontSize: 11,
    color: "#94A3B8",
  },
  doneBtn: {
    backgroundColor: "#0F172A",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 6,
  },
  doneBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
});
