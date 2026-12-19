import { Platform } from "react-native";

/**
 * Route path definition map
 */
export const ROUTES = {
  dashboard: "/dashboard",
  orders: "/orders",
  printers: "/printers",
  kitchens: "/kitchens",
  inventory: "/inventory",
  "stock-operations": "/stock-operations",
  "stock-history": "/stock-history",
  staff: "/staff",
  suppliers: "/suppliers",
  purchasing: "/purchasing",
  recipes: "/recipes",
  "prepared-components": "/prepared-components",
  "kitchen-issues": "/kitchen-issues",
  "sops-checklists": "/sops-checklists",
  "reports-alerts": "/reports-alerts",
  login: "/login",
};

/**
 * Friendly aliases and common variations/typos mapped to canonical module IDs
 */
const ALIAS_MAP = {
  "": "dashboard",
  dashboard: "dashboard",
  dashbord: "dashboard",
  overview: "dashboard",

  kitchens: "kitchens",
  stores: "kitchens",

  inventory: "inventory",
  items: "inventory",
  stock: "inventory",

  "stock-operations": "stock-operations",
  operations: "stock-operations",

  "stock-history": "stock-history",
  history: "stock-history",
  audit: "stock-history",

  staff: "staff",
  employees: "staff",
  team: "staff",

  suppliers: "suppliers",
  vendors: "suppliers",

  purchasing: "purchasing",
  "purchase-orders": "purchasing",
  po: "purchasing",

  orders: "orders",
  order: "orders",
  printers: "printers",
  printer: "printers",
  "printer-settings": "printers",
  customerorders: "orders",

  recipes: "recipes",
  recipies: "recipes",
  menu: "recipes",

  "prepared-components": "prepared-components",
  components: "prepared-components",
  preps: "prepared-components",
  batches: "prepared-components",

  "kitchen-issues": "kitchen-issues",
  issues: "kitchen-issues",
  bottlenecks: "kitchen-issues",

  "sops-checklists": "sops-checklists",
  sops: "sops-checklists",
  checklists: "sops-checklists",

  "reports-alerts": "reports-alerts",
  reports: "reports-alerts",
  analytics: "reports-alerts",
  alerts: "reports-alerts",

  login: "login",
};

/**
 * Module title map for browser document.title
 */
const TITLES = {
  dashboard: "Dashboard",
  orders: "Orders Management",
  printers: "Printer Settings",
  kitchens: "Kitchens & Stores",
  inventory: "Inventory",
  "stock-operations": "Stock Operations",
  "stock-history": "Stock History",
  staff: "Staff & Assignments",
  suppliers: "Suppliers",
  purchasing: "Purchasing",
  recipes: "Recipes & Production",
  "prepared-components": "Prepared Components",
  "kitchen-issues": "Kitchen Issues",
  "sops-checklists": "SOPs & Checklists",
  "reports-alerts": "Reports & Analytics",
  login: "Login",
};

/**
 * Resolves a URL path or slug to a valid module ID
 * @param {string} rawPath - e.g. "/recipes", "recipies", "/stock-operations"
 * @returns {string} - canonical module ID
 */
export function resolveModuleFromPath(rawPath) {
  if (!rawPath || typeof rawPath !== "string") return "dashboard";

  // Strip leading/trailing slashes and hash
  let clean = rawPath.trim();
  if (clean.startsWith("#")) clean = clean.substring(1);
  if (clean.startsWith("/")) clean = clean.substring(1);
  if (clean.endsWith("/")) clean = clean.slice(0, -1);

  // Take the primary path segment
  const segment = clean.split("/")[0].split("?")[0].toLowerCase();

  return ALIAS_MAP[segment] || "dashboard";
}

/**
 * Gets canonical URL path for a module ID
 * @param {string} moduleId
 * @returns {string}
 */
export function getPathForModule(moduleId) {
  return ROUTES[moduleId] || "/dashboard";
}

/**
 * Reads the initial module ID from the browser URL (on web)
 * @returns {string}
 */
export function getInitialModuleId() {
  if (Platform.OS !== "web" || typeof window === "undefined" || !window.location) {
    return "dashboard";
  }

  // Check pathname first, then hash fallback (e.g. #/recipes)
  const pathname = window.location.pathname;
  if (pathname && pathname !== "/") {
    return resolveModuleFromPath(pathname);
  }

  const hash = window.location.hash;
  if (hash) {
    return resolveModuleFromPath(hash);
  }

  return "dashboard";
}

/**
 * Pushes a new route to the browser history
 * @param {string} moduleId
 * @param {Object} [options]
 * @param {boolean} [options.replace=false] - Replace history entry instead of push
 */
export function navigateTo(moduleId, { replace = false } = {}) {
  const path = getPathForModule(moduleId);
  const title = `Macra Kitchen — ${TITLES[moduleId] || "Console"}`;

  if (Platform.OS === "web" && typeof window !== "undefined" && window.history) {
    try {
      if (replace) {
        window.history.replaceState({ moduleId }, title, path);
      } else if (window.location && window.location.pathname !== path) {
        window.history.pushState({ moduleId }, title, path);
      }

      if (typeof document !== "undefined") {
        document.title = title;
      }
    } catch {}
  }
}

/**
 * Subscribes to browser popstate (back/forward buttons)
 * @param {Function} onRouteChanged - callback(moduleId)
 * @returns {Function} - unsubscribe function
 */
export function subscribeToPopState(onRouteChanged) {
  if (Platform.OS !== "web" || typeof window === "undefined" || !window.addEventListener) {
    return () => {};
  }

  const handler = (event) => {
    let targetModule = event.state?.moduleId;
    if (!targetModule && window.location) {
      targetModule = resolveModuleFromPath(window.location.pathname || window.location.hash);
    }
    if (targetModule) {
      onRouteChanged(targetModule);
      const title = `Macra Kitchen — ${TITLES[targetModule] || "Console"}`;
      if (typeof document !== "undefined") {
        document.title = title;
      }
    }
  };

  window.addEventListener("popstate", handler);
  return () => {
    window.removeEventListener("popstate", handler);
  };
}
