/**
 * Golden Snapshot Characterization Tests
 * Captures visual golden snapshots for all 14 screens across desktop and mobile viewports.
 */

import React from "react";
import renderer, { act } from "react-test-renderer";

// Mock Services
jest.mock("../../src/services/auth.service", () => ({
  loginWithPhoneAndPassword: jest.fn().mockResolvedValue({ accessToken: "tok", staff: {} }),
  requestStaffOtp: jest.fn().mockResolvedValue({}),
  verifyStaffOtp: jest.fn().mockResolvedValue({ accessToken: "tok", staff: {} }),
  resetPasswordWithOtp: jest.fn().mockResolvedValue({}),
  fetchCurrentUser: jest.fn().mockResolvedValue({ id: "1", role: "SUPER_ADMIN" }),
  getActiveStaffProfile: jest.fn().mockReturnValue({ id: "1", role: "SUPER_ADMIN" }),
  isAuthenticated: jest.fn().mockReturnValue(true),
  logoutStaff: jest.fn(),
  subscribeAuth: jest.fn().mockReturnValue(() => {}),
}));

jest.mock("../../src/services/stores.service", () => ({
  fetchStores: jest.fn().mockResolvedValue([
    { id: "1", storeName: "Koramangala Kitchen", storeCode: "BLR-01", isActive: true },
    { id: "2", storeName: "Indiranagar Kitchen", storeCode: "BLR-02", isActive: true },
  ]),
  createStore: jest.fn().mockResolvedValue({ id: "3" }),
  updateStore: jest.fn().mockResolvedValue({ id: "1" }),
}));

jest.mock("../../src/services/inventory.service", () => ({
  fetchItems: jest.fn().mockResolvedValue([
    { id: "item-1", itemName: "Red Onions", stockUnit: "KG", itemType: "INGREDIENT" },
    { id: "item-2", itemName: "Olive Oil", stockUnit: "L", itemType: "INGREDIENT" },
  ]),
  fetchItem: jest.fn().mockResolvedValue({ id: "item-1", itemName: "Red Onions" }),
  fetchStoreInventory: jest
    .fn()
    .mockResolvedValue([{ id: "si-1", itemId: "item-1", quantityOnHand: 45, reorderLevel: 20 }]),
  createItem: jest.fn().mockResolvedValue({ id: "item-3" }),
}));

jest.mock("../../src/services/dashboard.service", () => ({
  loadDashboardData: jest.fn().mockResolvedValue({
    stores: [{ id: "1", storeName: "Koramangala" }],
    metrics: {
      totalIngredients: { value: 120, detail: "80 perishable", badge: "Healthy" },
      lowStockItems: { value: 4, detail: "Needs restock", badge: "Warning", urgency: "warning" },
      expiringSoon: { value: 1, detail: "Expires in 2d", badge: "Attention" },
      openIssues: { value: 2, detail: "2 pending", badge: "Pending", urgency: "danger" },
      avgHealth: 92,
    },
    kitchenSummaries: [],
    recentMovements: [],
    lowStockWatchlist: [],
    openIssues: [],
    lastUpdated: "12:00:00 PM",
  }),
  getNavigationModules: jest.fn().mockReturnValue([]),
  getQuickActions: jest.fn().mockReturnValue([]),
}));

jest.mock("../../src/services/stock-operations.service", () => ({
  recordReceipt: jest.fn().mockResolvedValue({ success: true }),
  recordConsumption: jest.fn().mockResolvedValue({ success: true }),
  recordWastage: jest.fn().mockResolvedValue({ success: true }),
  recordAdjustment: jest.fn().mockResolvedValue({ success: true }),
}));

jest.mock("../../src/services/stock-history.service", () => ({
  fetchStockMovements: jest.fn().mockResolvedValue([
    {
      id: "mov-1",
      movementType: "RECEIPT",
      quantity: 50,
      stockUnit: "KG",
      itemName: "Onions",
      storeName: "Koramangala Kitchen",
      createdAt: "2026-03-01T10:00:00.000Z",
      reason: "PO Delivery",
    },
  ]),
}));

jest.mock("../../src/services/staff.service", () => ({
  STAFF_ROLES: [
    { value: "SUPER_ADMIN", label: "Super Admin", description: "Super Admin" },
    { value: "ORGANIZATION_ADMIN", label: "Org Admin", description: "Org Admin" },
    { value: "KITCHEN_MANAGER", label: "Kitchen Manager", description: "Manager" },
    { value: "CHEF", label: "Chef", description: "Chef" },
    { value: "INVENTORY_STAFF", label: "Inventory Staff", description: "Inventory" },
  ],
  fetchStaff: jest
    .fn()
    .mockResolvedValue([{ id: "1", name: "Executive Chef", role: "CHEF", isActive: true }]),
  createStaff: jest.fn().mockResolvedValue({ id: "2" }),
  updateStaff: jest.fn().mockResolvedValue({ id: "1" }),
  fetchStaffPermissions: jest.fn().mockResolvedValue([]),
  grantStaffPermission: jest.fn().mockResolvedValue({}),
  revokeStaffPermission: jest.fn().mockResolvedValue({}),
}));

