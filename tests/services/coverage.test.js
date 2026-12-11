import {
  fetchKitchenCoverage,
  formatRadius,
  zoneColor,
  ZONE_COLORS,
} from "../../src/services/coverage.service";

describe("coverage.service", () => {
  const originalFetch = global.fetch;
  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("reads the public coverage endpoint for a store code", async () => {
    const coverage = {
      kitchenId: "DS000002",
      configured: true,
      enabled: true,
      radiusMeters: 2000,
      zones: [],
    };
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => "application/json" },
      json: async () => ({ success: true, data: { coverage } }),
      text: async () => "",
    });
    await expect(fetchKitchenCoverage("DS000002")).resolves.toEqual(coverage);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/v1/kitchens/DS000002/coverage"),
      expect.objectContaining({ method: "GET" })
    );
  });

  it("formats radii and gives each zone its own colour", () => {
    expect(formatRadius(2500)).toBe("2.5 km");
    expect(formatRadius(800)).toBe("800 m");
    expect(new Set([1, 2, 3].map(zoneColor)).size).toBe(3);
    expect(zoneColor(ZONE_COLORS.length + 1)).toBe(ZONE_COLORS[0]);
  });
});
