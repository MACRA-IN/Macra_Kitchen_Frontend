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
import {
  fetchSops,
  createSop,
  toggleSopStatus,
  fetchTasks,
  createTask,
  updateTaskStatus,
  submitTaskResult,
} from "../services/sops.service";
import { fetchStores } from "../services/stores.service";
import { fetchStaff } from "../services/staff.service";
import { getCurrentStaff } from "../services/api-client";

const SOP_CATEGORIES = [
  { label: "All Categories", value: "ALL" },
  { label: "Opening", value: "OPENING" },
  { label: "Preparation", value: "PREPARATION" },
  { label: "Quality", value: "QUALITY" },
  { label: "Packaging", value: "PACKAGING" },
  { label: "Cleaning", value: "CLEANING" },
  { label: "Closing", value: "CLOSING" },
];

const TASK_STATUSES = [
  { label: "All Tasks", value: "ALL" },
  { label: "Scheduled", value: "SCHEDULED" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
];

export default function SOPsChecklistsScreen({ selectedStore, onSelectStore, onNavigateModule }) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 992;

  // Active Tab: "tasks" (Daily Checklists) or "sops" (Master SOPs Directory)
  const [activeTab, setActiveTab] = useState("tasks");

  // Tasks (Checklist executions) state
  const [tasksLoading, setTasksLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [taskStatusFilter, setTaskStatusFilter] = useState("ALL");
  const [tasksError, setTasksError] = useState(null);

  // SOPs state
  const [sopsLoading, setSopsLoading] = useState(true);
  const [sops, setSops] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [sopSearch, setSopSearch] = useState("");
  const [sopsError, setSopsError] = useState(null);

  // Metadata
  const [stores, setStores] = useState([]);
  const [staffList, setStaffList] = useState([]);

  // Modals state
  // 1. Schedule Task Modal
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [scheduleSubmitting, setScheduleSubmitting] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    sopId: "",
    storeId: "",
    assignedStaffId: "",
  });
  const [scheduleError, setScheduleError] = useState(null);

  // 2. Interactive Checklist Execution Modal
  const [executingTask, setExecutingTask] = useState(null);
  const [execModalOpen, setExecModalOpen] = useState(false);
  const [savingResultId, setSavingResultId] = useState(null);

  // 3. Create SOP Modal
  const [createSopModalOpen, setCreateSopModalOpen] = useState(false);
  const [sopSubmitting, setSopSubmitting] = useState(false);
  const [sopForm, setSopForm] = useState({
    title: "",
    purpose: "",
    category: "OPENING",
    responsibleRole: "MANAGER",
    instructions: "",
    checklistItems: [
      { description: "", displayOrder: 1, isCritical: false, requiresEvidence: false },
    ],
  });
  const [sopFormError, setSopFormError] = useState(null);

  // Helper to extract storeId whether selectedStore is a string, object, or 'ALL'
  const getStoreId = (st) => {
    if (!st || st === "ALL") return null;
    if (typeof st === "object" && st.id) return String(st.id);
    return String(st);
  };

  // Load stores & staff metadata
  useEffect(() => {
    async function loadMeta() {
      try {
        const [storesData, staffData] = await Promise.all([
          fetchStores().catch(() => []),
          fetchStaff().catch(() => []),
        ]);
        setStores(storesData);
        setStaffList(staffData);

        const initialStore =
          getStoreId(selectedStore) || (storesData[0]?.id ? String(storesData[0].id) : "");
        if (initialStore && !scheduleForm.storeId) {
          setScheduleForm((prev) => ({ ...prev, storeId: initialStore }));
        }
        if (staffData.length > 0 && !scheduleForm.assignedStaffId) {
          setScheduleForm((prev) => ({ ...prev, assignedStaffId: String(staffData[0].id) }));
        }
      } catch (err) {
        console.warn("Failed to load metadata:", err);
      }
    }
    loadMeta();
  }, [selectedStore]);

  // Load Tasks
  const loadTasks = useCallback(async () => {
    try {
      setTasksLoading(true);
      setTasksError(null);
      const storeIdParam = getStoreId(selectedStore);
      const data = await fetchTasks({
        storeId: storeIdParam,
        taskStatus: taskStatusFilter,
      });
      setTasks(data);
    } catch (err) {
      console.error("Error loading checklist tasks:", err);
      setTasksError(err?.message || "Failed to load checklist tasks.");
    } finally {
      setTasksLoading(false);
    }
  }, [selectedStore, taskStatusFilter]);

  // Load SOPs
  const loadSops = useCallback(async () => {
    try {
      setSopsLoading(true);
      setSopsError(null);
      const data = await fetchSops({
        category: categoryFilter,
        search: sopSearch,
      });
      setSops(data);
    } catch (err) {
      console.error("Error loading SOPs:", err);
      setSopsError(err?.message || "Failed to load master SOP directory.");
    } finally {
      setSopsLoading(false);
    }
  }, [categoryFilter, sopSearch]);

  useEffect(() => {
    if (activeTab === "tasks") {
      loadTasks();
    } else {
      loadSops();
    }
  }, [activeTab, loadTasks, loadSops]);

  // Handle Schedule Task Submit
  const handleScheduleSubmit = async () => {
    if (!scheduleForm.sopId) {
      setScheduleError("Please select a standard operating procedure.");
      return;
    }
    if (!scheduleForm.storeId) {
      setScheduleError("Please select a kitchen store.");
      return;
    }
    if (!scheduleForm.assignedStaffId) {
      setScheduleError("Please assign a responsible staff member.");
      return;
    }

    try {
      setScheduleSubmitting(true);
      setScheduleError(null);
      await createTask({
        sopId: scheduleForm.sopId,
        storeId: scheduleForm.storeId,
        assignedStaffId: scheduleForm.assignedStaffId,
        scheduledAt: new Date().toISOString(),
      });
      setScheduleModalOpen(false);
      await loadTasks();
    } catch (err) {
      console.error("Failed to schedule checklist run:", err);
      setScheduleError(err?.message || "Failed to schedule checklist run.");
    } finally {
      setScheduleSubmitting(false);
    }
  };

  // Open Interactive Checklist Runner
  const handleOpenExecution = (task) => {
    setExecutingTask(task);
    setExecModalOpen(true);
  };

  // Submit Result for single checklist item
  const handleItemResult = async (item, status) => {
    if (!executingTask) return;
    try {
      setSavingResultId(item.id);
      const currentStaff = getCurrentStaff();
      const staffId = currentStaff?.id ? String(currentStaff.id) : "1";

      const updatedTask = await submitTaskResult(executingTask.id, {
        checklistItemId: item.id,
        completedByStaffId: staffId,
        resultStatus: status,
      });
      setExecutingTask(updatedTask);
      // Also update in tasks list
      setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
    } catch (err) {
      console.error("Failed to submit checklist item result:", err);
      alert(err?.message || "Failed to submit result.");
    } finally {
      setSavingResultId(null);
    }
  };

  // Add Item in SOP Form
  const handleAddSopItem = () => {
    setSopForm((prev) => ({
      ...prev,
      checklistItems: [
        ...prev.checklistItems,
        {
          description: "",
          displayOrder: prev.checklistItems.length + 1,
          isCritical: false,
          requiresEvidence: false,
        },
      ],
    }));
  };

  // Remove Item in SOP Form
  const handleRemoveSopItem = (idx) => {
    setSopForm((prev) => ({
      ...prev,
      checklistItems: prev.checklistItems.filter((_, i) => i !== idx),
    }));
  };

  // Handle SOP Creation
  const handleCreateSopSubmit = async () => {
    if (!sopForm.title.trim()) {
      setSopFormError("Please enter an SOP title.");
      return;
    }
    if (!sopForm.instructions.trim()) {
      setSopFormError("Please provide preparation or execution instructions.");
      return;
    }
    const validItems = sopForm.checklistItems.filter((i) => i.description.trim());
    if (validItems.length === 0) {
      setSopFormError("Please specify at least one verification checklist item.");
      return;
    }

    try {
      setSopSubmitting(true);
      setSopFormError(null);
      const currentStaff = getCurrentStaff();
      const staffId = currentStaff?.id ? String(currentStaff.id) : "1";

      await createSop({
        title: sopForm.title.trim(),
        purpose: sopForm.purpose.trim() || undefined,
        category: sopForm.category,
        responsibleRole: sopForm.responsibleRole,
        instructions: sopForm.instructions.trim(),
        createdByStaffId: staffId,
        checklistItems: validItems,
      });
      setCreateSopModalOpen(false);
      setSopForm({
        title: "",
        purpose: "",
        category: "OPENING",
        responsibleRole: "MANAGER",
        instructions: "",
        checklistItems: [
          { description: "", displayOrder: 1, isCritical: false, requiresEvidence: false },
        ],
      });
      await loadSops();
    } catch (err) {
      console.error("Failed to create SOP:", err);
      setSopFormError(err?.message || "Failed to create SOP.");
    } finally {
      setSopSubmitting(false);
    }
  };

  // Metrics Calculation
  const totalSops = sops.length;
  const activeSops = sops.filter((s) => s.isActive).length;
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.taskStatus === "COMPLETED").length;
  const inProgressTasks = tasks.filter((t) => t.taskStatus === "IN_PROGRESS").length;
  const complianceRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const getCategoryBadge = (cat) => {
    switch (cat) {
      case "OPENING":
        return <Badge variant="primary" label="Opening" />;
      case "CLOSING":
        return <Badge variant="warning" label="Closing" />;
      case "CLEANING":
        return <Badge variant="success" label="Cleaning" />;
      case "QUALITY":
        return <Badge variant="critical" label="Quality" />;
      case "PREPARATION":
        return <Badge variant="primary" label="Preparation" />;
      default:
        return <Badge variant="default" label={cat || "General"} />;
    }
  };

  const getTaskStatusBadge = (status) => {
    switch (status) {
      case "SCHEDULED":
        return <Badge variant="warning" label="Scheduled" />;
      case "IN_PROGRESS":
        return <Badge variant="primary" label="In Progress" />;
      case "COMPLETED":
        return <Badge variant="success" label="Completed" />;
      case "SKIPPED":
        return <Badge variant="danger" label="Skipped" />;
      default:
        return <Badge variant="default" label={status || "Unknown"} />;
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>SOPs, Food Safety & Checklists</Text>
          <Text style={styles.subtitle}>
            Standard operating procedures, hygiene verification, opening/closing audits, and staff
            compliance tasks.
          </Text>
        </View>
        <View style={styles.headerRight}>
          {activeTab === "tasks" ? (
            <Button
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
            <Button
              title="Create New SOP"
              icon="plus"
              variant="primary"
              onPress={() => {
                setSopFormError(null);
                setCreateSopModalOpen(true);
              }}
            />
          )}
        </View>
      </View>

      {/* Tab Selector */}
      <View style={styles.tabBar}>
        <Pressable
          style={[styles.tabButton, activeTab === "tasks" && styles.tabButtonActive]}
          onPress={() => setActiveTab("tasks")}
        >
          <Icon
            name="check-square"
            size={18}
            color={activeTab === "tasks" ? COLORS.primary : COLORS.textSecondary}
          />
          <Text style={[styles.tabButtonText, activeTab === "tasks" && styles.tabButtonTextActive]}>
            Daily Checklists & Execution
          </Text>
        </Pressable>

        <Pressable
          style={[styles.tabButton, activeTab === "sops" && styles.tabButtonActive]}
          onPress={() => setActiveTab("sops")}
        >
          <Icon
            name="book-open"
            size={18}
            color={activeTab === "sops" ? COLORS.primary : COLORS.textSecondary}
          />
          <Text style={[styles.tabButtonText, activeTab === "sops" && styles.tabButtonTextActive]}>
            Master SOP Directory
          </Text>
        </Pressable>
      </View>

      {/* Metrics Row */}
      <View style={styles.metricsGrid}>
        <Card style={styles.metricCard}>
          <View style={styles.metricHeader}>
            <Text style={styles.metricLabel}>Active Procedures</Text>
            <View style={[styles.metricIconWrap, { backgroundColor: COLORS.primaryLight }]}>
              <Icon name="book" size={18} color={COLORS.primary} />
            </View>
          </View>
          <Text style={styles.metricValue}>{activeSops || totalSops}</Text>
          <Text style={styles.metricSub}>SOP definitions in database</Text>
        </Card>

        <Card style={styles.metricCard}>
          <View style={styles.metricHeader}>
            <Text style={styles.metricLabel}>Checklists Scheduled</Text>
            <View style={[styles.metricIconWrap, { backgroundColor: COLORS.warningBg }]}>
              <Icon name="clock" size={18} color={COLORS.warning} />
            </View>
          </View>
          <Text style={[styles.metricValue, { color: COLORS.warning }]}>{totalTasks}</Text>
          <Text style={styles.metricSub}>Execution instances logged</Text>
        </Card>

        <Card style={styles.metricCard}>
          <View style={styles.metricHeader}>
            <Text style={styles.metricLabel}>Completed Audits</Text>
            <View style={[styles.metricIconWrap, { backgroundColor: COLORS.successBg }]}>
              <Icon name="check-circle" size={18} color={COLORS.success} />
            </View>
          </View>
          <Text style={[styles.metricValue, { color: COLORS.success }]}>{completedTasks}</Text>
          <Text style={styles.metricSub}>100% verified checklist passes</Text>
        </Card>

        <Card style={styles.metricCard}>
          <View style={styles.metricHeader}>
            <Text style={styles.metricLabel}>Store Compliance</Text>
            <View style={[styles.metricIconWrap, { backgroundColor: COLORS.primarySoft }]}>
              <Icon name="award" size={18} color={COLORS.primaryHover} />
            </View>
          </View>
          <Text style={[styles.metricValue, { color: COLORS.primaryHover }]}>
            {totalTasks > 0 ? `${complianceRate}%` : "—"}
          </Text>
          <Text style={styles.metricSub}>Calculated from completed tasks</Text>
        </Card>
      </View>

      {/* TAB 1: DAILY CHECKLISTS & EXECUTION */}
      {activeTab === "tasks" && (
        <>
          {/* Filters Bar */}
          <Card style={styles.filterCard}>
            <View style={styles.filterRow}>
              <Text style={styles.filterLabel}>Filter By Task Status:</Text>
              <View style={styles.chipRow}>
                {TASK_STATUSES.map((opt) => (
                  <Pressable
                    key={opt.value}
                    style={[
                      styles.filterChip,
                      taskStatusFilter === opt.value && styles.filterChipActive,
                    ]}
                    onPress={() => setTaskStatusFilter(opt.value)}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        taskStatusFilter === opt.value && styles.filterChipTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </Card>

          {tasksLoading ? (
            <LoadingState message="Loading daily checklist executions..." />
          ) : tasksError ? (
            <Card style={styles.errorCard}>
              <Icon name="alert-triangle" size={32} color={COLORS.critical} />
              <Text style={styles.errorTitle}>Error Loading Tasks</Text>
              <Text style={styles.errorText}>{tasksError}</Text>
              <Button
                title="Retry"
                variant="outline"
                onPress={loadTasks}
                style={{ marginTop: 12 }}
              />
            </Card>
          ) : tasks.length === 0 ? (
            <Card style={styles.emptyCard}>
              <EmptyState
                icon="check-square"
                title="No Checklist Runs Found"
                description="There are currently zero checklist task instances scheduled or executed in the database for the selected criteria."
                actionLabel="Schedule First Checklist Run"
                onAction={() => {
                  setScheduleError(null);
                  setScheduleModalOpen(true);
                }}
              />
            </Card>
          ) : (
            <Card style={styles.tableCard}>
              <View style={styles.tableHeaderRow}>
                <Text style={[styles.tableColHeader, { flex: 1 }]}>Task ID</Text>
                <Text style={[styles.tableColHeader, { flex: 2.5 }]}>Standard Procedure (SOP)</Text>
                <Text style={[styles.tableColHeader, { flex: 1.5 }]}>Kitchen / Store</Text>
                <Text style={[styles.tableColHeader, { flex: 1.5 }]}>Assigned Staff</Text>
                <Text style={[styles.tableColHeader, { flex: 1.5 }]}>Scheduled At</Text>
                <Text style={[styles.tableColHeader, { flex: 1.5 }]}>Progress</Text>
                <Text style={[styles.tableColHeader, { flex: 1.2 }]}>Status</Text>
                <Text style={[styles.tableColHeader, { flex: 1.2, textAlign: "right" }]}>
                  Actions
                </Text>
              </View>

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
                  <View
                    key={String(task.id)}
                    style={[styles.tableRow, idx % 2 === 1 && styles.tableRowEven]}
                  >
                    <View style={[styles.tableCell, { flex: 1 }]}>
                      <Text style={styles.taskCodeText}>Task #{task.id}</Text>
                    </View>

                    <View style={[styles.tableCell, { flex: 2.5 }]}>
                      <Text style={styles.sopTitleText} numberOfLines={1}>
                        {task.sop?.title || "SOP Checklist"}
                      </Text>
                      <View style={{ flexDirection: "row", gap: 6, marginTop: 4 }}>
                        {getCategoryBadge(task.sop?.category)}
                        <Text style={styles.versionBadge}>
                          v{task.sopVersion?.versionNumber || 1}
                        </Text>
                      </View>
                    </View>

                    <View style={[styles.tableCell, { flex: 1.5 }]}>
                      <Text style={styles.storeText} numberOfLines={1}>
                        {task.store?.storeName || `Store #${task.storeId}`}
                      </Text>
                    </View>

                    <View style={[styles.tableCell, { flex: 1.5 }]}>
                      <Text style={styles.reporterNameText} numberOfLines={1}>
                        {task.assignedStaff?.name || `Staff #${task.assignedStaffId}`}
                      </Text>
                      <Text style={styles.reporterRoleText}>
                        {task.assignedStaff?.role || "STAFF"}
                      </Text>
                    </View>

                    <View style={[styles.tableCell, { flex: 1.5 }]}>
                      <Text style={styles.dateTimeText}>{schedTime}</Text>
                    </View>

                    <View style={[styles.tableCell, { flex: 1.5 }]}>
                      <View style={styles.progressBarWrap}>
                        <View style={[styles.progressBarFill, { width: `${progressPct}%` }]} />
                      </View>
                      <Text style={styles.progressText}>
                        {completedResults}/{totalItems} items ({progressPct}%)
                      </Text>
                    </View>

                    <View style={[styles.tableCell, { flex: 1.2 }]}>
                      {getTaskStatusBadge(task.taskStatus)}
                    </View>

                    <View style={[styles.tableCell, { flex: 1.2, alignItems: "flex-end" }]}>
                      <Button
                        title={task.taskStatus === "COMPLETED" ? "View Audit" : "Execute"}
                        variant={task.taskStatus === "COMPLETED" ? "outline" : "primary"}
                        size="small"
                        onPress={() => handleOpenExecution(task)}
                      />
                    </View>
                  </View>
                );
              })}
            </Card>
          )}
        </>
      )}

      {/* TAB 2: MASTER SOP DIRECTORY */}
      {activeTab === "sops" && (
        <>
          <Card style={styles.filterCard}>
            <View style={styles.filterRow}>
              <View style={styles.searchInputWrap}>
                <Icon name="search" size={18} color={COLORS.textMuted} style={styles.searchIcon} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search procedures by code or title..."
                  placeholderTextColor={COLORS.textMuted}
                  value={sopSearch}
                  onChangeText={setSopSearch}
                />
              </View>

              <View style={styles.filterGroup}>
                <Text style={styles.filterLabel}>Category:</Text>
                <View style={styles.chipRow}>
                  {SOP_CATEGORIES.map((cat) => (
                    <Pressable
                      key={cat.value}
                      style={[
                        styles.filterChip,
                        categoryFilter === cat.value && styles.filterChipActive,
                      ]}
                      onPress={() => setCategoryFilter(cat.value)}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          categoryFilter === cat.value && styles.filterChipTextActive,
                        ]}
                      >
                        {cat.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>
          </Card>

          {sopsLoading ? (
            <LoadingState message="Loading Master SOP Directory..." />
          ) : sopsError ? (
            <Card style={styles.errorCard}>
              <Icon name="alert-triangle" size={32} color={COLORS.critical} />
              <Text style={styles.errorTitle}>Error Loading SOPs</Text>
              <Text style={styles.errorText}>{sopsError}</Text>
              <Button
                title="Retry"
                variant="outline"
                onPress={loadSops}
                style={{ marginTop: 12 }}
              />
            </Card>
          ) : sops.length === 0 ? (
            <Card style={styles.emptyCard}>
              <EmptyState
                icon="book-open"
                title="No Standard Operating Procedures"
                description="The SOP library currently contains zero records for the specified filter criteria."
                actionLabel="Create First SOP"
                onAction={() => {
                  setSopFormError(null);
                  setCreateSopModalOpen(true);
                }}
              />
            </Card>
          ) : (
            <View style={styles.sopGrid}>
              {sops.map((sop) => {
                const latestVersion = sop.versions?.[0];
                const itemsCount = latestVersion?.checklistItems?.length || 0;

                return (
                  <Card key={String(sop.id)} style={styles.sopCard}>
                    <View style={styles.sopCardHeader}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                        <Text style={styles.sopCodeText}>{sop.sopCode}</Text>
                        <Text style={styles.versionBadge}>
                          v{latestVersion?.versionNumber || 1}
                        </Text>
                      </View>
                      {getCategoryBadge(sop.category)}
                    </View>

                    <Text style={styles.sopCardTitle}>{sop.title}</Text>
                    {sop.purpose ? (
                      <Text style={styles.sopCardPurpose} numberOfLines={2}>
                        {sop.purpose}
                      </Text>
                    ) : null}

                    <View style={styles.sopMetaRow}>
                      <View style={styles.sopMetaItem}>
                        <Icon name="user-check" size={14} color={COLORS.textSecondary} />
                        <Text style={styles.sopMetaText}>Role: {sop.responsibleRole}</Text>
                      </View>
                      <View style={styles.sopMetaItem}>
                        <Icon name="list" size={14} color={COLORS.textSecondary} />
                        <Text style={styles.sopMetaText}>{itemsCount} check items</Text>
                      </View>
                    </View>

                    {latestVersion?.instructions && (
                      <View style={styles.sopInstructionsBox}>
                        <Text style={styles.sopInstructionsText} numberOfLines={3}>
                          {latestVersion.instructions}
                        </Text>
                      </View>
                    )}

                    <View style={styles.sopCardFooter}>
                      <Button
                        title="Schedule Execution"
                        variant="primary"
                        size="small"
                        onPress={() => {
                          setScheduleForm((p) => ({ ...p, sopId: String(sop.id) }));
                          setScheduleError(null);
                          setScheduleModalOpen(true);
                        }}
                      />
                      <Pressable
                        style={styles.toggleArchiveBtn}
                        onPress={async () => {
                          await toggleSopStatus(sop.id, !sop.isActive);
                          await loadSops();
                        }}
                      >
                        <Text style={styles.toggleArchiveText}>
                          {sop.isActive ? "Deactivate" : "Activate"}
                        </Text>
                      </Pressable>
                    </View>
                  </Card>
                );
              })}
            </View>
          )}
        </>
      )}

      {/* ================= SCHEDULE TASK MODAL ================= */}
      <Modal
        visible={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
        title="Schedule Checklist Run for Kitchen"
      >
        <ScrollView style={styles.modalScroll}>
          {scheduleError && (
            <View style={styles.formErrorBanner}>
              <Icon name="alert-circle" size={16} color={COLORS.critical} />
              <Text style={styles.formErrorText}>{scheduleError}</Text>
            </View>
          )}

          <Text style={styles.formLabel}>Select Standard Operating Procedure (SOP) *</Text>
          <View style={styles.selectWrap}>
            {sops.map((s) => (
              <Pressable
                key={String(s.id)}
                style={[
                  styles.selectChip,
                  scheduleForm.sopId === String(s.id) && styles.selectChipActive,
                ]}
                onPress={() => setScheduleForm((p) => ({ ...p, sopId: String(s.id) }))}
              >
                <Text
                  style={[
                    styles.selectChipText,
                    scheduleForm.sopId === String(s.id) && styles.selectChipTextActive,
                  ]}
                >
                  {s.sopCode} — {s.title}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.formLabel}>Select Kitchen Store *</Text>
          <View style={styles.selectWrap}>
            {stores.map((st) => (
              <Pressable
                key={String(st.id)}
                style={[
                  styles.selectChip,
                  scheduleForm.storeId === String(st.id) && styles.selectChipActive,
                ]}
                onPress={() => setScheduleForm((p) => ({ ...p, storeId: String(st.id) }))}
              >
                <Text
                  style={[
                    styles.selectChipText,
                    scheduleForm.storeId === String(st.id) && styles.selectChipTextActive,
                  ]}
                >
                  {st.storeName}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.formLabel}>Assigned Staff Member *</Text>
          <View style={styles.selectWrap}>
            {staffList.map((stf) => (
              <Pressable
                key={String(stf.id)}
                style={[
                  styles.selectChip,
                  scheduleForm.assignedStaffId === String(stf.id) && styles.selectChipActive,
                ]}
                onPress={() => setScheduleForm((p) => ({ ...p, assignedStaffId: String(stf.id) }))}
              >
                <Text
                  style={[
                    styles.selectChipText,
                    scheduleForm.assignedStaffId === String(stf.id) && styles.selectChipTextActive,
                  ]}
                >
                  {stf.name} ({stf.role})
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.modalFooter}>
            <Button
              title="Cancel"
              variant="outline"
              onPress={() => setScheduleModalOpen(false)}
              disabled={scheduleSubmitting}
            />
            <Button
              title={scheduleSubmitting ? "Scheduling..." : "Confirm & Schedule"}
              variant="primary"
              onPress={handleScheduleSubmit}
              disabled={scheduleSubmitting}
            />
          </View>
        </ScrollView>
      </Modal>

      {/* ================= INTERACTIVE CHECKLIST RUNNER MODAL ================= */}
      <Modal
        visible={execModalOpen}
        onClose={() => setExecModalOpen(false)}
        title={
          executingTask
            ? `Checklist Execution: ${executingTask.sop?.title || `Task #${executingTask.id}`}`
            : "Checklist Execution"
        }
      >
        {executingTask && (
          <ScrollView style={styles.modalScroll}>
            <View style={styles.auditCard}>
              <View style={styles.auditRow}>
                <Text style={styles.auditKey}>Kitchen Store:</Text>
                <Text style={styles.auditVal}>
                  {executingTask.store?.storeName || `Store #${executingTask.storeId}`}
                </Text>
              </View>
              <View style={styles.auditRow}>
                <Text style={styles.auditKey}>Assigned Staff:</Text>
                <Text style={styles.auditVal}>
                  {executingTask.assignedStaff?.name} ({executingTask.assignedStaff?.role})
                </Text>
              </View>
              <View style={styles.auditRow}>
                <Text style={styles.auditKey}>Current Task Status:</Text>
                <Text style={styles.auditVal}>{getTaskStatusBadge(executingTask.taskStatus)}</Text>
              </View>
            </View>

            {executingTask.sopVersion?.instructions ? (
              <View style={styles.instructionsBanner}>
                <Icon name="info" size={16} color={COLORS.primary} />
                <Text style={styles.instructionsBannerText}>
                  {executingTask.sopVersion.instructions}
                </Text>
              </View>
            ) : null}

            <Text style={[styles.formLabel, { marginTop: 14 }]}>Checklist Verification Items</Text>

            {executingTask.sopVersion?.checklistItems?.map((item, idx) => {
              const currentResult = executingTask.results?.find(
                (r) => String(r.checklistItemId) === String(item.id)
              );
              const isSaving = savingResultId === item.id;

              return (
                <View key={String(item.id)} style={styles.checkItemCard}>
                  <View style={styles.checkItemHeader}>
                    <View style={styles.itemIndexBubble}>
                      <Text style={styles.itemIndexText}>{idx + 1}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.checkItemDesc}>{item.description}</Text>
                      {item.isCritical && (
                        <Text style={styles.criticalNotice}>* Critical Food Safety Item</Text>
                      )}
                    </View>
                    {isSaving && <ActivityIndicator size="small" color={COLORS.primary} />}
                  </View>

                  <View style={styles.checkItemActions}>
                    <Pressable
                      style={[
                        styles.resultBtn,
                        currentResult?.resultStatus === "PASS" && styles.resultBtnPassActive,
                      ]}
                      onPress={() => handleItemResult(item, "PASS")}
                      disabled={isSaving}
                    >
                      <Icon
                        name="check"
                        size={14}
                        color={currentResult?.resultStatus === "PASS" ? "#FFFFFF" : COLORS.success}
                      />
                      <Text
                        style={[
                          styles.resultBtnText,
                          currentResult?.resultStatus === "PASS" && styles.resultBtnTextActive,
                        ]}
                      >
                        PASS
                      </Text>
                    </Pressable>

                    <Pressable
                      style={[
                        styles.resultBtn,
                        currentResult?.resultStatus === "FAIL" && styles.resultBtnFailActive,
                      ]}
                      onPress={() => handleItemResult(item, "FAIL")}
                      disabled={isSaving}
                    >
                      <Icon
                        name="x"
                        size={14}
                        color={currentResult?.resultStatus === "FAIL" ? "#FFFFFF" : COLORS.critical}
                      />
                      <Text
                        style={[
                          styles.resultBtnText,
                          currentResult?.resultStatus === "FAIL" && styles.resultBtnTextActive,
                        ]}
                      >
                        FAIL
                      </Text>
                    </Pressable>

                    <Pressable
                      style={[
                        styles.resultBtn,
                        currentResult?.resultStatus === "NA" && styles.resultBtnNaActive,
                      ]}
                      onPress={() => handleItemResult(item, "NA")}
                      disabled={isSaving}
                    >
                      <Text
                        style={[
                          styles.resultBtnText,
                          currentResult?.resultStatus === "NA" && styles.resultBtnTextActive,
                        ]}
                      >
                        N/A
                      </Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}

            <View style={styles.modalFooter}>
              <Button
                title="Done / Close"
                variant="primary"
                onPress={() => {
                  setExecModalOpen(false);
                  loadTasks();
                }}
              />
            </View>
          </ScrollView>
        )}
      </Modal>

      {/* ================= CREATE SOP MODAL ================= */}
      <Modal
        visible={createSopModalOpen}
        onClose={() => setCreateSopModalOpen(false)}
        title="Formulate New Standard Operating Procedure (SOP)"
      >
        <ScrollView style={styles.modalScroll}>
          {sopFormError && (
            <View style={styles.formErrorBanner}>
              <Icon name="alert-circle" size={16} color={COLORS.critical} />
              <Text style={styles.formErrorText}>{sopFormError}</Text>
            </View>
          )}

          <Text style={styles.formLabel}>Procedure Title *</Text>
          <TextInput
            style={styles.textInput}
            placeholder="e.g. Deep Cleaning of Fryers & Grease Traps"
            placeholderTextColor={COLORS.textMuted}
            value={sopForm.title}
            onChangeText={(txt) => setSopForm((p) => ({ ...p, title: txt }))}
          />

          <Text style={styles.formLabel}>Category *</Text>
          <View style={styles.selectWrap}>
            {SOP_CATEGORIES.filter((c) => c.value !== "ALL").map((c) => (
              <Pressable
                key={c.value}
                style={[styles.selectChip, sopForm.category === c.value && styles.selectChipActive]}
                onPress={() => setSopForm((p) => ({ ...p, category: c.value }))}
              >
                <Text
                  style={[
                    styles.selectChipText,
                    sopForm.category === c.value && styles.selectChipTextActive,
                  ]}
                >
                  {c.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.formLabel}>Responsible Role *</Text>
          <View style={styles.selectWrap}>
            {["MANAGER", "CHEF", "KITCHEN_STAFF"].map((role) => (
              <Pressable
                key={role}
                style={[
                  styles.selectChip,
                  sopForm.responsibleRole === role && styles.selectChipActive,
                ]}
                onPress={() => setSopForm((p) => ({ ...p, responsibleRole: role }))}
              >
                <Text
                  style={[
                    styles.selectChipText,
                    sopForm.responsibleRole === role && styles.selectChipTextActive,
                  ]}
                >
                  {role}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.formLabel}>Operational Purpose</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Why is this procedure required? e.g. Cross-contamination prevention..."
            placeholderTextColor={COLORS.textMuted}
            value={sopForm.purpose}
            onChangeText={(txt) => setSopForm((p) => ({ ...p, purpose: txt }))}
          />

          <Text style={styles.formLabel}>Detailed Execution Instructions *</Text>
          <TextInput
            style={styles.textArea}
            multiline
            numberOfLines={3}
            placeholder="Step-by-step instructions for kitchen crew..."
            placeholderTextColor={COLORS.textMuted}
            value={sopForm.instructions}
            onChangeText={(txt) => setSopForm((p) => ({ ...p, instructions: txt }))}
          />

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 16,
            }}
          >
            <Text style={styles.formLabel}>Checklist Items *</Text>
            <Button title="+ Add Item" variant="outline" size="small" onPress={handleAddSopItem} />
          </View>

          {sopForm.checklistItems.map((item, idx) => (
            <View key={idx} style={styles.itemBuilderRow}>
              <Text style={styles.itemIdxText}>#{idx + 1}</Text>
              <TextInput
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
              <Pressable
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
                <Text
                  style={[
                    styles.criticalToggleText,
                    item.isCritical && styles.criticalToggleTextActive,
                  ]}
                >
                  Critical
                </Text>
              </Pressable>
              {sopForm.checklistItems.length > 1 && (
                <Pressable onPress={() => handleRemoveSopItem(idx)} style={styles.removeItemBtn}>
                  <Icon name="trash-2" size={16} color={COLORS.critical} />
                </Pressable>
              )}
            </View>
          ))}

          <View style={styles.modalFooter}>
            <Button
              title="Cancel"
              variant="outline"
              onPress={() => setCreateSopModalOpen(false)}
              disabled={sopSubmitting}
            />
            <Button
              title={sopSubmitting ? "Creating..." : "Save & Publish SOP"}
              variant="primary"
              onPress={handleCreateSopSubmit}
              disabled={sopSubmitting}
            />
          </View>
        </ScrollView>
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
  tabBar: {
    flexDirection: "row",
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 4,
    alignSelf: "flex-start",
    gap: 4,
  },
  tabButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  tabButtonActive: {
    backgroundColor: COLORS.primaryLight,
  },
  tabButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  tabButtonTextActive: {
    color: COLORS.primary,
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
  taskCodeText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primary,
  },
  sopTitleText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  versionBadge: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.textSecondary,
    backgroundColor: COLORS.surfaceActive,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  storeText: {
    fontSize: 13,
    color: COLORS.textPrimary,
    fontWeight: "500",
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
  dateTimeText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  progressBarWrap: {
    height: 6,
    backgroundColor: COLORS.borderSubtle,
    borderRadius: 3,
    overflow: "hidden",
    width: "100%",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: COLORS.success,
  },
  progressText: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 4,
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
  sopGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  sopCard: {
    flex: 1,
    minWidth: 320,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    gap: 10,
  },
  sopCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sopCodeText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primary,
  },
  sopCardTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  sopCardPurpose: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  sopMetaRow: {
    flexDirection: "row",
    gap: 16,
  },
  sopMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sopMetaText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  sopInstructionsBox: {
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: 6,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  sopInstructionsText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  sopCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  toggleArchiveBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  toggleArchiveText: {
    fontSize: 11,
    color: COLORS.textMuted,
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
  textInput: {
    backgroundColor: COLORS.background,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
    fontSize: 13,
    color: COLORS.textPrimary,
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
  instructionsBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.primaryLight,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  instructionsBannerText: {
    fontSize: 11,
    color: COLORS.primary,
    flex: 1,
    lineHeight: 18,
  },
  checkItemCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 14,
    marginBottom: 10,
    gap: 12,
  },
  checkItemHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  itemIndexBubble: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.surfaceActive,
    alignItems: "center",
    justifyContent: "center",
  },
  itemIndexText: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.textSecondary,
  },
  checkItemDesc: {
    fontSize: 13,
    color: COLORS.textPrimary,
    lineHeight: 18,
  },
  criticalNotice: {
    fontSize: 11,
    color: COLORS.critical,
    fontWeight: "600",
    marginTop: 2,
  },
  checkItemActions: {
    flexDirection: "row",
    gap: 8,
  },
  resultBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceSubtle,
  },
  resultBtnPassActive: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  resultBtnFailActive: {
    backgroundColor: COLORS.critical,
    borderColor: COLORS.critical,
  },
  resultBtnNaActive: {
    backgroundColor: COLORS.textSecondary,
    borderColor: COLORS.textSecondary,
  },
  resultBtnText: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.textSecondary,
  },
  resultBtnTextActive: {
    color: "#FFFFFF",
  },
  itemBuilderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  itemIdxText: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.textMuted,
    width: 24,
  },
  criticalToggleBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceSubtle,
  },
  criticalToggleBtnActive: {
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.critical,
  },
  criticalToggleText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  criticalToggleTextActive: {
    color: COLORS.critical,
    fontWeight: "700",
  },
  removeItemBtn: {
    padding: 6,
  },
});
