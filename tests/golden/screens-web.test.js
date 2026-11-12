/**
 * Web Platform Golden Snapshots & Responsive Coverage Tests
 * Tests Platform.OS = 'web', 1280px desktop layout, pointer cursors, and injectGlobalStyles.
 */

import React from "react";
import renderer, { act } from "react-test-renderer";
import { Platform } from "react-native";
import { injectGlobalWebStyles } from "../../src/theme/injectGlobalStyles";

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
  fetchStores: jest
    .fn()
    .mockResolvedValue([
      { id: "1", storeName: "Koramangala Kitchen", storeCode: "BLR-01", isActive: true },
    ]),
}));

jest.mock("../../src/services/inventory.service", () => ({
  fetchItems: jest
    .fn()
    .mockResolvedValue([
      { id: "item-1", itemName: "Red Onions", stockUnit: "KG", itemType: "INGREDIENT" },
    ]),
  fetchItem: jest.fn().mockResolvedValue({ id: "item-1", itemName: "Red Onions" }),
  fetchStoreInventory: jest.fn().mockResolvedValue([]),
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
  fetchStockMovements: jest.fn().mockResolvedValue([]),
}));

jest.mock("../../src/services/staff.service", () => ({
  STAFF_ROLES: [
    { value: "SUPER_ADMIN", label: "Super Admin", description: "Super Admin" },
    { value: "ORGANIZATION_ADMIN", label: "Org Admin", description: "Org Admin" },
    { value: "KITCHEN_MANAGER", label: "Kitchen Manager", description: "Manager" },
    { value: "CHEF", label: "Chef", description: "Chef" },
    { value: "INVENTORY_STAFF", label: "Inventory Staff", description: "Inventory" },
  ],
  fetchStaff: jest.fn().mockResolvedValue([]),
  createStaff: jest.fn().mockResolvedValue({ id: "2" }),
  updateStaff: jest.fn().mockResolvedValue({ id: "1" }),
  fetchStaffPermissions: jest.fn().mockResolvedValue([]),
}));

jest.mock("../../src/services/assignments.service", () => ({
  fetchAssignments: jest.fn().mockResolvedValue([]),
  fetchEnrichedAssignments: jest.fn().mockResolvedValue([]),
}));

jest.mock("../../src/services/suppliers.service", () => ({
  fetchSuppliers: jest.fn().mockResolvedValue([]),
}));

jest.mock("../../src/services/purchasing.service", () => ({
  PURCHASE_ORDER_STATUSES: [{ value: "DRAFT", label: "Draft", variant: "neutral" }],
  fetchPurchaseOrders: jest.fn().mockResolvedValue([]),
  getPurchaseOrder: jest.fn().mockResolvedValue({ id: "po-1", items: [] }),
  fetchAllPurchaseOrderReceipts: jest.fn().mockResolvedValue([]),
  downloadReceiptSlip: jest.fn(),
  downloadReceiptJson: jest.fn(),
  generateReceiptHtml: jest.fn(),
}));

jest.mock("../../src/services/recipes.service", () => ({
  fetchRecipes: jest.fn().mockResolvedValue({ recipes: [] }),
  getRecipe: jest.fn().mockResolvedValue({ id: "rec-1", ingredients: [] }),
}));

jest.mock("../../src/services/prepared-components.service", () => ({
  fetchPreparedComponents: jest.fn().mockResolvedValue([]),
  getPreparedComponent: jest.fn().mockResolvedValue({ id: "pc-1", batches: [] }),
  fetchPreparedBatches: jest.fn().mockResolvedValue({ batches: [] }),
  getPreparedBatch: jest.fn().mockResolvedValue({ id: "b-1" }),
  updatePreparedBatch: jest.fn().mockResolvedValue({ id: "b-1" }),
  deletePreparedBatch: jest.fn().mockResolvedValue({ success: true }),
  fetchPrepHistory: jest.fn().mockResolvedValue({ total: 0, history: [] }),
}));

jest.mock("../../src/services/kitchen-issues.service", () => ({
  fetchIssues: jest.fn().mockResolvedValue([]),
  getIssue: jest.fn().mockResolvedValue({ id: "iss-1" }),
}));

jest.mock("../../src/services/sops.service", () => ({
  fetchSops: jest.fn().mockResolvedValue([]),
  getSop: jest.fn().mockResolvedValue({ id: "sop-1", checklistItems: [] }),
  fetchTasks: jest.fn().mockResolvedValue([]),
  getTask: jest.fn().mockResolvedValue({ id: "task-1" }),
}));

jest.mock("../../src/services/reports.service", () => ({
  fetchReportsSummary: jest.fn().mockResolvedValue({}),
  fetchInventoryMovements: jest.fn().mockResolvedValue([]),
  fetchFoodCostVariance: jest.fn().mockResolvedValue([]),
  fetchWastageReport: jest.fn().mockResolvedValue([]),
  fetchCrossKitchenComparison: jest.fn().mockResolvedValue([]),
  fetchOperationalAlerts: jest.fn().mockResolvedValue([]),
  formatCurrency: jest.fn((val) => `₹${val}`),
}));

// Import Screens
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

describe("Web Platform Coverage (Platform.OS = web, 1280px Desktop)", () => {
  const originalPlatform = Platform.OS;

  beforeAll(() => {
    Platform.OS = "web";
  });

  afterAll(() => {
    Platform.OS = originalPlatform;
  });

  beforeEach(() => {
    jest.spyOn(require("react-native"), "useWindowDimensions").mockReturnValue({
      width: 1280,
      height: 800,
    });
  });

  it("injectGlobalWebStyles executes safely on web platform", () => {
    expect(() => injectGlobalWebStyles()).not.toThrow();
  });

  screens.forEach(({ name, Component, props }) => {
    it(`renders ${name} on Web Desktop (1280px) with pointer cursor support`, async () => {
      let tree;
      await act(async () => {
        tree = renderer.create(<Component {...props} />);
      });

      expect(tree.toJSON()).toMatchSnapshot();
    });
  });
});
