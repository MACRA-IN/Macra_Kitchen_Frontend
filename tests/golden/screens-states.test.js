/**
 * Screen States & Dialog Golden Snapshots
 * Captures explicit snapshots for: Loading, Empty, Error, and Open Modals/Dialogs.
 */

import React from "react";
import renderer, { act } from "react-test-renderer";
import { render, screen, fireEvent, waitFor } from "@testing-library/react-native";

// Services
import * as storesService from "../../src/services/stores.service";
import * as inventoryService from "../../src/services/inventory.service";
import * as stockHistoryService from "../../src/services/stock-history.service";
import * as recipesService from "../../src/services/recipes.service";
import * as staffService from "../../src/services/staff.service";
import * as purchasingService from "../../src/services/purchasing.service";
import * as suppliersService from "../../src/services/suppliers.service";
import * as kitchenIssuesService from "../../src/services/kitchen-issues.service";
import * as sopsService from "../../src/services/sops.service";
import * as preparedComponentsService from "../../src/services/prepared-components.service";
import * as reportsService from "../../src/services/reports.service";
import * as dashboardService from "../../src/services/dashboard.service";

// Mock all services
jest.mock("../../src/services/stores.service", () => ({
  fetchStores: jest.fn(),
  createStore: jest.fn(),
  updateStore: jest.fn(),
}));

jest.mock("../../src/services/inventory.service", () => ({
  fetchItems: jest.fn(),
  fetchItem: jest.fn(),
  fetchStoreInventory: jest.fn(),
  createItem: jest.fn(),
}));

jest.mock("../../src/services/stock-history.service", () => ({
  fetchStockMovements: jest.fn(),
}));

jest.mock("../../src/services/recipes.service", () => ({
  fetchRecipes: jest.fn(),
  getRecipe: jest.fn(),
  createRecipe: jest.fn(),
  toggleRecipeStatus: jest.fn(),
}));

jest.mock("../../src/services/staff.service", () => ({
  STAFF_ROLES: [
    { value: "SUPER_ADMIN", label: "Super Admin", description: "Super Admin" },
    { value: "CHEF", label: "Chef", description: "Chef" },
    { value: "INVENTORY_STAFF", label: "Inventory Staff", description: "Inventory" },
  ],
  fetchStaff: jest.fn(),
  createStaff: jest.fn(),
  updateStaff: jest.fn(),
  fetchStaffPermissions: jest.fn().mockResolvedValue([]),
}));

jest.mock("../../src/services/purchasing.service", () => ({
  PURCHASE_ORDER_STATUSES: [
    { value: "DRAFT", label: "Draft", variant: "neutral" },
    { value: "ORDERED", label: "Ordered", variant: "primary" },
  ],
  fetchPurchaseOrders: jest.fn(),
  getPurchaseOrder: jest.fn(),
  createPurchaseOrder: jest.fn(),
  updatePurchaseOrder: jest.fn(),
  placePurchaseOrder: jest.fn(),
  cancelPurchaseOrder: jest.fn(),
  fetchOrderReceipts: jest.fn().mockResolvedValue([]),
  fetchAllPurchaseOrderReceipts: jest.fn().mockResolvedValue([]),
  downloadReceiptSlip: jest.fn(),
  downloadReceiptJson: jest.fn(),
  generateReceiptHtml: jest.fn(),
  recordOrderReceipt: jest.fn(),
}));

jest.mock("../../src/services/suppliers.service", () => ({
  fetchSuppliers: jest.fn(),
  createSupplier: jest.fn(),
  updateSupplier: jest.fn(),
}));

jest.mock("../../src/services/kitchen-issues.service", () => ({
  fetchIssues: jest.fn(),
  getIssue: jest.fn(),
  reportIssue: jest.fn(),
  updateIssue: jest.fn(),
}));

jest.mock("../../src/services/sops.service", () => ({
  fetchSops: jest.fn(),
  getSop: jest.fn(),
  createSop: jest.fn(),
  fetchTasks: jest.fn(),
  getTask: jest.fn(),
}));