jest.mock("../../src/services/assignments.service", () => ({
  fetchAssignments: jest.fn().mockResolvedValue([]),
  fetchEnrichedAssignments: jest.fn().mockResolvedValue([]),
  createAssignment: jest.fn().mockResolvedValue({}),
}));

jest.mock("../../src/services/suppliers.service", () => ({
  fetchSuppliers: jest
    .fn()
    .mockResolvedValue([
      { id: "1", supplierName: "Fresh Produce Ltd", contactName: "Ravi", isActive: true },
    ]),
  createSupplier: jest.fn().mockResolvedValue({ id: "2" }),
  updateSupplier: jest.fn().mockResolvedValue({ id: "1" }),
}));

jest.mock("../../src/services/purchasing.service", () => ({
  PURCHASE_ORDER_STATUSES: [
    { value: "DRAFT", label: "Draft", variant: "neutral" },
    { value: "ORDERED", label: "Ordered", variant: "primary" },
    { value: "PARTIALLY_RECEIVED", label: "Partially Received", variant: "warning" },
    { value: "RECEIVED", label: "Received", variant: "success" },
    { value: "CANCELLED", label: "Cancelled", variant: "danger" },
  ],
  fetchPurchaseOrders: jest
    .fn()
    .mockResolvedValue([{ id: "po-1", orderCode: "PO-1001", status: "DRAFT", totalAmount: 5000 }]),
  getPurchaseOrder: jest.fn().mockResolvedValue({ id: "po-1", items: [] }),
  createPurchaseOrder: jest.fn().mockResolvedValue({ id: "po-2" }),
  updatePurchaseOrder: jest.fn().mockResolvedValue({ id: "po-1" }),
  placePurchaseOrder: jest.fn().mockResolvedValue({ id: "po-1" }),
  cancelPurchaseOrder: jest.fn().mockResolvedValue({ id: "po-1" }),
  fetchOrderReceipts: jest.fn().mockResolvedValue([]),
  fetchAllPurchaseOrderReceipts: jest.fn().mockResolvedValue([]),
  downloadReceiptSlip: jest.fn(),
  downloadReceiptJson: jest.fn(),
  generateReceiptHtml: jest.fn(),
  recordOrderReceipt: jest.fn().mockResolvedValue({}),
  receivePurchasedStock: jest.fn().mockResolvedValue({}),
}));

jest.mock("../../src/services/recipes.service", () => ({
  fetchRecipes: jest
    .fn()
    .mockResolvedValue({ recipes: [{ id: "rec-1", recipeName: "Paneer Bowl" }] }),
  getRecipe: jest.fn().mockResolvedValue({ id: "rec-1", ingredients: [] }),
  createRecipe: jest.fn().mockResolvedValue({ id: "rec-2" }),
  toggleRecipeStatus: jest.fn().mockResolvedValue({ id: "rec-1" }),
}));

jest.mock("../../src/services/prepared-components.service", () => ({
  fetchPreparedComponents: jest
    .fn()
    .mockResolvedValue([{ id: "pc-1", componentName: "Brown Rice Prep", stockUnit: "KG" }]),
  getPreparedComponent: jest.fn().mockResolvedValue({ id: "pc-1", batches: [] }),
  createPreparedComponent: jest.fn().mockResolvedValue({ id: "pc-2" }),
  fetchPreparedBatches: jest.fn().mockResolvedValue({ batches: [] }),
  createPreparedBatch: jest.fn().mockResolvedValue({ id: "b-1" }),
  consumePreparedBatch: jest.fn().mockResolvedValue({}),
  wastePreparedBatch: jest.fn().mockResolvedValue({}),
  getPreparedBatch: jest.fn().mockResolvedValue({ id: "b-1" }),
  updatePreparedBatch: jest.fn().mockResolvedValue({ id: "b-1" }),
  deletePreparedBatch: jest.fn().mockResolvedValue({ success: true }),
  fetchPrepHistory: jest.fn().mockResolvedValue({ total: 0, history: [] }),
}));

jest.mock("../../src/services/kitchen-issues.service", () => ({
  fetchIssues: jest.fn().mockResolvedValue([
    {
      id: "iss-1",
      title: "Chiller 2 Temp High",
      issueType: "EQUIPMENT",
      resolutionStatus: "OPEN",
    },
  ]),
  getIssue: jest.fn().mockResolvedValue({ id: "iss-1" }),
  reportIssue: jest.fn().mockResolvedValue({ id: "iss-2" }),
  updateIssue: jest.fn().mockResolvedValue({ id: "iss-1" }),
}));

