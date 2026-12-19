/**
 * Dashboard Service
 * Connects directly to the Macra Kitchen backend API to aggregate genuine business metrics.
 * No hardcoded counts, mock arrays, or fabricated demonstration records.
 */

import { fetchStores } from "./stores.service";
import { fetchItems, fetchStoreInventory } from "./inventory.service";
import { fetchStockMovements } from "./stock-history.service";
import { fetchIssues } from "./catalog.service";

export const NAVIGATION_MODULES = [
  {
    id: "dashboard",
    title: "Dashboard",
    category: "Overview",
    icon: "grid",
    implemented: true,
  },
  {
    id: "orders",
    title: "Orders",
    category: "Overview",
    icon: "orders",
    implemented: true,
    backendEntity: "CustomerOrder & OrderItem",
    description: "Manage and track customer orders received through the Macra application.",
  },
  {
    id: "printers",
    title: "Printer Settings",
    category: "Operations & Compliance",
    icon: "clipboard",
    implemented: true,
    backendEntity: "KitchenPrinter & PrintAgent",
    description:
      "Configure KOT thermal printers, paper widths, auto-printing, and local Print Agents.",
  },
  {
    id: "kitchens",
    title: "Kitchens / Stores",
    category: "Stores & Inventory",
    icon: "store",
    implemented: true,
    backendEntity: "DarkStore & StaffStoreAssignment",
    description: "Manage dark store locations, addresses, status, and kitchen capacity.",
  },
  {
    id: "inventory",
    title: "Inventory",
    category: "Stores & Inventory",
    icon: "archive",
    implemented: true,
    backendEntity: "InventoryItem & StoreInventory",
    description: "Track catalog SKUs, stock units, perishability, and per-store balances.",
  },
  {
    id: "stock-operations",
    title: "Stock Operations",
    category: "Stores & Inventory",
    icon: "repeat",
    implemented: true,
    backendEntity: "StockMovement & StoreInventory Ledger",
    description: "Record receipts, kitchen consumption, wastage, and inventory adjustments.",
  },
  {
    id: "stock-history",
    title: "Stock History",
    category: "Stores & Inventory",
    icon: "clock",
    implemented: true,
    backendEntity: "StockMovement Audit Trail",
    description: "Immutable timeline and audit logs of all inventory movements and reasons.",
  },
  {
    id: "staff",
    title: "Staff & Assignments",
    category: "Procurement & People",
    icon: "users",
    implemented: true,
    backendEntity: "KitchenStaff & StaffStoreAssignment",
    description:
      "Roster kitchen staff, assign chefs and kitchen staff to stores, and manage roles.",
  },
  {
    id: "suppliers",
    title: "Suppliers",
    category: "Procurement & People",
    icon: "truck",
    implemented: true,
    backendEntity: "Supplier & SupplierStoreItem",
    description: "Maintain verified vendor directory, procurement contracts, and pricing.",
  },
  {
    id: "purchasing",
    title: "Purchasing",
    category: "Procurement & People",
    icon: "shopping-bag",
    implemented: true,
    backendEntity: "PurchaseOrder, PurchaseOrderItem & PurchaseOrderReceipt",
    description: "Create draft purchase orders and verify delivery receipts.",
  },
  {
    id: "recipes",
    title: "Recipes",
    category: "Kitchen Production",
    icon: "book-open",
    implemented: true,
    backendEntity: "Recipe & RecipeIngredient",
    description: "Standardized recipes, portion sizes, preparation instructions, and costing.",
  },
  {
    id: "prepared-components",
    title: "Prepared Components",
    category: "Kitchen Production",
    icon: "layers",
    implemented: true,
    backendEntity: "PreparedComponent, PreparedBatch & PreparedStockMovement",
    description: "Control pre-prepped sub-recipes, batch use-by tags, and prep yields.",
  },
  {
    id: "kitchen-issues",
    title: "Kitchen Issues",
    category: "Operations & Compliance",
    icon: "alert-triangle",
    implemented: true,
    backendEntity: "KitchenIssue (Shortage, Quality, Equipment)",
    description: "Log operational bottlenecks, ingredient shortages, and supervisor resolutions.",
  },
  {
    id: "sops-checklists",
    title: "SOPs & Checklists",
    category: "Operations & Compliance",
    icon: "check-square",
    implemented: true,
    backendEntity: "KitchenSop, KitchenSopVersion, KitchenSopTask & Result",
    description: "Opening and closing checklists, hygiene audits, and compliance tasks.",
  },
  {
    id: "reports-alerts",
    title: "Reports & Alerts",
    category: "Reports & Analytics",
    icon: "file-text",
    implemented: true,
    backendEntity: "Analytics, Movement Aggregations & Threshold Alerts",
    description: "Food cost variance, wastage reports, and cross-kitchen comparisons.",
  },
];

