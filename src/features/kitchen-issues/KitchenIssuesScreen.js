import {
  View as _View,
  Text as _Text,
  ScrollView as _ScrollView,
  TextInput as _TextInput,
  Pressable as _Pressable,
} from "react-native";
import { COLORS } from "../../theme/colors";
import _Icon from "../../components/ui/Icon";
import _Badge from "../../components/ui/Badge";
import _Button from "../../components/ui/Button";
import _Card from "../../components/ui/Card";
import _Modal from "../../components/ui/Modal";
import _EmptyState from "../../components/ui/EmptyState";
import _LoadingState from "../../components/ui/LoadingState";
import useKitchenIssues from "./hooks/useKitchenIssues";
import { ISSUE_TYPES, STATUS_OPTIONS } from "./constants";
import styles from "./KitchenIssuesScreen.styles";

export default function KitchenIssuesScreen({
  selectedStore,
  onSelectStore,
  onNavigateModule: _onNavigateModule,
}) {
  const {
    loading,
    issues,
    error,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    stores,
    inventoryItems,
    reportModalOpen,
    setReportModalOpen,
    submitting,
    reportForm,
    setReportForm,
    formError,
    setFormError,
    selectedIssue,
    detailsModalOpen,
    setDetailsModalOpen,
    resolutionStatus,
    setResolutionStatus,
    resolutionNotes,
    setResolutionNotes,
    resolving,
    resolveError,
    loadIssues,
    filteredIssues,
    totalCount,
    openCount,
    inProgressCount,
    resolvedCount,
    handleReportSubmit,
    handleOpenDetails,
    handleResolutionSubmit,
  } = useKitchenIssues({ selectedStore });

  const getStatusBadge = (status) => {
    switch (status) {
      case "OPEN":
        return <_Badge variant="warning" label="Open" />;
      case "IN_PROGRESS":
        return <_Badge variant="primary" label="In Progress" />;
      case "RESOLVED":
        return <_Badge variant="success" label="Resolved" />;
      default:
        return <_Badge variant="default" label={status || "Unknown"} />;
    }
  };

  const getTypeBadge = (type) => {
    switch (type) {
      case "SHORTAGE":
        return <_Badge variant="critical" label="Shortage" />;
      case "QUALITY":
        return <_Badge variant="warning" label="Quality" />;
      case "EQUIPMENT":
        return <_Badge variant="danger" label="Equipment" />;
      case "SUBSTITUTION":
        return <_Badge variant="primary" label="Substitution" />;
      default:
        return <_Badge variant="default" label={type || "Other"} />;
    }
  };

  return (
    <_ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Top Header */}
      <_View style={styles.header}>
        <_View style={styles.headerLeft}>
          <_Text style={styles.title}>Kitchen Issues & Incident Management</_Text>
          <_Text style={styles.subtitle}>
            Log operational bottlenecks, ingredient shortages, equipment failures, and supervisor
            resolutions.
          </_Text>
        </_View>
        <_View style={styles.headerRight}>
          <_Button
            title="Report Kitchen Issue"
            icon="alert-triangle"
            variant="primary"
            onPress={() => {
              setFormError(null);
              setReportModalOpen(true);
            }}
          />
        </_View>
      </_View>

      {/* Active Store Indicator */}
      {selectedStore && (
        <_View style={styles.storeFilterBanner}>
          <_Icon name="map-pin" size={16} color={COLORS.primary} />
          {/* prettier-ignore */}
          <_Text style={styles.storeFilterText}>
            Filtering by Kitchen:{" "}
            <_Text style={styles.storeFilterBold}>{selectedStore.storeName}</_Text>
          </_Text>
          <_Pressable
            onPress={() => onSelectStore && onSelectStore(null)}
            style={styles.clearStoreButton}
          >
            <_Text style={styles.clearStoreText}>Show All Stores</_Text>
          </_Pressable>
        </_View>
      )}

      {/* Metrics Row */}
      <_View style={styles.metricsGrid}>
        <_Card style={styles.metricCard}>
          <_View style={styles.metricHeader}>
            <_Text style={styles.metricLabel}>Total Issues</_Text>
            <_View style={[styles.metricIconWrap, { backgroundColor: COLORS.primaryLight }]}>
              <_Icon name="alert-circle" size={18} color={COLORS.primary} />
            </_View>
          </_View>
          <_Text style={styles.metricValue}>{totalCount}</_Text>
          <_Text style={styles.metricSub}>Recorded incident logs</_Text>
        </_Card>

        <_Card style={styles.metricCard}>
          <_View style={styles.metricHeader}>
            <_Text style={styles.metricLabel}>Open Bottlenecks</_Text>
            <_View style={[styles.metricIconWrap, { backgroundColor: COLORS.warningBg }]}>
              <_Icon name="clock" size={18} color={COLORS.warning} />
            </_View>
          </_View>
          <_Text style={[styles.metricValue, { color: COLORS.warning }]}>{openCount}</_Text>
          <_Text style={styles.metricSub}>Awaiting kitchen supervisor action</_Text>
        </_Card>

        <_Card style={styles.metricCard}>
          <_View style={styles.metricHeader}>
            <_Text style={styles.metricLabel}>In Progress</_Text>
            <_View style={[styles.metricIconWrap, { backgroundColor: COLORS.primarySoft }]}>
              <_Icon name="loader" size={18} color={COLORS.primaryHover} />
            </_View>
          </_View>
          <_Text style={[styles.metricValue, { color: COLORS.primaryHover }]}>
            {inProgressCount}
          </_Text>
          <_Text style={styles.metricSub}>Currently being addressed</_Text>
        </_Card>

        <_Card style={styles.metricCard}>
          <_View style={styles.metricHeader}>
            <_Text style={styles.metricLabel}>Resolved</_Text>
            <_View style={[styles.metricIconWrap, { backgroundColor: COLORS.successBg }]}>
              <_Icon name="check-circle" size={18} color={COLORS.success} />
            </_View>
          </_View>
          <_Text style={[styles.metricValue, { color: COLORS.success }]}>{resolvedCount}</_Text>
          <_Text style={styles.metricSub}>Successfully closed & rectified</_Text>
        </_Card>
      </_View>

      {/* Filter and Search Bar */}
      <_Card style={styles.filterCard}>
        <_View style={styles.filterRow}>
          <_View style={styles.searchInputWrap}>
            <_Icon name="search" size={18} color={COLORS.textMuted} style={styles.searchIcon} />
            <_TextInput
              style={styles.searchInput}
              placeholder="Search by issue code, item, description, or reporter..."
              placeholderTextColor={COLORS.textMuted}
              value={search}
              onChangeText={setSearch}
            />
            {search ? (
              <_Pressable onPress={() => setSearch("")} style={styles.clearSearchBtn}>
                <_Icon name="x" size={14} color={COLORS.textMuted} />
              </_Pressable>
            ) : null}
          </_View>

          {/* Status Tabs */}
          <_View style={styles.filterGroup}>
            <_Text style={styles.filterLabel}>Status:</_Text>
            <_View style={styles.chipRow}>
              {STATUS_OPTIONS.map((opt) => (
                <_Pressable
                  key={opt.value}
                  style={[styles.filterChip, statusFilter === opt.value && styles.filterChipActive]}
                  onPress={() => setStatusFilter(opt.value)}
                >
                  <_Text
                    style={[
                      styles.filterChipText,
                      statusFilter === opt.value && styles.filterChipTextActive,
                    ]}
                  >
                    {opt.label}
                  </_Text>
                </_Pressable>
              ))}
            </_View>
          </_View>

          {/* Type Filter */}
          <_View style={styles.filterGroup}>
            <_Text style={styles.filterLabel}>Type:</_Text>
            <_View style={styles.chipRow}>
              {ISSUE_TYPES.map((opt) => (
                <_Pressable
                  key={opt.value}
                  style={[styles.filterChip, typeFilter === opt.value && styles.filterChipActive]}
                  onPress={() => setTypeFilter(opt.value)}
                >
                  <_Text
                    style={[
                      styles.filterChipText,
                      typeFilter === opt.value && styles.filterChipTextActive,
                    ]}
                  >
                    {opt.label}
                  </_Text>
                </_Pressable>
              ))}
            </_View>
          </_View>
        </_View>
      </_Card>

      {/* Main Issue Directory Content */}
      {loading ? (
        <_LoadingState message="Loading kitchen issues from database..." />
      ) : error ? (
        <_Card style={styles.errorCard}>
          <_Icon name="alert-triangle" size={32} color={COLORS.critical} />
          <_Text style={styles.errorTitle}>Error Loading Issues</_Text>
          <_Text style={styles.errorText}>{error}</_Text>
          <_Button title="Retry" variant="outline" onPress={loadIssues} style={{ marginTop: 12 }} />
        </_Card>
      ) : filteredIssues.length === 0 ? (
        <_Card style={styles.emptyCard}>
          <_EmptyState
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
        </_Card>
      ) : (
        <_Card style={styles.tableCard}>
          {/* Table Header */}
          <_View style={styles.tableHeaderRow}>
            <_Text style={[styles.tableColHeader, { flex: 1.2 }]}>Issue Code</_Text>
            <_Text style={[styles.tableColHeader, { flex: 1.2 }]}>Type</_Text>
            <_Text style={[styles.tableColHeader, { flex: 1.5 }]}>Kitchen / Store</_Text>
            <_Text style={[styles.tableColHeader, { flex: 3 }]}>Description</_Text>
            <_Text style={[styles.tableColHeader, { flex: 1.8 }]}>Item / Resource</_Text>
            <_Text style={[styles.tableColHeader, { flex: 1.5 }]}>Reported By</_Text>
            <_Text style={[styles.tableColHeader, { flex: 1.2 }]}>Status</_Text>
            <_Text style={[styles.tableColHeader, { flex: 1.2, textAlign: "right" }]}>
              Actions
            </_Text>
          </_View>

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
              <_View
                key={String(issue.id)}
                style={[styles.tableRow, idx % 2 === 1 && styles.tableRowEven]}
              >
                <_View style={[styles.tableCell, { flex: 1.2 }]}>
                  <_Text style={styles.issueCodeText}>{issue.issueCode || `KI#${issue.id}`}</_Text>
                  <_Text style={styles.reportedDateSub}>{reportedDate}</_Text>
                </_View>

                <_View style={[styles.tableCell, { flex: 1.2 }]}>
                  {getTypeBadge(issue.issueType)}
                </_View>

                <_View style={[styles.tableCell, { flex: 1.5 }]}>
                  <_Text style={styles.storeText} numberOfLines={1}>
                    {issue.store?.storeName || `Store #${issue.storeId}`}
                  </_Text>
                </_View>

                <_View style={[styles.tableCell, { flex: 3 }]}>
                  <_Text style={styles.descriptionText} numberOfLines={2}>
                    {issue.description}
                  </_Text>
                </_View>

                <_View style={[styles.tableCell, { flex: 1.8 }]}>
                  {issue.item ? (
                    <_View>
                      <_Text style={styles.itemNameText} numberOfLines={1}>
                        {issue.item.itemName}
                      </_Text>
                      <_Text style={styles.itemCodeText}>{issue.item.itemCode}</_Text>
                    </_View>
                  ) : (
                    <_Text style={styles.mutedText}>General / None</_Text>
                  )}
                </_View>

                <_View style={[styles.tableCell, { flex: 1.5 }]}>
                  <_Text style={styles.reporterNameText} numberOfLines={1}>
                    {issue.reportedBy?.name || `Staff #${issue.reportedByStaffId}`}
                  </_Text>
                  {issue.reportedBy?.role && (
                    <_Text style={styles.reporterRoleText}>{issue.reportedBy.role}</_Text>
                  )}
                </_View>

                <_View style={[styles.tableCell, { flex: 1.2 }]}>
                  {getStatusBadge(issue.resolutionStatus)}
                </_View>

                <_View style={[styles.tableCell, { flex: 1.2, alignItems: "flex-end" }]}>
                  <_Button
                    title={issue.resolutionStatus === "RESOLVED" ? "View" : "Resolve"}
                    variant={issue.resolutionStatus === "RESOLVED" ? "outline" : "primary"}
                    size="small"
                    onPress={() => handleOpenDetails(issue)}
                  />
                </_View>
              </_View>
            );
          })}
        </_Card>
      )}

      {/* ================= REPORT ISSUE MODAL ================= */}
      <_Modal
        visible={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Report Kitchen Issue or Bottleneck"
      >
        <_ScrollView style={styles.modalScroll}>
          {formError && (
            <_View style={styles.formErrorBanner}>
              <_Icon name="alert-circle" size={16} color={COLORS.critical} />
              <_Text style={styles.formErrorText}>{formError}</_Text>
            </_View>
          )}

          {/* Kitchen Store Selection */}
          <_Text style={styles.formLabel}>Kitchen / Store *</_Text>
          <_View style={styles.selectWrap}>
            {stores.map((s) => (
              <_Pressable
                key={String(s.id)}
                style={[
                  styles.selectChip,
                  reportForm.storeId === String(s.id) && styles.selectChipActive,
                ]}
                onPress={() => setReportForm((p) => ({ ...p, storeId: String(s.id) }))}
              >
                <_Text
                  style={[
                    styles.selectChipText,
                    reportForm.storeId === String(s.id) && styles.selectChipTextActive,
                  ]}
                >
                  {s.storeName}
                </_Text>
              </_Pressable>
            ))}
          </_View>

          {/* Issue Type */}
          <_Text style={styles.formLabel}>Issue Category *</_Text>
          <_View style={styles.selectWrap}>
            {ISSUE_TYPES.filter((t) => t.value !== "ALL").map((t) => (
              <_Pressable
                key={t.value}
                style={[
                  styles.selectChip,
                  reportForm.issueType === t.value && styles.selectChipActive,
                ]}
                onPress={() => setReportForm((p) => ({ ...p, issueType: t.value }))}
              >
                <_Text
                  style={[
                    styles.selectChipText,
                    reportForm.issueType === t.value && styles.selectChipTextActive,
                  ]}
                >
                  {t.label}
                </_Text>
              </_Pressable>
            ))}
          </_View>

          {/* Related Item (Optional) */}
          <_Text style={styles.formLabel}>Related Inventory Item (Optional)</_Text>
          <_View style={styles.selectWrap}>
            <_Pressable
              style={[styles.selectChip, !reportForm.itemId && styles.selectChipActive]}
              onPress={() => setReportForm((p) => ({ ...p, itemId: "" }))}
            >
              <_Text
                style={[styles.selectChipText, !reportForm.itemId && styles.selectChipTextActive]}
              >
                None / Not Item-Specific
              </_Text>
            </_Pressable>
            {inventoryItems.map((item) => (
              <_Pressable
                key={String(item.id)}
                style={[
                  styles.selectChip,
                  reportForm.itemId === String(item.id) && styles.selectChipActive,
                ]}
                onPress={() => setReportForm((p) => ({ ...p, itemId: String(item.id) }))}
              >
                <_Text
                  style={[
                    styles.selectChipText,
                    reportForm.itemId === String(item.id) && styles.selectChipTextActive,
                  ]}
                >
                  {item.itemName} ({item.itemCode})
                </_Text>
              </_Pressable>
            ))}
          </_View>

          {/* Description */}
          <_Text style={styles.formLabel}>Issue Description & Details *</_Text>
          <_TextInput
            style={styles.textArea}
            multiline
            numberOfLines={4}
            placeholder="Explain the incident, root cause, missing inventory quantity, or broken appliance..."
            placeholderTextColor={COLORS.textMuted}
            value={reportForm.description}
            onChangeText={(txt) => setReportForm((p) => ({ ...p, description: txt }))}
          />

          <_View style={styles.modalFooter}>
            <_Button
              title="Cancel"
              variant="outline"
              onPress={() => setReportModalOpen(false)}
              disabled={submitting}
            />
            <_Button
              title={submitting ? "Submitting..." : "Submit Incident Report"}
              variant="primary"
              onPress={handleReportSubmit}
              disabled={submitting}
            />
          </_View>
        </_ScrollView>
      </_Modal>

      {/* ================= ISSUE DETAILS / RESOLUTION MODAL ================= */}
      <_Modal
        visible={detailsModalOpen}
        onClose={() => setDetailsModalOpen(false)}
        title={
          selectedIssue
            ? `Incident Audit: ${selectedIssue.issueCode || `KI#${selectedIssue.id}`}`
            : "Issue Details"
        }
      >
        {selectedIssue && (
          <_ScrollView style={styles.modalScroll}>
            {resolveError && (
              <_View style={styles.formErrorBanner}>
                <_Icon name="alert-circle" size={16} color={COLORS.critical} />
                <_Text style={styles.formErrorText}>{resolveError}</_Text>
              </_View>
            )}

            <_View style={styles.auditCard}>
              <_View style={styles.auditRow}>
                <_Text style={styles.auditKey}>Category:</_Text>
                <_Text style={styles.auditVal}>{getTypeBadge(selectedIssue.issueType)}</_Text>
              </_View>
              <_View style={styles.auditRow}>
                <_Text style={styles.auditKey}>Store / Kitchen:</_Text>
                <_Text style={styles.auditVal}>
                  {selectedIssue.store?.storeName || `Store #${selectedIssue.storeId}`}
                </_Text>
              </_View>
              <_View style={styles.auditRow}>
                <_Text style={styles.auditKey}>Reported By:</_Text>
                <_Text style={styles.auditVal}>
                  {selectedIssue.reportedBy?.name || "Kitchen Staff"} (
                  {selectedIssue.reportedBy?.role || "STAFF"})
                </_Text>
              </_View>
              <_View style={styles.auditRow}>
                <_Text style={styles.auditKey}>Reported Timestamp:</_Text>
                <_Text style={styles.auditVal}>
                  {selectedIssue.reportedAt
                    ? new Date(selectedIssue.reportedAt).toLocaleString("en-IN")
                    : "—"}
                </_Text>
              </_View>
              {selectedIssue.item && (
                <_View style={styles.auditRow}>
                  <_Text style={styles.auditKey}>Affected Item:</_Text>
                  <_Text style={styles.auditVal}>
                    {selectedIssue.item.itemName} ({selectedIssue.item.itemCode})
                  </_Text>
                </_View>
              )}
            </_View>

            <_Text style={styles.formLabel}>Incident Description</_Text>
            <_View style={styles.descriptionBox}>
              <_Text style={styles.descriptionBoxText}>{selectedIssue.description}</_Text>
            </_View>

            {/* Resolution Section */}
            <_Text style={[styles.formLabel, { marginTop: 16 }]}>Update Resolution Status</_Text>
            <_View style={styles.selectWrap}>
              {["OPEN", "IN_PROGRESS", "RESOLVED"].map((status) => (
                <_Pressable
                  key={status}
                  style={[
                    styles.selectChip,
                    resolutionStatus === status && styles.selectChipActive,
                  ]}
                  onPress={() => setResolutionStatus(status)}
                >
                  <_Text
                    style={[
                      styles.selectChipText,
                      resolutionStatus === status && styles.selectChipTextActive,
                    ]}
                  >
                    {status.replace("_", " ")}
                  </_Text>
                </_Pressable>
              ))}
            </_View>

            <_Text style={styles.formLabel}>Supervisor Resolution Notes</_Text>
            <_TextInput
              style={styles.textArea}
              multiline
              numberOfLines={3}
              placeholder="Detail actions taken to resolve this issue, stock reorders, or technician repairs..."
              placeholderTextColor={COLORS.textMuted}
              value={resolutionNotes}
              onChangeText={setResolutionNotes}
            />

            {selectedIssue.resolvedAt && (
              <_Text style={styles.resolvedAuditNotice}>
                Previously resolved on {new Date(selectedIssue.resolvedAt).toLocaleString("en-IN")}
                {selectedIssue.resolvedBy?.name ? ` by ${selectedIssue.resolvedBy.name}` : ""}.
              </_Text>
            )}

            <_View style={styles.modalFooter}>
              <_Button
                title="Close"
                variant="outline"
                onPress={() => setDetailsModalOpen(false)}
                disabled={resolving}
              />
              <_Button
                title={resolving ? "Saving..." : "Save Status & Notes"}
                variant="primary"
                onPress={handleResolutionSubmit}
                disabled={resolving}
              />
            </_View>
          </_ScrollView>
        )}
      </_Modal>
    </_ScrollView>
  );
}
