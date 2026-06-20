/**
 * US EPA Air Quality Index from raw pollutant concentrations.
 *
 * The AQI is a piecewise-linear transform of concentration onto a 0–500 scale,
 * defined per pollutant by a breakpoint table. The reported AQI for a location
 * is the MAXIMUM across pollutants, and the "dominant" pollutant is the one that
 * produced it. EPA rules require truncating the concentration to the table's
 * resolution first (PM2.5 → 1 decimal, PM10 → integer) before interpolating.
 *
 * We compute from PM2.5 and PM10 — the two most common drivers and the two the
 * data source reports directly in µg/m³, so no unit conversion is needed. All
 * pure and unit-tested.
 */

interface Breakpoint {
  cLow: number;
  cHigh: number;
  iLow: number;
  iHigh: number;
}

/** PM2.5 (24-hr, µg/m³) → AQI. EPA breakpoint table. */
const PM25: Breakpoint[] = [
  { cLow: 0.0, cHigh: 12.0, iLow: 0, iHigh: 50 },
  { cLow: 12.1, cHigh: 35.4, iLow: 51, iHigh: 100 },
  { cLow: 35.5, cHigh: 55.4, iLow: 101, iHigh: 150 },
  { cLow: 55.5, cHigh: 150.4, iLow: 151, iHigh: 200 },
  { cLow: 150.5, cHigh: 250.4, iLow: 201, iHigh: 300 },
  { cLow: 250.5, cHigh: 350.4, iLow: 301, iHigh: 400 },
  { cLow: 350.5, cHigh: 500.4, iLow: 401, iHigh: 500 },
];

/** PM10 (24-hr, µg/m³) → AQI. EPA breakpoint table. */
const PM10: Breakpoint[] = [
  { cLow: 0, cHigh: 54, iLow: 0, iHigh: 50 },
  { cLow: 55, cHigh: 154, iLow: 51, iHigh: 100 },
  { cLow: 155, cHigh: 254, iLow: 101, iHigh: 150 },
  { cLow: 255, cHigh: 354, iLow: 151, iHigh: 200 },
  { cLow: 355, cHigh: 424, iLow: 201, iHigh: 300 },
  { cLow: 425, cHigh: 504, iLow: 301, iHigh: 400 },
  { cLow: 505, cHigh: 604, iLow: 401, iHigh: 500 },
];

function truncate(value: number, decimals: number): number {
  const f = Math.pow(10, decimals);
  return Math.floor(value * f) / f;
}

function subIndex(concentration: number, table: Breakpoint[], decimals: number): number | null {
  if (concentration == null || !Number.isFinite(concentration) || concentration < 0) return null;
  const c = truncate(concentration, decimals);
  for (const bp of table) {
    if (c >= bp.cLow && c <= bp.cHigh) {
      return Math.round(
        ((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (c - bp.cLow) + bp.iLow,
      );
    }
  }
  // Above the highest breakpoint → cap at 500 ("beyond AQI").
  return c > table[table.length - 1].cHigh ? 500 : null;
}

/** AQI sub-index for a PM2.5 concentration (µg/m³). */
export function aqiPm25(c: number | null): number | null {
  return c == null ? null : subIndex(c, PM25, 1);
}

/** AQI sub-index for a PM10 concentration (µg/m³). */
export function aqiPm10(c: number | null): number | null {
  return c == null ? null : subIndex(c, PM10, 0);
}

export interface AqiResult {
  aqi: number | null;
  /** "pm2.5" | "pm10" | null — which pollutant drove the index. */
  dominant: string | null;
}

/** Overall AQI = max of the available sub-indices; dominant = the driver. */
export function overallAqi(pm25: number | null, pm10: number | null): AqiResult {
  const a = aqiPm25(pm25);
  const b = aqiPm10(pm10);
  if (a == null && b == null) return { aqi: null, dominant: null };
  if (b == null || (a != null && a >= b)) return { aqi: a, dominant: "pm2.5" };
  return { aqi: b, dominant: "pm10" };
}