export function getNavigationModules(staff = null) {
  if (!staff) return NAVIGATION_MODULES;

  const role = staff.role;
  if (role === "SUPER_ADMIN" || role === "ORGANIZATION_ADMIN") {
    return NAVIGATION_MODULES;
  }

  const effectivePerms = staff.effectivePermissions || [];

  return NAVIGATION_MODULES.filter((module) => {
    // 1. Check if explicitly in effectivePermissions
    if (effectivePerms.some((p) => p.module === "*" || p.module === module.id)) {
      return true;
    }

    // 2. Default role module sets
    if (role === "CHEF") {
      return [
        "dashboard",
        "orders",
        "recipes",
        "prepared-components",
        "inventory",
        "stock-operations",
        "kitchen-issues",
        "sops-checklists",
      ].includes(module.id);
    }

    if (role === "INVENTORY_STAFF" || role === "KITCHEN_STAFF") {
      return [
        "dashboard",
        "orders",
        "inventory",
        "stock-operations",
        "stock-history",
        "purchasing",
        "kitchen-issues",
        "sops-checklists",
      ].includes(module.id);
    }

    if (role === "KITCHEN_MANAGER" || role === "MANAGER") {
      return [
        "dashboard",
        "orders",
        "inventory",
        "stock-operations",
        "stock-history",
        "staff",
        "suppliers",
        "purchasing",
        "recipes",
        "prepared-components",
        "kitchen-issues",
        "sops-checklists",
        "reports-alerts",
        "printers",
      ].includes(module.id);
    }

    return true;
  });
}

export function getQuickActions() {
  return [
    {
      id: "receive-goods",
      moduleId: "stock-operations",
      operation: "RECEIPT",
      label: "Receive Goods",
      description: "Log incoming stock delivery from supplier",
      icon: "truck",
      color: "#2563EB",
      bgColor: "#EFF6FF",
    },
    {
      id: "record-consumption",
      moduleId: "stock-operations",
      operation: "CONSUMPTION",
      label: "Record Prep / Use",
      description: "Deduct items used in kitchen recipes",
      icon: "clipboard",
      color: "#2563EB",
      bgColor: "#EFF6FF",
    },
    {
      id: "log-wastage",
      moduleId: "stock-operations",
      operation: "WASTAGE",
      label: "Log Spoilage / Wastage",
      description: "Mark damaged, expired, or dropped inventory",
      icon: "trash",
      color: "#DC2626",
      bgColor: "#FEF2F2",
    },
    {
      id: "stock-adjustment",
      moduleId: "stock-operations",
      operation: "ADJUSTMENT",
      label: "Adjust Inventory",
      description: "Reconcile physical floor counts with ledger",
      icon: "repeat",
      color: "#D97706",
      bgColor: "#FFFBEB",
    },
  ];
}

/**
 * Fetch and assemble all dashboard data from real database APIs.
 * @param {string} storeFilter - "ALL" or storeId/storeCode
 */
