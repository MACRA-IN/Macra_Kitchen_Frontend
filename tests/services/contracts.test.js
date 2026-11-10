/**
 * Service Contract Verification Tests
 * Verifies that all 16 service modules invoke backend API endpoints with exact paths and methods.
 */

// Services
import * as assignmentsService from "../../src/services/assignments.service";
import * as authService from "../../src/services/auth.service";
import * as catalogService from "../../src/services/catalog.service";
import * as inventoryService from "../../src/services/inventory.service";
import * as kitchenIssuesService from "../../src/services/kitchen-issues.service";
import * as preparedComponentsService from "../../src/services/prepared-components.service";
import * as purchasingService from "../../src/services/purchasing.service";
import * as recipesService from "../../src/services/recipes.service";
import * as reportsService from "../../src/services/reports.service";
import * as sopsService from "../../src/services/sops.service";
import * as staffService from "../../src/services/staff.service";
import * as stockHistoryService from "../../src/services/stock-history.service";
import * as stockOperationsService from "../../src/services/stock-operations.service";
import * as storesService from "../../src/services/stores.service";
import * as suppliersService from "../../src/services/suppliers.service";

describe("Service API Contracts", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn().mockImplementation(async () => ({
      ok: true,
      status: 200,
      headers: { get: () => "application/json" },
      json: async () => ({ success: true, data: [] }),
      text: async () => JSON.stringify({ success: true, data: [] }),
    }));
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  describe("assignments.service", () => {
    it("fetchAssignments calls GET /kitchen/assignments", async () => {
      await assignmentsService.fetchAssignments("store-1");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/assignments?storeId=store-1"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("createAssignment calls POST /api/v1/assignments", async () => {
      await assignmentsService.createAssignment({ staffId: "10", storeId: "20" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/assignments"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("removeAssignment calls DELETE /api/v1/assignments/:id", async () => {
      await assignmentsService.removeAssignment("15");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/assignments/15"),
        expect.objectContaining({ method: "DELETE" })
      );
    });
  });

  describe("auth.service", () => {
    it("loginWithPhoneAndPassword calls POST /api/v1/auth/login", async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: async () => ({ success: true, data: { accessToken: "t", staff: {} } }),
      });
      await authService.loginWithPhoneAndPassword("9876543210", "password123");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/auth/login"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("logoutStaff calls POST /api/v1/auth/logout", async () => {
      await authService.logoutStaff();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/auth/logout"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("requestStaffOtp calls POST /api/v1/auth/otp/request", async () => {
      await authService.requestStaffOtp("9999999999");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/auth/otp/request"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("verifyStaffOtp calls POST /api/v1/auth/otp/verify", async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: async () => ({ success: true, data: { accessToken: "t", staff: {} } }),
      });
      await authService.verifyStaffOtp("9999999999", "1234");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/auth/otp/verify"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("changeUserPassword calls POST /api/v1/auth/password/change", async () => {
      await authService.changeUserPassword("oldPass123", "newPass123");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/auth/password/change"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("resetPasswordWithOtp calls POST /api/v1/auth/password/reset", async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: async () => ({ success: true, data: { accessToken: "t", staff: {} } }),
      });
      await authService.resetPasswordWithOtp("9999999999", "1234", "newPass123");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/auth/password/reset"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("fetchCurrentUser calls GET /api/v1/auth/me", async () => {
      await authService.fetchCurrentUser();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/auth/me"),
        expect.objectContaining({ method: "GET" })
      );
    });
  });

  describe("catalog.service", () => {
    it("fetchStaff calls GET /api/v1/staff", async () => {
      await catalogService.fetchStaff();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/staff"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("fetchIssues calls GET /kitchen/issues", async () => {
      await catalogService.fetchIssues("OPEN");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/issues?status=OPEN"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("createIssue calls POST /api/v1/issues", async () => {
      await catalogService.createIssue({ storeId: "1", title: "Issue", issueType: "EQUIPMENT" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/issues"),
        expect.objectContaining({ method: "POST" })
      );
    });
  });

  describe("inventory.service", () => {
    it("fetchItems calls GET /api/v1/inventory", async () => {
      await inventoryService.fetchItems();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/inventory"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("fetchItem calls GET /kitchen/inventory/:id", async () => {
      await inventoryService.fetchItem("item-99");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/inventory/item-99"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("fetchStoreInventory calls GET /kitchen/inventory/stores/:storeId", async () => {
      await inventoryService.fetchStoreInventory("store-5");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/inventory/stores/store-5"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("createItem calls POST /api/v1/inventory", async () => {
      await inventoryService.createItem({ itemName: "Garlic", stockUnit: "KG" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/inventory"),
        expect.objectContaining({ method: "POST" })
      );
    });
  });

  describe("kitchen-issues.service", () => {
    it("fetchIssues calls GET /kitchen/issues", async () => {
      await kitchenIssuesService.fetchIssues({ storeId: "1" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/issues?storeId=1"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("getIssue calls GET /kitchen/issues/:id", async () => {
      await kitchenIssuesService.getIssue("iss-1");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/issues/iss-1"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("reportIssue calls POST /api/v1/issues", async () => {
      await kitchenIssuesService.reportIssue({ description: "Leaking pipe" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/issues"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("updateIssue calls PATCH /kitchen/issues/:id", async () => {
      await kitchenIssuesService.updateIssue("iss-1", { resolutionStatus: "RESOLVED" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/issues/iss-1"),
        expect.objectContaining({ method: "PATCH" })
      );
    });
  });

  describe("prepared-components.service", () => {
    it("fetchPreparedComponents calls GET /kitchen/prepared-components", async () => {
      await preparedComponentsService.fetchPreparedComponents();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/prepared-components"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("getPreparedComponent calls GET /kitchen/prepared-components/:id", async () => {
      await preparedComponentsService.getPreparedComponent("pc-1");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/prepared-components/pc-1"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("createPreparedComponent calls POST /api/v1/prepared-components", async () => {
      await preparedComponentsService.createPreparedComponent({ componentName: "Sauce" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/prepared-components"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("fetchPreparedBatches calls GET /kitchen/prepared-batches", async () => {
      await preparedComponentsService.fetchPreparedBatches({ storeId: "s1" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/prepared-batches?storeId=s1"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("createPreparedBatch calls POST /api/v1/prepared-batches", async () => {
      await preparedComponentsService.createPreparedBatch({ componentId: "pc-1", storeId: "s1" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/prepared-batches"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("consumePreparedBatch calls POST /kitchen/prepared-batches/:batchId/consume", async () => {
      await preparedComponentsService.consumePreparedBatch("batch-1", { quantity: 5 });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/prepared-batches/batch-1/consume"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("wastePreparedBatch calls POST /kitchen/prepared-batches/:batchId/waste", async () => {
      await preparedComponentsService.wastePreparedBatch("batch-1", { quantity: 2 });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/prepared-batches/batch-1/waste"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("getPreparedBatch calls GET /kitchen/prepared-batches/:id", async () => {
      await preparedComponentsService.getPreparedBatch("batch-1");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/prepared-batches/batch-1"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("updatePreparedBatch calls PUT /kitchen/prepared-batches/:id", async () => {
      await preparedComponentsService.updatePreparedBatch("batch-1", { quantityRemaining: 5 });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/prepared-batches/batch-1"),
        expect.objectContaining({ method: "PUT" })
      );
    });

    it("deletePreparedBatch calls DELETE /kitchen/prepared-batches/:id", async () => {
      await preparedComponentsService.deletePreparedBatch("batch-1", { reason: "test" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/prepared-batches/batch-1"),
        expect.objectContaining({ method: "DELETE" })
      );
    });

    it("fetchPrepHistory calls GET /kitchen/prepared-batches/history", async () => {
      await preparedComponentsService.fetchPrepHistory({ storeId: "s1" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/prepared-batches/history?storeId=s1"),
        expect.objectContaining({ method: "GET" })
      );
    });
  });

  describe("purchasing.service", () => {
    it("fetchPurchaseOrders calls GET /kitchen/purchasing", async () => {
      await purchasingService.fetchPurchaseOrders();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/purchasing"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("getPurchaseOrder calls GET /kitchen/purchasing/:id", async () => {
      await purchasingService.getPurchaseOrder("po-1");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/purchasing/po-1"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("createPurchaseOrder calls POST /api/v1/purchasing", async () => {
      await purchasingService.createPurchaseOrder({ storeId: "1", supplierId: "2" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/purchasing"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("updatePurchaseOrder calls PATCH /kitchen/purchasing/:id", async () => {
      await purchasingService.updatePurchaseOrder("po-1", { notes: "Updated" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/purchasing/po-1"),
        expect.objectContaining({ method: "PATCH" })
      );
    });

    it("placePurchaseOrder calls POST /kitchen/purchasing/:id/place", async () => {
      await purchasingService.placePurchaseOrder("po-1");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/purchasing/po-1/place"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("cancelPurchaseOrder calls POST /kitchen/purchasing/:id/cancel", async () => {
      await purchasingService.cancelPurchaseOrder("po-1", "Cancelled test");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/purchasing/po-1/cancel"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("fetchOrderReceipts calls GET /kitchen/purchasing/:id/receipts", async () => {
      await purchasingService.fetchOrderReceipts("po-1");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/purchasing/po-1/receipts"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("recordOrderReceipt calls POST /kitchen/purchasing/:id/receipts", async () => {
      await purchasingService.recordOrderReceipt("po-1", { items: [] });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/purchasing/po-1/receipts"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("fetchAllPurchaseOrderReceipts calls GET /kitchen/purchasing/receipts/all", async () => {
      await purchasingService.fetchAllPurchaseOrderReceipts();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/purchasing/receipts/all"),
        expect.objectContaining({ method: "GET" })
      );
    });
  });

  describe("recipes.service", () => {
    it("fetchRecipes calls GET /kitchen/recipes", async () => {
      await recipesService.fetchRecipes();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/recipes"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("getRecipe calls GET /kitchen/recipes/:id", async () => {
      await recipesService.getRecipe("rec-1");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/recipes/rec-1"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("createRecipe calls POST /api/v1/recipes", async () => {
      await recipesService.createRecipe({ recipeName: "Salad" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/recipes"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("toggleRecipeStatus calls PATCH /kitchen/recipes/:id/status", async () => {
      await recipesService.toggleRecipeStatus("rec-1", false);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/recipes/rec-1/status"),
        expect.objectContaining({ method: "PATCH" })
      );
    });

    it("updateRecipe calls PUT /kitchen/recipes/:id", async () => {
      await recipesService.updateRecipe("rec-1", { productName: "Salad v2" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/recipes/rec-1"),
        expect.objectContaining({ method: "PUT" })
      );
    });

    it("deleteRecipe calls DELETE /kitchen/recipes/:id", async () => {
      await recipesService.deleteRecipe("rec-1");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/recipes/rec-1"),
        expect.objectContaining({ method: "DELETE" })
      );
    });
  });

  describe("reports.service", () => {
    it("fetchReportsSummary calls GET /kitchen/reports/summary", async () => {
      await reportsService.fetchReportsSummary();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/reports/summary"),
        expect.anything()
      );
    });

    it("fetchInventoryMovements calls GET /kitchen/reports/movements", async () => {
      await reportsService.fetchInventoryMovements({ storeId: "1" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/reports/movements?storeId=1"),
        expect.anything()
      );
    });

    it("fetchFoodCostVariance calls GET /kitchen/reports/variance", async () => {
      await reportsService.fetchFoodCostVariance();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/reports/variance"),
        expect.anything()
      );
    });

    it("fetchWastageReport calls GET /kitchen/reports/wastage", async () => {
      await reportsService.fetchWastageReport();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/reports/wastage"),
        expect.anything()
      );
    });

    it("fetchCrossKitchenComparison calls GET /kitchen/reports/cross-kitchen", async () => {
      await reportsService.fetchCrossKitchenComparison();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/reports/cross-kitchen"),
        expect.anything()
      );
    });

    it("fetchOperationalAlerts calls GET /kitchen/reports/alerts", async () => {
      await reportsService.fetchOperationalAlerts();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/reports/alerts"),
        expect.anything()
      );
    });
  });

  describe("sops.service", () => {
    it("fetchSops calls GET /kitchen/sops", async () => {
      await sopsService.fetchSops();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/sops"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("getSop calls GET /kitchen/sops/:id", async () => {
      await sopsService.getSop("sop-1");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/sops/sop-1"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("createSop calls POST /api/v1/sops", async () => {
      await sopsService.createSop({ title: "Hygiene" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/sops"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("toggleSopStatus calls PATCH /kitchen/sops/:id/status", async () => {
      await sopsService.toggleSopStatus("sop-1", true);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/sops/sop-1/status"),
        expect.objectContaining({ method: "PATCH" })
      );
    });

    it("createSopVersion calls POST /kitchen/sops/:id/versions", async () => {
      await sopsService.createSopVersion("sop-1", { instructions: "Test" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/sops/sop-1/versions"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("fetchTasks calls GET /kitchen/sop-tasks", async () => {
      await sopsService.fetchTasks();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/sop-tasks"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("getTask calls GET /kitchen/sop-tasks/:id", async () => {
      await sopsService.getTask("task-1");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/sop-tasks/task-1"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("createTask calls POST /api/v1/sop-tasks", async () => {
      await sopsService.createTask({ sopId: "1" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/sop-tasks"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("updateTaskStatus calls PATCH /kitchen/sop-tasks/:id/status", async () => {
      await sopsService.updateTaskStatus("task-1", "IN_PROGRESS");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/sop-tasks/task-1/status"),
        expect.objectContaining({ method: "PATCH" })
      );
    });

    it("submitTaskResult calls POST /kitchen/sop-tasks/:taskId/results", async () => {
      await sopsService.submitTaskResult("task-1", { passed: true });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/sop-tasks/task-1/results"),
        expect.objectContaining({ method: "POST" })
      );
    });
  });

  describe("staff.service", () => {
    it("fetchStaff calls GET /kitchen/staff", async () => {
      await staffService.fetchStaff();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/staff"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("createStaff calls POST /api/v1/staff", async () => {
      await staffService.createStaff({ name: "Chef A", role: "CHEF" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/staff"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("updateStaff calls PATCH /kitchen/staff/:id", async () => {
      await staffService.updateStaff("staff-1", { role: "MANAGER" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/staff/staff-1"),
        expect.objectContaining({ method: "PATCH" })
      );
    });

    it("fetchStaffPermissions calls GET /kitchen/staff/:id/permissions", async () => {
      await staffService.fetchStaffPermissions("staff-1");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/staff/staff-1/permissions"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("grantStaffPermission calls POST /kitchen/staff/:id/permissions", async () => {
      await staffService.grantStaffPermission("staff-1", { module: "recipes", action: "VIEW" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/staff/staff-1/permissions"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("revokeStaffPermission calls DELETE /kitchen/staff/:id/permissions/:overrideId", async () => {
      await staffService.revokeStaffPermission("staff-1", "perm-2");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/staff/staff-1/permissions/perm-2"),
        expect.objectContaining({ method: "DELETE" })
      );
    });
  });

  describe("stock-history.service", () => {
    it("fetchStockMovements calls GET /kitchen/inventory/movements", async () => {
      await stockHistoryService.fetchStockMovements(50);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/inventory/movements?limit=50"),
        expect.objectContaining({ method: "GET" })
      );
    });
  });

  describe("stock-operations.service", () => {
    it("recordAdjustment calls POST /api/v1/inventory/adjustments", async () => {
      await stockOperationsService.recordAdjustment({ itemId: "1", storeId: "1", quantity: 5 });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/inventory/adjustments"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("recordConsumption calls POST /api/v1/inventory/consumption", async () => {
      await stockOperationsService.recordConsumption({ itemId: "1", storeId: "1", quantity: 2 });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/inventory/consumption"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("recordReceipt calls POST /api/v1/inventory/receipts", async () => {
      await stockOperationsService.recordReceipt({ itemId: "1", storeId: "1", quantity: 10 });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/inventory/receipts"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("recordWastage calls POST /api/v1/inventory/wastage", async () => {
      await stockOperationsService.recordWastage({ itemId: "1", storeId: "1", quantity: 1 });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/inventory/wastage"),
        expect.objectContaining({ method: "POST" })
      );
    });
  });

  describe("stores.service", () => {
    it("fetchStores calls GET /api/v1/stores", async () => {
      await storesService.fetchStores();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/stores"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("createStore calls POST /api/v1/stores", async () => {
      await storesService.createStore({ storeName: "Dark Kitchen 1", address: "123 Main St" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/stores"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("updateStore calls PATCH /kitchen/stores/:id", async () => {
      await storesService.updateStore("store-1", { storeName: "Updated Store" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/stores/store-1"),
        expect.objectContaining({ method: "PATCH" })
      );
    });
  });

  describe("suppliers.service", () => {
    it("fetchSuppliers calls GET /api/v1/suppliers", async () => {
      await suppliersService.fetchSuppliers();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/suppliers"),
        expect.objectContaining({ method: "GET" })
      );
    });

    it("createSupplier calls POST /api/v1/suppliers", async () => {
      await suppliersService.createSupplier({ supplierName: "Fresh Farms" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/suppliers"),
        expect.objectContaining({ method: "POST" })
      );
    });

    it("updateSupplier calls PATCH /kitchen/suppliers/:id", async () => {
      await suppliersService.updateSupplier("sup-1", { supplierName: "Updated Sup" });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/suppliers/sup-1"),
        expect.objectContaining({ method: "PATCH" })
      );
    });

    it("deleteSupplier calls DELETE /kitchen/suppliers/:id", async () => {
      await suppliersService.deleteSupplier("sup-1");
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/kitchen/suppliers/sup-1"),
        expect.objectContaining({ method: "DELETE" })
      );
    });
  });
});