jest.mock("../../src/services/prepared-components.service", () => ({
  fetchPreparedComponents: jest.fn(),
  getPreparedComponent: jest.fn(),
  fetchPreparedBatches: jest.fn(),
  getPreparedBatch: jest.fn(),
  updatePreparedBatch: jest.fn(),
  deletePreparedBatch: jest.fn(),
  fetchPrepHistory: jest.fn().mockResolvedValue({ total: 0, history: [] }),
}));

jest.mock("../../src/services/reports.service", () => ({
  fetchReportsSummary: jest.fn(),
  fetchInventoryMovements: jest.fn(),
  fetchFoodCostVariance: jest.fn(),
  fetchWastageReport: jest.fn(),
  fetchCrossKitchenComparison: jest.fn(),
  fetchOperationalAlerts: jest.fn(),
  formatCurrency: jest.fn((val) => `₹${val}`),
}));

jest.mock("../../src/services/dashboard.service", () => ({
  loadDashboardData: jest.fn(),
  getNavigationModules: jest.fn().mockReturnValue([]),
  getQuickActions: jest.fn().mockReturnValue([]),
}));

jest.mock("../../src/services/assignments.service", () => ({
  fetchAssignments: jest.fn().mockResolvedValue([]),
  fetchEnrichedAssignments: jest.fn().mockResolvedValue([]),
}));

// Screens
import StoresScreen from "../../src/screens/StoresScreen";
import InventoryScreen from "../../src/screens/InventoryScreen";
import StockHistoryScreen from "../../src/screens/StockHistoryScreen";
import RecipesScreen from "../../src/screens/RecipesScreen";
import StaffScreen from "../../src/screens/StaffScreen";
import PurchasingScreen from "../../src/screens/PurchasingScreen";
import SuppliersScreen from "../../src/screens/SuppliersScreen";
import KitchenIssuesScreen from "../../src/screens/KitchenIssuesScreen";
import SOPsChecklistsScreen from "../../src/screens/SOPsChecklistsScreen";
import PreparedComponentsScreen from "../../src/screens/PreparedComponentsScreen";
import ReportsScreen from "../../src/screens/ReportsScreen";
import DashboardScreen from "../../src/screens/DashboardScreen";
import LoginScreen from "../../src/screens/LoginScreen";

const staff = { id: "staff-1", name: "Executive Chef", role: "SUPER_ADMIN" };
const defaultProps = {
  selectedStore: "ALL",
  onSelectStore: jest.fn(),
  onNavigateModule: jest.fn(),
  currentStaff: staff,
};

