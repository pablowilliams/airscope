import type { CityAir } from "../data/types";
import { categoryForAqi } from "../metrics/category";

/**
 * The ranked city table — the core of the Swiss-clinical layout. Each row shows
 * the city (a scope="row" header), its AQI as a coloured chip that ALSO states
 * the category in words (colour is never the only cue), the dominant pollutant,
 * and the raw PM concentrations. Rebuilt from each snapshot, worst air first.
 */
export class AqiTable {
  constructor(private readonly tbody: HTMLElement) {}

  render(cities: CityAir[]): void {
    const frag = document.createDocumentFragment();

    cities.forEach((c, i) => {
      const tr = document.createElement("tr");

      const rank = document.createElement("td");
      rank.className = "col-rank";
      rank.textContent = String(i + 1);

      const name = document.createElement("th");
      name.setAttribute("scope", "row");
      name.className = "col-city";
      name.textContent = `${c.city.name}`;
      const country = document.createElement("span");
      country.className = "country";
      country.textContent = ` ${c.city.country}`;
      name.append(country);

      const aqiCell = document.createElement("td");
      aqiCell.className = "col-aqi";
      if (c.aqi == null) {
        aqiCell.textContent = "—";
      } else {
        const cat = categoryForAqi(c.aqi);
        const chip = document.createElement("span");
        chip.className = "aqi-chip";
        chip.style.background = cat.color;
        chip.style.color = cat.textOn;
        chip.textContent = String(c.aqi);
        const label = document.createElement("span");
        label.className = "aqi-label";
        label.textContent = cat.label;
        aqiCell.append(chip, label);
      }

      const dom = document.createElement("td");
      dom.textContent = c.dominant ?? "—";

      const pm25 = document.createElement("td");
      pm25.className = "col-num";
      pm25.textContent = c.pm25 == null ? "—" : c.pm25.toFixed(1);

      const pm10 = document.createElement("td");
      pm10.className = "col-num";
      pm10.textContent = c.pm10 == null ? "—" : c.pm10.toFixed(0);

      tr.append(rank, name, aqiCell, dom, pm25, pm10);
      frag.append(tr);
    });

    this.tbody.replaceChildren(frag);
  }
}
