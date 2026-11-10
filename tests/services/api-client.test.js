/**
 * Characterization Tests for api-client.js
 */

import {
  apiClient,
  api,
  setAuthSession,
  clearAuthSession,
  getCurrentStaff,
  isAuthenticated,
  subscribeAuth,
} from "../../src/services/api-client";

describe("apiClient", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    clearAuthSession();
    jest.clearAllMocks();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  describe("Auth State Management", () => {
    it("initializes in an unauthenticated state", () => {
      expect(isAuthenticated()).toBe(false);
      expect(getCurrentStaff()).toBeNull();
    });

    it("sets and clears auth session and notifies subscribers", () => {
      const listener = jest.fn();
      const unsubscribe = subscribeAuth(listener);

      const staff = { id: "s1", name: "Chef Test", role: "HEAD_CHEF" };
      setAuthSession("test-token-123", staff);

      expect(isAuthenticated()).toBe(true);
      expect(getCurrentStaff()).toEqual(staff);
      expect(listener).toHaveBeenCalledWith(staff);

      clearAuthSession();
      expect(isAuthenticated()).toBe(false);
      expect(getCurrentStaff()).toBeNull();
      expect(listener).toHaveBeenCalledWith(null);

      unsubscribe();
    });
  });

  describe("HTTP Requests & Envelopes", () => {
    it("attaches Authorization header when accessToken is present", async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: async () => ({ success: true, data: { items: [1, 2, 3] } }),
      });

      setAuthSession("my-jwt-token", { id: "1" });

      const res = await apiClient("/kitchen/inventory");
      expect(res).toEqual({ items: [1, 2, 3] });
      expect(global.fetch).toHaveBeenCalledTimes(1);

      const callArgs = global.fetch.mock.calls[0];
      expect(callArgs[0]).toContain("/kitchen/inventory");
      expect(callArgs[1].headers["Authorization"]).toBe("Bearer my-jwt-token");
    });

    it("does not send Authorization header for login endpoints", async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: async () => ({ success: true, data: { token: "new-token" } }),
      });

      setAuthSession("existing-token", { id: "1" });
      await apiClient("/api/v1/auth/login", { method: "POST" });

      const callArgs = global.fetch.mock.calls[0];
      expect(callArgs[1].headers["Authorization"]).toBeUndefined();
    });

    it("unwraps { success, data } envelope", async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: async () => ({ success: true, data: [{ id: 101, name: "Tomato" }] }),
      });

      const data = await apiClient("/kitchen/items");
      expect(data).toEqual([{ id: 101, name: "Tomato" }]);
    });

    it("throws error with message on failure response", async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: false,
        status: 400,
        headers: { get: () => "application/json" },
        json: async () => ({ success: false, error: { message: "Invalid store ID" } }),
      });

      await expect(apiClient("/kitchen/stores/invalid")).rejects.toThrow("Invalid store ID");
    });

    it("retries request once on 401 if silentRefresh succeeds", async () => {
      let callCount = 0;
      global.fetch = jest.fn().mockImplementation((url) => {
        callCount++;
        if (url.includes("/api/v1/auth/token/refresh")) {
          return Promise.resolve({
            ok: true,
            status: 200,
            headers: { get: () => "application/json" },
            json: async () => ({
              success: true,
              data: { accessToken: "refreshed-token", staff: { id: "s1" } },
            }),
          });
        }
        if (callCount === 1) {
          return Promise.resolve({
            ok: false,
            status: 401,
            headers: { get: () => "application/json" },
            json: async () => ({ message: "Unauthorized" }),
          });
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          headers: { get: () => "application/json" },
          json: async () => ({ success: true, data: { ok: true } }),
        });
      });

      setAuthSession("expired-token", { id: "s1" });
      const result = await apiClient("/kitchen/dashboard");
      expect(result).toEqual({ ok: true });
      expect(isAuthenticated()).toBe(true);
    });

    it("convenience methods (api.get, api.post, api.patch, api.put, api.delete) send correct methods", async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: async () => ({ success: true, data: {} }),
      });

      await api.get("/path-get");
      expect(global.fetch.mock.calls[0][1].method).toBe("GET");

      await api.post("/path-post", { key: "val" });
      expect(global.fetch.mock.calls[1][1].method).toBe("POST");
      expect(global.fetch.mock.calls[1][1].body).toBe(JSON.stringify({ key: "val" }));

      await api.patch("/path-patch", { patch: true });
      expect(global.fetch.mock.calls[2][1].method).toBe("PATCH");

      await api.put("/path-put", { put: true });
      expect(global.fetch.mock.calls[3][1].method).toBe("PUT");

      await api.delete("/path-delete");
      expect(global.fetch.mock.calls[4][1].method).toBe("DELETE");
    });

    it("serves subsequent GET requests from fast in-memory cache without hitting network", async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: async () => ({ success: true, data: { loaded: "first" } }),
      });

      const first = await api.get("/kitchen/fast-cache-test");
      expect(first).toEqual({ loaded: "first" });
      expect(global.fetch).toHaveBeenCalledTimes(1);

      // Second identical GET should hit memory cache immediately (0 network calls)
      const second = await api.get("/kitchen/fast-cache-test");
      expect(second).toEqual({ loaded: "first" });
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it("invalidates fast in-memory cache when a mutation (POST/PUT/PATCH/DELETE) succeeds", async () => {
      global.fetch = jest
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          headers: { get: () => "application/json" },
          json: async () => ({ success: true, data: { version: 1 } }),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          headers: { get: () => "application/json" },
          json: async () => ({ success: true, data: { created: true } }),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          headers: { get: () => "application/json" },
          json: async () => ({ success: true, data: { version: 2 } }),
        });

      const read1 = await api.get("/kitchen/version");
      expect(read1).toEqual({ version: 1 });
      expect(global.fetch).toHaveBeenCalledTimes(1);

      // Mutation clears cache
      await api.post("/kitchen/version", { increment: true });
      expect(global.fetch).toHaveBeenCalledTimes(2);

      // Next read gets fresh data
      const read2 = await api.get("/kitchen/version");
      expect(read2).toEqual({ version: 2 });
      expect(global.fetch).toHaveBeenCalledTimes(3);
    });

    it("retries idempotent GET requests on transient network or 503 gateway failure", async () => {
      let attempts = 0;
      global.fetch = jest.fn().mockImplementation(() => {
        attempts++;
        if (attempts === 1) {
          return Promise.resolve({
            ok: false,
            status: 503,
            headers: { get: () => "application/json" },
            json: async () => ({ message: "Gateway restart" }),
          });
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          headers: { get: () => "application/json" },
          json: async () => ({ success: true, data: { recovered: true } }),
        });
      });

      const res = await api.get("/kitchen/resilient-endpoint");
      expect(res).toEqual({ recovered: true });
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });
  });
});