describe("Golden Screen States — Loading, Empty, Error & Modals", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(require("react-native"), "useWindowDimensions").mockReturnValue({
      width: 1280,
      height: 800,
    });
  });

  describe("1. Loading States (queries pending)", () => {
    it("captures LoadingState for StockHistoryScreen", async () => {
      stockHistoryService.fetchStockMovements.mockImplementation(() => new Promise(() => {}));
      storesService.fetchStores.mockImplementation(() => new Promise(() => {}));

      let tree;
      await act(async () => {
        tree = renderer.create(<StockHistoryScreen {...defaultProps} />);
      });
      expect(tree.toJSON()).toMatchSnapshot();
    });

    it("captures LoadingState for InventoryScreen", async () => {
      inventoryService.fetchItems.mockImplementation(() => new Promise(() => {}));
      inventoryService.fetchStoreInventory.mockImplementation(() => new Promise(() => {}));
      storesService.fetchStores.mockImplementation(() => new Promise(() => {}));

      let tree;
      await act(async () => {
        tree = renderer.create(<InventoryScreen {...defaultProps} />);
      });
      expect(tree.toJSON()).toMatchSnapshot();
    });

    it("captures LoadingState for RecipesScreen", async () => {
      recipesService.fetchRecipes.mockImplementation(() => new Promise(() => {}));

      let tree;
      await act(async () => {
        tree = renderer.create(<RecipesScreen {...defaultProps} />);
      });
      expect(tree.toJSON()).toMatchSnapshot();
    });

    it("captures LoadingState for PurchasingScreen", async () => {
      purchasingService.fetchPurchaseOrders.mockImplementation(() => new Promise(() => {}));

      let tree;
      await act(async () => {
        tree = renderer.create(<PurchasingScreen {...defaultProps} />);
      });
      expect(tree.toJSON()).toMatchSnapshot();
    });

    it("captures LoadingState for DashboardScreen", async () => {
      dashboardService.loadDashboardData.mockImplementation(() => new Promise(() => {}));

      let tree;
      await act(async () => {
        tree = renderer.create(<DashboardScreen {...defaultProps} />);
      });
      expect(tree.toJSON()).toMatchSnapshot();
    });
  });

  describe("2. Empty States (zero items returned)", () => {
    it("captures EmptyState for StockHistoryScreen", async () => {
      stockHistoryService.fetchStockMovements.mockResolvedValue([]);
      storesService.fetchStores.mockResolvedValue([]);

      let tree;
      await act(async () => {
        tree = renderer.create(<StockHistoryScreen {...defaultProps} />);
      });
      expect(tree.toJSON()).toMatchSnapshot();
    });

    it("captures EmptyState for InventoryScreen", async () => {
      inventoryService.fetchItems.mockResolvedValue([]);
      inventoryService.fetchStoreInventory.mockResolvedValue([]);
      storesService.fetchStores.mockResolvedValue([]);

      let tree;
      await act(async () => {
        tree = renderer.create(<InventoryScreen {...defaultProps} />);
      });
      expect(tree.toJSON()).toMatchSnapshot();
    });

    it("captures EmptyState for RecipesScreen", async () => {
      recipesService.fetchRecipes.mockResolvedValue({ recipes: [], total: 0 });

      let tree;
      await act(async () => {
        tree = renderer.create(<RecipesScreen {...defaultProps} />);
      });
      expect(tree.toJSON()).toMatchSnapshot();
    });

    it("captures EmptyState for StaffScreen", async () => {
      staffService.fetchStaff.mockResolvedValue([]);
      storesService.fetchStores.mockResolvedValue([]);

      let tree;
      await act(async () => {
        tree = renderer.create(<StaffScreen {...defaultProps} />);
      });
      expect(tree.toJSON()).toMatchSnapshot();
    });

    it("captures EmptyState for PurchasingScreen", async () => {
      purchasingService.fetchPurchaseOrders.mockResolvedValue([]);
      suppliersService.fetchSuppliers.mockResolvedValue([]);
      storesService.fetchStores.mockResolvedValue([]);

      let tree;
      await act(async () => {
        tree = renderer.create(<PurchasingScreen {...defaultProps} />);
      });
      expect(tree.toJSON()).toMatchSnapshot();
    });

    it("captures EmptyState for KitchenIssuesScreen", async () => {
      kitchenIssuesService.fetchIssues.mockResolvedValue([]);
      storesService.fetchStores.mockResolvedValue([]);

      let tree;
      await act(async () => {
        tree = renderer.create(<KitchenIssuesScreen {...defaultProps} />);
      });
      expect(tree.toJSON()).toMatchSnapshot();
    });

    it("captures EmptyState for SOPsChecklistsScreen", async () => {
      sopsService.fetchSops.mockResolvedValue([]);
      sopsService.fetchTasks.mockResolvedValue([]);
      storesService.fetchStores.mockResolvedValue([]);

      let tree;
      await act(async () => {
        tree = renderer.create(<SOPsChecklistsScreen {...defaultProps} />);
      });
      expect(tree.toJSON()).toMatchSnapshot();
    });
  });

  describe("3. Error States (service rejection)", () => {
    it("captures Error display for StockHistoryScreen", async () => {
      stockHistoryService.fetchStockMovements.mockRejectedValue(
        new Error("Network connection timeout")
      );
      storesService.fetchStores.mockResolvedValue([]);

      let tree;
      await act(async () => {
        tree = renderer.create(<StockHistoryScreen {...defaultProps} />);
      });
      expect(tree.toJSON()).toMatchSnapshot();
    });

    it("captures Error display for InventoryScreen", async () => {
      inventoryService.fetchItems.mockRejectedValue(new Error("Server internal error 500"));
      storesService.fetchStores.mockResolvedValue([]);

      let tree;
      await act(async () => {
        tree = renderer.create(<InventoryScreen {...defaultProps} />);
      });
      expect(tree.toJSON()).toMatchSnapshot();
    });

    it("captures Error display for RecipesScreen", async () => {
      recipesService.fetchRecipes.mockRejectedValue(new Error("Failed to retrieve recipes"));

      let tree;
      await act(async () => {
        tree = renderer.create(<RecipesScreen {...defaultProps} />);
      });
      expect(tree.toJSON()).toMatchSnapshot();
    });
  });

  describe("4. Open Modals & Dialog States", () => {
    it("captures LoginScreen in OTP request mode", async () => {
      let tree;
      await act(async () => {
        tree = renderer.create(<LoginScreen onLoginSuccess={jest.fn()} />);
      });
      expect(tree.toJSON()).toMatchSnapshot();
    });

    it("captures StoresScreen with Add Store modal open", async () => {
      storesService.fetchStores.mockResolvedValue([
        { id: "1", storeName: "Koramangala Kitchen", storeCode: "BLR-01", isActive: true },
      ]);

      render(<StoresScreen {...defaultProps} />);
      await waitFor(() => {
        expect(screen.getByText("Add Dark Store")).toBeTruthy();
      });

      fireEvent.press(screen.getByText("Add Dark Store"));

      await waitFor(() => {
        expect(screen.getByText("Add New Dark Store")).toBeTruthy();
      });

      expect(screen.toJSON()).toMatchSnapshot();
    });

    it("captures InventoryScreen with Add Item modal open", async () => {
      inventoryService.fetchItems.mockResolvedValue([
        { id: "item-1", itemName: "Red Onions", stockUnit: "KG" },
      ]);
      inventoryService.fetchStoreInventory.mockResolvedValue([]);
      storesService.fetchStores.mockResolvedValue([]);

      render(<InventoryScreen {...defaultProps} />);
      await waitFor(() => {
        expect(screen.getByText("Add Item")).toBeTruthy();
      });

      fireEvent.press(screen.getByText("Add Item"));

      await waitFor(() => {
        expect(screen.getByText("Add Inventory Item")).toBeTruthy();
      });

      expect(screen.toJSON()).toMatchSnapshot();
    });

    it("captures RecipesScreen with New Recipe modal open", async () => {
      recipesService.fetchRecipes.mockResolvedValue({
        recipes: [{ id: "rec-1", recipeName: "Paneer Bowl" }],
        total: 1,
      });

      render(<RecipesScreen {...defaultProps} />);
      await waitFor(() => {
        expect(screen.getByText("+ Formulate Recipe")).toBeTruthy();
      });

      fireEvent.press(screen.getByText("+ Formulate Recipe"));

      await waitFor(() => {
        expect(screen.getByText("Formulate Standard Recipe")).toBeTruthy();
      });

      expect(screen.toJSON()).toMatchSnapshot();
    });

    it("captures StaffScreen with Add Staff modal open", async () => {
      staffService.fetchStaff.mockResolvedValue([
        { id: "1", name: "Executive Chef", role: "CHEF", isActive: true },
      ]);
      storesService.fetchStores.mockResolvedValue([]);

      render(<StaffScreen {...defaultProps} />);
      await waitFor(() => {
        expect(screen.getByText("Add Staff")).toBeTruthy();
      });

      fireEvent.press(screen.getByText("Add Staff"));

      await waitFor(() => {
        expect(screen.getByText("Add Kitchen Staff Member")).toBeTruthy();
      });

      expect(screen.toJSON()).toMatchSnapshot();
    });

    it("captures SuppliersScreen with Add Supplier modal open", async () => {
      suppliersService.fetchSuppliers.mockResolvedValue([
        { id: "1", supplierName: "Fresh Produce Ltd", contactName: "Ravi", isActive: true },
      ]);
      storesService.fetchStores.mockResolvedValue([]);

      render(<SuppliersScreen {...defaultProps} />);
      await waitFor(() => {
        expect(screen.getByText("Add Supplier")).toBeTruthy();
      });

      fireEvent.press(screen.getByText("Add Supplier"));

      await waitFor(() => {
        expect(screen.getByText("Add Vendor / Supplier")).toBeTruthy();
      });

      expect(screen.toJSON()).toMatchSnapshot();
    });
  });
});
