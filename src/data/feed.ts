import { buildUrl, parseResponse } from "./openmeteo";
import type { CityAir } from "./types";

export type FeedStatus = "loading" | "live" | "stalled";

export interface FeedCallbacks {
  onData: (cities: CityAir[]) => void;
  onStatus: (status: FeedStatus) => void;
}

/**
 * Fetches Open-Meteo air quality for all cities in one request, on an interval.
 * Air quality changes slowly, so a 10-minute refresh is plenty; a manual refresh
 * is also exposed. Ingestion is decoupled from rendering.
 */
export class AirFeed {
  private timer: ReturnType<typeof setInterval> | null = null;
  private aborter: AbortController | null = null;

  constructor(
    private readonly cb: FeedCallbacks,
    private readonly intervalMs = 600_000,
  ) {}

  start(): void {
    void this.refresh();
    this.timer = setInterval(() => void this.refresh(), this.intervalMs);
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.aborter?.abort();
  }

  async refresh(): Promise<void> {
    this.aborter?.abort();
    this.aborter = new AbortController();
    this.cb.onStatus("loading");
    try {
      const res = await fetch(buildUrl(), { signal: this.aborter.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      this.cb.onData(parseResponse(json));
      this.cb.onStatus("live");
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      this.cb.onStatus("stalled");
    }
  }
}
