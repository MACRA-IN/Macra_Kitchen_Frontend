import {
  View as _View,
  Text as _Text,
  ScrollView as _ScrollView,
  Pressable as _Pressable,
} from "react-native";
import { COLORS } from "../../theme/colors";
import SectionHeading from "../../components/ui/SectionHeading";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import LoadingState from "../../components/ui/LoadingState";
import DataTable from "../../components/ui/DataTable";
import Modal from "../../components/ui/Modal";
import { useInventory } from "./hooks/useInventory";
import InventoryHeader from "./components/InventoryHeader";
import InventoryFilters from "./components/InventoryFilters";
import InventoryCreateModal from "./components/InventoryCreateModal";
import InventoryDetailModal from "./components/InventoryDetailModal";
import InventoryAdjustModal from "./components/InventoryAdjustModal";
import { styles } from "./InventoryScreen.styles";

// Display only: sums of decimal stock can carry float noise (9.600000000000001).
const formatQty = (value) =>
  Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 3 });

export default function InventoryScreen({
  selectedStore = "ALL",
  onSelectStore,
  onNavigateModule,
}) {
  const {
    items,
    stores,
    loading,
    refreshing,
    error,
    searchQuery,
    setSearchQuery,
    typeFilter,
    setTypeFilter,
    createModalOpen,
    setCreateModalOpen,
    detailModalOpen,
    setDetailModalOpen,
    detailedItem,
    loadingDetail,
    inwardDate,
    setInwardDate,
    inwardStoreId,
    setInwardStoreId,
    formName,
    setFormName,
    formType,
    setFormType,
    formCategory,
    setFormCategory,
    formUnit,
    setFormUnit,
    formQuantity,
    setFormQuantity,
    formExpiryDate,
    setFormExpiryDate,
    formPerishable,
    setFormPerishable,
    formError,
    isSubmitting,
    adjustModalOpen,
    setAdjustModalOpen,
    adjustItem,
    adjustStoreId,
    setAdjustStoreId,
    adjustCurrentQuantity,
    adjustActualQuantity,
    setAdjustActualQuantity,
    adjustReason,
    setAdjustReason,
    adjustSubmitting,
    adjustError,
    openAdjustModal,
    handleAdjustSubmit,
    deleteConfirmOpen,
    setDeleteConfirmOpen,
    itemToDelete,
    isDeleting,
    openDeleteModal,
    handleDeleteConfirm,
    feedbackToast,
    setFeedbackToast,
    loadData,
    handleRefresh,
    openCreateModal,
    openDetailModal,
    handleCreateSubmit,
    handleBulkSubmit,
    createMode,
    setCreateMode,
    bulkRows,
    addBulkRow,
    removeBulkRow,
    updateBulkRow,
    filteredItems,
  } = useInventory({ selectedStore });

  if (loading && !refreshing) {
    return <LoadingState message="Loading inventory from database..." />;
  }

  if (error && items.length === 0) {
    return (
      <_View style={styles.errorContainer}>
        <Icon name="alert-triangle" size={36} color={COLORS.critical} />
        <_Text style={styles.errorTitle}>Failed to Connect to Database API</_Text>
        <_Text style={styles.errorMessage}>{error}</_Text>
        <Button
          title="Retry Loading"
          variant="primary"
          size="md"
          onPress={loadData}
          style={styles.retryBtn}
        />
      </_View>
    );
  }

  return (
    <_ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={true}
    >
      {/* Toast */}
      {feedbackToast ? (
        <_View style={styles.toast}>
          <Icon name="check-circle" size={15} color={COLORS.success} />
          <_Text style={styles.toastText}>{feedbackToast}</_Text>
          <_Pressable onPress={() => setFeedbackToast(null)}>
            <Icon name="close" size={13} color={COLORS.textSecondary} />
          </_Pressable>
        </_View>
      ) : null}

      {/* Header Banner */}
      <InventoryHeader
        selectedStore={selectedStore}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        onAddItem={() => openCreateModal("single")}
        onStockOperations={() => onNavigateModule && onNavigateModule("stock-operations")}
      />

      {/* Search and Filter Row */}
      <InventoryFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
      />

      {/* Inventory Table */}
      <SectionHeading
        title="Inventory Items"
        subtitle={`Showing ${filteredItems.length} of ${items.length} items`}
        rightComponent={
          selectedStore !== "ALL" ? (
            <Button
              title="Clear Store Filter"
              variant="ghost"
              size="sm"
              onPress={() => onSelectStore("ALL")}
            />
          ) : null
        }
      />

      <Card style={styles.tableCard}>
        <DataTable
          columns={[
            {
              title: "SKU & Category",
              dataIndex: "itemName",
              flex: 2.2,
              render: (item) => (
                <_View>
                  <_Text style={styles.tableItemName}>{item.itemName}</_Text>
                  <_Text style={styles.tableItemSub}>
                    {item.itemCode} · {item.category || "Uncategorized"}
                  </_Text>
                </_View>
              ),
            },
            {
              title: "Item Type",
              dataIndex: "itemType",
              flex: 1.2,
              render: (item) => (
                <Badge
                  variant={
                    item.itemType === "INGREDIENT"
                      ? "info"
                      : item.itemType === "PACKAGING"
                        ? "neutral"
                        : "warning"
                  }
                  size="sm"
                >
                  {item.itemType}
                </Badge>
              ),
            },
            {
              title: "Perishable",
              dataIndex: "isPerishable",
              flex: 1,
              render: (item) => (
                <Badge variant={item.isPerishable ? "warning" : "neutral"} size="sm">
                  {item.isPerishable ? "Perishable" : "Shelf-Stable"}
                </Badge>
              ),
            },
            {
              title: "On Hand",
              dataIndex: "totalOnHand",
              flex: 1.2,
              render: (item) => {
                if (!item.hasStockRecord) {
                  return <_Text style={styles.noStockText}>No stock record</_Text>;
                }
                return (
                  <_Text style={styles.qtyVal}>
                    {formatQty(item.totalOnHand)} {item.stockUnit}
                  </_Text>
                );
              },
            },
            {
              title: "Stock Status",
              dataIndex: "isLowStock",
              flex: 1.2,
              render: (item) => {
                if (!item.hasStockRecord) {
                  return (
                    <Badge variant="neutral" size="sm">
                      Unstocked
                    </Badge>
                  );
                }
                return (
                  <Badge variant={item.isLowStock ? "danger" : "success"} size="sm">
                    {item.isLowStock ? "Low Stock" : "Sufficient"}
                  </Badge>
                );
              },
            },
            {
              title: "Actions",
              dataIndex: "id",
              flex: 2.2,
              align: "right",
              render: (item) => (
                <_View style={styles.actionCellGroup}>
                  <Button
                    title="Inspect"
                    variant="ghost"
                    size="sm"
                    onPress={() => openDetailModal(item.id)}
                  />
                  <Button
                    title="Adjust"
                    variant="secondary"
                    size="sm"
                    onPress={() => openAdjustModal(item)}
                  />
                  <Button
                    title="Delete"
                    variant="danger"
                    size="sm"
                    onPress={() => openDeleteModal(item)}
                  />
                </_View>
              ),
            },
          ]}
          data={filteredItems}
          emptyTitle="No inventory items found"
          emptySubtitle={
            searchQuery
              ? `No items match "${searchQuery}". Clear query to see all catalog items.`
              : "No inventory items exist in the database. Click '+ Add Item' to register an ingredient or packaging item."
          }
          renderMobileCard={(item) => (
            <_View style={styles.mobileCard}>
              <_View style={styles.mobileCardHeader}>
                <_View style={{ flex: 1 }}>
                  <_Text style={styles.mobileTitle}>{item.itemName}</_Text>
                  <_Text style={styles.mobileSubtitle}>
                    {item.itemCode} · {item.category || "General"}
                  </_Text>
                </_View>
                <Badge
                  variant={item.isLowStock ? "danger" : item.hasStockRecord ? "success" : "neutral"}
                  size="sm"
                >
                  {item.isLowStock ? "Low Stock" : item.hasStockRecord ? "In Stock" : "Unstocked"}
                </Badge>
              </_View>

              <_View style={styles.mobileMetaRow}>
                <_Text style={styles.mobileMetaLabel}>Balance:</_Text>
                <_Text style={styles.mobileMetaVal}>
                  {item.hasStockRecord
                    ? `${formatQty(item.totalOnHand)} ${item.stockUnit}`
                    : "No stock record"}
                </_Text>
              </_View>

              <_View style={styles.mobileActionRow}>
                <Button
                  title="View Details"
                  variant="ghost"
                  size="sm"
                  onPress={() => openDetailModal(item.id)}
                />
                <Button
                  title="Adjust Stock"
                  variant="secondary"
                  size="sm"
                  onPress={() => openAdjustModal(item)}
                />
                <Button
                  title="Delete"
                  variant="danger"
                  size="sm"
                  onPress={() => openDeleteModal(item)}
                />
              </_View>
            </_View>
          )}
        />
      </Card>

      {/* CREATE ITEM MODAL */}
      <InventoryCreateModal
        visible={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={() => handleCreateSubmit(false)}
        onSubmitAndAddAnother={() => handleCreateSubmit(true)}
        onBulkSubmit={handleBulkSubmit}
        createMode={createMode}
        setCreateMode={setCreateMode}
        inwardDate={inwardDate}
        setInwardDate={setInwardDate}
        inwardStoreId={inwardStoreId}
        setInwardStoreId={setInwardStoreId}
        stores={stores}
        bulkRows={bulkRows}
        addBulkRow={addBulkRow}
        removeBulkRow={removeBulkRow}
        updateBulkRow={updateBulkRow}
        isSubmitting={isSubmitting}
        formName={formName}
        setFormName={setFormName}
        formType={formType}
        setFormType={setFormType}
        formCategory={formCategory}
        setFormCategory={setFormCategory}
        formUnit={formUnit}
        setFormUnit={setFormUnit}
        formQuantity={formQuantity}
        setFormQuantity={setFormQuantity}
        formExpiryDate={formExpiryDate}
        setFormExpiryDate={setFormExpiryDate}
        formPerishable={formPerishable}
        setFormPerishable={setFormPerishable}
        formError={formError}
      />

      {/* ITEM DETAIL MODAL */}
      <InventoryDetailModal
        visible={detailModalOpen}
        detailedItem={detailedItem}
        loadingDetail={loadingDetail}
        onClose={() => setDetailModalOpen(false)}
        onAdjust={(item) => {
          setDetailModalOpen(false);
          openAdjustModal(item);
        }}
      />

      {/* ADJUST STOCK / TYPO CORRECTION MODAL */}
      <InventoryAdjustModal
        visible={adjustModalOpen}
        item={adjustItem}
        stores={stores}
        storeId={adjustStoreId}
        setStoreId={setAdjustStoreId}
        currentQuantity={adjustCurrentQuantity}
        actualQuantity={adjustActualQuantity}
        setActualQuantity={setAdjustActualQuantity}
        reason={adjustReason}
        setReason={setAdjustReason}
        isSubmitting={adjustSubmitting}
        error={adjustError}
        onClose={() => setAdjustModalOpen(false)}
        onSubmit={handleAdjustSubmit}
      />

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        visible={deleteConfirmOpen}
        onClose={() => !isDeleting && setDeleteConfirmOpen(false)}
        title="Delete Inventory Item"
        subtitle={`Are you sure you want to remove "${itemToDelete?.itemName}" (${itemToDelete?.itemCode}) from the catalog?`}
        primaryActionTitle={isDeleting ? "Deleting..." : "Delete Item"}
        primaryActionVariant="danger"
        onPrimaryAction={handleDeleteConfirm}
        secondaryActionTitle="Cancel"
        maxWidth={460}
      >
        <_View style={styles.modalForm}>
          <_Text style={styles.deleteConfirmText}>
            This will permanently remove the item from the active inventory catalog. If stock
            transactions already exist, the historical movement audit records will be securely
            archived.
          </_Text>
        </_View>
      </Modal>
    </_ScrollView>
  );
}
