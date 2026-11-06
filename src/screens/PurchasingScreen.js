import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { COLORS, SHADOWS } from "../theme/colors";
import { TYPOGRAPHY } from "../theme/typography";
import SummaryCard from "../components/common/SummaryCard";
import SectionHeading from "../components/common/SectionHeading";
import Card from "../components/common/Card";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import DataTable from "../components/common/DataTable";
import Icon from "../components/common/Icon";
import Modal from "../components/common/Modal";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import {
  cancelPurchaseOrder,
  createPurchaseOrder,
  fetchPurchaseOrders,
  getPurchaseOrder,
  placePurchaseOrder,
  PURCHASE_ORDER_STATUSES,
  receivePurchasedStock,
  recordOrderReceipt,
} from "../services/purchasing.service";
import { fetchSuppliers } from "../services/suppliers.service";
import { fetchStores } from "../services/stores.service";
import { fetchItems } from "../services/inventory.service";
import { getActiveStaffProfile } from "../services/auth.service";

export default function PurchasingScreen({
  selectedStore = "ALL",
  onSelectStore,
  onNavigateModule,
}) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  // Active view tab: "orders" | "receive"
  const [activeTab, setActiveTab] = useState("orders");

  // Data states
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [stores, setStores] = useState([]);
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [storeFilter, setStoreFilter] = useState(selectedStore);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals state
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [receivePoModalVisible, setReceivePoModalVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Create PO Form state
  const [newPoForm, setNewPoForm] = useState({
    supplierId: "",
    storeId: "",
    invoiceReference: "",
    items: [],
  });
  const [itemToAdd, setItemToAdd] = useState({
    itemId: "",
    quantityOrdered: "",
    unitPrice: "",
  });
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createError, setCreateError] = useState(null);

  // Action states (place, cancel, receive against PO)
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  // PO Line Receipts state: map of purchaseOrderItemId -> { acceptedQuantity, rejectedQuantity }
  const [receiptLinesForm, setReceiptLinesForm] = useState({});

  // Direct Inward Dock Form state (for unlinked dock receipts)
  const [dockForm, setDockForm] = useState({
    storeId: "",
    itemId: "",
    supplierId: "",
    quantity: "",
    invoiceReference: "",
    purchaseOrderCode: "",
  });
  const [dockSubmitting, setDockSubmitting] = useState(false);
  const [dockError, setDockError] = useState(null);
  const [dockSuccess, setDockSuccess] = useState(null);

  // Load live data from PostgreSQL
  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [pos, sups, sts, itms] = await Promise.all([
        fetchPurchaseOrders({ storeId: storeFilter, status: statusFilter }).catch(() => []),
        fetchSuppliers().catch(() => []),
        fetchStores().catch(() => []),
        fetchItems().catch(() => []),
      ]);

      setPurchaseOrders(pos);
      setSuppliers(sups);
      setStores(sts);
      setItems(itms);

      // Pre-fill create PO defaults
      if (sts.length > 0 && sups.length > 0 && !newPoForm.storeId) {
        setNewPoForm((prev) => ({
          ...prev,
          storeId: String(sts[0].id),
          supplierId: String(sups[0].id),
        }));
      }
      if (itms.length > 0 && !itemToAdd.itemId) {
        setItemToAdd((prev) => ({
          ...prev,
          itemId: String(itms[0].id),
        }));
      }

      // Pre-fill dock form defaults
      if (sts.length > 0 && itms.length > 0 && !dockForm.storeId) {
        setDockForm((prev) => ({
          ...prev,
          storeId: String(sts[0].id),
          itemId: String(itms[0].id),
          supplierId: sups[0] ? String(sups[0].id) : "",
        }));
      }
    } catch (err) {
      console.warn("Failed to load purchasing data:", err);
      setError(err.message || "Failed to connect to backend purchasing API.");
    } finally {
      setIsLoading(false);
    }
  }, [storeFilter, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Synchronize storeFilter prop
  useEffect(() => {
    setStoreFilter(selectedStore);
  }, [selectedStore]);

  // Filtered orders for client search
  const filteredOrders = useMemo(() => {
    return purchaseOrders.filter((po) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesCode = po.purchaseOrderCode?.toLowerCase().includes(q);
        const matchesSupplier = po.supplier?.supplierName?.toLowerCase().includes(q);
        const matchesInvoice = po.invoiceReference?.toLowerCase().includes(q);
        if (!matchesCode && !matchesSupplier && !matchesInvoice) return false;
      }
      return true;
    });
  }, [purchaseOrders, searchQuery]);

  // Open Detailed Order Modal with refreshed server details
  const openOrderDetails = async (po) => {
    setSelectedOrder(po);
    setDetailModalVisible(true);
    setActionError(null);
    setActionSuccess(null);
    setLoadingDetail(true);
    try {
      const full = await getPurchaseOrder(po.id);
      setSelectedOrder(full);
    } catch (err) {
      console.warn("Could not fetch full order details:", err);
    } finally {
      setLoadingDetail(false);
    }
  };

  // Add line item to draft creation form
  const handleAddLineItem = () => {
    if (!itemToAdd.itemId) {
      setCreateError("Please select an item to add.");
      return;
    }
    const qty = parseFloat(itemToAdd.quantityOrdered);
    if (isNaN(qty) || qty <= 0) {
      setCreateError("Ordered quantity must be greater than 0.");
      return;
    }
    const price = parseFloat(itemToAdd.unitPrice);
    if (isNaN(price) || price < 0) {
      setCreateError("Unit price cannot be negative.");
      return;
    }

    if (newPoForm.items.some((i) => String(i.itemId) === String(itemToAdd.itemId))) {
      setCreateError("This item has already been added to the purchase order.");
      return;
    }

    const selectedItem = items.find((i) => String(i.id) === String(itemToAdd.itemId));
    const newLine = {
      itemId: itemToAdd.itemId,
      itemName: selectedItem ? selectedItem.itemName : `Item #${itemToAdd.itemId}`,
      stockUnit: selectedItem ? selectedItem.stockUnit : "units",
      quantityOrdered: qty,
      unitPrice: price,
      lineTotal: Number((qty * price).toFixed(2)),
    };

    setNewPoForm((prev) => ({
      ...prev,
      items: [...prev.items, newLine],
    }));

    setItemToAdd((prev) => ({
      ...prev,
      quantityOrdered: "",
      unitPrice: "",
    }));
    setCreateError(null);
  };

  // Remove line item from draft creation form
  const handleRemoveLineItem = (index) => {
    setNewPoForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  // Submit new Purchase Order (DRAFT)
  const handleCreateOrder = async () => {
    if (!newPoForm.supplierId) {
      setCreateError("Please select a vendor/supplier.");
      return;
    }
    if (!newPoForm.storeId) {
      setCreateError("Please select a destination dark store.");
      return;
    }
    if (newPoForm.items.length === 0) {
      setCreateError("At least one line item is required to formulate an order.");
      return;
    }

    setCreateSubmitting(true);
    setCreateError(null);
    try {
      await createPurchaseOrder({
        supplierId: Number(newPoForm.supplierId),
        storeId: Number(newPoForm.storeId),
        invoiceReference: newPoForm.invoiceReference.trim() || null,
        items: newPoForm.items.map((i) => ({
          itemId: Number(i.itemId),
          quantityOrdered: Number(i.quantityOrdered),
          unitPrice: Number(i.unitPrice),
        })),
      });

      setCreateModalVisible(false);
      setNewPoForm({
        supplierId: suppliers[0] ? String(suppliers[0].id) : "",
        storeId: stores[0] ? String(stores[0].id) : "",
        invoiceReference: "",
        items: [],
      });
      loadData();
    } catch (err) {
      setCreateError(err.message || "Failed to create purchase order.");
    } finally {
      setCreateSubmitting(false);
    }
  };

  // Transition DRAFT -> ORDERED
  const handlePlaceOrder = async (orderId) => {
    setActionLoading(true);
    setActionError(null);
    setActionSuccess(null);
    try {
      const updated = await placePurchaseOrder(orderId);
      setSelectedOrder(updated);
      setActionSuccess(`Order ${updated.purchaseOrderCode} dispatched to vendor (Status: ORDERED)`);
      loadData();
    } catch (err) {
      setActionError(err.message || "Failed to place order.");
    } finally {
      setActionLoading(false);
    }
  };

  // Cancel Order
  const handleCancelOrder = async (orderId) => {
    setActionLoading(true);
    setActionError(null);
    setActionSuccess(null);
    try {
      const updated = await cancelPurchaseOrder(orderId, "Cancelled by user");
      setSelectedOrder(updated);
      setActionSuccess(`Order ${updated.purchaseOrderCode} cancelled.`);
      loadData();
    } catch (err) {
      setActionError(err.message || "Failed to cancel order.");
    } finally {
      setActionLoading(false);
    }
  };

  // Open modal to record receipt against PO items
  const openPoReceiptModal = (order) => {
    const linesInit = {};
    if (order.items) {
      order.items.forEach((it) => {
        const remaining = Math.max(
          0,
          Number(it.quantityOrdered) - Number(it.quantityReceived || 0)
        );
        linesInit[String(it.id)] = {
          acceptedQuantity: remaining > 0 ? String(remaining) : "0",
          rejectedQuantity: "0",
        };
      });
    }
    setReceiptLinesForm(linesInit);
    setReceivePoModalVisible(true);
    setActionError(null);
    setActionSuccess(null);
  };

  // Submit Receipt against PO items
  const handleRecordPoReceipt = async () => {
    if (!selectedOrder) return;
    const linesToSubmit = [];

    for (const it of selectedOrder.items || []) {
      const lineData = receiptLinesForm[String(it.id)];
      const accepted = parseFloat(lineData?.acceptedQuantity || "0");
      const rejected = parseFloat(lineData?.rejectedQuantity || "0");

      if (accepted > 0 || rejected > 0) {
        linesToSubmit.push({
          purchaseOrderItemId: Number(it.id),
          acceptedQuantity: accepted,
          rejectedQuantity: rejected,
        });
      }
    }

    if (linesToSubmit.length === 0) {
      setActionError("Please enter accepted quantity for at least one item.");
      return;
    }

    setActionLoading(true);
    setActionError(null);
    try {
      await recordOrderReceipt(selectedOrder.id, {
        lines: linesToSubmit,
      });

      setReceivePoModalVisible(false);
      setActionSuccess("Goods receipt verified! Store inventory and stock movements updated.");
      // Refresh order details and list
      const refreshed = await getPurchaseOrder(selectedOrder.id);
      setSelectedOrder(refreshed);
      loadData();
    } catch (err) {
      setActionError(err.message || "Failed to record PO receipt.");
    } finally {
      setActionLoading(false);
    }
  };

  // Direct Inward Dock Stock Receipt (unlinked)
  const handleDockReceive = async () => {
    if (!dockForm.storeId) {
      setDockError("Destination store is required.");
      return;
    }
    if (!dockForm.itemId) {
      setDockError("Inventory item is required.");
      return;
    }
    if (!dockForm.quantity || Number(dockForm.quantity) <= 0) {
      setDockError("Valid positive quantity is required.");
      return;
    }

    setDockSubmitting(true);
    setDockError(null);
    try {
      const selectedSup = suppliers.find((s) => String(s.id) === String(dockForm.supplierId));
      const staff = getActiveStaffProfile();

      await receivePurchasedStock({
        storeId: Number(dockForm.storeId),
        itemId: Number(dockForm.itemId),
        quantity: Number(dockForm.quantity),
        supplierName: selectedSup?.supplierName || null,
        invoiceReference: dockForm.invoiceReference.trim() || null,
        purchaseOrderCode: dockForm.purchaseOrderCode.trim() || null,
        staffId: staff?.id ? Number(staff.id) : null,
      });

      setDockSuccess("Direct goods inward receipt committed to StoreInventory!");
      setTimeout(() => {
        setDockSuccess(null);
        setDockForm((prev) => ({
          ...prev,
          quantity: "",
          invoiceReference: "",
          purchaseOrderCode: "",
        }));
        loadData();
      }, 1000);
    } catch (err) {
      setDockError(err.message || "Failed to record direct dock receipt.");
    } finally {
      setDockSubmitting(false);
    }
  };

  // Status Badge Renderer
  const renderStatusBadge = (status) => {
    const config = PURCHASE_ORDER_STATUSES.find((s) => s.value === status);
    if (!config) return <Badge variant="neutral">{status}</Badge>;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  // Table Columns
  const orderColumns = [
    {
      key: "code",
      title: "PO Number",
      width: 140,
      render: (row) => <Text style={styles.codeText}>{row.purchaseOrderCode}</Text>,
    },
    {
      key: "supplier",
      title: "Supplier / Vendor",
      width: 190,
      render: (row) => (
        <Text style={styles.cellPrimaryText}>
          {row.supplier?.supplierName || row.supplierName || "Direct Supplier"}
        </Text>
      ),
    },
    {
      key: "store",
      title: "Destination Kitchen",
      width: 170,
      render: (row) => (
        <Text style={styles.cellSubText}>
          {row.store?.storeName || row.storeName || `Store #${row.storeId}`}
        </Text>
      ),
    },
    {
      key: "amount",
      title: "Total Amount",
      width: 130,
      render: (row) => (
        <Text style={styles.amountText}>
          {row.summary?.totalAmount !== undefined
            ? `₹${Number(row.summary.totalAmount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`
            : "—"}
        </Text>
      ),
    },
    {
      key: "date",
      title: "Order Date",
      width: 120,
      render: (row) => (
        <Text style={styles.dateText}>
          {new Date(row.orderedAt || row.createdAt).toLocaleDateString()}
        </Text>
      ),
    },
    {
      key: "status",
      title: "Status",
      width: 150,
      render: (row) => renderStatusBadge(row.status),
    },
    {
      key: "actions",
      title: "Actions",
      width: 100,
      align: "right",
      render: (row) => (
        <View style={styles.rowActions}>
          <Pressable
            style={styles.actionIconBtn}
            onPress={() => openOrderDetails(row)}
            accessibilityLabel="View order details"
          >
            <Icon name="eye" size={16} color={COLORS.primary} />
          </Pressable>
        </View>
      ),
    },
  ];

  const totalCalculatedDraft = useMemo(() => {
    return newPoForm.items.reduce((acc, curr) => acc + (curr.lineTotal || 0), 0);
  }, [newPoForm.items]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Page Header */}
      <View style={styles.pageHeader}>
        <View>
          <Text style={styles.pageTitle}>Purchasing & Procurement</Text>
          <Text style={styles.pageSubtitle}>
            Full procurement lifecycle: Formulation, Vendor Ordering, Multi-Stage Goods Receiving,
            and Stock Movements.
          </Text>
        </View>

        <View style={styles.headerActions}>
          <Button
            title="Refresh"
            variant="secondary"
            size="md"
            icon="repeat"
            onPress={loadData}
            disabled={isLoading}
          />
          <Button
            title="New Purchase Order"
            variant="primary"
            size="md"
            icon="plus"
            onPress={() => {
              setCreateError(null);
              setCreateModalVisible(true);
            }}
          />
        </View>
      </View>

      {/* KPI Cards */}
      <View style={styles.kpiGrid}>
        <SummaryCard
          title="Total Orders"
          value={isLoading ? "..." : String(purchaseOrders.length)}
          subtitle="Orders in database"
          icon="shopping-bag"
          status={purchaseOrders.length > 0 ? "success" : "neutral"}
          style={styles.kpiCard}
        />
        <SummaryCard
          title="Active Vendors"
          value={isLoading ? "..." : String(suppliers.length)}
          subtitle="Suppliers available"
          icon="truck"
          status={suppliers.length > 0 ? "primary" : "neutral"}
          style={styles.kpiCard}
        />
        <SummaryCard
          title="Receiving Stores"
          value={isLoading ? "..." : String(stores.length)}
          subtitle="Operational dark stores"
          icon="store"
          status="neutral"
          style={styles.kpiCard}
        />
        <SummaryCard
          title="Catalog SKUs"
          value={isLoading ? "..." : String(items.length)}
          subtitle="Purchasable items"
          icon="archive"
          status="neutral"
          style={styles.kpiCard}
        />
      </View>

      {/* Navigation Tabs */}
      <View style={styles.tabsContainer}>
        <Pressable
          style={[styles.tabBtn, activeTab === "orders" && styles.tabBtnActive]}
          onPress={() => setActiveTab("orders")}
        >
          <Icon
            name="shopping-bag"
            size={16}
            color={activeTab === "orders" ? COLORS.primary : COLORS.textSecondary}
          />
          <Text style={[styles.tabBtnText, activeTab === "orders" && styles.tabBtnTextActive]}>
            Purchase Orders ({purchaseOrders.length})
          </Text>
        </Pressable>

        <Pressable
          style={[styles.tabBtn, activeTab === "receive" && styles.tabBtnActive]}
          onPress={() => setActiveTab("receive")}
        >
          <Icon
            name="arrow-down"
            size={16}
            color={activeTab === "receive" ? COLORS.primary : COLORS.textSecondary}
          />
          <Text style={[styles.tabBtnText, activeTab === "receive" && styles.tabBtnTextActive]}>
            Direct Inward Dock
          </Text>
        </Pressable>
      </View>

      {/* TAB 1: PURCHASE ORDERS */}
      {activeTab === "orders" ? (
        <Card style={styles.tableCard}>
          {/* Filter Bar */}
          <View style={styles.filterBar}>
            <View style={styles.searchWrap}>
              <Icon name="search" size={16} color={COLORS.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search PO number, supplier, or invoice reference..."
                placeholderTextColor={COLORS.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            <View style={styles.storeFilterChips}>
              <Pressable
                style={[styles.filterPill, storeFilter === "ALL" && styles.filterPillActive]}
                onPress={() => {
                  setStoreFilter("ALL");
                  if (onSelectStore) onSelectStore("ALL");
                }}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    storeFilter === "ALL" && styles.filterPillTextActive,
                  ]}
                >
                  All Stores
                </Text>
              </Pressable>

              {stores.map((st) => (
                <Pressable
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
                  <Text
                    style={[
                      styles.filterPillText,
                      String(storeFilter) === String(st.id) && styles.filterPillTextActive,
                    ]}
                  >
                    {st.storeName.replace(/^Macra\s+/i, "")}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Table or Empty State */}
          {isLoading ? (
            <LoadingState message="Loading purchase orders from database..." />
          ) : filteredOrders.length === 0 ? (
            <EmptyState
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
            <DataTable
              columns={orderColumns}
              data={filteredOrders}
              keyExtractor={(item) => String(item.id)}
            />
          )}
        </Card>
      ) : null}

      {/* TAB 2: DIRECT INWARD DOCK */}
      {activeTab === "receive" ? (
        <Card style={styles.formCard}>
          <SectionHeading
            title="Direct Inward Dock Stock Receipt"
            subtitle="Ad-hoc physical stock receipt updating StoreInventory and creating an immutable RECEIPT ledger mutation"
          />

          <View style={styles.receiveFormContainer}>
            {dockError ? (
              <View style={styles.formAlertDanger}>
                <Icon name="alert-circle" size={16} color={COLORS.danger} />
                <Text style={styles.formAlertTextDanger}>{dockError}</Text>
              </View>
            ) : null}
            {dockSuccess ? (
              <View style={styles.formAlertSuccess}>
                <Icon name="check-circle" size={16} color={COLORS.success} />
                <Text style={styles.formAlertTextSuccess}>{dockSuccess}</Text>
              </View>
            ) : null}

            <View style={styles.formRowTwo}>
              {/* Destination Store */}
              <View style={[styles.formField, { flex: 1 }]}>
                <Text style={styles.label}>
                  Destination Dark Store <Text style={styles.required}>*</Text>
                </Text>
                <View style={styles.selectionList}>
                  {stores.map((st) => (
                    <Pressable
                      key={st.id}
                      style={[
                        styles.selectionItem,
                        dockForm.storeId === String(st.id) && styles.selectionItemSelected,
                      ]}
                      onPress={() => setDockForm({ ...dockForm, storeId: String(st.id) })}
                    >
                      <Text
                        style={[
                          styles.selectionItemTitle,
                          dockForm.storeId === String(st.id) && styles.selectionItemTitleSelected,
                        ]}
                      >
                        {st.storeName} ({st.storeCode})
                      </Text>
                      {dockForm.storeId === String(st.id) ? (
                        <Icon name="check-circle" size={15} color={COLORS.primary} />
                      ) : null}
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Vendor / Supplier */}
              <View style={[styles.formField, { flex: 1 }]}>
                <Text style={styles.label}>Delivering Supplier</Text>
                <View style={styles.selectionList}>
                  {suppliers.map((sup) => (
                    <Pressable
                      key={sup.id}
                      style={[
                        styles.selectionItem,
                        dockForm.supplierId === String(sup.id) && styles.selectionItemSelected,
                      ]}
                      onPress={() => setDockForm({ ...dockForm, supplierId: String(sup.id) })}
                    >
                      <Text
                        style={[
                          styles.selectionItemTitle,
                          dockForm.supplierId === String(sup.id) &&
                            styles.selectionItemTitleSelected,
                        ]}
                      >
                        {sup.supplierName} ({sup.supplierCode})
                      </Text>
                      {dockForm.supplierId === String(sup.id) ? (
                        <Icon name="check-circle" size={15} color={COLORS.primary} />
                      ) : null}
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.formRowTwo}>
              {/* Item */}
              <View style={[styles.formField, { flex: 1 }]}>
                <Text style={styles.label}>
                  Delivered Item <Text style={styles.required}>*</Text>
                </Text>
                <View style={styles.selectionList}>
                  {items.map((it) => (
                    <Pressable
                      key={it.id}
                      style={[
                        styles.selectionItem,
                        dockForm.itemId === String(it.id) && styles.selectionItemSelected,
                      ]}
                      onPress={() => setDockForm({ ...dockForm, itemId: String(it.id) })}
                    >
                      <Text
                        style={[
                          styles.selectionItemTitle,
                          dockForm.itemId === String(it.id) && styles.selectionItemTitleSelected,
                        ]}
                      >
                        {it.itemName} ({it.stockUnit})
                      </Text>
                      {dockForm.itemId === String(it.id) ? (
                        <Icon name="check-circle" size={15} color={COLORS.primary} />
                      ) : null}
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Quantity */}
              <View style={[styles.formField, { flex: 1 }]}>
                <Text style={styles.label}>
                  Accepted Quantity <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 50"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="numeric"
                  value={dockForm.quantity}
                  onChangeText={(text) => setDockForm({ ...dockForm, quantity: text })}
                />

                <Text style={[styles.label, { marginTop: 12 }]}>Invoice / DC Reference</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. INV-2026-891"
                  placeholderTextColor={COLORS.textMuted}
                  value={dockForm.invoiceReference}
                  onChangeText={(text) => setDockForm({ ...dockForm, invoiceReference: text })}
                />

                <Text style={[styles.label, { marginTop: 12 }]}>PO Reference (Optional)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. PO00000001"
                  placeholderTextColor={COLORS.textMuted}
                  value={dockForm.purchaseOrderCode}
                  onChangeText={(text) => setDockForm({ ...dockForm, purchaseOrderCode: text })}
                />
              </View>
            </View>

            <View style={styles.formFooter}>
              <Button
                title={dockSubmitting ? "Recording Inward Goods..." : "Confirm Direct Receipt"}
                variant="primary"
                size="md"
                icon="arrow-down"
                disabled={dockSubmitting}
                onPress={handleDockReceive}
              />
            </View>
          </View>
        </Card>
      ) : null}

      {/* CREATE PURCHASE ORDER MODAL */}
      <Modal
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
        <ScrollView style={{ maxHeight: 520 }} showsVerticalScrollIndicator={false}>
          {createError ? (
            <View style={styles.formAlertDanger}>
              <Icon name="alert-circle" size={16} color={COLORS.danger} />
              <Text style={styles.formAlertTextDanger}>{createError}</Text>
            </View>
          ) : null}

          <View style={styles.formRowTwo}>
            {/* Supplier */}
            <View style={[styles.formField, { flex: 1 }]}>
              <Text style={styles.label}>
                Select Supplier <Text style={styles.required}>*</Text>
              </Text>
              <View style={styles.selectionList}>
                {suppliers.map((sup) => (
                  <Pressable
                    key={sup.id}
                    style={[
                      styles.selectionItem,
                      newPoForm.supplierId === String(sup.id) && styles.selectionItemSelected,
                    ]}
                    onPress={() => setNewPoForm({ ...newPoForm, supplierId: String(sup.id) })}
                  >
                    <Text
                      style={[
                        styles.selectionItemTitle,
                        newPoForm.supplierId === String(sup.id) &&
                          styles.selectionItemTitleSelected,
                      ]}
                    >
                      {sup.supplierName} ({sup.supplierCode})
                    </Text>
                    {newPoForm.supplierId === String(sup.id) ? (
                      <Icon name="check-circle" size={15} color={COLORS.primary} />
                    ) : null}
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Destination Store */}
            <View style={[styles.formField, { flex: 1 }]}>
              <Text style={styles.label}>
                Destination Kitchen / Store <Text style={styles.required}>*</Text>
              </Text>
              <View style={styles.selectionList}>
                {stores.map((st) => (
                  <Pressable
                    key={st.id}
                    style={[
                      styles.selectionItem,
                      newPoForm.storeId === String(st.id) && styles.selectionItemSelected,
                    ]}
                    onPress={() => setNewPoForm({ ...newPoForm, storeId: String(st.id) })}
                  >
                    <Text
                      style={[
                        styles.selectionItemTitle,
                        newPoForm.storeId === String(st.id) && styles.selectionItemTitleSelected,
                      ]}
                    >
                      {st.storeName} ({st.storeCode})
                    </Text>
                    {newPoForm.storeId === String(st.id) ? (
                      <Icon name="check-circle" size={15} color={COLORS.primary} />
                    ) : null}
                  </Pressable>
                ))}
              </View>
            </View>
          </View>

          {/* Invoice Reference */}
          <View style={[styles.formField, { marginTop: 10 }]}>
            <Text style={styles.label}>Vendor Quotation / Invoice Reference (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. QUOTE-2026-X81"
              placeholderTextColor={COLORS.textMuted}
              value={newPoForm.invoiceReference}
              onChangeText={(text) => setNewPoForm({ ...newPoForm, invoiceReference: text })}
            />
          </View>

          {/* Line Items Section */}
          <View style={styles.lineItemsSection}>
            <Text style={styles.sectionTitle}>Order Line Items</Text>

            <View style={styles.addItemRow}>
              <View style={{ flex: 2 }}>
                <Text style={styles.miniLabel}>Catalog SKU</Text>
                <View style={styles.selectionListMini}>
                  {items.map((it) => (
                    <Pressable
                      key={it.id}
                      style={[
                        styles.selectionItemMini,
                        itemToAdd.itemId === String(it.id) && styles.selectionItemSelected,
                      ]}
                      onPress={() => setItemToAdd({ ...itemToAdd, itemId: String(it.id) })}
                    >
                      <Text
                        style={[
                          styles.selectionItemTitle,
                          itemToAdd.itemId === String(it.id) && styles.selectionItemTitleSelected,
                        ]}
                        numberOfLines={1}
                      >
                        {it.itemName} ({it.stockUnit})
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.miniLabel}>Quantity</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Qty"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="numeric"
                  value={itemToAdd.quantityOrdered}
                  onChangeText={(text) => setItemToAdd({ ...itemToAdd, quantityOrdered: text })}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.miniLabel}>Unit Price (₹)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="₹ Price"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="numeric"
                  value={itemToAdd.unitPrice}
                  onChangeText={(text) => setItemToAdd({ ...itemToAdd, unitPrice: text })}
                />
              </View>

              <View style={{ alignSelf: "flex-end", marginBottom: 2 }}>
                <Button
                  title="Add Line"
                  variant="secondary"
                  size="sm"
                  icon="plus"
                  onPress={handleAddLineItem}
                />
              </View>
            </View>

            {/* Added Items List */}
            {newPoForm.items.length === 0 ? (
              <View style={styles.emptyLinesBox}>
                <Text style={styles.emptyLinesText}>
                  No items added yet. Select an item above and click "Add Line".
                </Text>
              </View>
            ) : (
              <View style={styles.linesTable}>
                <View style={styles.linesHeader}>
                  <Text style={[styles.lineHeadCol, { flex: 3 }]}>Item</Text>
                  <Text style={[styles.lineHeadCol, { flex: 1.5, textAlign: "right" }]}>
                    Quantity
                  </Text>
                  <Text style={[styles.lineHeadCol, { flex: 1.5, textAlign: "right" }]}>
                    Unit Price
                  </Text>
                  <Text style={[styles.lineHeadCol, { flex: 1.5, textAlign: "right" }]}>
                    Line Total
                  </Text>
                  <Text style={[styles.lineHeadCol, { width: 40 }]}></Text>
                </View>

                {newPoForm.items.map((line, idx) => (
                  <View key={idx} style={styles.linesRow}>
                    <Text style={[styles.lineCell, { flex: 3 }]}>
                      {line.itemName} <Text style={styles.unitTag}>({line.stockUnit})</Text>
                    </Text>
                    <Text style={[styles.lineCell, { flex: 1.5, textAlign: "right" }]}>
                      {line.quantityOrdered}
                    </Text>
                    <Text style={[styles.lineCell, { flex: 1.5, textAlign: "right" }]}>
                      ₹{line.unitPrice}
                    </Text>
                    <Text style={[styles.lineCellBold, { flex: 1.5, textAlign: "right" }]}>
                      ₹{line.lineTotal}
                    </Text>
                    <Pressable
                      style={styles.deleteLineBtn}
                      onPress={() => handleRemoveLineItem(idx)}
                    >
                      <Icon name="trash" size={14} color={COLORS.danger} />
                    </Pressable>
                  </View>
                ))}

                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Estimated PO Total:</Text>
                  <Text style={styles.totalVal}>₹{totalCalculatedDraft.toFixed(2)}</Text>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </Modal>

      {/* DETAIL MODAL WITH STATUS TRANSITIONS */}
      <Modal
        visible={detailModalVisible}
        onClose={() => setDetailModalVisible(false)}
        title={selectedOrder ? selectedOrder.purchaseOrderCode : "Purchase Order"}
        subtitle="Order details, line items, and lifecycle status transitions"
        primaryActionTitle="Close"
        onPrimaryAction={() => setDetailModalVisible(false)}
        maxWidth={680}
      >
        {selectedOrder ? (
          <ScrollView style={{ maxHeight: 520 }} showsVerticalScrollIndicator={false}>
            {actionError ? (
              <View style={styles.formAlertDanger}>
                <Icon name="alert-circle" size={16} color={COLORS.danger} />
                <Text style={styles.formAlertTextDanger}>{actionError}</Text>
              </View>
            ) : null}
            {actionSuccess ? (
              <View style={styles.formAlertSuccess}>
                <Icon name="check-circle" size={16} color={COLORS.success} />
                <Text style={styles.formAlertTextSuccess}>{actionSuccess}</Text>
              </View>
            ) : null}

            {/* Order Info Grid */}
            <View style={styles.detailGrid}>
              <View style={styles.detailCol}>
                <Text style={styles.detailLabel}>PO Code</Text>
                <Text style={styles.detailValBold}>{selectedOrder.purchaseOrderCode}</Text>
              </View>
              <View style={styles.detailCol}>
                <Text style={styles.detailLabel}>Status</Text>
                {renderStatusBadge(selectedOrder.status)}
              </View>
              <View style={styles.detailCol}>
                <Text style={styles.detailLabel}>Vendor / Supplier</Text>
                <Text style={styles.detailVal}>
                  {selectedOrder.supplier?.supplierName ||
                    selectedOrder.supplierName ||
                    "Direct Supplier"}
                </Text>
              </View>
              <View style={styles.detailCol}>
                <Text style={styles.detailLabel}>Destination Kitchen</Text>
                <Text style={styles.detailVal}>
                  {selectedOrder.store?.storeName ||
                    selectedOrder.storeName ||
                    `Store #${selectedOrder.storeId}`}
                </Text>
              </View>
              <View style={styles.detailCol}>
                <Text style={styles.detailLabel}>Created By</Text>
                <Text style={styles.detailVal}>
                  {selectedOrder.createdBy?.name || "Kitchen Staff"} (
                  {selectedOrder.createdBy?.staffCode || "KS"})
                </Text>
              </View>
              <View style={styles.detailCol}>
                <Text style={styles.detailLabel}>Order Date</Text>
                <Text style={styles.detailVal}>
                  {new Date(
                    selectedOrder.orderedAt || selectedOrder.createdAt
                  ).toLocaleDateString()}
                </Text>
              </View>
            </View>

            {/* Action Bar for Status Transitions */}
            <View style={styles.orderActionBar}>
              {selectedOrder.status === "DRAFT" ? (
                <>
                  <Button
                    title={actionLoading ? "Placing..." : "Place Order (To Vendor)"}
                    variant="primary"
                    size="sm"
                    icon="send"
                    disabled={actionLoading}
                    onPress={() => handlePlaceOrder(selectedOrder.id)}
                  />
                  <Button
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
                  <Button
                    title="Receive Inward Goods"
                    variant="primary"
                    size="sm"
                    icon="arrow-down"
                    disabled={actionLoading}
                    onPress={() => openPoReceiptModal(selectedOrder)}
                  />
                  {selectedOrder.summary?.totalQuantityReceived === 0 ? (
                    <Button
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
                <View style={styles.completedBanner}>
                  <Icon name="check-circle" size={16} color={COLORS.success} />
                  <Text style={styles.completedBannerText}>
                    This order is fully received and closed.
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Items Table */}
            <View style={styles.detailItemsContainer}>
              <Text style={styles.sectionTitle}>Ordered Items</Text>
              <View style={styles.linesTable}>
                <View style={styles.linesHeader}>
                  <Text style={[styles.lineHeadCol, { flex: 3 }]}>Item</Text>
                  <Text style={[styles.lineHeadCol, { flex: 1.5, textAlign: "right" }]}>
                    Ordered
                  </Text>
                  <Text style={[styles.lineHeadCol, { flex: 1.5, textAlign: "right" }]}>
                    Received
                  </Text>
                  <Text style={[styles.lineHeadCol, { flex: 1.5, textAlign: "right" }]}>Price</Text>
                  <Text style={[styles.lineHeadCol, { flex: 1.5, textAlign: "right" }]}>
                    Line Total
                  </Text>
                </View>

                {(selectedOrder.items || []).map((it) => (
                  <View key={it.id} style={styles.linesRow}>
                    <Text style={[styles.lineCell, { flex: 3 }]}>
                      {it.item?.itemName || `Item #${it.itemId}`}{" "}
                      <Text style={styles.unitTag}>({it.item?.stockUnit || "units"})</Text>
                    </Text>
                    <Text style={[styles.lineCell, { flex: 1.5, textAlign: "right" }]}>
                      {it.quantityOrdered}
                    </Text>
                    <Text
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
                    </Text>
                    <Text style={[styles.lineCell, { flex: 1.5, textAlign: "right" }]}>
                      ₹{it.unitPrice}
                    </Text>
                    <Text style={[styles.lineCellBold, { flex: 1.5, textAlign: "right" }]}>
                      ₹
                      {it.lineTotal ||
                        (Number(it.quantityOrdered) * Number(it.unitPrice)).toFixed(2)}
                    </Text>
                  </View>
                ))}

                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Total PO Value:</Text>
                  <Text style={styles.totalVal}>
                    ₹{selectedOrder.summary?.totalAmount || "0.00"}
                  </Text>
                </View>
              </View>
            </View>

            {/* Receipts History */}
            {selectedOrder.receipts && selectedOrder.receipts.length > 0 ? (
              <View style={[styles.detailItemsContainer, { marginTop: 18 }]}>
                <Text style={styles.sectionTitle}>Dock Receipt History</Text>
                {selectedOrder.receipts.map((rcpt) => (
                  <View key={rcpt.id} style={styles.receiptRecordCard}>
                    <View style={styles.receiptHead}>
                      <Text style={styles.receiptKeyText}>{rcpt.receiptKey}</Text>
                      <Text style={styles.receiptDateText}>
                        {new Date(rcpt.receivedAt).toLocaleString()}
                      </Text>
                    </View>
                    {(rcpt.lines || []).map((rl) => (
                      <View key={rl.id} style={styles.receiptLineRow}>
                        <Text style={styles.receiptItemName}>
                          {rl.purchaseOrderItem?.item?.itemName ||
                            `Item Line #${rl.purchaseOrderItemId}`}
                        </Text>
                        <Text style={styles.receiptAcceptedText}>
                          Accepted: +{rl.acceptedQuantity}
                        </Text>
                      </View>
                    ))}
                  </View>
                ))}
              </View>
            ) : null}
          </ScrollView>
        ) : null}
      </Modal>

      {/* RECEIVE GOODS MODAL DIRECTLY AGAINST PO */}
      <Modal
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
        <ScrollView style={{ maxHeight: 480 }} showsVerticalScrollIndicator={false}>
          {actionError ? (
            <View style={styles.formAlertDanger}>
              <Icon name="alert-circle" size={16} color={COLORS.danger} />
              <Text style={styles.formAlertTextDanger}>{actionError}</Text>
            </View>
          ) : null}

          <Text style={styles.helperText}>
            Enter the quantity delivered by the vendor. This will atomically increase StoreInventory
            balances and record an immutable StockMovement ledger entry.
          </Text>

          <View style={styles.linesTable}>
            <View style={styles.linesHeader}>
              <Text style={[styles.lineHeadCol, { flex: 3 }]}>Item</Text>
              <Text style={[styles.lineHeadCol, { flex: 1.5, textAlign: "right" }]}>Remaining</Text>
              <Text style={[styles.lineHeadCol, { flex: 2, textAlign: "right" }]}>
                Accepted Qty
              </Text>
            </View>

            {(selectedOrder?.items || []).map((it) => {
              const remaining = Math.max(
                0,
                Number(it.quantityOrdered) - Number(it.quantityReceived || 0)
              );
              const currentInput = receiptLinesForm[String(it.id)]?.acceptedQuantity || "";

              return (
                <View key={it.id} style={styles.linesRow}>
                  <View style={{ flex: 3 }}>
                    <Text style={styles.lineCellBold}>{it.item?.itemName}</Text>
                    <Text style={styles.unitTag}>
                      Ordered: {it.quantityOrdered} | Received: {it.quantityReceived || 0}
                    </Text>
                  </View>

                  <Text style={[styles.lineCell, { flex: 1.5, textAlign: "right" }]}>
                    {remaining} {it.item?.stockUnit}
                  </Text>

                  <View style={{ flex: 2, alignItems: "flex-end" }}>
                    <TextInput
                      style={[styles.input, { width: 90, textAlign: "right" }]}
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
                  </View>
                </View>
              );
            })}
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
    paddingBottom: 48,
  },
  pageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
    flexWrap: "wrap",
    gap: 16,
  },
  pageTitle: {
    ...TYPOGRAPHY.pageTitle,
    color: COLORS.text,
  },
  pageSubtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
    marginBottom: 22,
  },
  kpiCard: {
    flex: 1,
    minWidth: 180,
  },
  tabsContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    marginBottom: 20,
    gap: 12,
  },
  tabBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
    gap: 8,
  },
  tabBtnActive: {
    borderBottomColor: COLORS.primary,
  },
  tabBtnText: {
    ...TYPOGRAPHY.body,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  tabBtnTextActive: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  tableCard: {
    padding: 0,
    overflow: "hidden",
  },
  filterBar: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    outlineStyle: "none",
  },
  storeFilterChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterPillActive: {
    backgroundColor: COLORS.primaryLight || "#EFF6FF",
    borderColor: COLORS.primary,
  },
  filterPillText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  filterPillTextActive: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  codeText: {
    ...TYPOGRAPHY.code,
    color: COLORS.primary,
    fontWeight: "600",
  },
  cellPrimaryText: {
    ...TYPOGRAPHY.body,
    fontWeight: "600",
    color: COLORS.text,
  },
  cellSubText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  amountText: {
    ...TYPOGRAPHY.body,
    fontWeight: "700",
    color: COLORS.text,
  },
  dateText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  rowActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  actionIconBtn: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  formCard: {
    padding: 24,
  },
  receiveFormContainer: {
    marginTop: 16,
    gap: 16,
  },
  formRowTwo: {
    flexDirection: "row",
    gap: 16,
    flexWrap: "wrap",
  },
  formField: {
    gap: 6,
  },
  label: {
    ...TYPOGRAPHY.caption,
    fontWeight: "600",
    color: COLORS.text,
  },
  required: {
    color: COLORS.danger,
  },
  input: {
    height: 40,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: "#FFFFFF",
    ...TYPOGRAPHY.body,
    color: COLORS.text,
  },
  selectionList: {
    maxHeight: 140,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  selectionItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  selectionItemSelected: {
    backgroundColor: "#EFF6FF",
  },
  selectionItemTitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    fontSize: 13,
  },
  selectionItemTitleSelected: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  formFooter: {
    marginTop: 12,
    alignItems: "flex-end",
  },
  formAlertDanger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FCA5A5",
    borderRadius: 8,
    marginBottom: 10,
  },
  formAlertTextDanger: {
    ...TYPOGRAPHY.caption,
    color: COLORS.danger,
    fontWeight: "500",
    flex: 1,
  },
  formAlertSuccess: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#86EFAC",
    borderRadius: 8,
    marginBottom: 10,
  },
  formAlertTextSuccess: {
    ...TYPOGRAPHY.caption,
    color: COLORS.success,
    fontWeight: "500",
    flex: 1,
  },
  lineItemsSection: {
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  sectionTitle: {
    ...TYPOGRAPHY.subheading,
    color: COLORS.text,
    marginBottom: 12,
  },
  addItemRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-end",
    backgroundColor: COLORS.background,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    flexWrap: "wrap",
  },
  miniLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: 4,
    fontSize: 11,
  },
  selectionListMini: {
    maxHeight: 90,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  selectionItemMini: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  emptyLinesBox: {
    padding: 16,
    alignItems: "center",
    backgroundColor: COLORS.background,
    borderRadius: 8,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyLinesText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  linesTable: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    overflow: "hidden",
    marginTop: 8,
  },
  linesHeader: {
    flexDirection: "row",
    backgroundColor: COLORS.background,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  lineHeadCol: {
    ...TYPOGRAPHY.caption,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  linesRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  lineCell: {
    ...TYPOGRAPHY.body,
    fontSize: 13,
    color: COLORS.text,
  },
  lineCellBold: {
    ...TYPOGRAPHY.body,
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.text,
  },
  unitTag: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  deleteLineBtn: {
    padding: 6,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    padding: 12,
    backgroundColor: COLORS.background,
    gap: 12,
  },
  totalLabel: {
    ...TYPOGRAPHY.body,
    fontWeight: "600",
    color: COLORS.text,
  },
  totalVal: {
    ...TYPOGRAPHY.body,
    fontWeight: "700",
    color: COLORS.primary,
    fontSize: 16,
  },
  detailGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
    padding: 12,
    backgroundColor: COLORS.background,
    borderRadius: 8,
    marginBottom: 16,
  },
  detailCol: {
    flex: 1,
    minWidth: 140,
    gap: 4,
  },
  detailLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  detailVal: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
  },
  detailValBold: {
    ...TYPOGRAPHY.body,
    fontWeight: "700",
    color: COLORS.primary,
  },
  orderActionBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  completedBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    backgroundColor: "#F0FDF4",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#86EFAC",
  },
  completedBannerText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.success,
    fontWeight: "600",
  },
  detailItemsContainer: {
    marginTop: 8,
  },
  receiptRecordCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    backgroundColor: "#FFFFFF",
  },
  receiptHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  receiptKeyText: {
    ...TYPOGRAPHY.code,
    color: COLORS.primary,
    fontSize: 12,
  },
  receiptDateText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  receiptLineRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 2,
  },
  receiptItemName: {
    ...TYPOGRAPHY.body,
    fontSize: 12,
    color: COLORS.text,
  },
  receiptAcceptedText: {
    ...TYPOGRAPHY.body,
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.success,
  },
  helperText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: 14,
  },
});
