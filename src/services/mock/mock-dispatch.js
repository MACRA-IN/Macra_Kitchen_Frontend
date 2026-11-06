/**
 * Mock API dispatcher — returns stub data when EXPO_PUBLIC_MOCK_API=true.
 * Extend this file to add mock responses for each endpoint pattern.
 * Useful for UI development without a running backend.
 */

const mockStore = {
  auth: {
    staff: {
      id: "1",
      staffCode: "KS000001",
      name: "Dev Admin",
      role: "SUPER_ADMIN",
      activeStores: [{ id: "1", storeName: "Dev Kitchen", storeCode: "DS000001" }],
      effectivePermissions: {},
    },
  },
  inventory: [],
  stores: [{ id: "1", storeName: "Dev Kitchen", storeCode: "DS000001", isActive: true }],
  staff: [],
  purchasing: { orders: [], total: 0 },
};

/**
 * Match a request and return mock data.
 * Returns `null` if no mock matches — in that case, the real fetch is used.
 */
export async function mockDispatch(path, options = {}) {
  const method = options.method?.toUpperCase() ?? "GET";

  // Auth
  if (path.includes("/auth/login") && method === "POST") {
    return {
      accessToken: "mock-access-token",
      refreshToken: "mock-refresh",
      staff: mockStore.auth.staff,
    };
  }
  if (path.includes("/auth/me") && method === "GET") {
    return mockStore.auth.staff;
  }

  // Inventory
  if (path.includes("/inventory") && method === "GET") {
    return mockStore.inventory;
  }

  // Stores
  if (path.includes("/stores") && method === "GET") {
    return mockStore.stores;
  }

  // Staff
  if (path.includes("/staff") && method === "GET") {
    return mockStore.staff;
  }

  // Purchasing
  if (path.includes("/purchasing") && method === "GET") {
    return mockStore.purchasing;
  }

  // Inventory movements / mutations
  if (path.includes("/inventory/receipts") && method === "POST") {
    const body = typeof options.body === "string" ? JSON.parse(options.body) : options.body || {};
    return {
      movementCode: `SM-${Date.now().toString(36).toUpperCase()}`,
      movementType: "RECEIPT",
      quantityDelta: Number(body.quantity || 1),
      previousQuantity: 10,
      resultingQuantity: 10 + Number(body.quantity || 1),
      reason: body.reason || "Supplier delivery received",
      createdAt: new Date().toISOString(),
    };
  }
  if (path.includes("/inventory/consumption") && method === "POST") {
    const body = typeof options.body === "string" ? JSON.parse(options.body) : options.body || {};
    return {
      movementCode: `SM-${Date.now().toString(36).toUpperCase()}`,
      movementType: "CONSUMPTION",
      quantityDelta: -Number(body.quantity || 1),
      previousQuantity: 15,
      resultingQuantity: Math.max(0, 15 - Number(body.quantity || 1)),
      reason: body.reason || "Kitchen prep consumption",
      createdAt: new Date().toISOString(),
    };
  }
  if (path.includes("/inventory/wastage") && method === "POST") {
    const body = typeof options.body === "string" ? JSON.parse(options.body) : options.body || {};
    return {
      movementCode: `SM-${Date.now().toString(36).toUpperCase()}`,
      movementType: "WASTAGE",
      quantityDelta: -Number(body.quantity || 1),
      previousQuantity: 10,
      resultingQuantity: Math.max(0, 10 - Number(body.quantity || 1)),
      reason: body.reason || "Spoilage / waste log",
      createdAt: new Date().toISOString(),
    };
  }
  if (path.includes("/inventory/adjustments") && method === "POST") {
    const body = typeof options.body === "string" ? JSON.parse(options.body) : options.body || {};
    return {
      movementCode: `SM-${Date.now().toString(36).toUpperCase()}`,
      movementType: "ADJUSTMENT",
      quantityDelta: -Number(body.quantity || 1),
      previousQuantity: 12,
      resultingQuantity: Math.max(0, 12 - Number(body.quantity || 1)),
      reason: body.reason || "Physical count reconciliation",
      createdAt: new Date().toISOString(),
    };
  }

  // Fallback: simulate a 404
  console.warn(`[MOCK] No mock handler for ${method} ${path} — returning empty object`);
  return {};
}
