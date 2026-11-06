import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
  useWindowDimensions,
  Platform,
} from "react-native";
import { COLORS } from "../theme/colors";
import { TYPOGRAPHY } from "../theme/typography";
import Icon from "../components/common/Icon";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Modal from "../components/common/Modal";
import EmptyState from "../components/common/EmptyState";
import LoadingState from "../components/common/LoadingState";
import { fetchIssues, reportIssue, updateIssue } from "../services/kitchen-issues.service";
import { fetchStores } from "../services/stores.service";
import { fetchItems as fetchInventoryItems } from "../services/inventory.service";
import { getCurrentStaff } from "../services/api-client";

const ISSUE_TYPES = [
  { label: "All Types", value: "ALL" },
  { label: "Shortage", value: "SHORTAGE" },
  { label: "Quality", value: "QUALITY" },
  { label: "Substitution", value: "SUBSTITUTION" },
  { label: "Equipment", value: "EQUIPMENT" },
  { label: "Other", value: "OTHER" },
];

const STATUS_OPTIONS = [
  { label: "All Statuses", value: "ALL" },
  { label: "Open", value: "OPEN" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Resolved", value: "RESOLVED" },
];

export default function KitchenIssuesScreen({ selectedStore, onSelectStore, onNavigateModule }) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 992;

  // Data states
  const [loading, setLoading] = useState(true);
  const [issues, setIssues] = useState([]);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");

  // Metadata for dropdowns
  const [stores, setStores] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);

  // Report Issue Modal
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reportForm, setReportForm] = useState({
    storeId: "",
    itemId: "",
    issueType: "SHORTAGE",
    description: "",
  });
  const [formError, setFormError] = useState(null);

  // Issue Details / Resolution Modal
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [resolutionStatus, setResolutionStatus] = useState("RESOLVED");
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [resolving, setResolving] = useState(false);
  const [resolveError, setResolveError] = useState(null);

  // Helper to extract storeId whether selectedStore is a string, object, or 'ALL'
  const getStoreId = (st) => {
    if (!st || st === "ALL") return null;
    if (typeof st === "object" && st.id) return String(st.id);
    return String(st);
  };

  // Load stores & items metadata once
  useEffect(() => {
    async function loadMeta() {
      try {
        const [storesList, itemsList] = await Promise.all([
          fetchStores().catch(() => []),
          fetchInventoryItems().catch(() => []),
        ]);
        setStores(storesList);
        setInventoryItems(itemsList);
        const initialStore =
          getStoreId(selectedStore) || (storesList.length > 0 ? String(storesList[0].id) : "");
        if (initialStore && !reportForm.storeId) {
          setReportForm((prev) => ({ ...prev, storeId: initialStore }));
        }
      } catch (e) {
        console.warn("Failed to load metadata:", e);
      }
    }
    loadMeta();
  }, [selectedStore]);

  // Load issues from backend
  const loadIssues = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const storeIdParam = getStoreId(selectedStore);
      const data = await fetchIssues({
        status: statusFilter,
        storeId: storeIdParam,
        issueType: typeFilter,
      });
      setIssues(data);
    } catch (err) {
      console.error("Error loading kitchen issues:", err);
      setError(err?.message || "Failed to load kitchen issues from database.");
    } finally {
      setLoading(false);
    }
  }, [selectedStore, statusFilter, typeFilter]);

  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  // Client-side search filtering on loaded records
  const filteredIssues = issues.filter((issue) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const code = (issue.issueCode || "").toLowerCase();
    const desc = (issue.description || "").toLowerCase();
    const storeName = (issue.store?.storeName || "").toLowerCase();
    const itemName = (issue.item?.itemName || "").toLowerCase();
    const reporter = (issue.reportedBy?.name || "").toLowerCase();
    return (
      code.includes(q) ||
      desc.includes(q) ||
      storeName.includes(q) ||
      itemName.includes(q) ||
      reporter.includes(q)
    );
  });

  // Calculate metrics
  const totalCount = issues.length;
  const openCount = issues.filter((i) => i.resolutionStatus === "OPEN").length;
  const inProgressCount = issues.filter((i) => i.resolutionStatus === "IN_PROGRESS").length;
  const resolvedCount = issues.filter((i) => i.resolutionStatus === "RESOLVED").length;

  // Handle Report Issue Submission
  const handleReportSubmit = async () => {
    if (!reportForm.storeId) {
      setFormError("Please select a kitchen store.");
      return;
    }
    if (!reportForm.description.trim()) {
      setFormError("Please describe the issue or bottleneck.");
      return;
    }

    try {
      setSubmitting(true);
      setFormError(null);
      const currentStaff = getCurrentStaff();
      const staffId = currentStaff?.id ? String(currentStaff.id) : "1";

      await reportIssue({
        storeId: reportForm.storeId,
        itemId: reportForm.itemId ? reportForm.itemId : undefined,
        reportedByStaffId: staffId,
        issueType: reportForm.issueType,
        description: reportForm.description.trim(),
      });
      setReportModalOpen(false);
      const defaultStore = getStoreId(selectedStore) || (stores[0]?.id ? String(stores[0].id) : "");
      setReportForm({
        storeId: defaultStore,
        itemId: "",
        issueType: "SHORTAGE",
        description: "",
      });
      await loadIssues();
    } catch (err) {
      console.error("Failed to report issue:", err);
      setFormError(err?.message || "Failed to submit kitchen issue.");
    } finally {
      setSubmitting(false);
    }
  };

  // Open Details Modal
  const handleOpenDetails = (issue) => {
    setSelectedIssue(issue);
    setResolutionStatus(issue.resolutionStatus || "RESOLVED");
    setResolutionNotes(issue.resolutionNotes || "");
    setResolveError(null);
    setDetailsModalOpen(true);
  };

  // Handle Resolution Update
  const handleResolutionSubmit = async () => {
    if (!selectedIssue) return;
    try {
      setResolving(true);
      setResolveError(null);
      const currentStaff = getCurrentStaff();
      const staffId = currentStaff?.id ? String(currentStaff.id) : "1";

      await updateIssue(selectedIssue.id, {
        resolutionStatus,
        resolutionNotes: resolutionNotes.trim() || undefined,
        resolvedByStaffId: staffId,
      });
      setDetailsModalOpen(false);
      setSelectedIssue(null);
      await loadIssues();
    } catch (err) {
      console.error("Failed to update issue status:", err);
      setResolveError(err?.message || "Failed to update issue status.");
    } finally {
      setResolving(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "OPEN":
        return <Badge variant="warning" label="Open" />;
      case "IN_PROGRESS":
        return <Badge variant="primary" label="In Progress" />;
      case "RESOLVED":
        return <Badge variant="success" label="Resolved" />;
      default:
        return <Badge variant="default" label={status || "Unknown"} />;
    }
  };

  const getTypeBadge = (type) => {
    switch (type) {
      case "SHORTAGE":
        return <Badge variant="critical" label="Shortage" />;
      case "QUALITY":
        return <Badge variant="warning" label="Quality" />;
      case "EQUIPMENT":
        return <Badge variant="danger" label="Equipment" />;
      case "SUBSTITUTION":
        return <Badge variant="primary" label="Substitution" />;
      default:
        return <Badge variant="default" label={type || "Other"} />;
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>Kitchen Issues & Incident Management</Text>
          <Text style={styles.subtitle}>
            Log operational bottlenecks, ingredient shortages, equipment failures, and supervisor
            resolutions.
          </Text>
        </View>
        <View style={styles.headerRight}>
          <Button
            title="Report Kitchen Issue"
            icon="alert-triangle"
            variant="primary"
            onPress={() => {
              setFormError(null);
              setReportModalOpen(true);
            }}
          />
        </View>
      </View>

      {/* Active Store Indicator */}
      {selectedStore && (
        <View style={styles.storeFilterBanner}>
          <Icon name="map-pin" size={16} color={COLORS.primary} />
          <Text style={styles.storeFilterText}>
            Filtering by Kitchen:{" "}
            <Text style={styles.storeFilterBold}>{selectedStore.storeName}</Text>
          </Text>
          <Pressable
            onPress={() => onSelectStore && onSelectStore(null)}
            style={styles.clearStoreButton}
          >
            <Text style={styles.clearStoreText}>Show All Stores</Text>
          </Pressable>
        </View>
      )}

      {/* Metrics Row */}
      <View style={styles.metricsGrid}>
        <Card style={styles.metricCard}>
          <View style={styles.metricHeader}>
            <Text style={styles.metricLabel}>Total Issues</Text>
            <View style={[styles.metricIconWrap, { backgroundColor: COLORS.primaryLight }]}>
              <Icon name="alert-circle" size={18} color={COLORS.primary} />
            </View>
          </View>
          <Text style={styles.metricValue}>{totalCount}</Text>
          <Text style={styles.metricSub}>Recorded incident logs</Text>
        </Card>

        <Card style={styles.metricCard}>
          <View style={styles.metricHeader}>
            <Text style={styles.metricLabel}>Open Bottlenecks</Text>
            <View style={[styles.metricIconWrap, { backgroundColor: COLORS.warningBg }]}>
              <Icon name="clock" size={18} color={COLORS.warning} />
            </View>
          </View>
          <Text style={[styles.metricValue, { color: COLORS.warning }]}>{openCount}</Text>
          <Text style={styles.metricSub}>Awaiting kitchen supervisor action</Text>
        </Card>

        <Card style={styles.metricCard}>
          <View style={styles.metricHeader}>
            <Text style={styles.metricLabel}>In Progress</Text>
            <View style={[styles.metricIconWrap, { backgroundColor: COLORS.primarySoft }]}>
              <Icon name="loader" size={18} color={COLORS.primaryHover} />
            </View>
          </View>
          <Text style={[styles.metricValue, { color: COLORS.primaryHover }]}>
            {inProgressCount}
          </Text>
          <Text style={styles.metricSub}>Currently being addressed</Text>
        </Card>

        <Card style={styles.metricCard}>
          <View style={styles.metricHeader}>
            <Text style={styles.metricLabel}>Resolved</Text>
            <View style={[styles.metricIconWrap, { backgroundColor: COLORS.successBg }]}>
              <Icon name="check-circle" size={18} color={COLORS.success} />
            </View>
          </View>
          <Text style={[styles.metricValue, { color: COLORS.success }]}>{resolvedCount}</Text>
          <Text style={styles.metricSub}>Successfully closed & rectified</Text>
        </Card>
      </View>

      {/* Filter and Search Bar */}
      <Card style={styles.filterCard}>
        <View style={styles.filterRow}>
          <View style={styles.searchInputWrap}>
            <Icon name="search" size={18} color={COLORS.textMuted} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by issue code, item, description, or reporter..."
              placeholderTextColor={COLORS.textMuted}
              value={search}
              onChangeText={setSearch}
            />
            {search ? (
              <Pressable onPress={() => setSearch("")} style={styles.clearSearchBtn}>
                <Icon name="x" size={14} color={COLORS.textMuted} />
              </Pressable>
            ) : null}
          </View>

          {/* Status Tabs */}
          <View style={styles.filterGroup}>
            <Text style={styles.filterLabel}>Status:</Text>
            <View style={styles.chipRow}>
              {STATUS_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.value}
                  style={[styles.filterChip, statusFilter === opt.value && styles.filterChipActive]}
                  onPress={() => setStatusFilter(opt.value)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      statusFilter === opt.value && styles.filterChipTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Type Filter */}
          <View style={styles.filterGroup}>
            <Text style={styles.filterLabel}>Type:</Text>
            <View style={styles.chipRow}>
              {ISSUE_TYPES.map((opt) => (
                <Pressable
                  key={opt.value}
                  style={[styles.filterChip, typeFilter === opt.value && styles.filterChipActive]}
                  onPress={() => setTypeFilter(opt.value)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      typeFilter === opt.value && styles.filterChipTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Card>

      {/* Main Issue Directory Content */}
      {loading ? (
        <LoadingState message="Loading kitchen issues from database..." />
      ) : error ? (
        <Card style={styles.errorCard}>
          <Icon name="alert-triangle" size={32} color={COLORS.critical} />
          <Text style={styles.errorTitle}>Error Loading Issues</Text>
          <Text style={styles.errorText}>{error}</Text>
          <Button title="Retry" variant="outline" onPress={loadIssues} style={{ marginTop: 12 }} />
        </Card>
      ) : filteredIssues.length === 0 ? (
        <Card style={styles.emptyCard}>
          <EmptyState
            icon="alert-circle"
            title={issues.length === 0 ? "No Kitchen Issues Reported" : "No Matching Issues Found"}
            description={
              issues.length === 0
                ? "There are currently zero incident reports in the database for the selected criteria."
                : "Try clearing your search query or adjusting status and type filter pills."
            }
            actionLabel={issues.length === 0 ? "Report First Issue" : "Clear Filters"}
            onAction={
              issues.length === 0
                ? () => {
                    setFormError(null);
                    setReportModalOpen(true);
                  }
                : () => {
                    setSearch("");
                    setStatusFilter("ALL");
                    setTypeFilter("ALL");
                  }
            }
          />
        </Card>
      ) : (
        <Card style={styles.tableCard}>
          {/* Table Header */}
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.tableColHeader, { flex: 1.2 }]}>Issue Code</Text>
            <Text style={[styles.tableColHeader, { flex: 1.2 }]}>Type</Text>
            <Text style={[styles.tableColHeader, { flex: 1.5 }]}>Kitchen / Store</Text>
            <Text style={[styles.tableColHeader, { flex: 3 }]}>Description</Text>
            <Text style={[styles.tableColHeader, { flex: 1.8 }]}>Item / Resource</Text>
            <Text style={[styles.tableColHeader, { flex: 1.5 }]}>Reported By</Text>
            <Text style={[styles.tableColHeader, { flex: 1.2 }]}>Status</Text>
            <Text style={[styles.tableColHeader, { flex: 1.2, textAlign: "right" }]}>Actions</Text>
          </View>

          {/* Table Rows */}
          {filteredIssues.map((issue, idx) => {
            const reportedDate = issue.reportedAt
              ? new Date(issue.reportedAt).toLocaleDateString("en-IN", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "—";

            return (
              <View
                key={String(issue.id)}
                style={[styles.tableRow, idx % 2 === 1 && styles.tableRowEven]}
              >
                <View style={[styles.tableCell, { flex: 1.2 }]}>
                  <Text style={styles.issueCodeText}>{issue.issueCode || `KI#${issue.id}`}</Text>
                  <Text style={styles.reportedDateSub}>{reportedDate}</Text>
                </View>

                <View style={[styles.tableCell, { flex: 1.2 }]}>
                  {getTypeBadge(issue.issueType)}
                </View>

                <View style={[styles.tableCell, { flex: 1.5 }]}>
                  <Text style={styles.storeText} numberOfLines={1}>
                    {issue.store?.storeName || `Store #${issue.storeId}`}
                  </Text>
                </View>

                <View style={[styles.tableCell, { flex: 3 }]}>
                  <Text style={styles.descriptionText} numberOfLines={2}>
                    {issue.description}
                  </Text>
                </View>

                <View style={[styles.tableCell, { flex: 1.8 }]}>
                  {issue.item ? (
                    <View>
                      <Text style={styles.itemNameText} numberOfLines={1}>
                        {issue.item.itemName}
                      </Text>
                      <Text style={styles.itemCodeText}>{issue.item.itemCode}</Text>
                    </View>
                  ) : (
                    <Text style={styles.mutedText}>General / None</Text>
                  )}
                </View>

                <View style={[styles.tableCell, { flex: 1.5 }]}>
                  <Text style={styles.reporterNameText} numberOfLines={1}>
                    {issue.reportedBy?.name || `Staff #${issue.reportedByStaffId}`}
                  </Text>
                  {issue.reportedBy?.role && (
                    <Text style={styles.reporterRoleText}>{issue.reportedBy.role}</Text>
                  )}
                </View>

                <View style={[styles.tableCell, { flex: 1.2 }]}>
                  {getStatusBadge(issue.resolutionStatus)}
                </View>

                <View style={[styles.tableCell, { flex: 1.2, alignItems: "flex-end" }]}>
                  <Button
                    title={issue.resolutionStatus === "RESOLVED" ? "View" : "Resolve"}
                    variant={issue.resolutionStatus === "RESOLVED" ? "outline" : "primary"}
                    size="small"
                    onPress={() => handleOpenDetails(issue)}
                  />
                </View>
              </View>
            );
          })}
        </Card>
      )}

      {/* ================= REPORT ISSUE MODAL ================= */}
      <Modal
        visible={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Report Kitchen Issue or Bottleneck"
      >
        <ScrollView style={styles.modalScroll}>
          {formError && (
            <View style={styles.formErrorBanner}>
              <Icon name="alert-circle" size={16} color={COLORS.critical} />
              <Text style={styles.formErrorText}>{formError}</Text>
            </View>
          )}

          {/* Kitchen Store Selection */}
          <Text style={styles.formLabel}>Kitchen / Store *</Text>
          <View style={styles.selectWrap}>
            {stores.map((s) => (
              <Pressable
                key={String(s.id)}
                style={[
                  styles.selectChip,
                  reportForm.storeId === String(s.id) && styles.selectChipActive,
                ]}
                onPress={() => setReportForm((p) => ({ ...p, storeId: String(s.id) }))}
              >
                <Text
                  style={[
                    styles.selectChipText,
                    reportForm.storeId === String(s.id) && styles.selectChipTextActive,
                  ]}
                >
                  {s.storeName}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Issue Type */}
          <Text style={styles.formLabel}>Issue Category *</Text>
          <View style={styles.selectWrap}>
            {ISSUE_TYPES.filter((t) => t.value !== "ALL").map((t) => (
              <Pressable
                key={t.value}
                style={[
                  styles.selectChip,
                  reportForm.issueType === t.value && styles.selectChipActive,
                ]}
                onPress={() => setReportForm((p) => ({ ...p, issueType: t.value }))}
              >
                <Text
                  style={[
                    styles.selectChipText,
                    reportForm.issueType === t.value && styles.selectChipTextActive,
                  ]}
                >
                  {t.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Related Item (Optional) */}
          <Text style={styles.formLabel}>Related Inventory Item (Optional)</Text>
          <View style={styles.selectWrap}>
            <Pressable
              style={[styles.selectChip, !reportForm.itemId && styles.selectChipActive]}
              onPress={() => setReportForm((p) => ({ ...p, itemId: "" }))}
            >
              <Text
                style={[styles.selectChipText, !reportForm.itemId && styles.selectChipTextActive]}
              >
                None / Not Item-Specific
              </Text>
            </Pressable>
            {inventoryItems.map((item) => (
              <Pressable
                key={String(item.id)}
                style={[
                  styles.selectChip,
                  reportForm.itemId === String(item.id) && styles.selectChipActive,
                ]}
                onPress={() => setReportForm((p) => ({ ...p, itemId: String(item.id) }))}
              >
                <Text
                  style={[
                    styles.selectChipText,
                    reportForm.itemId === String(item.id) && styles.selectChipTextActive,
                  ]}
                >
                  {item.itemName} ({item.itemCode})
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Description */}
          <Text style={styles.formLabel}>Issue Description & Details *</Text>
          <TextInput
            style={styles.textArea}
            multiline
            numberOfLines={4}
            placeholder="Explain the incident, root cause, missing inventory quantity, or broken appliance..."
            placeholderTextColor={COLORS.textMuted}
            value={reportForm.description}
            onChangeText={(txt) => setReportForm((p) => ({ ...p, description: txt }))}
          />

          <View style={styles.modalFooter}>
            <Button
              title="Cancel"
              variant="outline"
              onPress={() => setReportModalOpen(false)}
              disabled={submitting}
            />
            <Button
              title={submitting ? "Submitting..." : "Submit Incident Report"}
              variant="primary"
              onPress={handleReportSubmit}
              disabled={submitting}
            />
          </View>
        </ScrollView>
      </Modal>

      {/* ================= ISSUE DETAILS / RESOLUTION MODAL ================= */}
      <Modal
        visible={detailsModalOpen}
        onClose={() => setDetailsModalOpen(false)}
        title={
          selectedIssue
            ? `Incident Audit: ${selectedIssue.issueCode || `KI#${selectedIssue.id}`}`
            : "Issue Details"
        }
      >
        {selectedIssue && (
          <ScrollView style={styles.modalScroll}>
            {resolveError && (
              <View style={styles.formErrorBanner}>
                <Icon name="alert-circle" size={16} color={COLORS.critical} />
                <Text style={styles.formErrorText}>{resolveError}</Text>
              </View>
            )}

            <View style={styles.auditCard}>
              <View style={styles.auditRow}>
                <Text style={styles.auditKey}>Category:</Text>
                <Text style={styles.auditVal}>{getTypeBadge(selectedIssue.issueType)}</Text>
              </View>
              <View style={styles.auditRow}>
                <Text style={styles.auditKey}>Store / Kitchen:</Text>
                <Text style={styles.auditVal}>
                  {selectedIssue.store?.storeName || `Store #${selectedIssue.storeId}`}
                </Text>
              </View>
              <View style={styles.auditRow}>
                <Text style={styles.auditKey}>Reported By:</Text>
                <Text style={styles.auditVal}>
                  {selectedIssue.reportedBy?.name || "Kitchen Staff"} (
                  {selectedIssue.reportedBy?.role || "STAFF"})
                </Text>
              </View>
              <View style={styles.auditRow}>
                <Text style={styles.auditKey}>Reported Timestamp:</Text>
                <Text style={styles.auditVal}>
                  {selectedIssue.reportedAt
                    ? new Date(selectedIssue.reportedAt).toLocaleString("en-IN")
                    : "—"}
                </Text>
              </View>
              {selectedIssue.item && (
                <View style={styles.auditRow}>
                  <Text style={styles.auditKey}>Affected Item:</Text>
                  <Text style={styles.auditVal}>
                    {selectedIssue.item.itemName} ({selectedIssue.item.itemCode})
                  </Text>
                </View>
              )}
            </View>

            <Text style={styles.formLabel}>Incident Description</Text>
            <View style={styles.descriptionBox}>
              <Text style={styles.descriptionBoxText}>{selectedIssue.description}</Text>
            </View>

            {/* Resolution Section */}
            <Text style={[styles.formLabel, { marginTop: 16 }]}>Update Resolution Status</Text>
            <View style={styles.selectWrap}>
              {["OPEN", "IN_PROGRESS", "RESOLVED"].map((status) => (
                <Pressable
                  key={status}
                  style={[
                    styles.selectChip,
                    resolutionStatus === status && styles.selectChipActive,
                  ]}
                  onPress={() => setResolutionStatus(status)}
                >
                  <Text
                    style={[
                      styles.selectChipText,
                      resolutionStatus === status && styles.selectChipTextActive,
                    ]}
                  >
                    {status.replace("_", " ")}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.formLabel}>Supervisor Resolution Notes</Text>
            <TextInput
              style={styles.textArea}
              multiline
              numberOfLines={3}
              placeholder="Detail actions taken to resolve this issue, stock reorders, or technician repairs..."
              placeholderTextColor={COLORS.textMuted}
              value={resolutionNotes}
              onChangeText={setResolutionNotes}
            />

            {selectedIssue.resolvedAt && (
              <Text style={styles.resolvedAuditNotice}>
                Previously resolved on {new Date(selectedIssue.resolvedAt).toLocaleString("en-IN")}
                {selectedIssue.resolvedBy?.name ? ` by ${selectedIssue.resolvedBy.name}` : ""}.
              </Text>
            )}

            <View style={styles.modalFooter}>
              <Button
                title="Close"
                variant="outline"
                onPress={() => setDetailsModalOpen(false)}
                disabled={resolving}
              />
              <Button
                title={resolving ? "Saving..." : "Save Status & Notes"}
                variant="primary"
                onPress={handleResolutionSubmit}
                disabled={resolving}
              />
            </View>
          </ScrollView>
        )}
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    padding: 24,
    gap: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flexWrap: "wrap",
    gap: 16,
  },
  headerLeft: {
    flex: 1,
    minWidth: 280,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  headerRight: {
    flexDirection: "row",
    gap: 10,
  },
  storeFilterBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primaryBorder,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  storeFilterText: {
    fontSize: 13,
    color: COLORS.primary,
    flex: 1,
  },
  storeFilterBold: {
    fontWeight: "700",
  },
  clearStoreButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: COLORS.surface,
    borderRadius: 6,
    borderColor: COLORS.primaryBorder,
    borderWidth: 1,
  },
  clearStoreText: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: "600",
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  metricCard: {
    flex: 1,
    minWidth: 200,
    padding: 18,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metricHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  metricIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  metricValue: {
    fontSize: 28,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  metricSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  filterCard: {
    padding: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 16,
  },
  searchInputWrap: {
    flex: 1,
    minWidth: 260,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.background,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 38,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  clearSearchBtn: {
    padding: 4,
  },
  filterGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  filterLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  filterChipTextActive: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  tableCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  tableHeaderRow: {
    flexDirection: "row",
    backgroundColor: COLORS.surfaceSubtle,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  tableColHeader: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  tableRowEven: {
    backgroundColor: "#FCFDFE",
  },
  tableCell: {
    justifyContent: "center",
  },
  issueCodeText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primary,
  },
  reportedDateSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  storeText: {
    fontSize: 13,
    color: COLORS.textPrimary,
    fontWeight: "500",
  },
  descriptionText: {
    fontSize: 13,
    color: COLORS.textPrimary,
    lineHeight: 18,
  },
  itemNameText: {
    fontSize: 13,
    fontWeight: "500",
    color: COLORS.textPrimary,
  },
  itemCodeText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  mutedText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontStyle: "italic",
  },
  reporterNameText: {
    fontSize: 13,
    fontWeight: "500",
    color: COLORS.textPrimary,
  },
  reporterRoleText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  errorCard: {
    padding: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.dangerBorder,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.critical,
    marginTop: 12,
  },
  errorText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 6,
    maxWidth: 400,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 32,
  },
  modalScroll: {
    maxHeight: 520,
  },
  formLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.textPrimary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 14,
    marginBottom: 6,
  },
  selectWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 6,
  },
  selectChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  selectChipActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  selectChipText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  selectChipTextActive: {
    color: COLORS.primary,
    fontWeight: "700",
  },
  textArea: {
    backgroundColor: COLORS.background,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 13,
    color: COLORS.textPrimary,
    minHeight: 80,
    textAlignVertical: "top",
  },
  formErrorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  formErrorText: {
    fontSize: 11,
    color: COLORS.critical,
    fontWeight: "500",
  },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  auditCard: {
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 8,
    marginBottom: 12,
  },
  auditRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  auditKey: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  auditVal: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  descriptionBox: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
  descriptionBoxText: {
    fontSize: 13,
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  resolvedAuditNotice: {
    fontSize: 11,
    color: COLORS.success,
    fontWeight: "500",
    marginTop: 10,
  },
});
