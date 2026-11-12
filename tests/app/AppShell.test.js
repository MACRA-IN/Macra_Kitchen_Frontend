/**
 * AppShell Navigation & State Characterization Tests
 */

import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react-native";
import AppShell from "../../src/components/layout/AppShell";

jest.mock("../../src/components/layout/Sidebar", () => {
  const { View, Pressable, Text } = require("react-native");
  const { getNavigationModules } = require("../../src/services/dashboard.service");
  return function MockSidebar({ onSelectModule, currentStaff }) {
    const modules = getNavigationModules(currentStaff);
    return (
      <View testID="mock-sidebar">
        {modules.map((m) => (
          <Pressable key={m.id} testID={`nav-${m.id}`} onPress={() => onSelectModule(m.id)}>
            <Text>{m.title}</Text>
          </Pressable>
        ))}
        <Pressable
          testID="nav-unknown-module"
          onPress={() => onSelectModule("unknown-nonexistent-module")}
        >
          <Text>Unknown</Text>
        </Pressable>
      </View>
    );
  };
});

// Mock Screens to isolate shell routing logic
jest.mock("../../src/screens/LoginScreen", () => {
  const { Text } = require("react-native");
  return function MockLoginScreen() {
    return <Text testID="screen-login">Login Screen</Text>;
  };
});

jest.mock("../../src/screens/DashboardScreen", () => {
  const { Text } = require("react-native");
  return function MockDashboardScreen() {
    return <Text testID="screen-dashboard">Dashboard Screen</Text>;
  };
});

jest.mock("../../src/screens/OrdersScreen", () => {
  const { Text } = require("react-native");
  return function MockOrdersScreen() {
    return <Text testID="screen-orders">Orders Screen</Text>;
  };
});

jest.mock("../../src/screens/StoresScreen", () => {
  const { Text } = require("react-native");
  return function MockStoresScreen() {
    return <Text testID="screen-kitchens">Stores Screen</Text>;
  };
});

jest.mock("../../src/screens/InventoryScreen", () => {
  const { Text } = require("react-native");
  return function MockInventoryScreen() {
    return <Text testID="screen-inventory">Inventory Screen</Text>;
  };
});

jest.mock("../../src/screens/StockOperationsScreen", () => {
  const { Text } = require("react-native");
  return function MockStockOperationsScreen() {
    return <Text testID="screen-stock-operations">Stock Operations Screen</Text>;
  };
});

jest.mock("../../src/screens/StockHistoryScreen", () => {
  const { Text } = require("react-native");
  return function MockStockHistoryScreen() {
    return <Text testID="screen-stock-history">Stock History Screen</Text>;
  };
});

jest.mock("../../src/screens/StaffScreen", () => {
  const { Text } = require("react-native");
  return function MockStaffScreen() {
    return <Text testID="screen-staff">Staff Screen</Text>;
  };
});

jest.mock("../../src/screens/SuppliersScreen", () => {
  const { Text } = require("react-native");
  return function MockSuppliersScreen() {
    return <Text testID="screen-suppliers">Suppliers Screen</Text>;
  };
});

jest.mock("../../src/screens/PurchasingScreen", () => {
  const { Text } = require("react-native");
  return function MockPurchasingScreen() {
    return <Text testID="screen-purchasing">Purchasing Screen</Text>;
  };
});

jest.mock("../../src/screens/RecipesScreen", () => {
  const { Text } = require("react-native");
  return function MockRecipesScreen() {
    return <Text testID="screen-recipes">Recipes Screen</Text>;
  };
});

jest.mock("../../src/screens/PreparedComponentsScreen", () => {
  const { Text } = require("react-native");
  return function MockPreparedComponentsScreen() {
    return <Text testID="screen-prepared-components">Prepared Components Screen</Text>;
  };
});

jest.mock("../../src/screens/KitchenIssuesScreen", () => {
  const { Text } = require("react-native");
  return function MockKitchenIssuesScreen() {
    return <Text testID="screen-kitchen-issues">Kitchen Issues Screen</Text>;
  };
});

jest.mock("../../src/screens/SOPsChecklistsScreen", () => {
  const { Text } = require("react-native");
  return function MockSOPsScreen() {
    return <Text testID="screen-sops-checklists">SOPs Screen</Text>;
  };
});

jest.mock("../../src/screens/ReportsScreen", () => {
  const { Text } = require("react-native");
  return function MockReportsScreen() {
    return <Text testID="screen-reports-alerts">Reports Screen</Text>;
  };
});

// Mock services
jest.mock("../../src/services/stores.service", () => ({
  fetchStores: jest.fn().mockResolvedValue([]),
}));

jest.mock("../../src/services/kitchen-issues.service", () => ({
  fetchIssues: jest.fn().mockResolvedValue([]),
}));

const mockAuthService = jest.requireActual("../../src/services/auth.service");
jest.mock("../../src/services/auth.service", () => ({
  ...jest.requireActual("../../src/services/auth.service"),
  fetchCurrentUser: jest.fn(),
  getActiveStaffProfile: jest.fn(),
  isAuthenticated: jest.fn(),
  logoutStaff: jest.fn(),
  subscribeAuth: jest.fn().mockReturnValue(() => {}),
}));

const reactNative = require("react-native");
const authService = require("../../src/services/auth.service");

