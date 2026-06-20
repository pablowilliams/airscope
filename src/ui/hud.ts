import type { FeedStatus } from "../data/feed";
import type { CityAir } from "../data/types";
import { categoryForAqi } from "../metrics/category";

/**
 * Summary HUD + accessible announcements. The table is the data equivalent; this
 * surfaces the headline (worst/cleanest city) and announces each refresh result
 * politely via role="status", so a screen-reader user gets the gist without
 * traversing the whole table.
 */
export class Hud {
  constructor(
    private readonly els: {
      worstAqi: HTMLElement;
      worstCity: HTMLElement;
      worstCat: HTMLElement;
      bestCity: HTMLElement;
      updated: HTMLElement;
      status: HTMLElement; // badge container (carries data-state)
      statusText: HTMLElement; // visible label text node (single source of truth)
      live: HTMLElement; // polite role=status
      error: HTMLElement; // assertive role=alert
    },
  ) {}

  updateStatus(status: FeedStatus): void {
    const label = labelFor(status);
    this.els.statusText.textContent = label;
    this.els.status.dataset.state = status;
    // M5: announce that a refresh is underway (badge itself is non-live).
    if (status === "loading") this.els.live.textContent = "Loading air quality data…";
    // M6: a hard failure is announced assertively so stale data isn't trusted.
    if (status === "stalled") {
      this.els.error.textContent =
        "Could not update air quality data. Showing last known results.";
    } else {
      this.els.error.textContent = "";
    }
  }

  update(cities: CityAir[]): void {
    const ranked = cities.filter((c) => c.aqi != null);
    if (ranked.length === 0) {
      this.els.worstAqi.textContent = "—";
      this.els.worstCity.textContent = "No data";
      this.els.worstCat.textContent = "";
      this.els.bestCity.textContent = "—";
      return;
    }
    const worst = ranked[0];
    const best = ranked[ranked.length - 1];
    const cat = categoryForAqi(worst.aqi!);

    this.els.worstAqi.textContent = String(worst.aqi);
    this.els.worstAqi.dataset.cat = cat.key;
    this.els.worstCity.textContent = worst.city.name;
    this.els.worstCat.textContent = cat.label;
    this.els.bestCity.textContent = `${best.city.name} (AQI ${best.aqi})`;

    const now = new Date();
    this.els.updated.textContent = now.toLocaleTimeString();

    this.els.live.textContent =
      `Air quality updated. Worst: ${worst.city.name}, AQI ${worst.aqi}, ${cat.label}. ` +
      `Cleanest: ${best.city.name}, AQI ${best.aqi}.`;
  }
}

function labelFor(status: FeedStatus): string {
  switch (status) {
    case "loading":
      return "Updating…";
    case "live":
      return "Live";
    case "stalled":
      return "Retrying…";
  }
}
