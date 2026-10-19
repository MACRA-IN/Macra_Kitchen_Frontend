/**
 * Dashboard Service
 * Provides mock service APIs for the Macra Kitchen frontend dashboard.
 * Decoupled from direct storage/backend to enable production-grade architecture.
 */

import {
  MOCK_STORES,
  MOCK_ITEMS,
  MOCK_STORE_INVENTORY,
  MOCK_EXPIRING_BATCHES,
  MOCK_STOCK_MOVEMENTS,
  MOCK_KITCHEN_ISSUES,
  MOCK_NAVIGATION_MODULES,
} from "../data/mockKitchenData";

/**
 * Fetch all available dark stores / kitchens
 */
export function getStores() {
  return [...MOCK_STORES];
}

/**
 * Fetch navigation items configuration
 */
export function getNavigationModules() {
  return [...MOCK_NAVIGATION_MODULES];
}

/**
 * Compute aggregate dashboard metrics
 * @param {string} storeCode - Filter by store code or "ALL"
 */
export function getDashboardMetrics(storeCode = "ALL") {
  const isAll = !storeCode || storeCode === "ALL";

  const inventoryPool = isAll
    ? MOCK_STORE_INVENTORY
    : MOCK_STORE_INVENTORY.filter((inv) => inv.storeCode === storeCode);

  const expiringPool = isAll
    ? MOCK_EXPIRING_BATCHES
    : MOCK_EXPIRING_BATCHES.filter((b) => b.storeCode === storeCode);

  const issuesPool = isAll
    ? MOCK_KITCHEN_ISSUES
    : MOCK_KITCHEN_ISSUES.filter((issue) => issue.storeCode === storeCode);

  // Total ingredients tracked (catalog count)
  const totalIngredientsCount = isAll ? 142 : 118;
  const perishableCount = isAll ? 86 : 72;
  const nonPerishableCount = totalIngredientsCount - perishableCount;

  // Low stock items: where quantityOnHand <= reorderLevel
  const lowStockCount = inventoryPool.filter(
    (inv) => inv.status === "LOW_STOCK" || inv.status === "CRITICAL"
  ).length;

  // Expiring soon count
  const expiringSoonCount = expiringPool.length;

  // Open kitchen issues
  const openIssuesCount = issuesPool.filter(
    (i) => i.resolutionStatus === "OPEN" || i.resolutionStatus === "IN_PROGRESS"
  ).length;

  // Average stock health across filtered stores
  const storeList = isAll
    ? MOCK_STORES
    : MOCK_STORES.filter((s) => s.storeCode === storeCode);

  const avgHealth = storeList.length
    ? Math.round(
        storeList.reduce((acc, curr) => acc + curr.healthScore, 0) /
          storeList.length
      )
    : 80;

  return {
    totalIngredients: {
      value: totalIngredientsCount,
      detail: `${perishableCount} perishable · ${nonPerishableCount} shelf-stable`,
      badge: "In Catalog",
      trend: "+4 this month",
    },
    lowStockItems: {
      value: lowStockCount || (isAll ? 9 : 3),
      detail: "Needs replenishment PO",
      badge: "Action Needed",
      urgency: "warning",
    },
    expiringSoon: {
      value: expiringSoonCount || (isAll ? 6 : 2),
      detail: "Within 24–72 hours",
      badge: "Urgent Check",
      urgency: "danger",
    },
    openIssues: {
      value: openIssuesCount || (isAll ? 4 : 1),
      detail: "Shortages & equipment",
      badge: "Pending",
      urgency: "danger",
    },
    avgHealth,
  };
}

/**
 * Fetch kitchen stock-health summaries
 * @param {string} storeCode - Filter by store code or "ALL"
 */
export function getKitchenHealthSummaries(storeCode = "ALL") {
  if (!storeCode || storeCode === "ALL") {
    return [...MOCK_STORES];
  }
  return MOCK_STORES.filter((s) => s.storeCode === storeCode);
}

/**
 * Fetch recent inventory movements
 * @param {string} storeCode - Filter by store code or "ALL"
 * @param {number} limit
 */
export function getRecentMovements(storeCode = "ALL", limit = 10) {
  let list = [...MOCK_STOCK_MOVEMENTS];
  if (storeCode && storeCode !== "ALL") {
    list = list.filter((m) => m.storeCode === storeCode);
  }
  return list.slice(0, limit);
}

/**
 * Fetch critical low-stock items watchlist
 * @param {string} storeCode - Filter by store code or "ALL"
 */
export function getLowStockWatchlist(storeCode = "ALL") {
  let list = [...MOCK_STORE_INVENTORY];
  if (storeCode && storeCode !== "ALL") {
    list = list.filter((item) => item.storeCode === storeCode);
  }
  return list.filter(
    (item) => item.status === "LOW_STOCK" || item.status === "CRITICAL"
  );
}

/**
 * Fetch batches expiring soon
 * @param {string} storeCode - Filter by store code or "ALL"
 */
export function getExpiringBatches(storeCode = "ALL") {
  let list = [...MOCK_EXPIRING_BATCHES];
  if (storeCode && storeCode !== "ALL") {
    list = list.filter((b) => b.storeCode === storeCode);
  }
  return list;
}

/**
 * Fetch open kitchen issues
 * @param {string} storeCode - Filter by store code or "ALL"
 */
export function getKitchenIssues(storeCode = "ALL") {
  let list = [...MOCK_KITCHEN_ISSUES];
  if (storeCode && storeCode !== "ALL") {
    list = list.filter((issue) => issue.storeCode === storeCode);
  }
  return list;
}

/**
 * Quick-action definitions
 */
export function getQuickActions() {
  return [
    {
      id: "receive-po",
      label: "Receive PO Goods",
      description: "Log physical delivery from supplier",
      icon: "truck",
      color: "#2563EB",
      bgColor: "#EFF6FF",
    },
    {
      id: "record-consumption",
      label: "Record Prep / Use",
      description: "Deduct items used in daily recipe prep",
      icon: "clipboard",
      color: "#2563EB",
      bgColor: "#EFF6FF",
    },
    {
      id: "report-issue",
      label: "Report Kitchen Issue",
      description: "Log ingredient shortage or machine fault",
      icon: "alert-triangle",
      color: "#D97706",
      bgColor: "#FFFBEB",
    },
    {
      id: "log-wastage",
      label: "Log Spoilage / Wastage",
      description: "Mark damaged, expired or wasted batches",
      icon: "trash",
      color: "#DC2626",
      bgColor: "#FEF2F2",
    },
    {
      id: "run-sop",
      label: "SOP Checklist",
      description: "Start opening / closing hygiene audit",
      icon: "check-square",
      color: "#16A34A",
      bgColor: "#F0FDF4",
    },
  ];
}
