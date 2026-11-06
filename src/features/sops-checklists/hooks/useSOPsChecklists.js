import { useState, useEffect, useCallback } from "react";
import {
  fetchSops,
  createSop,
  toggleSopStatus,
  fetchTasks,
  createTask,
  updateTaskStatus,
  submitTaskResult,
} from "../../../services/sops.service";
import { fetchStores } from "../../../services/stores.service";
import { fetchStaff } from "../../../services/staff.service";
import { getCurrentStaff } from "../../../services/api-client";

export default function useSOPsChecklists({ selectedStore }) {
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

  return {
    activeTab,
    setActiveTab,
    tasksLoading,
    tasks,
    taskStatusFilter,
    setTaskStatusFilter,
    tasksError,
    sopsLoading,
    sops,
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
  };
}
