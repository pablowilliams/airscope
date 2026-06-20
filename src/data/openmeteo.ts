import { overallAqi } from "../metrics/aqi";
import { CITIES } from "./cities";
import type { CityAir } from "./types";

const ENDPOINT = "https://air-quality-api.open-meteo.com/v1/air-quality";

/** One location's slice of the Open-Meteo response (only fields we use). */
export interface OpenMeteoLocation {
  current?: {
    time?: string;
    pm2_5?: number | null;
    pm10?: number | null;
  } | null;
}

/** Build the multi-city request URL (one call, comma-separated coordinates). */
export function buildUrl(): string {
  const lats = CITIES.map((c) => c.lat).join(",");
  const lons = CITIES.map((c) => c.lon).join(",");
  return `${ENDPOINT}?latitude=${lats}&longitude=${lons}&current=pm2_5,pm10`;
}

/**
 * Map the Open-Meteo response (an array aligned to the requested coordinates, or
 * a single object when one city is requested) onto computed CityAir results.
 * Pure: takes the parsed JSON, returns ranked-by-AQI results (worst first).
 */
export function parseResponse(json: unknown): CityAir[] {
  const arr: OpenMeteoLocation[] = Array.isArray(json)
    ? (json as OpenMeteoLocation[])
    : [json as OpenMeteoLocation];

  const out: CityAir[] = CITIES.map((city, i) => {
    const cur = arr[i]?.current ?? null;
    const pm25 = numOrNull(cur?.pm2_5);
    const pm10 = numOrNull(cur?.pm10);
    const { aqi, dominant } = overallAqi(pm25, pm10);
    const time = cur?.time ? Date.parse(`${cur.time}Z`) : null;
    return { city, pm25, pm10, aqi, dominant, time: Number.isFinite(time) ? time : null };
  });

  // Worst air first; unknowns sink to the bottom.
  out.sort((a, b) => (b.aqi ?? -1) - (a.aqi ?? -1));
  return out;
}

function numOrNull(v: number | null | undefined): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}
