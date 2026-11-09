import { useState, useEffect, useCallback, useMemo } from "react";
import {
  cancelPurchaseOrder,
  createPurchaseOrder,
  downloadReceiptJson,
  downloadReceiptSlip,
  fetchAllPurchaseOrderReceipts,
  fetchPurchaseOrders,
  getPurchaseOrder,
  placePurchaseOrder,
  receivePurchasedStock,
  recordOrderReceipt,
} from "../../../services/purchasing.service";
import { fetchSuppliers } from "../../../services/suppliers.service";
import { fetchStores } from "../../../services/stores.service";
import { fetchItems } from "../../../services/inventory.service";
import { fetchStockMovements } from "../../../services/stock-history.service";
import { getActiveStaffProfile } from "../../../services/auth.service";

export default function usePurchasing({ selectedStore = "ALL" }) {
  // Active view tab: "orders" | "receive" | "receipts"
  const [activeTab, setActiveTab] = useState("orders");

  // Data states
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [stores, setStores] = useState([]);
  const [items, setItems] = useState([]);
  const [recentMovements, setRecentMovements] = useState([]);
  const [receiptsList, setReceiptsList] = useState([]);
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
  const [receiptModalVisible, setReceiptModalVisible] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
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
      const [pos, sups, sts, itms, movs, rcpts] = await Promise.all([
        fetchPurchaseOrders({ storeId: storeFilter, status: statusFilter }).catch(() => []),
        fetchSuppliers().catch(() => []),
        fetchStores().catch(() => []),
        fetchItems().catch(() => []),
        fetchStockMovements(50).catch(() => []),
        fetchAllPurchaseOrderReceipts().catch(() => []),
      ]);

      setPurchaseOrders(pos);
      setSuppliers(sups);
      setStores(sts);
      setItems(itms);
      setRecentMovements(Array.isArray(movs) ? movs : []);
      setReceiptsList(Array.isArray(rcpts) ? rcpts : []);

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

  const totalCalculatedDraft = useMemo(() => {
    return newPoForm.items.reduce((acc, curr) => acc + (curr.lineTotal || 0), 0);
  }, [newPoForm.items]);

  const recentInwardMovements = useMemo(() => {
    return recentMovements
      .filter((m) => m.movementType === "RECEIPT")
      .map((m) => {
        const matchedStore = stores.find((s) => String(s.id) === String(m.storeId));
        const matchedItem = items.find((i) => String(i.id) === String(m.itemId));
        return {
          ...m,
          storeName: m.store?.storeName || matchedStore?.storeName || `Store #${m.storeId}`,
          itemName: m.item?.itemName || matchedItem?.itemName || `Item #${m.itemId}`,
          stockUnit: m.item?.stockUnit || matchedItem?.stockUnit || "units",
        };
      });
  }, [recentMovements, stores, items]);

  // Open Goods Receipt Note details modal
  const handleViewReceipt = (receipt, po) => {
    setSelectedReceipt({
      ...receipt,
      purchaseOrder: receipt.purchaseOrder || po || null,
    });
    setReceiptModalVisible(true);
  };

  // Download printable Goods Receipt Note (GRN) slip
  const handleDownloadReceipt = (receipt, po) => {
    downloadReceiptSlip(receipt, po || receipt?.purchaseOrder);
  };

  // Download raw JSON receipt data
  const handleDownloadReceiptJson = (receipt, po) => {
    downloadReceiptJson(receipt, po || receipt?.purchaseOrder);
  };

  return {
    activeTab,
    setActiveTab,
    purchaseOrders,
    suppliers,
    stores,
    items,
    recentInwardMovements,
    receiptsList,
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
    receiptModalVisible,
    setReceiptModalVisible,
    selectedReceipt,
    setSelectedReceipt,
    selectedOrder,
    setSelectedOrder,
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
    handleViewReceipt,
    handleDownloadReceipt,
    handleDownloadReceiptJson,
  };
}
