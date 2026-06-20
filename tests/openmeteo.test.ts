import { describe, it, expect } from "vitest";
import { buildUrl, parseResponse } from "../src/data/openmeteo";
import { CITIES } from "../src/data/cities";

describe("buildUrl", () => {
  it("requests every city in one call with the right params", () => {
    const url = buildUrl();
    expect(url).toContain("current=pm2_5,pm10");
    expect(url).toContain(String(CITIES[0].lat));
    // One comma-separated lat per city.
    const lats = url.match(/latitude=([^&]+)/)![1].split(",");
    expect(lats).toHaveLength(CITIES.length);
  });
});

describe("parseResponse", () => {
  it("aligns the response array to cities, computes AQI, and ranks worst-first", () => {
    const json = CITIES.map((_, i) => ({
      current: { time: "2026-06-20T16:00", pm2_5: i === 0 ? 80 : 5, pm10: 10 },
    }));
    const out = parseResponse(json);
    expect(out).toHaveLength(CITIES.length);
    // City 0 had the worst PM2.5, so it should rank first after sorting.
    expect(out[0].city.id).toBe(CITIES[0].id);
    expect(out[0].aqi).toBeGreaterThan(out[1].aqi!);
    expect(out[0].dominant).toBe("pm2.5");
  });

  it("tolerates a single-object response and missing currents", () => {
    expect(() => parseResponse({ current: { pm2_5: 5, pm10: 5 } })).not.toThrow();
    const out = parseResponse(CITIES.map(() => ({})));
    expect(out.every((c) => c.aqi === null)).toBe(true);
  });
});