jest.mock("../../src/services/sops.service", () => ({
  fetchSops: jest
    .fn()
    .mockResolvedValue([
      { id: "sop-1", title: "Morning Opening Checklist", category: "HYGIENE", isActive: true },
    ]),
  getSop: jest.fn().mockResolvedValue({ id: "sop-1", checklistItems: [] }),
  createSop: jest.fn().mockResolvedValue({ id: "sop-2" }),
  createSopVersion: jest.fn().mockResolvedValue({ id: "sop-v2" }),
  toggleSopStatus: jest.fn().mockResolvedValue({ id: "sop-1" }),
  fetchTasks: jest.fn().mockResolvedValue([]),
  getTask: jest.fn().mockResolvedValue({ id: "task-1" }),
  createTask: jest.fn().mockResolvedValue({ id: "task-2" }),
  updateTaskStatus: jest.fn().mockResolvedValue({ id: "task-1" }),
  submitTaskResult: jest.fn().mockResolvedValue({}),
}));

jest.mock("../../src/services/reports.service", () => ({
  fetchReportsSummary: jest
    .fn()
    .mockResolvedValue({ totalWastageCost: 1500, variancePercentage: 2.1 }),
  fetchInventoryMovements: jest.fn().mockResolvedValue([]),
  fetchFoodCostVariance: jest.fn().mockResolvedValue([]),
  fetchWastageReport: jest.fn().mockResolvedValue([]),
  fetchCrossKitchenComparison: jest.fn().mockResolvedValue([]),
  fetchOperationalAlerts: jest.fn().mockResolvedValue([]),
  formatCurrency: jest.fn((val) => `₹${val}`),
}));

// Import All 14 Screens
import LoginScreen from "../../src/screens/LoginScreen";
import DashboardScreen from "../../src/screens/DashboardScreen";
import OrdersScreen from "../../src/screens/OrdersScreen";
import StoresScreen from "../../src/screens/StoresScreen";
import InventoryScreen from "../../src/screens/InventoryScreen";
import StockOperationsScreen from "../../src/screens/StockOperationsScreen";
import StockHistoryScreen from "../../src/screens/StockHistoryScreen";
import StaffScreen from "../../src/screens/StaffScreen";
import SuppliersScreen from "../../src/screens/SuppliersScreen";
import PurchasingScreen from "../../src/screens/PurchasingScreen";
import RecipesScreen from "../../src/screens/RecipesScreen";
import PreparedComponentsScreen from "../../src/screens/PreparedComponentsScreen";
import KitchenIssuesScreen from "../../src/screens/KitchenIssuesScreen";
import SOPsChecklistsScreen from "../../src/screens/SOPsChecklistsScreen";
import ReportsScreen from "../../src/screens/ReportsScreen";

const staff = { id: "staff-1", name: "Executive Chef", role: "SUPER_ADMIN" };
const defaultProps = {
  selectedStore: "ALL",
  onSelectStore: jest.fn(),
  onNavigateModule: jest.fn(),
  currentStaff: staff,
};

const screens = [
  { name: "LoginScreen", Component: LoginScreen, props: { onLoginSuccess: jest.fn() } },
  { name: "DashboardScreen", Component: DashboardScreen, props: defaultProps },
  { name: "OrdersScreen", Component: OrdersScreen, props: defaultProps },
  { name: "StoresScreen", Component: StoresScreen, props: defaultProps },
  { name: "InventoryScreen", Component: InventoryScreen, props: defaultProps },
  {
    name: "StockOperationsScreen",
    Component: StockOperationsScreen,
    props: { ...defaultProps, initialOperation: "RECEIPT" },
  },
  { name: "StockHistoryScreen", Component: StockHistoryScreen, props: defaultProps },
  { name: "StaffScreen", Component: StaffScreen, props: defaultProps },
  { name: "SuppliersScreen", Component: SuppliersScreen, props: defaultProps },
  { name: "PurchasingScreen", Component: PurchasingScreen, props: defaultProps },
  { name: "RecipesScreen", Component: RecipesScreen, props: defaultProps },
  { name: "PreparedComponentsScreen", Component: PreparedComponentsScreen, props: defaultProps },
  { name: "KitchenIssuesScreen", Component: KitchenIssuesScreen, props: defaultProps },
  { name: "SOPsChecklistsScreen", Component: SOPsChecklistsScreen, props: defaultProps },
  { name: "ReportsScreen", Component: ReportsScreen, props: defaultProps },
];

describe("Golden Screen Render Snapshots", () => {
  screens.forEach(({ name, Component, props }) => {
    describe(name, () => {
      it("renders snapshot on desktop (1280x800)", async () => {
        jest.spyOn(require("react-native"), "useWindowDimensions").mockReturnValue({
          width: 1280,
          height: 800,
        });

        let tree;
        await act(async () => {
          tree = renderer.create(<Component {...props} />);
        });

        expect(tree.toJSON()).toMatchSnapshot();
      });

      it("renders snapshot on mobile (390x844)", async () => {
        jest.spyOn(require("react-native"), "useWindowDimensions").mockReturnValue({
          width: 390,
          height: 844,
        });

        let tree;
        await act(async () => {
          tree = renderer.create(<Component {...props} />);
        });

        expect(tree.toJSON()).toMatchSnapshot();
      });
    });
  });
});
