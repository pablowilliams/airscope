import { describe, it, expect } from "vitest";
import { aqiPm25, aqiPm10, overallAqi } from "../src/metrics/aqi";

describe("aqiPm25", () => {
  it("maps category boundaries exactly (EPA table)", () => {
    expect(aqiPm25(0)).toBe(0);
    expect(aqiPm25(12.0)).toBe(50);
    expect(aqiPm25(12.1)).toBe(51);
    expect(aqiPm25(35.4)).toBe(100);
    expect(aqiPm25(55.4)).toBe(150);
  });

  it("interpolates within a band", () => {
    // 9.0 µg/m³ in the 0–12 → 0–50 band: round(50/12 * 9) = 38
    expect(aqiPm25(9.0)).toBe(38);
  });

  it("truncates to one decimal before interpolating (EPA rule)", () => {
    // 12.09 truncates to 12.0 → AQI 50, not into the next band.
    expect(aqiPm25(12.09)).toBe(50);
  });

  it("caps above the table at 500 and rejects negatives/null", () => {
    expect(aqiPm25(900)).toBe(500);
    expect(aqiPm25(-1)).toBeNull();
    expect(aqiPm25(null)).toBeNull();
  });
});

describe("aqiPm10", () => {
  it("maps boundaries and truncates to integer", () => {
    expect(aqiPm10(54)).toBe(50);
    expect(aqiPm10(55)).toBe(51);
    expect(aqiPm10(154.9)).toBe(100); // truncated to 154
  });
});

describe("overallAqi", () => {
  it("takes the max sub-index and reports the dominant pollutant", () => {
    // PM2.5 35.5 → 101; PM10 50 → ~46. PM2.5 dominates.
    const r = overallAqi(35.5, 50);
    expect(r.aqi).toBe(101);
    expect(r.dominant).toBe("pm2.5");
  });

  it("lets PM10 dominate when it is worse", () => {
    const r = overallAqi(5, 300); // pm2.5 low, pm10 high
    expect(r.dominant).toBe("pm10");
    expect(r.aqi).toBeGreaterThan(100);
  });

  it("handles missing pollutants", () => {
    expect(overallAqi(null, null)).toEqual({ aqi: null, dominant: null });
    expect(overallAqi(9, null).dominant).toBe("pm2.5");
  });
});
