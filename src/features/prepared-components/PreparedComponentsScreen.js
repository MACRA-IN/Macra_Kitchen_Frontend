import {
  View as _View,
  Text as _Text,
  ScrollView as _ScrollView,
  TextInput as _TextInput,
  Pressable as _Pressable,
  Platform,
} from "react-native";
import { COLORS } from "../../theme/colors";
import _Icon from "../../components/ui/Icon";
import _Badge from "../../components/ui/Badge";
import _Button from "../../components/ui/Button";
import _Card from "../../components/ui/Card";
import _Modal from "../../components/ui/Modal";
import _EmptyState from "../../components/ui/EmptyState";
import _LoadingState from "../../components/ui/LoadingState";
import usePreparedComponents from "./hooks/usePreparedComponents";
import styles from "./PreparedComponentsScreen.styles";

export default function PreparedComponentsScreen({
  selectedStore,
  onSelectStore: _onSelectStore,
  onNavigateModule: _onNavigateModule,
}) {
  const {
    activeTab,
    setActiveTab,
    batchesLoading,
    batches,
    batchStatusFilter,
    setBatchStatusFilter,
    batchesError,
    componentsLoading,
    components,
    componentSearch,
    setComponentSearch,
    componentsError,
    stores,
    recipes,
    newCompModalOpen,
    setNewCompModalOpen,
    compForm,
    setCompForm,
    compSubmitting,
    compError,
    setCompError,
    startBatchModalOpen,
    setStartBatchModalOpen,
    batchForm,
    setBatchForm,
    batchSubmitting,
    batchError,
    setBatchError,
    consumeModalOpen,
    setConsumeModalOpen,
    activeBatchAction,
    setActiveBatchAction,
    usageQty,
    setUsageQty,
    usageReason,
    setUsageReason,
    actionSubmitting,
    actionError,
    setActionError,
    wasteModalOpen,
    setWasteModalOpen,
    viewBatchModalOpen,
    setViewBatchModalOpen,
    viewingBatch,
    viewLoading: _viewLoading,
    handleOpenViewBatch,
    editBatchModalOpen,
    setEditBatchModalOpen,
    editingBatch,
    editBatchForm,
    setEditBatchForm,
    editBatchSubmitting,
    editBatchError,
    setEditBatchError: _setEditBatchError,
    handleOpenEditBatch,
    handleUpdateBatchSubmit,
    deleteBatchModalOpen,
    setDeleteBatchModalOpen,
    deletingBatch,
    deleteReason,
    setDeleteReason,
    deleteSubmitting,
    deleteError,
    setDeleteError: _setDeleteError,
    handleOpenDeleteBatch,
    handleDeleteBatchSubmit,
    historyLoading,
    historyList,
    historyTotal,
    historyActionFilter,
    setHistoryActionFilter,
    historyStoreFilter,
    setHistoryStoreFilter,
    historyError,
    loadBatches,
    loadComponents,
    loadHistory: _loadHistory,
    handleCreateComponentSubmit,
    handleStartBatchSubmit,
    handleConsumeSubmit,
    handleWasteSubmit,
  } = usePreparedComponents({ selectedStore });

  // Helper for batch expiry status display
  const getExpiryBadge = (useByAt, status) => {
    if (status === "DEPLETED") return <_Badge label="DEPLETED" variant="neutral" size="sm" />;
    if (status === "EXPIRED") return <_Badge label="EXPIRED" variant="danger" size="sm" />;
    if (!useByAt) return <_Badge label="NO EXPIRY SET" variant="neutral" size="sm" />;

    const now = new Date();
    const expiry = new Date(useByAt);
    const diffHours = (expiry - now) / (1000 * 60 * 60);

    if (diffHours < 0) {
      return <_Badge label="EXPIRED" variant="danger" size="sm" />;
    } else if (diffHours <= 24) {
      return (
        <_Badge label={`EXPIRING SOON (${Math.round(diffHours)}h)`} variant="warning" size="sm" />
      );
    } else {
      return (
        <_Badge label={`VALID (${Math.round(diffHours / 24)}d left)`} variant="success" size="sm" />
      );
    }
  };

  // Helper for history action type badge
  const getActionBadge = (actionType) => {
    switch (actionType) {
      case "PREPARATION":
        return <_Badge label="PREPARED" variant="success" size="sm" />;
      case "USAGE":
        return <_Badge label="USAGE" variant="info" size="sm" />;
      case "SPOILAGE":
        return <_Badge label="SPOILAGE" variant="danger" size="sm" />;
      case "EDIT":
        return <_Badge label="EDITED" variant="warning" size="sm" />;
      case "DELETE":
        return <_Badge label="DELETED" variant="danger" size="sm" />;
      default:
        return <_Badge label={actionType || "EVENT"} variant="neutral" size="sm" />;
    }
  };

  return (
    <_ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Top Banner & Control Bar */}
      <_View style={styles.headerRow}>
        <_View style={styles.titleArea}>
          <_Text style={styles.screenTitle}>Prepared Components & Production Batches</_Text>
          <_Text style={styles.screenSubtitle}>
            Pre-prepped sub-recipes, kitchen batch tracking, use-by controls, and atomic ingredient
            consumption.
          </_Text>
        </_View>

        <_View style={styles.headerActions}>
          <_Button
            title="+ New Component"
            variant="secondary"
            size="md"
            onPress={() => {
              setCompError(null);
              setNewCompModalOpen(true);
            }}
          />
          <_Button
            title="+ Start Prep Batch"
            variant="primary"
            size="md"
            icon="plus"
            onPress={() => {
              setBatchError(null);
              setStartBatchModalOpen(true);
            }}
          />
        </_View>
      </_View>

      {/* Navigation Tabs */}
      <_View style={styles.tabsContainer}>
        <_Pressable
          style={[styles.tabButton, activeTab === "batches" && styles.tabButtonActive]}
          onPress={() => setActiveTab("batches")}
        >
          <_Icon
            name="layers"
            size={16}
            color={activeTab === "batches" ? COLORS.primary : COLORS.textSecondary}
          />
          <_Text style={[styles.tabText, activeTab === "batches" && styles.tabTextActive]}>
            Active Kitchen Batches ({batches.length})
          </_Text>
        </_Pressable>

        <_Pressable
          style={[styles.tabButton, activeTab === "catalog" && styles.tabButtonActive]}
          onPress={() => setActiveTab("catalog")}
        >
          <_Icon
            name="archive"
            size={16}
            color={activeTab === "catalog" ? COLORS.primary : COLORS.textSecondary}
          />
          <_Text style={[styles.tabText, activeTab === "catalog" && styles.tabTextActive]}>
            Master Component Catalog ({components.length})
          </_Text>
        </_Pressable>

        <_Pressable
          style={[styles.tabButton, activeTab === "history" && styles.tabButtonActive]}
          onPress={() => setActiveTab("history")}
        >
          <_Icon
            name="clock"
            size={16}
            color={activeTab === "history" ? COLORS.primary : COLORS.textSecondary}
          />
          <_Text style={[styles.tabText, activeTab === "history" && styles.tabTextActive]}>
            Prep History ({historyTotal})
          </_Text>
        </_Pressable>
      </_View>

      {/* ================= TAB 1: PRODUCTION BATCHES ================= */}
      {activeTab === "batches" ? (
        <_View>
          {/* Batches Filter Card */}
          <_Card style={styles.filterCard}>
            <_View style={styles.filterBar}>
              <_View style={styles.statusButtons}>
                {[
                  { id: "ALL", label: "All Statuses" },
                  { id: "ACTIVE", label: "Active Stock" },
                  { id: "DEPLETED", label: "Depleted" },
                ].map((btn) => {
                  const selected = batchStatusFilter === btn.id;
                  return (
                    <_Pressable
                      key={btn.id}
                      style={[styles.filterChip, selected && styles.filterChipSelected]}
                      onPress={() => setBatchStatusFilter(btn.id)}
                    >
                      <_Text
                        style={[styles.filterChipText, selected && styles.filterChipTextSelected]}
                      >
                        {btn.label}
                      </_Text>
                    </_Pressable>
                  );
                })}
              </_View>

              <_Text style={styles.storeFilterNotice}>
                Store: {selectedStore === "ALL" ? "All Kitchens" : `Kitchen #${selectedStore}`}
              </_Text>
            </_View>
          </_Card>

          {/* Batches Content */}
          {batchesLoading ? (
            <_LoadingState message="Loading prepared batches from PostgreSQL..." />
          ) : batchesError ? (
            <_Card style={styles.errorCard}>
              <_Icon name="alert-triangle" size={20} color={COLORS.critical} />
              <_Text style={styles.errorText}>{batchesError}</_Text>
              <_Button
                title="Retry"
                variant="secondary"
                size="sm"
                onPress={loadBatches}
                style={{ marginTop: 8 }}
              />
            </_Card>
          ) : batches.length === 0 ? (
            <_EmptyState
              icon="layers"
              title="No Production Batches Found"
              subtitle="There are no active or historical prepared component batches recorded for the selected kitchen. Click below to start a production batch."
              actionTitle="+ Start Preparation Batch"
              onAction={() => {
                setBatchError(null);
                setStartBatchModalOpen(true);
              }}
            />
          ) : (
            <_View style={styles.batchesGrid}>
              {batches.map((b) => {
                const compName =
                  b.component?.componentName || b.componentName || "Unknown Component";
                const compCode =
                  b.component?.componentCode || (b.componentId ? `PC#${b.componentId}` : "");
                const unit = b.component?.stockUnit || "units";
                const storeName = b.store?.storeName || b.storeName || `Store #${b.storeId}`;
                const storeCode = b.store?.storeCode || (b.storeId ? `ST#${b.storeId}` : "");
                const staffName = b.preparedStaffName || b.preparedBy?.name || "Kitchen Staff";
                const staffCode =
                  b.preparedBy?.staffCode ||
                  (b.preparedByStaffId || b.preparedBy?.id
                    ? `STF#${b.preparedByStaffId || b.preparedBy?.id}`
                    : "");
                const staffRole = b.preparedBy?.role || "CHEF";
                const preparedQty = Number(b.quantityPrepared);
                const remainingQty = Number(b.quantityRemaining);
                const prepDate = new Date(b.preparedAt).toLocaleString();
                const useByDate = b.useByAt ? new Date(b.useByAt).toLocaleString() : "None";
                const isActiveBatch = b.batchStatus === "ACTIVE" && remainingQty > 0;

                return (
                  <_Card key={b.id} style={styles.batchCard}>
                    {/* Header */}
                    <_View style={styles.cardHeader}>
                      <_View style={styles.batchTopRow}>
                        <_Text style={styles.batchCode}>
                          {b.batchCode}
                          {b.batchName ? ` • ${b.batchName}` : ""}
                        </_Text>
                        {getExpiryBadge(b.useByAt, b.batchStatus)}
                      </_View>
                      <_Text style={styles.componentNameTitle} numberOfLines={1}>
                        {compCode ? `${compCode} • ` : ""}
                        {compName}
                      </_Text>
                      <_Text style={styles.storeSubText}>
                        Kitchen: {storeCode ? `${storeCode} • ` : ""}
                        {storeName}
                      </_Text>
                    </_View>

                    {/* Stock Quantities Bar */}
                    <_View style={styles.qtyBox}>
                      <_View style={styles.qtyCol}>
                        <_Text style={styles.qtyLabel}>Remaining Stock</_Text>
                        <_Text
                          style={[
                            styles.qtyVal,
                            { color: remainingQty > 0 ? COLORS.primary : COLORS.textMuted },
                          ]}
                        >
                          {remainingQty.toFixed(2)} {unit}
                        </_Text>
                      </_View>

                      <_View style={styles.qtyDivider} />

                      <_View style={styles.qtyCol}>
                        <_Text style={styles.qtyLabel}>Initial Output</_Text>
                        <_Text style={styles.qtyVal}>
                          {preparedQty.toFixed(2)} {unit}
                        </_Text>
                      </_View>
                    </_View>

                    {/* Timestamps */}
                    <_View style={styles.timestampsBox}>
                      <_Text style={styles.tsText}>Prepared: {prepDate}</_Text>
                      <_Text style={styles.tsText}>Use-By: {useByDate}</_Text>
                      <_Text style={styles.tsStaff}>
                        By: {staffCode ? `${staffCode} • ` : ""}
                        {staffName} ({staffRole})
                      </_Text>
                    </_View>

                    {/* Operational & CRUD Action Buttons */}
                    <_View style={styles.batchActions}>
                      {/* Left Side: Kitchen Operations */}
                      <_View style={styles.batchOpsLeft}>
                        {isActiveBatch ? (
                          <>
                            <_Button
                              title="Record Usage"
                              variant="primary"
                              size="sm"
                              icon="repeat"
                              onPress={() => {
                                setActiveBatchAction(b);
                                setUsageQty("");
                                setUsageReason("");
                                setActionError(null);
                                setConsumeModalOpen(true);
                              }}
                            />
                            <_Button
                              title="Log Spoilage"
                              variant="neutral"
                              size="sm"
                              icon="alert-triangle"
                              onPress={() => {
                                setActiveBatchAction(b);
                                setUsageQty("");
                                setUsageReason("");
                                setActionError(null);
                                setWasteModalOpen(true);
                              }}
                            />
                          </>
                        ) : null}
                      </_View>

                      {/* Right Side: View, Edit, Delete */}
                      <_View style={styles.batchCrudRight}>
                        <_Button
                          title="View"
                          variant="neutral"
                          size="sm"
                          icon="eye"
                          onPress={() => handleOpenViewBatch(b)}
                        />
                        <_Button
                          title="Edit"
                          variant="neutral"
                          size="sm"
                          icon="edit"
                          onPress={() => handleOpenEditBatch(b)}
                        />
                        <_Button
                          title="Delete"
                          variant="danger"
                          size="sm"
                          icon="trash"
                          onPress={() => handleOpenDeleteBatch(b)}
                        />
                      </_View>
                    </_View>
                  </_Card>
                );
              })}
            </_View>
          )}
        </_View>
      ) : null}

      {/* ================= TAB 2: MASTER COMPONENTS CATALOG ================= */}
      {activeTab === "catalog" ? (
        <_View>
          {/* Catalog Filter Card */}
          <_Card style={styles.filterCard}>
            <_View style={styles.searchBox}>
              <_Icon name="search" size={16} color={COLORS.textSecondary} />
              <_TextInput
                style={styles.searchInput}
                placeholder="Search master components by code or name..."
                placeholderTextColor={COLORS.textMuted}
                value={componentSearch}
                onChangeText={setComponentSearch}
              />
              {componentSearch ? (
                <_Pressable onPress={() => setComponentSearch("")}>
                  <_Icon name="close" size={14} color={COLORS.textMuted} />
                </_Pressable>
              ) : null}
            </_View>
          </_Card>

          {/* Components Content */}
          {componentsLoading ? (
            <_LoadingState message="Loading master prepared components..." />
          ) : componentsError ? (
            <_Card style={styles.errorCard}>
              <_Icon name="alert-triangle" size={20} color={COLORS.critical} />
              <_Text style={styles.errorText}>{componentsError}</_Text>
              <_Button
                title="Retry"
                variant="secondary"
                size="sm"
                onPress={loadComponents}
                style={{ marginTop: 8 }}
              />
            </_Card>
          ) : components.length === 0 ? (
            <_EmptyState
              icon="archive"
              title="No Prepared Components Defined"
              subtitle="No sub-recipe components exist in the catalog. Add master components such as sauces, doughs, or marinated prep items."
              actionTitle="+ Add Prepared Component"
              onAction={() => {
                setCompError(null);
                setNewCompModalOpen(true);
              }}
            />
          ) : (
            <_View style={styles.componentsTableCard}>
              <_View style={styles.tableHeaderRow}>
                <_Text style={[styles.tableTh, { flex: 1.2 }]}>Item Code</_Text>
                <_Text style={[styles.tableTh, { flex: 2 }]}>Component Name</_Text>
                <_Text style={[styles.tableTh, { flex: 1 }]}>Stock Unit</_Text>
                <_Text style={[styles.tableTh, { flex: 1, textAlign: "right" }]}>
                  Active Batches
                </_Text>
                <_Text style={[styles.tableTh, { flex: 1.2, textAlign: "right" }]}>
                  Total In Stock
                </_Text>
                <_Text style={[styles.tableTh, { flex: 1.2, textAlign: "center" }]}>Action</_Text>
              </_View>

              {components.map((c) => (
                <_View key={c.id} style={styles.tableRow}>
                  <_Text style={[styles.tableTd, styles.codeFont, { flex: 1.2 }]}>
                    {c.componentCode}
                  </_Text>
                  <_Text style={[styles.tableTd, { flex: 2, fontWeight: "600" }]}>
                    {c.componentName}
                  </_Text>
                  <_Text style={[styles.tableTd, { flex: 1, color: COLORS.textSecondary }]}>
                    {c.stockUnit}
                  </_Text>
                  <_Text style={[styles.tableTd, { flex: 1, textAlign: "right" }]}>
                    {c.activeBatchesCount || 0} batches
                  </_Text>
                  <_Text
                    style={[styles.tableTd, { flex: 1.2, textAlign: "right", fontWeight: "700" }]}
                  >
                    {Number(c.totalRemaining || 0).toFixed(2)} {c.stockUnit}
                  </_Text>
                  <_View style={{ flex: 1.2, alignItems: "center" }}>
                    <_Button
                      title="Prepare"
                      variant="primary"
                      size="sm"
                      onPress={() => {
                        setBatchForm((p) => ({ ...p, componentId: c.id }));
                        setBatchError(null);
                        setStartBatchModalOpen(true);
                      }}
                    />
                  </_View>
                </_View>
              ))}
            </_View>
          )}
        </_View>
      ) : null}

      {/* ================= TAB 3: PREP HISTORY ================= */}
      {activeTab === "history" ? (
        <_View style={styles.historyContainer}>
          {/* History Filter Card */}
          <_Card style={styles.filterCard}>
            {/* Kitchen Store Filter Row */}
            <_View style={styles.historyFilterSection}>
              <_Text style={styles.filterSectionTitle}>Filter by Kitchen Store:</_Text>
              <_View style={styles.historyChipsContainer}>
                <_Pressable
                  style={[
                    styles.historyChip,
                    (historyStoreFilter === "ALL" || !historyStoreFilter) &&
                      styles.historyChipActive,
                  ]}
                  onPress={() => setHistoryStoreFilter("ALL")}
                >
                  <_Text
                    style={[
                      styles.historyChipText,
                      (historyStoreFilter === "ALL" || !historyStoreFilter) &&
                        styles.historyChipTextActive,
                    ]}
                  >
                    All Kitchens ({stores.length})
                  </_Text>
                </_Pressable>
                {stores.map((s) => {
                  const isSelected = String(historyStoreFilter) === String(s.id);
                  return (
                    <_Pressable
                      key={s.id}
                      style={[styles.historyChip, isSelected && styles.historyChipActive]}
                      onPress={() => setHistoryStoreFilter(String(s.id))}
                    >
                      <_Text
                        style={[styles.historyChipText, isSelected && styles.historyChipTextActive]}
                      >
                        {s.storeName}
                      </_Text>
                    </_Pressable>
                  );
                })}
              </_View>
            </_View>

            {/* Event Action Filter Row */}
            <_View style={[styles.historyFilterSection, { marginTop: 12 }]}>
              <_Text style={styles.filterSectionTitle}>Filter by Action Event:</_Text>
              <_View style={styles.historyChipsContainer}>
                {[
                  { id: "ALL", label: "All Events" },
                  { id: "PREPARATION", label: "Prepped Batches" },
                  { id: "USAGE", label: "Service Usage" },
                  { id: "SPOILAGE", label: "Spoilage / Wastage" },
                  { id: "EDIT", label: "Edits & Adjustments" },
                  { id: "DELETE", label: "Deleted Batches" },
                ].map((btn) => {
                  const selected = historyActionFilter === btn.id;
                  return (
                    <_Pressable
                      key={btn.id}
                      style={[styles.historyChip, selected && styles.historyChipActive]}
                      onPress={() => setHistoryActionFilter(btn.id)}
                    >
                      <_Text
                        style={[styles.historyChipText, selected && styles.historyChipTextActive]}
                      >
                        {btn.label}
                      </_Text>
                    </_Pressable>
                  );
                })}
              </_View>
            </_View>
          </_Card>

          {/* History List Content */}
          {historyLoading ? (
            <_LoadingState message="Loading kitchen prep history records..." />
          ) : historyError ? (
            <_EmptyState
              title="Failed to Load Prep History"
              description={historyError}
              icon="alert-circle"
            />
          ) : historyList.length === 0 ? (
            <_EmptyState
              title="No History Recorded"
              description="No preparation, service usage, or wastage records match the selected filter."
              icon="clock"
            />
          ) : (
            <_View style={styles.historyCardList}>
              {historyList.map((h) => {
                const deltaNum = Number(h.quantityDelta || 0);
                const isPositive = deltaNum > 0;
                const isNegative = deltaNum < 0;
                const compUnit = h.component?.stockUnit || "kg";
                const createdDate = new Date(h.createdAt).toLocaleString();

                return (
                  <_Card key={h.id} style={styles.historyItemCard}>
                    {/* Top Row: History ID, Action Badge, Time */}
                    <_View style={styles.historyCardTop}>
                      <_View style={styles.historyCodeBadge}>
                        <_Text style={styles.historyCodeText}>{h.historyCode}</_Text>
                        {getActionBadge(h.actionType)}
                        {h.batchCode ? (
                          <_Badge
                            label={`Batch: ${h.batchCode}${h.batchName ? ` (${h.batchName})` : ""}`}
                            variant="neutral"
                            size="sm"
                          />
                        ) : null}
                      </_View>
                      <_Text style={styles.historyTimeText}>{createdDate}</_Text>
                    </_View>

                    {/* Component & Kitchen Details */}
                    <_View style={styles.historyComponentRow}>
                      <_View style={{ flex: 1 }}>
                        <_Text style={styles.historyComponentName}>
                          {h.component?.componentCode ||
                          (h.componentId ? `PC#${h.componentId}` : "")
                            ? `${h.component?.componentCode || `PC#${h.componentId}`} • `
                            : ""}
                          {h.component?.componentName || h.componentName || "Prepared Component"}
                        </_Text>
                        <_Text style={styles.historyStoreName}>
                          Kitchen:{" "}
                          {h.store?.storeCode || (h.storeId ? `ST#${h.storeId}` : "")
                            ? `${h.store?.storeCode || `ST#${h.storeId}`} • `
                            : ""}
                          {h.store?.storeName || h.storeName || "Store"}
                        </_Text>
                      </_View>

                      {/* Delta Quantity Pill */}
                      <_View
                        style={[
                          styles.historyDeltaBadge,
                          isPositive
                            ? styles.historyDeltaPositive
                            : isNegative
                              ? styles.historyDeltaNegative
                              : styles.historyDeltaNeutral,
                        ]}
                      >
                        <_Text
                          style={
                            isPositive
                              ? styles.historyDeltaTextPositive
                              : isNegative
                                ? styles.historyDeltaTextNegative
                                : styles.historyDeltaTextNeutral
                          }
                        >
                          {isPositive ? `+${deltaNum.toFixed(2)}` : deltaNum.toFixed(2)} {compUnit}
                        </_Text>
                      </_View>
                    </_View>

                    {/* Resulting balance & staff note */}
                    <_View style={styles.historyMetaRow}>
                      <_Text style={styles.historyStaffText}>
                        Logged By:{" "}
                        {h.staff?.staffCode || (h.staffId ? `STF#${h.staffId}` : "")
                          ? `${h.staff?.staffCode || `STF#${h.staffId}`} • `
                          : ""}
                        {h.staff?.name || h.preparedStaffName || "Kitchen Staff"} (
                        {h.staff?.role || "CHEF"})
                        {h.resultingQuantity !== null && h.resultingQuantity !== undefined
                          ? ` • Balance: ${Number(h.resultingQuantity).toFixed(2)} ${compUnit}`
                          : ""}
                      </_Text>

                      {h.batch ? (
                        <_Button
                          title="View Batch"
                          variant="neutral"
                          size="sm"
                          icon="eye"
                          onPress={() => handleOpenViewBatch(h.batch)}
                        />
                      ) : null}
                    </_View>

                    {h.notes ? (
                      <_Text style={styles.historyNotesText}>Reason / Note: {h.notes}</_Text>
                    ) : null}
                  </_Card>
                );
              })}
            </_View>
          )}
        </_View>
      ) : null}

      {/* ================= MODAL 1: NEW PREPARED COMPONENT ================= */}
      <_Modal
        visible={newCompModalOpen}
        onClose={() => setNewCompModalOpen(false)}
        title="Create Prepared Component Item"
        subtitle="Register a new standardized prepped item into the catalog."
        maxWidth={460}
        primaryActionTitle={compSubmitting ? "Creating..." : "Save Component"}
        onPrimaryAction={handleCreateComponentSubmit}
        secondaryActionTitle="Cancel"
      >
        <_View>
          {compError ? (
            <_View style={styles.formAlertError}>
              <_Icon name="alert-triangle" size={16} color={COLORS.critical} />
              <_Text style={styles.formAlertText}>{compError}</_Text>
            </_View>
          ) : null}

          <_View style={styles.formGroup}>
            <_Text style={styles.formLabel}>Component Name *</_Text>
            <_TextInput
              style={styles.formInput}
              placeholder="e.g. Tomato Pizza Sauce Base"
              placeholderTextColor={COLORS.textMuted}
              value={compForm.componentName}
              onChangeText={(val) => setCompForm((p) => ({ ...p, componentName: val }))}
            />
          </_View>

          <_View style={styles.formGroup}>
            <_Text style={styles.formLabel}>Stock Unit of Measure *</_Text>
            <_TextInput
              style={styles.formInput}
              placeholder="e.g. kg, litres, portions, trays"
              placeholderTextColor={COLORS.textMuted}
              value={compForm.stockUnit}
              onChangeText={(val) => setCompForm((p) => ({ ...p, stockUnit: val }))}
            />
          </_View>
        </_View>
      </_Modal>

      {/* ================= MODAL 2: START PRODUCTION BATCH ================= */}
      <_Modal
        visible={startBatchModalOpen}
        onClose={() => setStartBatchModalOpen(false)}
        title="Start Kitchen Production Batch"
        subtitle="Create a tracked batch with use-by expiry and optional inventory deduction."
        maxWidth={520}
        primaryActionTitle={batchSubmitting ? "Creating Batch..." : "Produce Batch"}
        onPrimaryAction={handleStartBatchSubmit}
        secondaryActionTitle="Cancel"
      >
        <_ScrollView style={{ maxHeight: 460 }} showsVerticalScrollIndicator={false}>
          {batchError ? (
            <_View style={styles.formAlertError}>
              <_Icon name="alert-triangle" size={16} color={COLORS.critical} />
              <_Text style={styles.formAlertText}>{batchError}</_Text>
            </_View>
          ) : null}

          {/* Optional Batch Name */}
          <_View style={styles.formGroup}>
            <_Text style={styles.formLabel}>Batch Name (Optional)</_Text>
            <_TextInput
              style={styles.formInput}
              placeholder="e.g. Morning Rush Batch A"
              placeholderTextColor={COLORS.textMuted}
              value={batchForm.batchName || ""}
              onChangeText={(val) => setBatchForm((p) => ({ ...p, batchName: val }))}
            />
          </_View>

          {/* Component Selection */}
          <_View style={styles.formGroup}>
            <_Text style={styles.formLabel}>Prepared Component *</_Text>
            {Platform.OS === "web" ? (
              <select
                style={styles.webSelect}
                value={batchForm.componentId}
                onChange={(e) => setBatchForm((p) => ({ ...p, componentId: e.target.value }))}
              >
                <option value="">-- Choose Prepared Component --</option>
                {components.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.componentCode} • {c.componentName} [{c.stockUnit}]
                  </option>
                ))}
              </select>
            ) : (
              <_TextInput
                style={styles.formInput}
                placeholder="Component ID"
                value={batchForm.componentId}
                onChangeText={(val) => setBatchForm((p) => ({ ...p, componentId: val }))}
              />
            )}
          </_View>

          {/* Store Selection */}
          <_View style={styles.formGroup}>
            <_Text style={styles.formLabel}>Production Kitchen / Dark Store *</_Text>
            {Platform.OS === "web" ? (
              <select
                style={styles.webSelect}
                value={batchForm.storeId}
                onChange={(e) => setBatchForm((p) => ({ ...p, storeId: e.target.value }))}
              >
                <option value="">-- Choose Kitchen Store --</option>
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.storeCode} • {s.storeName}
                  </option>
                ))}
              </select>
            ) : (
              <_TextInput
                style={styles.formInput}
                placeholder="Store ID"
                value={batchForm.storeId}
                onChangeText={(val) => setBatchForm((p) => ({ ...p, storeId: val }))}
              />
            )}
          </_View>

          {/* Quantity & Shelf Life */}
          <_View style={styles.formRow}>
            <_View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
              <_Text style={styles.formLabel}>Batch Quantity *</_Text>
              <_TextInput
                style={styles.formInput}
                keyboardType="numeric"
                placeholder="e.g. 10.0"
                placeholderTextColor={COLORS.textMuted}
                value={batchForm.quantityPrepared}
                onChangeText={(val) => setBatchForm((p) => ({ ...p, quantityPrepared: val }))}
              />
            </_View>

            <_View style={[styles.formGroup, { flex: 1 }]}>
              <_Text style={styles.formLabel}>Shelf Life (Hours)</_Text>
              <_TextInput
                style={styles.formInput}
                keyboardType="numeric"
                placeholder="48"
                placeholderTextColor={COLORS.textMuted}
                value={batchForm.hoursValid}
                onChangeText={(val) => setBatchForm((p) => ({ ...p, hoursValid: val }))}
              />
            </_View>
          </_View>

          {/* Recipe Link & Inventory Consumption */}
          <_View style={styles.recipeLinkBox}>
            <_Text style={styles.recipeLinkTitle}>Recipe Ingredient Deductions (Optional)</_Text>
            <_Text style={styles.recipeLinkSubtitle}>
              Link a standardized recipe to automatically calculate and deduct raw ingredients from
              store inventory.
            </_Text>

            <_View style={[styles.formGroup, { marginTop: 8 }]}>
              <_Text style={styles.formLabel}>Associated Master Recipe</_Text>
              {Platform.OS === "web" ? (
                <select
                  style={styles.webSelect}
                  value={batchForm.recipeId}
                  onChange={(e) => setBatchForm((p) => ({ ...p, recipeId: e.target.value }))}
                >
                  <option value="">-- No recipe linkage (standalone batch) --</option>
                  {recipes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.productName || r.product?.name || r.recipeCode} ({r.recipeCode})
                    </option>
                  ))}
                </select>
              ) : (
                <_TextInput
                  style={styles.formInput}
                  placeholder="Recipe ID"
                  value={batchForm.recipeId}
                  onChangeText={(val) => setBatchForm((p) => ({ ...p, recipeId: val }))}
                />
              )}
            </_View>

            {batchForm.recipeId ? (
              <_Pressable
                style={styles.toggleRow}
                onPress={() =>
                  setBatchForm((p) => ({ ...p, consumeIngredients: !p.consumeIngredients }))
                }
              >
                <_View
                  style={[styles.checkbox, batchForm.consumeIngredients && styles.checkboxActive]}
                >
                  {batchForm.consumeIngredients ? (
                    <_Icon name="check-square" size={14} color="#FFF" />
                  ) : null}
                </_View>
                <_Text style={styles.toggleText}>
                  Atomically deduct required ingredient stock from store inventory
                </_Text>
              </_Pressable>
            ) : null}
          </_View>
        </_ScrollView>
      </_Modal>

      {/* ================= MODAL 3: RECORD BATCH USAGE ================= */}
      <_Modal
        visible={consumeModalOpen}
        onClose={() => setConsumeModalOpen(false)}
        title="Record Batch Usage"
        subtitle={`Batch: ${activeBatchAction?.batchCode || ""} • ${activeBatchAction?.component?.componentName || ""}`}
        maxWidth={460}
        primaryActionTitle={actionSubmitting ? "Recording..." : "Confirm Usage"}
        onPrimaryAction={handleConsumeSubmit}
        secondaryActionTitle="Cancel"
      >
        <_View>
          {actionError ? (
            <_View style={styles.formAlertError}>
              <_Icon name="alert-triangle" size={16} color={COLORS.critical} />
              <_Text style={styles.formAlertText}>{actionError}</_Text>
            </_View>
          ) : null}

          <_View style={styles.infoBanner}>
            <_Text style={styles.infoBannerText}>
              Available Remaining: {Number(activeBatchAction?.quantityRemaining || 0).toFixed(2)}{" "}
              {activeBatchAction?.component?.stockUnit}
            </_Text>
          </_View>

          <_View style={styles.formGroup}>
            <_Text style={styles.formLabel}>Consumed Quantity *</_Text>
            <_TextInput
              style={styles.formInput}
              keyboardType="numeric"
              placeholder={`Max ${Number(activeBatchAction?.quantityRemaining || 0).toFixed(2)}`}
              placeholderTextColor={COLORS.textMuted}
              value={usageQty}
              onChangeText={setUsageQty}
            />
          </_View>

          <_View style={styles.formGroup}>
            <_Text style={styles.formLabel}>Usage Purpose / Station</_Text>
            <_TextInput
              style={styles.formInput}
              placeholder="e.g. Dinner rush prep, line station replenishment"
              placeholderTextColor={COLORS.textMuted}
              value={usageReason}
              onChangeText={setUsageReason}
            />
          </_View>
        </_View>
      </_Modal>

      {/* ================= MODAL 4: RECORD BATCH WASTAGE ================= */}
      <_Modal
        visible={wasteModalOpen}
        onClose={() => setWasteModalOpen(false)}
        title="Log Spoilage / Wastage"
        subtitle={`Batch: ${activeBatchAction?.batchCode || ""} • ${activeBatchAction?.component?.componentName || ""}`}
        maxWidth={460}
        primaryActionTitle={actionSubmitting ? "Logging..." : "Log Wastage"}
        onPrimaryAction={handleWasteSubmit}
        secondaryActionTitle="Cancel"
      >
        <_View>
          {actionError ? (
            <_View style={styles.formAlertError}>
              <_Icon name="alert-triangle" size={16} color={COLORS.critical} />
              <_Text style={styles.formAlertText}>{actionError}</_Text>
            </_View>
          ) : null}

          <_View style={styles.infoBanner}>
            <_Text style={styles.infoBannerText}>
              Available to Waste: {Number(activeBatchAction?.quantityRemaining || 0).toFixed(2)}{" "}
              {activeBatchAction?.component?.stockUnit}
            </_Text>
          </_View>

          <_View style={styles.formGroup}>
            <_Text style={styles.formLabel}>Wasted Quantity *</_Text>
            <_TextInput
              style={styles.formInput}
              keyboardType="numeric"
              placeholder={`Max ${Number(activeBatchAction?.quantityRemaining || 0).toFixed(2)}`}
              placeholderTextColor={COLORS.textMuted}
              value={usageQty}
              onChangeText={setUsageQty}
            />
          </_View>

          <_View style={styles.formGroup}>
            <_Text style={styles.formLabel}>Wastage Reason / Cause *</_Text>
            <_TextInput
              style={styles.formInput}
              placeholder="e.g. Exceeded shelf life, cold chain deviation, sour taste"
              placeholderTextColor={COLORS.textMuted}
              value={usageReason}
              onChangeText={setUsageReason}
            />
          </_View>
        </_View>
      </_Modal>

      {/* ================= MODAL 5: VIEW BATCH DETAILS ================= */}
      <_Modal
        visible={viewBatchModalOpen}
        onClose={() => setViewBatchModalOpen(false)}
        title={`Batch Details: ${viewingBatch?.batchCode || ""}${viewingBatch?.batchName ? ` • ${viewingBatch.batchName}` : ""}`}
        subtitle={`${viewingBatch?.component?.componentCode || (viewingBatch?.componentId ? `PC#${viewingBatch.componentId}` : "") ? `${viewingBatch?.component?.componentCode || `PC#${viewingBatch.componentId}`} • ` : ""}${viewingBatch?.component?.componentName || viewingBatch?.componentName || "Component"} | ${viewingBatch?.store?.storeCode || (viewingBatch?.storeId ? `ST#${viewingBatch.storeId}` : "") ? `${viewingBatch?.store?.storeCode || `ST#${viewingBatch.storeId}`} • ` : ""}${viewingBatch?.store?.storeName || viewingBatch?.storeName || "Store"}`}
        maxWidth={520}
        secondaryActionTitle="Close"
      >
        <_View>
          <_View style={styles.modalDetailSection}>
            <_View style={styles.modalDetailRow}>
              <_Text style={styles.modalDetailLabel}>Batch Status</_Text>
              <_View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
                {getExpiryBadge(viewingBatch?.useByAt, viewingBatch?.batchStatus)}
                <_Badge
                  label={viewingBatch?.batchStatus || "ACTIVE"}
                  variant={viewingBatch?.batchStatus === "ACTIVE" ? "success" : "neutral"}
                  size="sm"
                />
              </_View>
            </_View>
            <_View style={styles.modalDetailRow}>
              <_Text style={styles.modalDetailLabel}>Remaining Stock</_Text>
              <_Text style={[styles.modalDetailValue, { color: COLORS.primary }]}>
                {Number(viewingBatch?.quantityRemaining || 0).toFixed(2)}{" "}
                {viewingBatch?.component?.stockUnit || "kg"}
              </_Text>
            </_View>
            <_View style={styles.modalDetailRow}>
              <_Text style={styles.modalDetailLabel}>Initial Output</_Text>
              <_Text style={styles.modalDetailValue}>
                {Number(viewingBatch?.quantityPrepared || 0).toFixed(2)}{" "}
                {viewingBatch?.component?.stockUnit || "kg"}
              </_Text>
            </_View>
            <_View style={styles.modalDetailRow}>
              <_Text style={styles.modalDetailLabel}>Prepared Date</_Text>
              <_Text style={styles.modalDetailValue}>
                {viewingBatch?.preparedAt
                  ? new Date(viewingBatch.preparedAt).toLocaleString()
                  : "N/A"}
              </_Text>
            </_View>
            <_View style={styles.modalDetailRow}>
              <_Text style={styles.modalDetailLabel}>Use-By Expiry</_Text>
              <_Text style={styles.modalDetailValue}>
                {viewingBatch?.useByAt
                  ? new Date(viewingBatch.useByAt).toLocaleString()
                  : "No expiry set"}
              </_Text>
            </_View>
            <_View style={styles.modalDetailRow}>
              <_Text style={styles.modalDetailLabel}>Prepared By</_Text>
              <_Text style={styles.modalDetailValue}>
                {viewingBatch?.preparedBy?.staffCode ||
                (viewingBatch?.preparedByStaffId || viewingBatch?.preparedBy?.id
                  ? `STF#${viewingBatch.preparedByStaffId || viewingBatch.preparedBy?.id}`
                  : "")
                  ? `${
                      viewingBatch?.preparedBy?.staffCode ||
                      `STF#${viewingBatch.preparedByStaffId || viewingBatch.preparedBy?.id}`
                    } • `
                  : ""}
                {viewingBatch?.preparedStaffName ||
                  viewingBatch?.preparedBy?.name ||
                  "Kitchen Staff"}{" "}
                ({viewingBatch?.preparedBy?.role || "CHEF"})
              </_Text>
            </_View>
          </_View>

          {/* Quick Action Buttons inside View */}
          <_View style={{ flexDirection: "row", gap: 8, justifyContent: "flex-end" }}>
            <_Button
              title="Edit Batch"
              variant="neutral"
              size="sm"
              icon="edit"
              onPress={() => {
                setViewBatchModalOpen(false);
                if (viewingBatch) handleOpenEditBatch(viewingBatch);
              }}
            />
            <_Button
              title="Delete Batch"
              variant="danger"
              size="sm"
              icon="trash"
              onPress={() => {
                setViewBatchModalOpen(false);
                if (viewingBatch) handleOpenDeleteBatch(viewingBatch);
              }}
            />
          </_View>
        </_View>
      </_Modal>

      {/* ================= MODAL 6: EDIT BATCH ================= */}
      <_Modal
        visible={editBatchModalOpen}
        onClose={() => setEditBatchModalOpen(false)}
        title={`Edit Batch: ${editingBatch?.batchCode || ""}${editingBatch?.batchName ? ` • ${editingBatch.batchName}` : ""}`}
        subtitle={`${editingBatch?.component?.componentCode || (editingBatch?.componentId ? `PC#${editingBatch.componentId}` : "") ? `${editingBatch?.component?.componentCode || `PC#${editingBatch.componentId}`} • ` : ""}${editingBatch?.component?.componentName || editingBatch?.componentName || "Component"} | ${editingBatch?.store?.storeCode || (editingBatch?.storeId ? `ST#${editingBatch.storeId}` : "") ? `${editingBatch?.store?.storeCode || `ST#${editingBatch.storeId}`} • ` : ""}${editingBatch?.store?.storeName || editingBatch?.storeName || "Store"}`}
        maxWidth={480}
        primaryActionTitle={editBatchSubmitting ? "Saving..." : "Save Changes"}
        onPrimaryAction={handleUpdateBatchSubmit}
        secondaryActionTitle="Cancel"
      >
        <_View>
          {editBatchError ? (
            <_View style={styles.formAlertError}>
              <_Icon name="alert-triangle" size={16} color={COLORS.critical} />
              <_Text style={styles.formAlertText}>{editBatchError}</_Text>
            </_View>
          ) : null}

          <_View style={styles.formGroup}>
            <_Text style={styles.formLabel}>Batch Name (Optional)</_Text>
            <_TextInput
              style={styles.formInput}
              placeholder="e.g. Morning Rush Batch A"
              placeholderTextColor={COLORS.textMuted}
              value={editBatchForm.batchName || ""}
              onChangeText={(val) => setEditBatchForm((p) => ({ ...p, batchName: val }))}
            />
          </_View>

          <_View style={styles.formRow}>
            <_View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
              <_Text style={styles.formLabel}>Remaining Quantity *</_Text>
              <_TextInput
                style={styles.formInput}
                keyboardType="numeric"
                value={editBatchForm.quantityRemaining}
                onChangeText={(val) => setEditBatchForm((p) => ({ ...p, quantityRemaining: val }))}
              />
            </_View>

            <_View style={[styles.formGroup, { flex: 1 }]}>
              <_Text style={styles.formLabel}>Initial Output</_Text>
              <_TextInput
                style={styles.formInput}
                keyboardType="numeric"
                value={editBatchForm.quantityPrepared}
                onChangeText={(val) => setEditBatchForm((p) => ({ ...p, quantityPrepared: val }))}
              />
            </_View>
          </_View>

          <_View style={styles.formGroup}>
            <_Text style={styles.formLabel}>Batch Status</_Text>
            {Platform.OS === "web" ? (
              <select
                style={styles.webSelect}
                value={editBatchForm.batchStatus}
                onChange={(e) => setEditBatchForm((p) => ({ ...p, batchStatus: e.target.value }))}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="DEPLETED">DEPLETED</option>
                <option value="EXPIRED">EXPIRED</option>
                <option value="QUARANTINED">QUARANTINED</option>
              </select>
            ) : (
              <_TextInput
                style={styles.formInput}
                value={editBatchForm.batchStatus}
                onChangeText={(val) => setEditBatchForm((p) => ({ ...p, batchStatus: val }))}
              />
            )}
          </_View>

          <_View style={styles.formGroup}>
            <_Text style={styles.formLabel}>Use-By Date & Time (YYYY-MM-DDTHH:MM)</_Text>
            <_TextInput
              style={styles.formInput}
              placeholder="e.g. 2026-11-12T14:30"
              placeholderTextColor={COLORS.textMuted}
              value={editBatchForm.useByAt}
              onChangeText={(val) => setEditBatchForm((p) => ({ ...p, useByAt: val }))}
            />
          </_View>

          <_View style={styles.formGroup}>
            <_Text style={styles.formLabel}>Edit Reason / Audit Note</_Text>
            <_TextInput
              style={styles.formInput}
              placeholder="e.g. Corrected yield discrepancy after QA check"
              placeholderTextColor={COLORS.textMuted}
              value={editBatchForm.notes}
              onChangeText={(val) => setEditBatchForm((p) => ({ ...p, notes: val }))}
            />
          </_View>
        </_View>
      </_Modal>

      {/* ================= MODAL 7: DELETE BATCH ================= */}
      <_Modal
        visible={deleteBatchModalOpen}
        onClose={() => setDeleteBatchModalOpen(false)}
        title={`Delete Batch: ${deletingBatch?.batchCode || ""}`}
        subtitle="This action will remove the batch and log a deletion record."
        maxWidth={460}
        primaryActionTitle={deleteSubmitting ? "Deleting..." : "Confirm Delete"}
        onPrimaryAction={handleDeleteBatchSubmit}
        secondaryActionTitle="Cancel"
      >
        <_View>
          {deleteError ? (
            <_View style={styles.formAlertError}>
              <_Icon name="alert-triangle" size={16} color={COLORS.critical} />
              <_Text style={styles.formAlertText}>{deleteError}</_Text>
            </_View>
          ) : null}

          <_View style={styles.formAlertError}>
            <_Icon name="alert-triangle" size={16} color={COLORS.danger} />
            <_Text style={styles.formAlertText}>
              Warning: Deleting will remove batch {deletingBatch?.batchCode} (
              {Number(deletingBatch?.quantityRemaining || 0).toFixed(2)}{" "}
              {deletingBatch?.component?.stockUnit || "kg"} remaining). An audit entry will be
              logged in PrepHistory.
            </_Text>
          </_View>

          <_View style={styles.formGroup}>
            <_Text style={styles.formLabel}>Reason for Deletion</_Text>
            <_TextInput
              style={styles.formInput}
              placeholder="e.g. Accidental batch creation, cancelled order"
              placeholderTextColor={COLORS.textMuted}
              value={deleteReason}
              onChangeText={setDeleteReason}
            />
          </_View>
        </_View>
      </_Modal>
    </_ScrollView>
  );
}
