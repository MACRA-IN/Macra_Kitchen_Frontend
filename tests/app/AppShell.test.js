/**
 * AppShell Navigation & State Characterization Tests
 */

import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react-native";
import AppShell from "../../src/components/layout/AppShell";

jest.mock("../../src/components/layout/Sidebar", () => {
  const { View, Pressable, Text } = require("react-native");
  return function MockSidebar({ onSelectModule }) {
    return (
      <View testID="mock-sidebar">
        {[
          "kitchens",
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
        ].map((id) => (
          <Pressable key={id} testID={`nav-${id}`} onPress={() => onSelectModule(id)}>
            <Text>{id}</Text>
          </Pressable>
        ))}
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
});