describe("AppShell Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(reactNative, "useWindowDimensions").mockReturnValue({ width: 1280, height: 800 });
  });

  it("renders LoginScreen when user is unauthenticated", async () => {
    authService.isAuthenticated.mockReturnValue(false);
    authService.getActiveStaffProfile.mockReturnValue(null);

    render(<AppShell />);

    await waitFor(() => {
      expect(screen.getByTestId("screen-login")).toBeTruthy();
    });
  });

  it("renders DashboardScreen by default when user is authenticated", async () => {
    const adminStaff = { id: "staff-1", name: "Admin", role: "SUPER_ADMIN" };
    authService.isAuthenticated.mockReturnValue(true);
    authService.getActiveStaffProfile.mockReturnValue(adminStaff);
    authService.fetchCurrentUser.mockResolvedValue(adminStaff);

    render(<AppShell />);

    await waitFor(() => {
      expect(screen.getByTestId("screen-dashboard")).toBeTruthy();
    });
  });

  const modules = [
    { id: "orders", testId: "screen-orders" },
    { id: "kitchens", testId: "screen-kitchens" },
    { id: "inventory", testId: "screen-inventory" },
    { id: "stock-operations", testId: "screen-stock-operations" },
    { id: "stock-history", testId: "screen-stock-history" },
    { id: "staff", testId: "screen-staff" },
    { id: "suppliers", testId: "screen-suppliers" },
    { id: "purchasing", testId: "screen-purchasing" },
    { id: "recipes", testId: "screen-recipes" },
    { id: "prepared-components", testId: "screen-prepared-components" },
    { id: "kitchen-issues", testId: "screen-kitchen-issues" },
    { id: "sops-checklists", testId: "screen-sops-checklists" },
    { id: "reports-alerts", testId: "screen-reports-alerts" },
  ];

  modules.forEach(({ id, testId }) => {
    it(`navigates to ${id} when requested`, async () => {
      const adminStaff = { id: "staff-1", name: "Admin", role: "SUPER_ADMIN" };
      authService.isAuthenticated.mockReturnValue(true);
      authService.getActiveStaffProfile.mockReturnValue(adminStaff);
      authService.fetchCurrentUser.mockResolvedValue(adminStaff);

      render(<AppShell />);

      await waitFor(() => {
        expect(screen.getByTestId(`nav-${id}`)).toBeTruthy();
      });

      fireEvent.press(screen.getByTestId(`nav-${id}`));

      await waitFor(() => {
        expect(screen.getByTestId(testId)).toBeTruthy();
      });
    });
  });

  describe("Edge Cases & Role/Permission Visibility", () => {
    it("pins behaviour for unknown activeModuleId by falling back to Dashboard", async () => {
      const adminStaff = { id: "staff-1", name: "Admin", role: "SUPER_ADMIN" };
      authService.isAuthenticated.mockReturnValue(true);
      authService.getActiveStaffProfile.mockReturnValue(adminStaff);
      authService.fetchCurrentUser.mockResolvedValue(adminStaff);

      render(<AppShell />);

      await waitFor(() => {
        expect(screen.getByTestId("nav-unknown-module")).toBeTruthy();
      });

      // Press unknown module
      fireEvent.press(screen.getByTestId("nav-unknown-module"));

      // Should fall back to DashboardScreen
      await waitFor(() => {
        expect(screen.getByTestId("screen-dashboard")).toBeTruthy();
      });
    });

    it("filters visible navigation modules based on CHEF role", async () => {
      const chefStaff = { id: "staff-2", name: "Chef Mario", role: "CHEF" };
      authService.isAuthenticated.mockReturnValue(true);
      authService.getActiveStaffProfile.mockReturnValue(chefStaff);
      authService.fetchCurrentUser.mockResolvedValue(chefStaff);

      render(<AppShell />);

      await waitFor(() => {
        expect(screen.getByTestId("nav-recipes")).toBeTruthy();
        expect(screen.getByTestId("nav-prepared-components")).toBeTruthy();
        expect(screen.queryByTestId("nav-purchasing")).toBeNull();
        expect(screen.queryByTestId("nav-staff")).toBeNull();
        expect(screen.queryByTestId("nav-suppliers")).toBeNull();
        expect(screen.queryByTestId("nav-kitchens")).toBeNull();
      });
    });

    it("filters visible navigation modules based on INVENTORY_STAFF role", async () => {
      const invStaff = { id: "staff-3", name: "Stock Keeper", role: "INVENTORY_STAFF" };
      authService.isAuthenticated.mockReturnValue(true);
      authService.getActiveStaffProfile.mockReturnValue(invStaff);
      authService.fetchCurrentUser.mockResolvedValue(invStaff);

      render(<AppShell />);

      await waitFor(() => {
        expect(screen.getByTestId("nav-inventory")).toBeTruthy();
        expect(screen.getByTestId("nav-stock-operations")).toBeTruthy();
        expect(screen.getByTestId("nav-purchasing")).toBeTruthy();
        expect(screen.queryByTestId("nav-recipes")).toBeNull();
        expect(screen.queryByTestId("nav-prepared-components")).toBeNull();
      });
    });

    it("grants access to restricted module when present in effectivePermissions", async () => {
      const chefWithPurchasing = {
        id: "staff-4",
        name: "Head Chef",
        role: "CHEF",
        effectivePermissions: [{ module: "purchasing", action: "ALL", effect: "GRANT" }],
      };
      authService.isAuthenticated.mockReturnValue(true);
      authService.getActiveStaffProfile.mockReturnValue(chefWithPurchasing);
      authService.fetchCurrentUser.mockResolvedValue(chefWithPurchasing);

      render(<AppShell />);

      await waitFor(() => {
        expect(screen.getByTestId("nav-recipes")).toBeTruthy();
        // Granted via effectivePermissions override!
        expect(screen.getByTestId("nav-purchasing")).toBeTruthy();
      });
    });
  });
});
