import React, { useState } from "react";
import {
  View as _View,
  Text as _Text,
  ScrollView as _ScrollView,
  TextInput as _TextInput,
  Pressable as _Pressable,
} from "react-native";
import { COLORS } from "../../theme/colors";
import _SummaryCard from "../../components/ui/SummaryCard";
import _SectionHeading from "../../components/ui/SectionHeading";
import _Card from "../../components/ui/Card";
import _Badge from "../../components/ui/Badge";
import _Button from "../../components/ui/Button";
import _DataTable from "../../components/ui/DataTable";
import _Icon from "../../components/ui/Icon";
import _Modal from "../../components/ui/Modal";
import _LoadingState from "../../components/ui/LoadingState";
import _EmptyState from "../../components/ui/EmptyState";
import { PURCHASE_ORDER_STATUSES } from "../../services/purchasing.service";
import usePurchasing from "./hooks/usePurchasing";
import styles from "./PurchasingScreen.styles";

export default function PurchasingScreen({
  selectedStore = "ALL",
  onSelectStore: _onSelectStore,
  onNavigateModule: _onNavigateModule,
}) {
  const {
    activeTab,
    setActiveTab,
    purchaseOrders,
    suppliers,
    stores,
    items,
    isLoading,
    error,
    storeFilter,
    setStoreFilter,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    createModalVisible,
    setCreateModalVisible,
    detailModalVisible,
    setDetailModalVisible,
    receivePoModalVisible,
    setReceivePoModalVisible,
    selectedOrder,
    setSelectedOrder: _setSelectedOrder,
    loadingDetail,
    newPoForm,
    setNewPoForm,
    itemToAdd,
    setItemToAdd,
    createSubmitting,
    createError,
    setCreateError,
    actionLoading,
    actionError,
    setActionError,
    actionSuccess,
    setActionSuccess,
    receiptLinesForm,
    setReceiptLinesForm,
    dockForm,
    setDockForm,
    dockSubmitting,
    dockError,
    dockSuccess,
    loadData,
    filteredOrders,
    openOrderDetails,
    handleAddLineItem,
    handleRemoveLineItem,
    handleCreateOrder,
    handlePlaceOrder,
    handleCancelOrder,
    openPoReceiptModal,
    handleRecordPoReceipt,
    handleDockReceive,
    totalCalculatedDraft,
    recentInwardMovements,
    receiptsList,
    receiptModalVisible,
    setReceiptModalVisible,
    selectedReceipt,
    handleViewReceipt,
    handleDownloadReceipt,
    handleDownloadReceiptJson,
  } = usePurchasing({ selectedStore });

  const [confirmCancelOrder, setConfirmCancelOrder] = useState(null);

  const renderStatusBadge = (status) => {
    const config = PURCHASE_ORDER_STATUSES.find((s) => s.value === status);
    if (!config) return <_Badge variant="neutral">{status}</_Badge>;
    return <_Badge variant={config.variant}>{config.label}</_Badge>;
  };

  // Table Columns
  const orderColumns = [
    {
      key: "code",
      title: "PO Number",
      flex: 1.2,
      minWidth: 130,
      render: (row) => <_Text style={styles.codeText}>{row.purchaseOrderCode}</_Text>,
    },
    {
      key: "supplier",
      title: "Supplier / Vendor",
      flex: 1.8,
      minWidth: 180,
      render: (row) => (
        <_Text style={styles.cellPrimaryText}>
          {row.supplier?.supplierName || row.supplierName || "Direct Supplier"}
        </_Text>
      ),
    },
    {
      key: "store",
      title: "Destination Kitchen",
      flex: 1.5,
      minWidth: 160,
      render: (row) => (
        <_Text style={styles.cellSubText}>
          {row.store?.storeName || row.storeName || `Store #${row.storeId}`}
        </_Text>
      ),
    },
    {
      key: "amount",
      title: "Total Amount",
      flex: 1.2,
      minWidth: 120,
      align: "right",
      render: (row) => (
        <_Text style={styles.amountTextRight}>
          {row.summary?.totalAmount !== undefined
            ? `₹${Number(row.summary.totalAmount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`
            : "—"}
        </_Text>
      ),
    },
    {
      key: "date",
      title: "Order Date",
      flex: 1.1,
      minWidth: 110,
      align: "center",
      render: (row) => (
        <_Text style={[styles.dateText, { textAlign: "center" }]}>
          {new Date(row.orderedAt || row.createdAt).toLocaleDateString()}
        </_Text>
      ),
    },
    {
      key: "status",
      title: "Status",
      flex: 1.2,
      minWidth: 130,
      align: "center",
      render: (row) => (
        <_View style={{ alignItems: "center" }}>{renderStatusBadge(row.status)}</_View>
      ),
    },
    {
      key: "actions",
      title: "ACTIONS",
      flex: 1.6,
      minWidth: 160,
      align: "right",
      render: (row) => (
        <_View style={styles.actionBtnGroup}>
          <_Pressable
            style={styles.actionTextBtn}
            onPress={() => openOrderDetails(row)}
            accessibilityLabel={`View ${row.purchaseOrderCode}`}
          >
            <_Text style={styles.actionTextBtnLabel}>View</_Text>
          </_Pressable>
          {row.status === "RECEIVED" ||
          row.status === "PARTIALLY_RECEIVED" ||
          (row._count && row._count.receipts > 0) ? (
            <_Pressable
              style={styles.actionReceiptBtn}
              onPress={() => openOrderDetails(row)}
              accessibilityLabel={`View Receipts for ${row.purchaseOrderCode}`}
            >
              <_Icon name="file-text" size={13} color={COLORS.success} />
              <_Text style={styles.actionReceiptBtnLabel}>Receipts</_Text>
            </_Pressable>
          ) : null}
          {row.status === "DRAFT" ||
          (row.status === "ORDERED" &&
            (!row.summary || row.summary.totalQuantityReceived === 0)) ? (
            <_Pressable
              style={styles.actionDeleteBtn}
              onPress={() => setConfirmCancelOrder(row)}
              accessibilityLabel={`Cancel ${row.purchaseOrderCode}`}
            >
              <_Text style={styles.actionDeleteBtnLabel}>Cancel</_Text>
            </_Pressable>
          ) : null}
        </_View>
      ),
    },
  ];

  const inwardReceiptColumns = [
    {
      key: "code",
      title: "Movement Code",
      flex: 1.2,
      minWidth: 120,
      render: (m) => <_Text style={styles.codeText}>{m.movementCode}</_Text>,
    },
    {
      key: "store",
      title: "Destination Kitchen",
      flex: 1.4,
      minWidth: 140,
      render: (m) => <_Text style={styles.cellSubText}>{m.storeName}</_Text>,
    },
    {
      key: "item",
      title: "Item Received",
      flex: 1.8,
      minWidth: 160,
      render: (m) => <_Text style={styles.cellPrimaryText}>{m.itemName}</_Text>,
    },
    {
      key: "quantity",
      title: "Quantity Inwarded",
      flex: 1.3,
      minWidth: 130,
      align: "right",
      render: (m) => (
        <_Text style={styles.inwardAmountText}>
          +{Number(m.quantityDelta)} {m.stockUnit}
        </_Text>
      ),
    },
    {
      key: "reason",
      title: "Reference / Details",
      flex: 2.2,
      minWidth: 200,
      render: (m) => (
        <_Text style={styles.cellSubText} numberOfLines={2}>
          {m.reason || "Direct Goods Inward"}
        </_Text>
      ),
    },
    {
      key: "date",
      title: "Inwarded At",
      flex: 1.3,
      minWidth: 140,
      align: "right",
      render: (m) => (
        <_Text style={styles.dateTextRight}>
          {new Date(m.occurredAt || m.createdAt).toLocaleString()}
        </_Text>
      ),
    },
    {
      key: "actions",
      title: "RECEIPT SLIP",
      flex: 1.2,
      minWidth: 120,
      align: "center",
      render: (m) => {
        const matchedReceipt = (receiptsList || []).find(
          (r) => m.reason && m.reason.includes(r.receiptKey)
        );
        if (matchedReceipt) {
          return (
            <_Pressable
              style={styles.receiptSmallBtn}
              onPress={() => handleViewReceipt(matchedReceipt, matchedReceipt.purchaseOrder)}
              accessibilityLabel={`View GRN for ${matchedReceipt.receiptKey}`}
            >
              <_Icon name="file-text" size={12} color={COLORS.primary} />
              <_Text style={styles.receiptSmallBtnLabel}>View Slip</_Text>
            </_Pressable>
          );
        }
        return <_Text style={styles.cellSubText}>—</_Text>;
      },
    },
  ];

  const goodsReceiptColumns = [
    {
      key: "receiptKey",
      title: "GRN Number",
      flex: 1.8,
      minWidth: 180,
      render: (r) => (
        <_View>
          <_Text style={styles.codeText}>{r.receiptKey}</_Text>
          <_Text style={styles.cellSubText}>
            PO: {r.purchaseOrder?.purchaseOrderCode || `PO #${r.purchaseOrderId}`}
          </_Text>
        </_View>
      ),
    },
    {
      key: "store",
      title: "Destination Kitchen",
      flex: 1.4,
      minWidth: 140,
      render: (r) => (
        <_Text style={styles.cellSubText}>
          {r.purchaseOrder?.storeName || r.purchaseOrder?.store?.name || "Macra Kitchen"}
        </_Text>
      ),
    },
    {
      key: "supplier",
      title: "Supplier / Vendor",
      flex: 1.6,
      minWidth: 150,
      render: (r) => (
        <_Text style={styles.cellPrimaryText}>
          {r.purchaseOrder?.supplierName ||
            r.purchaseOrder?.supplier?.supplierName ||
            "Direct Vendor"}
        </_Text>
      ),
    },
    {
      key: "items",
      title: "Items Received",
      flex: 2.2,
      minWidth: 200,
      render: (r) => (
        <_View>
          {(r.lines || []).map((l, i) => (
            <_Text key={l.id || i} style={styles.cellSubText} numberOfLines={1}>
              {l.purchaseOrderItem?.item?.itemName || l.purchaseOrderItem?.itemName || "Item"}:{" "}
              <_Text style={styles.inwardAmountText}>
                +{Number(l.acceptedQuantity)} {l.purchaseOrderItem?.item?.stockUnit || "units"}
              </_Text>
            </_Text>
          ))}
        </_View>
      ),
    },
    {
      key: "date",
      title: "Received At",
      flex: 1.4,
      minWidth: 140,
      align: "center",
      render: (r) => (
        <_Text style={styles.dateText}>
          {new Date(r.receivedAt || r.createdAt).toLocaleString()}
        </_Text>
      ),
    },
    {
      key: "actions",
      title: "ACTIONS",
      flex: 1.8,
      minWidth: 180,
      align: "right",
      render: (r) => (
        <_View style={styles.actionBtnGroup}>
          <_Pressable
            style={styles.actionTextBtn}
            onPress={() => handleViewReceipt(r, r.purchaseOrder)}
            accessibilityLabel={`View GRN ${r.receiptKey}`}
          >
            <_Text style={styles.actionTextBtnLabel}>View</_Text>
          </_Pressable>
          <_Pressable
            style={styles.actionReceiptBtn}
            onPress={() => handleDownloadReceipt(r, r.purchaseOrder)}
            accessibilityLabel={`Print GRN ${r.receiptKey}`}
          >
            <_Icon name="printer" size={13} color={COLORS.success} />
            <_Text style={styles.actionReceiptBtnLabel}>Print / PDF</_Text>
          </_Pressable>
        </_View>
      ),
    },
  ];

  return (
    <_ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Page Header */}
      <_View style={styles.pageHeader}>
        <_View style={styles.pageHeaderText}>
          <_Text style={styles.pageTitle}>Purchasing & Procurement</_Text>
          <_Text style={styles.pageSubtitle}>
            Full procurement lifecycle: Formulation, Vendor Ordering, Multi-Stage Goods Receiving,
            and Stock Movements.
          </_Text>
        </_View>

        <_View style={styles.headerActions}>
          <_Button
            title="Refresh"
            variant="secondary"
            size="md"
            icon="repeat"
            onPress={loadData}
            disabled={isLoading}
          />
          <_Button
            title="New Purchase Order"
            variant="primary"
            size="md"
            icon="plus"
            onPress={() => {
              setCreateError(null);
              setCreateModalVisible(true);
            }}
          />
        </_View>
      </_View>

      {/* KPI Cards */}
      <_View style={styles.kpiGrid}>
        <_SummaryCard
          title="Total Orders"
          value={isLoading ? "..." : String(purchaseOrders.length)}
          subtitle="Orders in database"
          icon="shopping-bag"
          status={purchaseOrders.length > 0 ? "success" : "neutral"}
          style={styles.kpiCard}
        />
        <_SummaryCard
          title="Active Vendors"
          value={isLoading ? "..." : String(suppliers.length)}
          subtitle="Suppliers available"
          icon="truck"
          status={suppliers.length > 0 ? "primary" : "neutral"}
          style={styles.kpiCard}
        />
        <_SummaryCard
          title="Receiving Stores"
          value={isLoading ? "..." : String(stores.length)}
          subtitle="Operational dark stores"
          icon="store"
          status="neutral"
          style={styles.kpiCard}
        />
        <_SummaryCard
          title="Catalog SKUs"
          value={isLoading ? "..." : String(items.length)}
          subtitle="Purchasable items"
          icon="archive"
          status="neutral"
          style={styles.kpiCard}
        />
      </_View>

      {/* Navigation Tabs */}
      <_View style={styles.tabsContainer}>
        <_Pressable
          style={[styles.tabBtn, activeTab === "orders" && styles.tabBtnActive]}
          onPress={() => setActiveTab("orders")}
        >
          <_Icon
            name="shopping-bag"
            size={16}
            color={activeTab === "orders" ? COLORS.primary : COLORS.textSecondary}
          />
          <_Text style={[styles.tabBtnText, activeTab === "orders" && styles.tabBtnTextActive]}>
            Purchase Orders ({purchaseOrders.length})
          </_Text>
        </_Pressable>

        <_Pressable
          style={[styles.tabBtn, activeTab === "receive" && styles.tabBtnActive]}
          onPress={() => setActiveTab("receive")}
        >
          <_Icon
            name="arrow-down"
            size={16}
            color={activeTab === "receive" ? COLORS.primary : COLORS.textSecondary}
          />
          <_Text style={[styles.tabBtnText, activeTab === "receive" && styles.tabBtnTextActive]}>
            Direct Inward Dock
          </_Text>
        </_Pressable>

        <_Pressable
          style={[styles.tabBtn, activeTab === "receipts" && styles.tabBtnActive]}
          onPress={() => setActiveTab("receipts")}
        >
          <_Icon
            name="file-text"
            size={16}
            color={activeTab === "receipts" ? COLORS.primary : COLORS.textSecondary}
          />
          <_Text style={[styles.tabBtnText, activeTab === "receipts" && styles.tabBtnTextActive]}>
            Goods Receipts (GRN) ({receiptsList.length})
          </_Text>
        </_Pressable>
      </_View>

      {/* TAB 1: PURCHASE ORDERS */}
      {activeTab === "orders" ? (
        <_Card style={styles.tableCard}>
          {/* Filter Bar */}
          <_View style={styles.filterBar}>
            <_View style={styles.searchWrap}>
              <_Icon name="search" size={16} color={COLORS.textSecondary} />
              <_TextInput
                style={styles.searchInput}
                placeholder="Search PO number, supplier, or invoice reference..."
                placeholderTextColor={COLORS.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </_View>

            <_View style={styles.storeFilterChips}>
              <_Pressable
                style={[styles.filterPill, storeFilter === "ALL" && styles.filterPillActive]}
                onPress={() => {
                  setStoreFilter("ALL");
                  if (onSelectStore) onSelectStore("ALL");
                }}
              >
                <_Text
                  style={[
                    styles.filterPillText,
                    storeFilter === "ALL" && styles.filterPillTextActive,
                  ]}
                >
                  All Stores
                </_Text>
              </_Pressable>

              {stores.map((st) => (
                <_Pressable
                  key={st.id}
                  style={[
                    styles.filterPill,
                    String(storeFilter) === String(st.id) && styles.filterPillActive,
                  ]}
                  onPress={() => {
                    setStoreFilter(String(st.id));
                    if (onSelectStore) onSelectStore(String(st.id));
                  }}
                >
                  <_Text
                    style={[
                      styles.filterPillText,
                      String(storeFilter) === String(st.id) && styles.filterPillTextActive,
                    ]}
                  >
                    {st.storeName.replace(/^Macra\s+/i, "")}
                  </_Text>
                </_Pressable>
              ))}
            </_View>
          </_View>

          {/* Table or Empty State */}
          {isLoading ? (
            <_LoadingState message="Loading purchase orders from database..." />
          ) : filteredOrders.length === 0 ? (
            <_EmptyState
              title="No Purchase Orders in Database"
              description="Formulate and dispatch purchase orders to suppliers with verified items, pricing, and automated inventory ledger integration."
              icon="shopping-bag"
              actionLabel="Create First Purchase Order"
              onAction={() => {
                setCreateError(null);
                setCreateModalVisible(true);
              }}
            />
          ) : (
            <_DataTable
              columns={orderColumns}
              data={filteredOrders}
              keyExtractor={(item) => String(item.id)}
            />
          )}
        </_Card>
      ) : null}

      {/* TAB 2: DIRECT INWARD DOCK */}
      {activeTab === "receive" ? (
        <>
          <_Card style={styles.formCard}>
            <_SectionHeading
              title="Direct Inward Dock Stock Receipt"
              subtitle="Ad-hoc physical stock receipt updating StoreInventory and creating an immutable RECEIPT ledger mutation"
            />

            <_View style={styles.receiveFormContainer}>
              {dockError ? (
                <_View style={styles.formAlertDanger}>
                  <_Icon name="alert-circle" size={16} color={COLORS.danger} />
                  <_Text style={styles.formAlertTextDanger}>{dockError}</_Text>
                </_View>
              ) : null}
              {dockSuccess ? (
                <_View style={styles.formAlertSuccess}>
                  <_Icon name="check-circle" size={16} color={COLORS.success} />
                  <_Text style={styles.formAlertTextSuccess}>{dockSuccess}</_Text>
                </_View>
              ) : null}

              <_View style={styles.formRowTwo}>
                {/* Destination Store */}
                <_View style={[styles.formField, { flex: 1 }]}>
                  <_Text style={styles.label}>
                    Destination Dark Store <_Text style={styles.required}>*</_Text>
                  </_Text>
                  <_View style={styles.dropdownSelect}>
                    <select
                      value={dockForm.storeId}
                      onChange={(e) => setDockForm({ ...dockForm, storeId: e.target.value })}
                      style={styles.selectNative}
                    >
                      <option value="" disabled>
                        -- Select Destination Kitchen --
                      </option>
                      {stores.map((st) => (
                        <option key={st.id} value={String(st.id)}>
                          {st.storeName} ({st.storeCode})
                        </option>
                      ))}
                    </select>
                  </_View>
                </_View>

                {/* Vendor / Supplier */}
                <_View style={[styles.formField, { flex: 1 }]}>
                  <_Text style={styles.label}>Delivering Supplier</_Text>
                  <_View style={styles.dropdownSelect}>
                    <select
                      value={dockForm.supplierId}
                      onChange={(e) => setDockForm({ ...dockForm, supplierId: e.target.value })}
                      style={styles.selectNative}
                    >
                      <option value="" disabled>
                        -- Select Delivering Supplier --
                      </option>
                      {suppliers.map((sup) => (
                        <option key={sup.id} value={String(sup.id)}>
                          {sup.supplierName} ({sup.supplierCode})
                        </option>
                      ))}
                    </select>
                  </_View>
                </_View>
              </_View>

              <_View style={styles.formRowTwo}>
                {/* Item */}
                <_View style={[styles.formField, { flex: 1 }]}>
                  <_Text style={styles.label}>
                    Delivered Item <_Text style={styles.required}>*</_Text>
                  </_Text>
                  <_View style={styles.dropdownSelect}>
                    <select
                      value={dockForm.itemId}
                      onChange={(e) => setDockForm({ ...dockForm, itemId: e.target.value })}
                      style={styles.selectNative}
                    >
                      <option value="" disabled>
                        -- Select Delivered Item --
                      </option>
                      {items.map((it) => (
                        <option key={it.id} value={String(it.id)}>
                          {it.itemName} ({it.stockUnit})
                        </option>
                      ))}
                    </select>
                  </_View>
                </_View>

                {/* Quantity */}
                <_View style={[styles.formField, { flex: 1 }]}>
                  <_Text style={styles.label}>
                    Accepted Quantity <_Text style={styles.required}>*</_Text>
                  </_Text>
                  <_TextInput
                    style={styles.input}
                    placeholder="e.g. 50"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="numeric"
                    value={dockForm.quantity}
                    onChangeText={(text) => setDockForm({ ...dockForm, quantity: text })}
                  />

                  <_Text style={[styles.label, { marginTop: 12 }]}>Invoice / DC Reference</_Text>
                  <_TextInput
                    style={styles.input}
                    placeholder="e.g. INV-2026-891"
                    placeholderTextColor={COLORS.textMuted}
                    value={dockForm.invoiceReference}
                    onChangeText={(text) => setDockForm({ ...dockForm, invoiceReference: text })}
                  />

                  <_Text style={[styles.label, { marginTop: 12 }]}>PO Reference (Optional)</_Text>
                  <_TextInput
                    style={styles.input}
                    placeholder="e.g. PO00000001"
                    placeholderTextColor={COLORS.textMuted}
                    value={dockForm.purchaseOrderCode}
                    onChangeText={(text) => setDockForm({ ...dockForm, purchaseOrderCode: text })}
                  />
                </_View>
              </_View>

              <_View style={styles.formFooter}>
                <_Button
                  title={dockSubmitting ? "Recording Inward Goods..." : "Confirm Direct Receipt"}
                  variant="primary"
                  size="md"
                  icon="arrow-down"
                  disabled={dockSubmitting}
                  onPress={handleDockReceive}
                />
              </_View>
            </_View>
          </_Card>

          <_Card style={[styles.dockCard, { marginTop: 18 }]}>
            <_SectionHeading
              title="Recent Direct Inward Stock Receipts"
              subtitle={`Showing latest ${recentInwardMovements.length} inward goods receipts from database ledger`}
            />
            <_DataTable
              columns={inwardReceiptColumns}
              data={recentInwardMovements}
              emptyTitle="No recent inward receipts"
              emptySubtitle="Direct dock receipts recorded here will immediately appear in this ledger."
            />
          </_Card>
        </>
      ) : null}

      {/* TAB 3: GOODS RECEIPTS (GRN) */}
      {activeTab === "receipts" ? (
        <_Card style={styles.tableCard}>
          <_View style={styles.filterBar}>
            <_SectionHeading
              title="Goods Receipt Notes (GRN)"
              subtitle={`Verified dock delivery intake slips (${receiptsList.length} receipts in database ledger)`}
            />
          </_View>
          <_DataTable
            columns={goodsReceiptColumns}
            data={receiptsList}
            emptyTitle="No Goods Receipt Notes Found"
            emptySubtitle="Goods receipts will be automatically generated whenever inward stock is verified against a purchase order."
          />
        </_Card>
      ) : null}

      {/* CREATE PURCHASE ORDER MODAL */}
      <_Modal
        visible={createModalVisible}
        onClose={() => setCreateModalVisible(false)}
        title="Formulate Purchase Order"
        subtitle="Create a new procurement order in DRAFT status"
        primaryActionTitle={createSubmitting ? "Creating Order..." : "Create Draft Order"}
        onPrimaryAction={handleCreateOrder}
        secondaryActionTitle="Cancel"
        onSecondaryAction={() => setCreateModalVisible(false)}
        maxWidth={720}
      >
        <_ScrollView style={{ maxHeight: 520 }} showsVerticalScrollIndicator={false}>
          {createError ? (
            <_View style={styles.formAlertDanger}>
              <_Icon name="alert-circle" size={16} color={COLORS.danger} />
              <_Text style={styles.formAlertTextDanger}>{createError}</_Text>
            </_View>
          ) : null}

          <_View style={styles.formRowTwo}>
            {/* Destination Store Dropdown (First) */}
            <_View style={[styles.formField, { flex: 1 }]}>
              <_Text style={styles.label}>
                Destination Kitchen / Store <_Text style={styles.required}>*</_Text>
              </_Text>
              <_View style={styles.dropdownSelect}>
                <select
                  value={newPoForm.storeId}
                  onChange={(e) => setNewPoForm({ ...newPoForm, storeId: e.target.value })}
                  style={styles.selectNative}
                >
                  <option value="" disabled>
                    -- Select Destination Kitchen --
                  </option>
                  {stores.map((st) => (
                    <option key={st.id} value={String(st.id)}>
                      {st.storeName} ({st.storeCode})
                    </option>
                  ))}
                </select>
              </_View>
            </_View>

            {/* Supplier Dropdown (Second) */}
            <_View style={[styles.formField, { flex: 1 }]}>
              <_Text style={styles.label}>
                Select Supplier <_Text style={styles.required}>*</_Text>
              </_Text>
              <_View style={styles.dropdownSelect}>
                <select
                  value={newPoForm.supplierId}
                  onChange={(e) => setNewPoForm({ ...newPoForm, supplierId: e.target.value })}
                  style={styles.selectNative}
                >
                  <option value="" disabled>
                    -- Select Supplier / Vendor --
                  </option>
                  {suppliers.map((sup) => (
                    <option key={sup.id} value={String(sup.id)}>
                      {sup.supplierName} ({sup.supplierCode})
                    </option>
                  ))}
                </select>
              </_View>
            </_View>
          </_View>

          {/* Invoice Reference */}
          <_View style={[styles.formField, { marginTop: 10 }]}>
            <_Text style={styles.label}>Vendor Quotation / Invoice Reference (Optional)</_Text>
            <_TextInput
              style={styles.input}
              placeholder="e.g. QUOTE-2026-X81"
              placeholderTextColor={COLORS.textMuted}
              value={newPoForm.invoiceReference}
              onChangeText={(text) => setNewPoForm({ ...newPoForm, invoiceReference: text })}
            />
          </_View>

          {/* Line Items Section */}
          <_View style={styles.lineItemsSection}>
            <_Text style={styles.sectionTitle}>Order Items</_Text>

            <_View style={styles.addItemRow}>
              <_View style={{ flex: 2 }}>
                <_Text style={styles.miniLabel}>Catalog SKU</_Text>
                <_View style={styles.dropdownSelect}>
                  <select
                    value={itemToAdd.itemId}
                    onChange={(e) => setItemToAdd({ ...itemToAdd, itemId: e.target.value })}
                    style={styles.selectNative}
                  >
                    <option value="" disabled>
                      -- Select Item / Raw Material --
                    </option>
                    {items.map((it) => (
                      <option key={it.id} value={String(it.id)}>
                        {it.itemName} ({it.stockUnit})
                      </option>
                    ))}
                  </select>
                </_View>
              </_View>

              <_View style={{ flex: 1 }}>
                <_Text style={styles.miniLabel}>Quantity</_Text>
                <_TextInput
                  style={styles.input}
                  placeholder="Qty"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="numeric"
                  value={itemToAdd.quantityOrdered}
                  onChangeText={(text) => setItemToAdd({ ...itemToAdd, quantityOrdered: text })}
                />
              </_View>

              <_View style={{ flex: 1 }}>
                <_Text style={styles.miniLabel}>Unit Price (₹)</_Text>
                <_TextInput
                  style={styles.input}
                  placeholder="₹ Price"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="numeric"
                  value={itemToAdd.unitPrice}
                  onChangeText={(text) => setItemToAdd({ ...itemToAdd, unitPrice: text })}
                />
              </_View>

              <_View style={{ alignSelf: "flex-end", marginBottom: 2 }}>
                <_Button
                  title="Add Line"
                  variant="secondary"
                  size="sm"
                  icon="plus"
                  onPress={handleAddLineItem}
                />
              </_View>
            </_View>

            {/* Added Items List */}
            {newPoForm.items.length === 0 ? (
              <_View style={styles.emptyLinesBox}>
                <_Text style={styles.emptyLinesText}>
                  No items added yet. Select an item above and click "Add Line".
                </_Text>
              </_View>
            ) : (
              <_View style={styles.linesTable}>
                <_View style={styles.linesHeader}>
                  <_Text style={[styles.lineHeadCol, { flex: 3 }]}>Item</_Text>
                  <_Text style={[styles.lineHeadCol, { flex: 1.5, textAlign: "right" }]}>
                    Quantity
                  </_Text>
                  <_Text style={[styles.lineHeadCol, { flex: 1.5, textAlign: "right" }]}>
                    Unit Price
                  </_Text>
                  <_Text style={[styles.lineHeadCol, { flex: 1.5, textAlign: "right" }]}>
                    Line Total
                  </_Text>
                  <_Text style={[styles.lineHeadCol, { width: 40 }]}></_Text>
                </_View>

                {newPoForm.items.map((line, idx) => (
                  <_View key={idx} style={styles.linesRow}>
                    <_Text style={[styles.lineCell, { flex: 3 }]}>
                      {line.itemName} <_Text style={styles.unitTag}>({line.stockUnit})</_Text>
                    </_Text>
                    <_Text style={[styles.lineCell, { flex: 1.5, textAlign: "right" }]}>
                      {line.quantityOrdered}
                    </_Text>
                    <_Text style={[styles.lineCell, { flex: 1.5, textAlign: "right" }]}>
                      ₹{line.unitPrice}
                    </_Text>
                    <_Text style={[styles.lineCellBold, { flex: 1.5, textAlign: "right" }]}>
                      ₹{line.lineTotal}
                    </_Text>
                    <_Pressable
                      style={styles.deleteLineBtn}
                      onPress={() => handleRemoveLineItem(idx)}
                    >
                      <_Icon name="trash" size={14} color={COLORS.danger} />
                    </_Pressable>
                  </_View>
                ))}

                <_View style={styles.totalRow}>
                  <_Text style={styles.totalLabel}>Estimated PO Total:</_Text>
                  <_Text style={styles.totalVal}>₹{totalCalculatedDraft.toFixed(2)}</_Text>
                </_View>
              </_View>
            )}
          </_View>
        </_ScrollView>
      </_Modal>

      {/* DETAIL MODAL WITH STATUS TRANSITIONS */}
      <_Modal
        visible={detailModalVisible}
        onClose={() => setDetailModalVisible(false)}
        title={selectedOrder ? selectedOrder.purchaseOrderCode : "Purchase Order"}
        subtitle="Order details, line items, and lifecycle status transitions"
        primaryActionTitle="Close"
        onPrimaryAction={() => setDetailModalVisible(false)}
        maxWidth={680}
      >
        {selectedOrder ? (
          <_ScrollView style={{ maxHeight: 520 }} showsVerticalScrollIndicator={false}>
            {actionError ? (
              <_View style={styles.formAlertDanger}>
                <_Icon name="alert-circle" size={16} color={COLORS.danger} />
                <_Text style={styles.formAlertTextDanger}>{actionError}</_Text>
              </_View>
            ) : null}
            {actionSuccess ? (
              <_View style={styles.formAlertSuccess}>
                <_Icon name="check-circle" size={16} color={COLORS.success} />
                <_Text style={styles.formAlertTextSuccess}>{actionSuccess}</_Text>
              </_View>
            ) : null}

            {/* Order Info Grid */}
            <_View style={styles.detailGrid}>
              <_View style={styles.detailCol}>
                <_Text style={styles.detailLabel}>PO Code</_Text>
                <_Text style={styles.detailValBold}>{selectedOrder.purchaseOrderCode}</_Text>
              </_View>
              <_View style={styles.detailCol}>
                <_Text style={styles.detailLabel}>Status</_Text>
                {renderStatusBadge(selectedOrder.status)}
              </_View>
              <_View style={styles.detailCol}>
                <_Text style={styles.detailLabel}>Vendor / Supplier</_Text>
                <_Text style={styles.detailVal}>
                  {selectedOrder.supplier?.supplierName ||
                    selectedOrder.supplierName ||
                    "Direct Supplier"}
                </_Text>
              </_View>
              <_View style={styles.detailCol}>
                <_Text style={styles.detailLabel}>Destination Kitchen</_Text>
                <_Text style={styles.detailVal}>
                  {selectedOrder.store?.storeName ||
                    selectedOrder.storeName ||
                    `Store #${selectedOrder.storeId}`}
                </_Text>
              </_View>
              <_View style={styles.detailCol}>
                <_Text style={styles.detailLabel}>Created By</_Text>
                <_Text style={styles.detailVal}>
                  {selectedOrder.createdBy?.name || "Kitchen Staff"} (
                  {selectedOrder.createdBy?.staffCode || "KS"})
                </_Text>
              </_View>
              <_View style={styles.detailCol}>
                <_Text style={styles.detailLabel}>Order Date</_Text>
                <_Text style={styles.detailVal}>
                  {new Date(
                    selectedOrder.orderedAt || selectedOrder.createdAt
                  ).toLocaleDateString()}
                </_Text>
              </_View>
            </_View>

            {/* Action Bar for Status Transitions */}
            <_View style={styles.orderActionBar}>
              {selectedOrder.status === "DRAFT" ? (
                <>
                  <_Button
                    title={actionLoading ? "Placing..." : "Place Order (To Vendor)"}
                    variant="primary"
                    size="sm"
                    icon="send"
                    disabled={actionLoading}
                    onPress={() => handlePlaceOrder(selectedOrder.id)}
                  />
                  <_Button
                    title="Cancel Order"
                    variant="danger"
                    size="sm"
                    icon="x-circle"
                    disabled={actionLoading}
                    onPress={() => handleCancelOrder(selectedOrder.id)}
                  />
                </>
              ) : null}

              {selectedOrder.status === "ORDERED" ||
              selectedOrder.status === "PARTIALLY_RECEIVED" ? (
                <>
                  <_Button
                    title="Receive Inward Goods"
                    variant="primary"
                    size="sm"
                    icon="arrow-down"
                    disabled={actionLoading}
                    onPress={() => openPoReceiptModal(selectedOrder)}
                  />
                  {selectedOrder.summary?.totalQuantityReceived === 0 ? (
                    <_Button
                      title="Cancel Order"
                      variant="danger"
                      size="sm"
                      icon="x-circle"
                      disabled={actionLoading}
                      onPress={() => handleCancelOrder(selectedOrder.id)}
                    />
                  ) : null}
                </>
              ) : null}

              {selectedOrder.status === "RECEIVED" ? (
                <_View style={styles.completedBanner}>
                  <_Icon name="check-circle" size={16} color={COLORS.success} />
                  <_Text style={styles.completedBannerText}>
                    This order is fully received and closed.
                  </_Text>
                </_View>
              ) : null}
            </_View>

            {/* Items Table */}
            <_View style={styles.detailItemsContainer}>
              <_Text style={styles.sectionTitle}>Ordered Items</_Text>
              <_View style={styles.linesTable}>
                <_View style={styles.linesHeader}>
                  <_Text style={[styles.lineHeadCol, { flex: 3 }]}>Item</_Text>
                  <_Text style={[styles.lineHeadCol, { flex: 1.5, textAlign: "right" }]}>
                    Ordered
                  </_Text>
                  <_Text style={[styles.lineHeadCol, { flex: 1.5, textAlign: "right" }]}>
                    Received
                  </_Text>
                  <_Text style={[styles.lineHeadCol, { flex: 1.5, textAlign: "right" }]}>
                    Price
                  </_Text>
                  <_Text style={[styles.lineHeadCol, { flex: 1.5, textAlign: "right" }]}>
                    Line Total
                  </_Text>
                </_View>

                {(selectedOrder.items || []).map((it) => (
                  <_View key={it.id} style={styles.linesRow}>
                    <_Text style={[styles.lineCell, { flex: 3 }]}>
                      {it.item?.itemName || `Item #${it.itemId}`}{" "}
                      <_Text style={styles.unitTag}>({it.item?.stockUnit || "units"})</_Text>
                    </_Text>
                    <_Text style={[styles.lineCell, { flex: 1.5, textAlign: "right" }]}>
                      {it.quantityOrdered}
                    </_Text>
                    <_Text
                      style={[
                        styles.lineCell,
                        {
                          flex: 1.5,
                          textAlign: "right",
                          color:
                            Number(it.quantityReceived) > 0 ? COLORS.success : COLORS.textSecondary,
                          fontWeight: Number(it.quantityReceived) > 0 ? "600" : "400",
                        },
                      ]}
                    >
                      {it.quantityReceived || 0}
                    </_Text>
                    <_Text style={[styles.lineCell, { flex: 1.5, textAlign: "right" }]}>
                      ₹{it.unitPrice}
                    </_Text>
                    <_Text style={[styles.lineCellBold, { flex: 1.5, textAlign: "right" }]}>
                      ₹
                      {it.lineTotal ||
                        (Number(it.quantityOrdered) * Number(it.unitPrice)).toFixed(2)}
                    </_Text>
                  </_View>
                ))}

                <_View style={styles.totalRow}>
                  <_Text style={styles.totalLabel}>Total PO Value:</_Text>
                  <_Text style={styles.totalVal}>
                    ₹{selectedOrder.summary?.totalAmount || "0.00"}
                  </_Text>
                </_View>
              </_View>
            </_View>

            {/* Receipts History */}
            {selectedOrder.receipts && selectedOrder.receipts.length > 0 ? (
              <_View style={[styles.detailItemsContainer, { marginTop: 18 }]}>
                <_Text style={styles.sectionTitle}>Dock Receipt History</_Text>
                {selectedOrder.receipts.map((rcpt) => (
                  <_View key={rcpt.id} style={styles.receiptRecordCard}>
                    <_View style={styles.receiptHead}>
                      <_Text style={styles.receiptKeyText}>{rcpt.receiptKey}</_Text>
                      <_Text style={styles.receiptDateText}>
                        {new Date(rcpt.receivedAt).toLocaleString()}
                      </_Text>
                    </_View>
                    {(rcpt.lines || []).map((rl) => (
                      <_View key={rl.id} style={styles.receiptLineRow}>
                        <_Text style={styles.receiptItemName}>
                          {rl.purchaseOrderItem?.item?.itemName ||
                            `Item Line #${rl.purchaseOrderItemId}`}
                        </_Text>
                        <_Text style={styles.receiptAcceptedText}>
                          Accepted: +{rl.acceptedQuantity}
                        </_Text>
                      </_View>
                    ))}
                    <_View style={styles.receiptCardFooter}>
                      <_Pressable
                        style={styles.receiptSmallBtn}
                        onPress={() => handleViewReceipt(rcpt, selectedOrder)}
                        accessibilityLabel={`View GRN ${rcpt.receiptKey}`}
                      >
                        <_Icon name="eye" size={12} color={COLORS.primary} />
                        <_Text style={styles.receiptSmallBtnLabel}>View Slip</_Text>
                      </_Pressable>
                      <_Pressable
                        style={styles.actionReceiptBtn}
                        onPress={() => handleDownloadReceipt(rcpt, selectedOrder)}
                        accessibilityLabel={`Print GRN ${rcpt.receiptKey}`}
                      >
                        <_Icon name="printer" size={12} color={COLORS.success} />
                        <_Text style={styles.actionReceiptBtnLabel}>Print / PDF</_Text>
                      </_Pressable>
                      <_Pressable
                        style={styles.receiptSecondaryBtn}
                        onPress={() => handleDownloadReceiptJson(rcpt, selectedOrder)}
                        accessibilityLabel={`Download JSON ${rcpt.receiptKey}`}
                      >
                        <_Icon name="download" size={12} color={COLORS.textSecondary} />
                        <_Text style={styles.receiptSecondaryBtnLabel}>JSON</_Text>
                      </_Pressable>
                    </_View>
                  </_View>
                ))}
              </_View>
            ) : null}
          </_ScrollView>
        ) : null}
      </_Modal>

      {/* RECEIVE GOODS MODAL DIRECTLY AGAINST PO */}
      <_Modal
        visible={receivePoModalVisible}
        onClose={() => setReceivePoModalVisible(false)}
        title="Receive Goods Against Order"
        subtitle={
          selectedOrder ? `Accept incoming delivery for ${selectedOrder.purchaseOrderCode}` : ""
        }
        primaryActionTitle={actionLoading ? "Recording Receipt..." : "Confirm Inward Goods"}
        onPrimaryAction={handleRecordPoReceipt}
        secondaryActionTitle="Cancel"
        onSecondaryAction={() => setReceivePoModalVisible(false)}
        maxWidth={620}
      >
        <_ScrollView style={styles.scrollableModalContainer} showsVerticalScrollIndicator={false}>
          {actionError ? (
            <_View style={styles.formAlertDanger}>
              <_Icon name="alert-circle" size={16} color={COLORS.danger} />
              <_Text style={styles.formAlertTextDanger}>{actionError}</_Text>
            </_View>
          ) : null}

          <_Text style={styles.helperText}>
            Enter the quantity delivered by the vendor. This will atomically increase StoreInventory
            balances and record an immutable StockMovement ledger entry.
          </_Text>

          <_View style={styles.linesTable}>
            <_View style={styles.linesHeader}>
              <_Text style={[styles.lineHeadCol, styles.receiptLineFlex]}>Item</_Text>
              <_Text style={styles.lineHeadColRight}>Remaining</_Text>
              <_Text style={styles.lineHeadColRight}>Accepted Qty</_Text>
            </_View>

            {(selectedOrder?.items || []).map((it) => {
              const remaining = Math.max(
                0,
                Number(it.quantityOrdered) - Number(it.quantityReceived || 0)
              );
              const currentInput = receiptLinesForm[String(it.id)]?.acceptedQuantity || "";

              return (
                <_View key={it.id} style={styles.linesRow}>
                  <_View style={styles.receiptLineFlex}>
                    <_Text style={styles.lineCellBold}>{it.item?.itemName}</_Text>
                    <_Text style={styles.unitTag}>
                      Ordered: {it.quantityOrdered} | Received: {it.quantityReceived || 0}
                    </_Text>
                  </_View>

                  <_Text style={styles.lineCellRight}>
                    {remaining} {it.item?.stockUnit}
                  </_Text>

                  <_View style={styles.inputCellAlign}>
                    <_TextInput
                      style={[styles.input, styles.receiptInputCell]}
                      keyboardType="numeric"
                      value={currentInput}
                      onChangeText={(val) => {
                        setReceiptLinesForm((prev) => ({
                          ...prev,
                          [String(it.id)]: {
                            ...prev[String(it.id)],
                            acceptedQuantity: val,
                          },
                        }));
                      }}
                      placeholder="0"
                      placeholderTextColor={COLORS.textMuted}
                    />
                  </_View>
                </_View>
              );
            })}
          </_View>
        </_ScrollView>
      </_Modal>

      {/* GOODS RECEIPT NOTE (GRN) DETAILS & DOWNLOAD MODAL */}
      <_Modal
        visible={receiptModalVisible}
        onClose={() => setReceiptModalVisible(false)}
        title="Goods Receipt Note (GRN)"
        subtitle={selectedReceipt?.receiptKey || "Inward Verification Slip"}
        primaryActionTitle="Print / Save PDF"
        onPrimaryAction={() =>
          handleDownloadReceipt(selectedReceipt, selectedReceipt?.purchaseOrder)
        }
        secondaryActionTitle="Close"
        onSecondaryAction={() => setReceiptModalVisible(false)}
        maxWidth={640}
      >
        {selectedReceipt ? (
          <_ScrollView style={styles.grnModalContainer} showsVerticalScrollIndicator={false}>
            <_View style={styles.grnBanner}>
              <_View style={styles.grnBannerHeader}>
                <_View>
                  <_Text style={styles.grnTitle}>MACRA KITCHEN</_Text>
                  <_Text style={styles.helperText}>Dock Inward Quality Verification Slip</_Text>
                </_View>
                <_View style={styles.grnBadgeWrap}>
                  <_Text style={styles.grnBadgeText}>VERIFIED GRN</_Text>
                </_View>
              </_View>

              <_View style={styles.grnMetaGrid}>
                <_View style={styles.grnMetaItem}>
                  <_Text style={styles.grnMetaLabel}>GRN Number:</_Text>
                  <_Text style={styles.codeText}>{selectedReceipt.receiptKey}</_Text>
                </_View>
                <_View style={styles.grnMetaItem}>
                  <_Text style={styles.grnMetaLabel}>Purchase Order:</_Text>
                  <_Text style={styles.grnMetaValue}>
                    {selectedReceipt.purchaseOrder?.purchaseOrderCode ||
                      `PO #${selectedReceipt.purchaseOrderId}`}
                  </_Text>
                </_View>
                <_View style={styles.grnMetaItem}>
                  <_Text style={styles.grnMetaLabel}>Destination Store:</_Text>
                  <_Text style={styles.grnMetaValue}>
                    {selectedReceipt.purchaseOrder?.storeName ||
                      selectedReceipt.purchaseOrder?.store?.name ||
                      "Macra Kitchen"}
                  </_Text>
                </_View>
                <_View style={styles.grnMetaItem}>
                  <_Text style={styles.grnMetaLabel}>Supplier / Vendor:</_Text>
                  <_Text style={styles.grnMetaValue}>
                    {selectedReceipt.purchaseOrder?.supplierName ||
                      selectedReceipt.purchaseOrder?.supplier?.supplierName ||
                      "Direct Vendor"}
                  </_Text>
                </_View>
                <_View style={styles.grnMetaItem}>
                  <_Text style={styles.grnMetaLabel}>Received Date & Time:</_Text>
                  <_Text style={styles.grnMetaValue}>
                    {new Date(
                      selectedReceipt.receivedAt || selectedReceipt.createdAt
                    ).toLocaleString()}
                  </_Text>
                </_View>
                <_View style={styles.grnMetaItem}>
                  <_Text style={styles.grnMetaLabel}>Receiving Officer:</_Text>
                  <_Text style={styles.grnMetaValue}>
                    {selectedReceipt.purchaseOrder?.staffName ||
                      selectedReceipt.purchaseOrder?.createdBy?.name ||
                      "Dock Staff"}
                  </_Text>
                </_View>
              </_View>

              <_View style={styles.grnVerificationBox}>
                <_Icon name="check-circle" size={18} color={COLORS.success} />
                <_Text style={styles.grnVerificationText}>
                  Goods have been physically inspected, counted at the receiving dock, and logged
                  into the permanent store inventory ledger.
                </_Text>
              </_View>
            </_View>

            <_View style={styles.grnTableCard}>
              <_View style={styles.grnTableHeader}>
                <_Text style={styles.grnThCol1}>Item Description</_Text>
                <_Text style={styles.grnThCol2}>Accepted</_Text>
                <_Text style={styles.grnThCol3}>Rejected</_Text>
                <_Text style={styles.grnThCol4}>QC Status</_Text>
              </_View>
              {(selectedReceipt.lines || []).map((line, idx) => (
                <_View key={line.id || idx} style={styles.grnTableRow}>
                  <_Text style={styles.grnTdCol1}>
                    {line.purchaseOrderItem?.item?.itemName ||
                      line.purchaseOrderItem?.itemName ||
                      `Line Item #${line.purchaseOrderItemId}`}
                  </_Text>
                  <_Text style={styles.grnTdCol2}>
                    +{Number(line.acceptedQuantity)}{" "}
                    {line.purchaseOrderItem?.item?.stockUnit || "units"}
                  </_Text>
                  <_Text style={styles.grnTdCol3}>
                    {Number(line.rejectedQuantity)}{" "}
                    {line.purchaseOrderItem?.item?.stockUnit || "units"}
                  </_Text>
                  <_Text style={styles.grnTdCol4}>
                    <_Badge variant="success">PASSED</_Badge>
                  </_Text>
                </_View>
              ))}
            </_View>

            <_View style={styles.grnModalActions}>
              <_Pressable
                style={styles.receiptSecondaryBtn}
                onPress={() =>
                  handleDownloadReceiptJson(selectedReceipt, selectedReceipt?.purchaseOrder)
                }
                accessibilityLabel="Download Receipt JSON"
              >
                <_Icon name="download" size={14} color={COLORS.textSecondary} />
                <_Text style={styles.receiptSecondaryBtnLabel}>Download JSON</_Text>
              </_Pressable>
              <_Pressable
                style={styles.actionReceiptBtn}
                onPress={() =>
                  handleDownloadReceipt(selectedReceipt, selectedReceipt?.purchaseOrder)
                }
                accessibilityLabel="Print GRN Slip"
              >
                <_Icon name="printer" size={14} color={COLORS.success} />
                <_Text style={styles.actionReceiptBtnLabel}>Print / Save PDF</_Text>
              </_Pressable>
            </_View>
          </_ScrollView>
        ) : null}
      </_Modal>

      {/* CANCEL CONFIRMATION MODAL */}
      <_Modal
        visible={Boolean(confirmCancelOrder)}
        onClose={() => setConfirmCancelOrder(null)}
        title="Cancel Purchase Order"
        subtitle={
          confirmCancelOrder ? `Void purchase order ${confirmCancelOrder.purchaseOrderCode}` : ""
        }
        primaryActionTitle={actionLoading ? "Cancelling..." : "Confirm Cancel"}
        onPrimaryAction={async () => {
          if (!confirmCancelOrder) return;
          await handleCancelOrder(confirmCancelOrder.id);
          setConfirmCancelOrder(null);
        }}
        secondaryActionTitle="Keep Order"
        onSecondaryAction={() => setConfirmCancelOrder(null)}
        maxWidth={460}
      >
        <_Text style={styles.cancelConfirmBody}>
          Are you sure you want to cancel{" "}
          <_Text style={styles.cancelConfirmCode}>{confirmCancelOrder?.purchaseOrderCode}</_Text>?
          This will void the purchase order.
        </_Text>
      </_Modal>
    </_ScrollView>
  );
}
