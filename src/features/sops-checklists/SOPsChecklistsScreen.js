import React from "react";
import {
  View as _View,
  Text as _Text,
  ScrollView as _ScrollView,
  TextInput as _TextInput,
  Pressable as _Pressable,
  ActivityIndicator as _ActivityIndicator,
} from "react-native";
import { COLORS } from "../../theme/colors";
import _Icon from "../../components/ui/Icon";
import _Badge from "../../components/ui/Badge";
import _Button from "../../components/ui/Button";
import _Card from "../../components/ui/Card";
import _Modal from "../../components/ui/Modal";
import _EmptyState from "../../components/ui/EmptyState";
import _LoadingState from "../../components/ui/LoadingState";
import { fetchSops } from "../../services/sops.service";
import useSOPsChecklists from "./hooks/useSOPsChecklists";
import { SOP_CATEGORIES, TASK_STATUSES } from "./constants";
import styles from "./SOPsChecklistsScreen.styles";

export default function SOPsChecklistsScreen({
  selectedStore,
  onSelectStore: _onSelectStore,
  onNavigateModule: _onNavigateModule,
}) {
  const {
    activeTab,
    setActiveTab,
    tasksLoading,
    tasks,
    setTasks: _setTasks,
    taskStatusFilter,
    setTaskStatusFilter,
    tasksError,
    sopsLoading,
    sops,
    setSops,
    categoryFilter,
    setCategoryFilter,
    sopSearch,
    setSopSearch,
    sopsError,
    stores,
    staffList,
    scheduleModalOpen,
    setScheduleModalOpen,
    scheduleSubmitting,
    scheduleForm,
    setScheduleForm,
    scheduleError,
    setScheduleError,
    executingTask,
    setExecutingTask: _setExecutingTask,
    execModalOpen,
    setExecModalOpen,
    savingResultId,
    createSopModalOpen,
    setCreateSopModalOpen,
    sopSubmitting,
    sopForm,
    setSopForm,
    sopFormError,
    setSopFormError,
    loadTasks,
    loadSops,
    handleScheduleSubmit,
    handleOpenExecution,
    handleItemResult,
    handleAddSopItem,
    handleRemoveSopItem,
    handleCreateSopSubmit,
    totalSops,
    activeSops,
    totalTasks,
    completedTasks,
    inProgressTasks,
    complianceRate,
  } = useSOPsChecklists({ selectedStore });

  const getCategoryBadge = (cat) => {
    switch (cat) {
      case "OPENING":
        return <_Badge variant="primary" label="Opening" />;
      case "CLOSING":
        return <_Badge variant="warning" label="Closing" />;
      case "CLEANING":
        return <_Badge variant="success" label="Cleaning" />;
      case "QUALITY":
        return <_Badge variant="critical" label="Quality" />;
      case "PREPARATION":
        return <_Badge variant="primary" label="Preparation" />;
      default:
        return <_Badge variant="default" label={cat || "General"} />;
    }
  };

  const getTaskStatusBadge = (status) => {
    switch (status) {
      case "SCHEDULED":
        return <_Badge variant="warning" label="Scheduled" />;
      case "IN_PROGRESS":
        return <_Badge variant="primary" label="In Progress" />;
      case "COMPLETED":
        return <_Badge variant="success" label="Completed" />;
      case "SKIPPED":
        return <_Badge variant="danger" label="Skipped" />;
      default:
        return <_Badge variant="default" label={status || "Unknown"} />;
    }
  };

  return (
    <_ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Top Header */}
      <_View style={styles.header}>
        <_View style={styles.headerLeft}>
          <_Text style={styles.title}>SOPs, Food Safety & Checklists</_Text>
          <_Text style={styles.subtitle}>
            Standard operating procedures, hygiene verification, opening/closing audits, and staff
            compliance tasks.
          </_Text>
        </_View>
        <_View style={styles.headerRight}>
          {activeTab === "tasks" ? (
            <_Button
              title="Schedule Checklist Run"
              icon="calendar"
              variant="primary"
              onPress={async () => {
                setScheduleError(null);
                if (sops.length === 0) {
                  const sopsData = await fetchSops().catch(() => []);
                  setSops(sopsData);
                  if (sopsData.length > 0) {
                    setScheduleForm((p) => ({ ...p, sopId: String(sopsData[0].id) }));
                  }
                } else if (!scheduleForm.sopId) {
                  setScheduleForm((p) => ({ ...p, sopId: String(sops[0].id) }));
                }
                setScheduleModalOpen(true);
              }}
            />
          ) : (
            <_Button
              title="Create New SOP"
              icon="plus"
              variant="primary"
              onPress={() => {
                setSopFormError(null);
                setCreateSopModalOpen(true);
              }}
            />
          )}
        </_View>
      </_View>

      {/* Tab Selector */}
      <_View style={styles.tabBar}>
        <_Pressable
          style={[styles.tabButton, activeTab === "tasks" && styles.tabButtonActive]}
          onPress={() => setActiveTab("tasks")}
        >
          <_Icon
            name="check-square"
            size={18}
            color={activeTab === "tasks" ? COLORS.primary : COLORS.textSecondary}
          />
          <_Text
            style={[styles.tabButtonText, activeTab === "tasks" && styles.tabButtonTextActive]}
          >
            Daily Checklists & Execution
          </_Text>
        </_Pressable>

        <_Pressable
          style={[styles.tabButton, activeTab === "sops" && styles.tabButtonActive]}
          onPress={() => setActiveTab("sops")}
        >
          <_Icon
            name="book-open"
            size={18}
            color={activeTab === "sops" ? COLORS.primary : COLORS.textSecondary}
          />
          <_Text style={[styles.tabButtonText, activeTab === "sops" && styles.tabButtonTextActive]}>
            Master SOP Directory
          </_Text>
        </_Pressable>
      </_View>

      {/* Metrics Row */}
      <_View style={styles.metricsGrid}>
        <_Card style={styles.metricCard}>
          <_View style={styles.metricHeader}>
            <_Text style={styles.metricLabel}>Active Procedures</_Text>
            <_View style={[styles.metricIconWrap, { backgroundColor: COLORS.primaryLight }]}>
              <_Icon name="book" size={18} color={COLORS.primary} />
            </_View>
          </_View>
          <_Text style={styles.metricValue}>{activeSops || totalSops}</_Text>
          <_Text style={styles.metricSub}>SOP definitions in database</_Text>
        </_Card>

        <_Card style={styles.metricCard}>
          <_View style={styles.metricHeader}>
            <_Text style={styles.metricLabel}>Checklists Scheduled</_Text>
            <_View style={[styles.metricIconWrap, { backgroundColor: COLORS.warningBg }]}>
              <_Icon name="clock" size={18} color={COLORS.warning} />
            </_View>
          </_View>
          <_Text style={[styles.metricValue, { color: COLORS.warning }]}>{totalTasks}</_Text>
          <_Text style={styles.metricSub}>Execution instances logged</_Text>
        </_Card>

        <_Card style={styles.metricCard}>
          <_View style={styles.metricHeader}>
            <_Text style={styles.metricLabel}>Completed Audits</_Text>
            <_View style={[styles.metricIconWrap, { backgroundColor: COLORS.successBg }]}>
              <_Icon name="check-circle" size={18} color={COLORS.success} />
            </_View>
          </_View>
          <_Text style={[styles.metricValue, { color: COLORS.success }]}>{completedTasks}</_Text>
          <_Text style={styles.metricSub}>100% verified checklist passes</_Text>
        </_Card>

        <_Card style={styles.metricCard}>
          <_View style={styles.metricHeader}>
            <_Text style={styles.metricLabel}>Store Compliance</_Text>
            <_View style={[styles.metricIconWrap, { backgroundColor: COLORS.primarySoft }]}>
              <_Icon name="award" size={18} color={COLORS.primaryHover} />
            </_View>
          </_View>
          <_Text style={[styles.metricValue, { color: COLORS.primaryHover }]}>
            {totalTasks > 0 ? `${complianceRate}%` : "—"}
          </_Text>
          <_Text style={styles.metricSub}>Calculated from completed tasks</_Text>
        </_Card>
      </_View>

      {/* TAB 1: DAILY CHECKLISTS & EXECUTION */}
      {activeTab === "tasks" && (
        <>
          {/* Filters Bar */}
          <_Card style={styles.filterCard}>
            <_View style={styles.filterRow}>
              <_Text style={styles.filterLabel}>Filter By Task Status:</_Text>
              <_View style={styles.chipRow}>
                {TASK_STATUSES.map((opt) => (
                  <_Pressable
                    key={opt.value}
                    style={[
                      styles.filterChip,
                      taskStatusFilter === opt.value && styles.filterChipActive,
                    ]}
                    onPress={() => setTaskStatusFilter(opt.value)}
                  >
                    <_Text
                      style={[
                        styles.filterChipText,
                        taskStatusFilter === opt.value && styles.filterChipTextActive,
                      ]}
                    >
                      {opt.label}
                    </_Text>
                  </_Pressable>
                ))}
              </_View>
            </_View>
          </_Card>

          {tasksLoading ? (
            <_LoadingState message="Loading daily checklist executions..." />
          ) : tasksError ? (
            <_Card style={styles.errorCard}>
              <_Icon name="alert-triangle" size={32} color={COLORS.critical} />
              <_Text style={styles.errorTitle}>Error Loading Tasks</_Text>
              <_Text style={styles.errorText}>{tasksError}</_Text>
              <_Button
                title="Retry"
                variant="outline"
                onPress={loadTasks}
                style={{ marginTop: 12 }}
              />
            </_Card>
          ) : tasks.length === 0 ? (
            <_Card style={styles.emptyCard}>
              <_EmptyState
                icon="check-square"
                title="No Checklist Runs Found"
                description="There are currently zero checklist task instances scheduled or executed in the database for the selected criteria."
                actionLabel="Schedule First Checklist Run"
                onAction={() => {
                  setScheduleError(null);
                  setScheduleModalOpen(true);
                }}
              />
            </_Card>
          ) : (
            <_Card style={styles.tableCard}>
              <_View style={styles.tableHeaderRow}>
                <_Text style={[styles.tableColHeader, { flex: 1 }]}>Task ID</_Text>
                <_Text style={[styles.tableColHeader, { flex: 2.5 }]}>
                  Standard Procedure (SOP)
                </_Text>
                <_Text style={[styles.tableColHeader, { flex: 1.5 }]}>Kitchen / Store</_Text>
                <_Text style={[styles.tableColHeader, { flex: 1.5 }]}>Assigned Staff</_Text>
                <_Text style={[styles.tableColHeader, { flex: 1.5 }]}>Scheduled At</_Text>
                <_Text style={[styles.tableColHeader, { flex: 1.5 }]}>Progress</_Text>
                <_Text style={[styles.tableColHeader, { flex: 1.2 }]}>Status</_Text>
                <_Text style={[styles.tableColHeader, { flex: 1.2, textAlign: "right" }]}>
                  Actions
                </_Text>
              </_View>

              {tasks.map((task, idx) => {
                const totalItems = task.sopVersion?.checklistItems?.length || 0;
                const completedResults = task.results?.length || 0;
                const progressPct =
                  totalItems > 0 ? Math.round((completedResults / totalItems) * 100) : 0;
                const schedTime = task.scheduledAt
                  ? new Date(task.scheduledAt).toLocaleDateString("en-IN", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "—";

                return (
                  <_View
                    key={String(task.id)}
                    style={[styles.tableRow, idx % 2 === 1 && styles.tableRowEven]}
                  >
                    <_View style={[styles.tableCell, { flex: 1 }]}>
                      <_Text style={styles.taskCodeText}>Task #{task.id}</_Text>
                    </_View>

                    <_View style={[styles.tableCell, { flex: 2.5 }]}>
                      <_Text style={styles.sopTitleText} numberOfLines={1}>
                        {task.sop?.title || "SOP Checklist"}
                      </_Text>
                      <_View style={{ flexDirection: "row", gap: 6, marginTop: 4 }}>
                        {getCategoryBadge(task.sop?.category)}
                        <_Text style={styles.versionBadge}>
                          v{task.sopVersion?.versionNumber || 1}
                        </_Text>
                      </_View>
                    </_View>

                    <_View style={[styles.tableCell, { flex: 1.5 }]}>
                      <_Text style={styles.storeText} numberOfLines={1}>
                        {task.store?.storeName || `Store #${task.storeId}`}
                      </_Text>
                    </_View>

                    <_View style={[styles.tableCell, { flex: 1.5 }]}>
                      <_Text style={styles.reporterNameText} numberOfLines={1}>
                        {task.assignedStaff?.name || `Staff #${task.assignedStaffId}`}
                      </_Text>
                      <_Text style={styles.reporterRoleText}>
                        {task.assignedStaff?.role || "STAFF"}
                      </_Text>
                    </_View>

                    <_View style={[styles.tableCell, { flex: 1.5 }]}>
                      <_Text style={styles.dateTimeText}>{schedTime}</_Text>
                    </_View>

                    <_View style={[styles.tableCell, { flex: 1.5 }]}>
                      <_View style={styles.progressBarWrap}>
                        <_View style={[styles.progressBarFill, { width: `${progressPct}%` }]} />
                      </_View>
                      <_Text style={styles.progressText}>
                        {completedResults}/{totalItems} items ({progressPct}%)
                      </_Text>
                    </_View>

                    <_View style={[styles.tableCell, { flex: 1.2 }]}>
                      {getTaskStatusBadge(task.taskStatus)}
                    </_View>

                    <_View style={[styles.tableCell, { flex: 1.2, alignItems: "flex-end" }]}>
                      <_Button
                        title={task.taskStatus === "COMPLETED" ? "View Audit" : "Execute"}
                        variant={task.taskStatus === "COMPLETED" ? "outline" : "primary"}
                        size="small"
                        onPress={() => handleOpenExecution(task)}
                      />
                    </_View>
                  </_View>
                );
              })}
            </_Card>
          )}
        </>
      )}

      {/* TAB 2: MASTER SOP DIRECTORY */}
      {activeTab === "sops" && (
        <>
          <_Card style={styles.filterCard}>
            <_View style={styles.filterRow}>
              <_View style={styles.searchInputWrap}>
                <_Icon name="search" size={18} color={COLORS.textMuted} style={styles.searchIcon} />
                <_TextInput
                  style={styles.searchInput}
                  placeholder="Search procedures by code or title..."
                  placeholderTextColor={COLORS.textMuted}
                  value={sopSearch}
                  onChangeText={setSopSearch}
                />
              </_View>

              <_View style={styles.filterGroup}>
                <_Text style={styles.filterLabel}>Category:</_Text>
                <_View style={styles.chipRow}>
                  {SOP_CATEGORIES.map((cat) => (
                    <_Pressable
                      key={cat.value}
                      style={[
                        styles.filterChip,
                        categoryFilter === cat.value && styles.filterChipActive,
                      ]}
                      onPress={() => setCategoryFilter(cat.value)}
                    >
                      <_Text
                        style={[
                          styles.filterChipText,
                          categoryFilter === cat.value && styles.filterChipTextActive,
                        ]}
                      >
                        {cat.label}
                      </_Text>
                    </_Pressable>
                  ))}
                </_View>
              </_View>
            </_View>
          </_Card>

          {sopsLoading ? (
            <_LoadingState message="Loading Master SOP Directory..." />
          ) : sopsError ? (
            <_Card style={styles.errorCard}>
              <_Icon name="alert-triangle" size={32} color={COLORS.critical} />
              <_Text style={styles.errorTitle}>Error Loading SOPs</_Text>
              <_Text style={styles.errorText}>{sopsError}</_Text>
              <_Button
                title="Retry"
                variant="outline"
                onPress={loadSops}
                style={{ marginTop: 12 }}
              />
            </_Card>
          ) : sops.length === 0 ? (
            <_Card style={styles.emptyCard}>
              <_EmptyState
                icon="book-open"
                title="No Standard Operating Procedures"
                description="The SOP library currently contains zero records for the specified filter criteria."
                actionLabel="Create First SOP"
                onAction={() => {
                  setSopFormError(null);
                  setCreateSopModalOpen(true);
                }}
              />
            </_Card>
          ) : (
            <_View style={styles.sopGrid}>
              {sops.map((sop) => {
                const latestVersion = sop.versions?.[0];
                const itemsCount = latestVersion?.checklistItems?.length || 0;

                return (
                  <_Card key={String(sop.id)} style={styles.sopCard}>
                    <_View style={styles.sopCardHeader}>
                      <_View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                        <_Text style={styles.sopCodeText}>{sop.sopCode}</_Text>
                        <_Text style={styles.versionBadge}>
                          v{latestVersion?.versionNumber || 1}
                        </_Text>
                      </_View>
                      {getCategoryBadge(sop.category)}
                    </_View>

                    <_Text style={styles.sopCardTitle}>{sop.title}</_Text>
                    {sop.purpose ? (
                      <_Text style={styles.sopCardPurpose} numberOfLines={2}>
                        {sop.purpose}
                      </_Text>
                    ) : null}

                    <_View style={styles.sopMetaRow}>
                      <_View style={styles.sopMetaItem}>
                        <_Icon name="user-check" size={14} color={COLORS.textSecondary} />
                        <_Text style={styles.sopMetaText}>Role: {sop.responsibleRole}</_Text>
                      </_View>
                      <_View style={styles.sopMetaItem}>
                        <_Icon name="list" size={14} color={COLORS.textSecondary} />
                        <_Text style={styles.sopMetaText}>{itemsCount} check items</_Text>
                      </_View>
                    </_View>

                    {latestVersion?.instructions && (
                      <_View style={styles.sopInstructionsBox}>
                        <_Text style={styles.sopInstructionsText} numberOfLines={3}>
                          {latestVersion.instructions}
                        </_Text>
                      </_View>
                    )}

                    <_View style={styles.sopCardFooter}>
                      <_Button
                        title="Schedule Execution"
                        variant="primary"
                        size="small"
                        onPress={() => {
                          setScheduleForm((p) => ({ ...p, sopId: String(sop.id) }));
                          setScheduleError(null);
                          setScheduleModalOpen(true);
                        }}
                      />
                      <_Pressable
                        style={styles.toggleArchiveBtn}
                        onPress={async () => {
                          await toggleSopStatus(sop.id, !sop.isActive);
                          await loadSops();
                        }}
                      >
                        <_Text style={styles.toggleArchiveText}>
                          {sop.isActive ? "Deactivate" : "Activate"}
                        </_Text>
                      </_Pressable>
                    </_View>
                  </_Card>
                );
              })}
            </_View>
          )}
        </>
      )}

      {/* ================= SCHEDULE TASK MODAL ================= */}
      <_Modal
        visible={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
        title="Schedule Checklist Run for Kitchen"
      >
        <_ScrollView style={styles.modalScroll}>
          {scheduleError && (
            <_View style={styles.formErrorBanner}>
              <_Icon name="alert-circle" size={16} color={COLORS.critical} />
              <_Text style={styles.formErrorText}>{scheduleError}</_Text>
            </_View>
          )}

          <_Text style={styles.formLabel}>Select Standard Operating Procedure (SOP) *</_Text>
          <_View style={styles.selectWrap}>
            {sops.map((s) => (
              <_Pressable
                key={String(s.id)}
                style={[
                  styles.selectChip,
                  scheduleForm.sopId === String(s.id) && styles.selectChipActive,
                ]}
                onPress={() => setScheduleForm((p) => ({ ...p, sopId: String(s.id) }))}
              >
                <_Text
                  style={[
                    styles.selectChipText,
                    scheduleForm.sopId === String(s.id) && styles.selectChipTextActive,
                  ]}
                >
                  {s.sopCode} — {s.title}
                </_Text>
              </_Pressable>
            ))}
          </_View>

          <_Text style={styles.formLabel}>Select Kitchen Store *</_Text>
          <_View style={styles.selectWrap}>
            {stores.map((st) => (
              <_Pressable
                key={String(st.id)}
                style={[
                  styles.selectChip,
                  scheduleForm.storeId === String(st.id) && styles.selectChipActive,
                ]}
                onPress={() => setScheduleForm((p) => ({ ...p, storeId: String(st.id) }))}
              >
                <_Text
                  style={[
                    styles.selectChipText,
                    scheduleForm.storeId === String(st.id) && styles.selectChipTextActive,
                  ]}
                >
                  {st.storeName}
                </_Text>
              </_Pressable>
            ))}
          </_View>

          <_Text style={styles.formLabel}>Assigned Staff Member *</_Text>
          <_View style={styles.selectWrap}>
            {staffList.map((stf) => (
              <_Pressable
                key={String(stf.id)}
                style={[
                  styles.selectChip,
                  scheduleForm.assignedStaffId === String(stf.id) && styles.selectChipActive,
                ]}
                onPress={() => setScheduleForm((p) => ({ ...p, assignedStaffId: String(stf.id) }))}
              >
                <_Text
                  style={[
                    styles.selectChipText,
                    scheduleForm.assignedStaffId === String(stf.id) && styles.selectChipTextActive,
                  ]}
                >
                  {stf.name} ({stf.role})
                </_Text>
              </_Pressable>
            ))}
          </_View>

          <_View style={styles.modalFooter}>
            <_Button
              title="Cancel"
              variant="outline"
              onPress={() => setScheduleModalOpen(false)}
              disabled={scheduleSubmitting}
            />
            <_Button
              title={scheduleSubmitting ? "Scheduling..." : "Confirm & Schedule"}
              variant="primary"
              onPress={handleScheduleSubmit}
              disabled={scheduleSubmitting}
            />
          </_View>
        </_ScrollView>
      </_Modal>

      {/* ================= INTERACTIVE CHECKLIST RUNNER MODAL ================= */}
      <_Modal
        visible={execModalOpen}
        onClose={() => setExecModalOpen(false)}
        title={
          executingTask
            ? `Checklist Execution: ${executingTask.sop?.title || `Task #${executingTask.id}`}`
            : "Checklist Execution"
        }
      >
        {executingTask && (
          <_ScrollView style={styles.modalScroll}>
            <_View style={styles.auditCard}>
              <_View style={styles.auditRow}>
                <_Text style={styles.auditKey}>Kitchen Store:</_Text>
                <_Text style={styles.auditVal}>
                  {executingTask.store?.storeName || `Store #${executingTask.storeId}`}
                </_Text>
              </_View>
              <_View style={styles.auditRow}>
                <_Text style={styles.auditKey}>Assigned Staff:</_Text>
                <_Text style={styles.auditVal}>
                  {executingTask.assignedStaff?.name} ({executingTask.assignedStaff?.role})
                </_Text>
              </_View>
              <_View style={styles.auditRow}>
                <_Text style={styles.auditKey}>Current Task Status:</_Text>
                <_Text style={styles.auditVal}>
                  {getTaskStatusBadge(executingTask.taskStatus)}
                </_Text>
              </_View>
            </_View>

            {executingTask.sopVersion?.instructions ? (
              <_View style={styles.instructionsBanner}>
                <_Icon name="info" size={16} color={COLORS.primary} />
                <_Text style={styles.instructionsBannerText}>
                  {executingTask.sopVersion.instructions}
                </_Text>
              </_View>
            ) : null}

            <_Text style={[styles.formLabel, { marginTop: 14 }]}>
              Checklist Verification Items
            </_Text>

            {executingTask.sopVersion?.checklistItems?.map((item, idx) => {
              const currentResult = executingTask.results?.find(
                (r) => String(r.checklistItemId) === String(item.id)
              );
              const isSaving = savingResultId === item.id;

              return (
                <_View key={String(item.id)} style={styles.checkItemCard}>
                  <_View style={styles.checkItemHeader}>
                    <_View style={styles.itemIndexBubble}>
                      <_Text style={styles.itemIndexText}>{idx + 1}</_Text>
                    </_View>
                    <_View style={{ flex: 1 }}>
                      <_Text style={styles.checkItemDesc}>{item.description}</_Text>
                      {item.isCritical && (
                        <_Text style={styles.criticalNotice}>* Critical Food Safety Item</_Text>
                      )}
                    </_View>
                    {isSaving && <_ActivityIndicator size="small" color={COLORS.primary} />}
                  </_View>

                  <_View style={styles.checkItemActions}>
                    <_Pressable
                      style={[
                        styles.resultBtn,
                        currentResult?.resultStatus === "PASS" && styles.resultBtnPassActive,
                      ]}
                      onPress={() => handleItemResult(item, "PASS")}
                      disabled={isSaving}
                    >
                      <_Icon
                        name="check"
                        size={14}
                        color={currentResult?.resultStatus === "PASS" ? "#FFFFFF" : COLORS.success}
                      />
                      <_Text
                        style={[
                          styles.resultBtnText,
                          currentResult?.resultStatus === "PASS" && styles.resultBtnTextActive,
                        ]}
                      >
                        PASS
                      </_Text>
                    </_Pressable>

                    <_Pressable
                      style={[
                        styles.resultBtn,
                        currentResult?.resultStatus === "FAIL" && styles.resultBtnFailActive,
                      ]}
                      onPress={() => handleItemResult(item, "FAIL")}
                      disabled={isSaving}
                    >
                      <_Icon
                        name="x"
                        size={14}
                        color={currentResult?.resultStatus === "FAIL" ? "#FFFFFF" : COLORS.critical}
                      />
                      <_Text
                        style={[
                          styles.resultBtnText,
                          currentResult?.resultStatus === "FAIL" && styles.resultBtnTextActive,
                        ]}
                      >
                        FAIL
                      </_Text>
                    </_Pressable>

                    <_Pressable
                      style={[
                        styles.resultBtn,
                        currentResult?.resultStatus === "NA" && styles.resultBtnNaActive,
                      ]}
                      onPress={() => handleItemResult(item, "NA")}
                      disabled={isSaving}
                    >
                      <_Text
                        style={[
                          styles.resultBtnText,
                          currentResult?.resultStatus === "NA" && styles.resultBtnTextActive,
                        ]}
                      >
                        N/A
                      </_Text>
                    </_Pressable>
                  </_View>
                </_View>
              );
            })}

            <_View style={styles.modalFooter}>
              <_Button
                title="Done / Close"
                variant="primary"
                onPress={() => {
                  setExecModalOpen(false);
                  loadTasks();
                }}
              />
            </_View>
          </_ScrollView>
        )}
      </_Modal>

      {/* ================= CREATE SOP MODAL ================= */}
      <_Modal
        visible={createSopModalOpen}
        onClose={() => setCreateSopModalOpen(false)}
        title="Formulate New Standard Operating Procedure (SOP)"
      >
        <_ScrollView style={styles.modalScroll}>
          {sopFormError && (
            <_View style={styles.formErrorBanner}>
              <_Icon name="alert-circle" size={16} color={COLORS.critical} />
              <_Text style={styles.formErrorText}>{sopFormError}</_Text>
            </_View>
          )}

          <_Text style={styles.formLabel}>Procedure Title *</_Text>
          <_TextInput
            style={styles.textInput}
            placeholder="e.g. Deep Cleaning of Fryers & Grease Traps"
            placeholderTextColor={COLORS.textMuted}
            value={sopForm.title}
            onChangeText={(txt) => setSopForm((p) => ({ ...p, title: txt }))}
          />

          <_Text style={styles.formLabel}>Category *</_Text>
          <_View style={styles.selectWrap}>
            {SOP_CATEGORIES.filter((c) => c.value !== "ALL").map((c) => (
              <_Pressable
                key={c.value}
                style={[styles.selectChip, sopForm.category === c.value && styles.selectChipActive]}
                onPress={() => setSopForm((p) => ({ ...p, category: c.value }))}
              >
                <_Text
                  style={[
                    styles.selectChipText,
                    sopForm.category === c.value && styles.selectChipTextActive,
                  ]}
                >
                  {c.label}
                </_Text>
              </_Pressable>
            ))}
          </_View>

          <_Text style={styles.formLabel}>Responsible Role *</_Text>
          <_View style={styles.selectWrap}>
            {["MANAGER", "CHEF", "KITCHEN_STAFF"].map((role) => (
              <_Pressable
                key={role}
                style={[
                  styles.selectChip,
                  sopForm.responsibleRole === role && styles.selectChipActive,
                ]}
                onPress={() => setSopForm((p) => ({ ...p, responsibleRole: role }))}
              >
                <_Text
                  style={[
                    styles.selectChipText,
                    sopForm.responsibleRole === role && styles.selectChipTextActive,
                  ]}
                >
                  {role}
                </_Text>
              </_Pressable>
            ))}
          </_View>

          <_Text style={styles.formLabel}>Operational Purpose</_Text>
          <_TextInput
            style={styles.textInput}
            placeholder="Why is this procedure required? e.g. Cross-contamination prevention..."
            placeholderTextColor={COLORS.textMuted}
            value={sopForm.purpose}
            onChangeText={(txt) => setSopForm((p) => ({ ...p, purpose: txt }))}
          />

          <_Text style={styles.formLabel}>Detailed Execution Instructions *</_Text>
          <_TextInput
            style={styles.textArea}
            multiline
            numberOfLines={3}
            placeholder="Step-by-step instructions for kitchen crew..."
            placeholderTextColor={COLORS.textMuted}
            value={sopForm.instructions}
            onChangeText={(txt) => setSopForm((p) => ({ ...p, instructions: txt }))}
          />

          <_View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 16,
            }}
          >
            <_Text style={styles.formLabel}>Checklist Items *</_Text>
            <_Button title="+ Add Item" variant="outline" size="small" onPress={handleAddSopItem} />
          </_View>

          {sopForm.checklistItems.map((item, idx) => (
            <_View key={idx} style={styles.itemBuilderRow}>
              <_Text style={styles.itemIdxText}>#{idx + 1}</_Text>
              <_TextInput
                style={[styles.textInput, { flex: 1 }]}
                placeholder={`Checklist item ${idx + 1}...`}
                placeholderTextColor={COLORS.textMuted}
                value={item.description}
                onChangeText={(txt) => {
                  const copy = [...sopForm.checklistItems];
                  copy[idx].description = txt;
                  setSopForm((p) => ({ ...p, checklistItems: copy }));
                }}
              />
              <_Pressable
                style={[
                  styles.criticalToggleBtn,
                  item.isCritical && styles.criticalToggleBtnActive,
                ]}
                onPress={() => {
                  const copy = [...sopForm.checklistItems];
                  copy[idx].isCritical = !copy[idx].isCritical;
                  setSopForm((p) => ({ ...p, checklistItems: copy }));
                }}
              >
                <_Text
                  style={[
                    styles.criticalToggleText,
                    item.isCritical && styles.criticalToggleTextActive,
                  ]}
                >
                  Critical
                </_Text>
              </_Pressable>
              {sopForm.checklistItems.length > 1 && (
                <_Pressable onPress={() => handleRemoveSopItem(idx)} style={styles.removeItemBtn}>
                  <_Icon name="trash-2" size={16} color={COLORS.critical} />
                </_Pressable>
              )}
            </_View>
          ))}

          <_View style={styles.modalFooter}>
            <_Button
              title="Cancel"
              variant="outline"
              onPress={() => setCreateSopModalOpen(false)}
              disabled={sopSubmitting}
            />
            <_Button
              title={sopSubmitting ? "Creating..." : "Save & Publish SOP"}
              variant="primary"
              onPress={handleCreateSopSubmit}
              disabled={sopSubmitting}
            />
          </_View>
        </_ScrollView>
      </_Modal>
    </_ScrollView>
  );
}