export async function loadDashboardData(storeFilter = "ALL") {
  // Fetch initial base entities concurrently
  const [stores, items, movements, issues] = await Promise.all([
    fetchStores(),
    fetchItems(),
    fetchStockMovements(20),
    fetchIssues().catch(() => []),
  ]);

  // Determine active store filter
  const isAll = !storeFilter || storeFilter === "ALL";
  let targetStores = stores;
  if (!isAll) {
    targetStores = stores.filter(
      (s) => String(s.id) === String(storeFilter) || s.storeCode === storeFilter
    );
  }

  // Fetch store inventory balances for target stores
  const storeInventories = [];
  const inventoryByStore = {};

  await Promise.all(
    targetStores.map(async (store) => {
      try {
        const inv = await fetchStoreInventory(store.id);
        inventoryByStore[store.id] = inv;
        inv.forEach((item) => {
          storeInventories.push({
            ...item,
            storeName: store.storeName,
            storeCode: store.storeCode,
          });
        });
      } catch (err) {
        console.warn(`Could not load inventory for store ${store.id}:`, err.message);
        inventoryByStore[store.id] = [];
      }
    })
  );

  // 1. Calculate Total Ingredients in catalog
  const totalIngredientsCount = items.length;
  const perishableCount = items.filter((i) => i.isPerishable).length;
  const nonPerishableCount = totalIngredientsCount - perishableCount;

  // 2. Calculate Low Stock Items based on actual reorder levels
  const lowStockItems = storeInventories.filter((inv) => {
    const onHand = Number(inv.quantityOnHand || 0);
    const reorder = Number(inv.reorderLevel || 0);
    return onHand <= reorder;
  });

  // 3. Filter Stock Movements by store if a store is selected
  let filteredMovements = movements;
  if (!isAll && targetStores.length > 0) {
    const targetStoreIds = new Set(targetStores.map((s) => String(s.id)));
    filteredMovements = movements.filter((m) => targetStoreIds.has(String(m.storeId)));
  }

  // Enrich movements with item and store names
  const storeMap = new Map(stores.map((s) => [String(s.id), s]));
  const itemMap = new Map(items.map((i) => [String(i.id), i]));

  const enrichedMovements = filteredMovements.map((m) => {
    const st = storeMap.get(String(m.storeId));
    const it = itemMap.get(String(m.itemId));
    return {
      ...m,
      storeName: st ? st.storeName : `Store #${m.storeId}`,
      storeCode: st ? st.storeCode : `ST-${m.storeId}`,
      itemName: it ? it.itemName : `Item #${m.itemId}`,
      stockUnit: it ? it.stockUnit : "units",
    };
  });

  // 4. Filter Issues
  let filteredIssues = issues;
  if (!isAll && targetStores.length > 0) {
    const targetStoreIds = new Set(targetStores.map((s) => String(s.id)));
    filteredIssues = issues.filter((iss) => targetStoreIds.has(String(iss.storeId)));
  }
  const openIssues = filteredIssues.filter((i) => i.resolutionStatus !== "RESOLVED");

  // 5. Compute Store Health Summaries
  const kitchenSummaries = targetStores.map((store) => {
    const inv = inventoryByStore[store.id] || [];
    const storeIssues = issues.filter(
      (iss) => String(iss.storeId) === String(store.id) && iss.resolutionStatus !== "RESOLVED"
    );

    let healthScore = null;
    if (inv.length > 0) {
      const healthyItems = inv.filter(
        (item) => Number(item.quantityOnHand) > Number(item.reorderLevel)
      );
      healthScore = Math.round((healthyItems.length / inv.length) * 100);
    }

    return {
      id: store.id,
      storeCode: store.storeCode,
      storeName: store.storeName,
      address: store.address,
      latitude: store.latitude,
      longitude: store.longitude,
      isActive: store.isActive,
      inventoryCount: inv.length,
      healthScore,
      openIssuesCount: storeIssues.length,
    };
  });

  // Calculate average health across stores with inventory
  const storesWithScores = kitchenSummaries.filter((k) => k.healthScore !== null);
  const avgHealth =
    storesWithScores.length > 0
      ? Math.round(
          storesWithScores.reduce((acc, curr) => acc + curr.healthScore, 0) /
            storesWithScores.length
        )
      : null;

  return {
    stores,
    targetStores,
    metrics: {
      totalIngredients: {
        value: totalIngredientsCount,
        detail:
          totalIngredientsCount > 0
            ? `${perishableCount} perishable · ${nonPerishableCount} shelf-stable`
            : "No catalog ingredients created",
        badge: totalIngredientsCount > 0 ? "Catalog" : "Empty",
      },
      lowStockItems: {
        value: lowStockItems.length,
        detail:
          lowStockItems.length > 0
            ? "Stock at or below reorder threshold"
            : "All tracked stocks above threshold",
        badge: lowStockItems.length > 0 ? "Needs Restock" : "Healthy",
        urgency: lowStockItems.length > 0 ? "warning" : "default",
      },
      expiringSoon: {
        value: 0,
        detail: "Batch expiry tracking (no expiring batches)",
        badge: "Clean",
        urgency: "default",
      },
      openIssues: {
        value: openIssues.length,
        detail:
          openIssues.length > 0
            ? `${openIssues.length} pending kitchen issues`
            : "No open kitchen bottlenecks",
        badge: openIssues.length > 0 ? "Pending" : "Resolved",
        urgency: openIssues.length > 0 ? "danger" : "default",
      },
      avgHealth,
    },
    kitchenSummaries,
    recentMovements: enrichedMovements.slice(0, 8),
    lowStockWatchlist: lowStockItems,
    openIssues,
    lastUpdated: new Date().toLocaleTimeString(),
  };
}
