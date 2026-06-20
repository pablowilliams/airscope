import { AirFeed, type FeedStatus } from "./data/feed";
import type { CityAir } from "./data/types";
import { AqiTable } from "./ui/list";
import { Hud } from "./ui/hud";

/**
 * Entry point. A single Open-Meteo request feeds the whole board; we compute the
 * US EPA AQI client-side and render a ranked table plus a headline summary. A
 * manual Refresh re-fetches on demand. No animation loop — nothing to pause —
 * so there's no reduced-motion concern beyond CSS transitions.
 */

const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`missing #${id}`);
  return el as T;
};

function main(): void {
  const table = new AqiTable($("aqi-table"));
  const hud = new Hud({
    worstAqi: $("worst-aqi"),
    worstCity: $("worst-city"),
    worstCat: $("worst-cat"),
    bestCity: $("best-city"),
    updated: $("updated"),
    status: $("status-badge"),
    statusText: $("status-text"),
    live: $("live-region"),
    error: $("error-region"),
  });

  // M2: the scroll region becomes a keyboard tab stop only when it overflows.
  const tableWrap = document.querySelector<HTMLElement>(".table-wrap");
  const syncScrollFocusable = (): void => {
    if (!tableWrap) return;
    const overflows = tableWrap.scrollWidth > tableWrap.clientWidth + 1;
    if (overflows) tableWrap.setAttribute("tabindex", "0");
    else tableWrap.removeAttribute("tabindex");
  };

  const feed = new AirFeed({
    onData: (cities: CityAir[]) => {
      table.render(cities);
      hud.update(cities);
      syncScrollFocusable();
    },
    onStatus: (s: FeedStatus) => hud.updateStatus(s),
  });

  window.addEventListener("resize", syncScrollFocusable);

  const refreshBtn = $("refresh-btn") as HTMLButtonElement;
  refreshBtn.addEventListener("click", () => void feed.refresh());

  feed.start();
  window.addEventListener("beforeunload", () => feed.stop());
}

main();
