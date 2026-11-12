import {
  ROUTES,
  resolveModuleFromPath,
  getPathForModule,
  getInitialModuleId,
  navigateTo,
  subscribeToPopState,
} from "../../src/navigation/router";

describe("Router & URL Navigation (Web Routing)", () => {
  describe("resolveModuleFromPath", () => {
    it("resolves exact module paths correctly", () => {
      expect(resolveModuleFromPath("/dashboard")).toBe("dashboard");
      expect(resolveModuleFromPath("/recipes")).toBe("recipes");
      expect(resolveModuleFromPath("/inventory")).toBe("inventory");
      expect(resolveModuleFromPath("/kitchens")).toBe("kitchens");
      expect(resolveModuleFromPath("/stock-operations")).toBe("stock-operations");
      expect(resolveModuleFromPath("/stock-history")).toBe("stock-history");
      expect(resolveModuleFromPath("/staff")).toBe("staff");
      expect(resolveModuleFromPath("/suppliers")).toBe("suppliers");
      expect(resolveModuleFromPath("/purchasing")).toBe("purchasing");
      expect(resolveModuleFromPath("/prepared-components")).toBe("prepared-components");
      expect(resolveModuleFromPath("/kitchen-issues")).toBe("kitchen-issues");
      expect(resolveModuleFromPath("/sops-checklists")).toBe("sops-checklists");
      expect(resolveModuleFromPath("/reports-alerts")).toBe("reports-alerts");
      expect(resolveModuleFromPath("/login")).toBe("login");
    });

    it("resolves common aliases and user typos gracefully", () => {
      expect(resolveModuleFromPath("/dashbord")).toBe("dashboard");
      expect(resolveModuleFromPath("/recipies")).toBe("recipes");
      expect(resolveModuleFromPath("/stores")).toBe("kitchens");
      expect(resolveModuleFromPath("/operations")).toBe("stock-operations");
      expect(resolveModuleFromPath("/history")).toBe("stock-history");
      expect(resolveModuleFromPath("/components")).toBe("prepared-components");
      expect(resolveModuleFromPath("/batches")).toBe("prepared-components");
      expect(resolveModuleFromPath("/issues")).toBe("kitchen-issues");
      expect(resolveModuleFromPath("/sops")).toBe("sops-checklists");
      expect(resolveModuleFromPath("/checklists")).toBe("sops-checklists");
      expect(resolveModuleFromPath("/reports")).toBe("reports-alerts");
      expect(resolveModuleFromPath("/analytics")).toBe("reports-alerts");
    });

    it("handles trailing slashes, query parameters, and hashes", () => {
      expect(resolveModuleFromPath("/recipes/")).toBe("recipes");
      expect(resolveModuleFromPath("/recipes?filter=active")).toBe("recipes");
      expect(resolveModuleFromPath("#/inventory")).toBe("inventory");
      expect(resolveModuleFromPath("")).toBe("dashboard");
      expect(resolveModuleFromPath("/")).toBe("dashboard");
      expect(resolveModuleFromPath(null)).toBe("dashboard");
      expect(resolveModuleFromPath("/unknown-route-xyz")).toBe("dashboard");
    });
  });

  describe("getPathForModule", () => {
    it("returns correct canonical URL paths", () => {
      expect(getPathForModule("dashboard")).toBe("/dashboard");
      expect(getPathForModule("recipes")).toBe("/recipes");
      expect(getPathForModule("inventory")).toBe("/inventory");
      expect(getPathForModule("kitchens")).toBe("/kitchens");
      expect(getPathForModule("unknown")).toBe("/dashboard");
    });
  });
});
