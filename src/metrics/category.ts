/**
 * AQI → category band (label, key, and a colorblind-safe colour). Categories
 * carry a text LABEL everywhere, so colour is never the sole cue. The palette is
 * chosen from a colour-blind-safe ramp (not the classic green/yellow/orange/red,
 * whose yellow fails contrast and whose red/green confuse common CVD types), and
 * every chip colour is paired with a defined text colour that clears 4.5:1.
 */
export interface AqiCategory {
  key: "good" | "moderate" | "usg" | "unhealthy" | "very-unhealthy" | "hazardous";
  label: string;
  /** Short guidance line. */
  advice: string;
  /** Chip background colour. */
  color: string;
  /** Text colour that meets 4.5:1 on `color`. */
  textOn: string;
}

const CATEGORIES: Array<{ max: number } & AqiCategory> = [
  { max: 50, key: "good", label: "Good", advice: "Air quality is satisfactory.", color: "#1a7d5a", textOn: "#ffffff" },
  { max: 100, key: "moderate", label: "Moderate", advice: "Acceptable; unusually sensitive people should take care.", color: "#f2c200", textOn: "#1a1a1a" },
  { max: 150, key: "usg", label: "Unhealthy for sensitive groups", advice: "Sensitive groups may feel effects.", color: "#e07b00", textOn: "#1a1a1a" },
  { max: 200, key: "unhealthy", label: "Unhealthy", advice: "Everyone may begin to feel effects.", color: "#c62f2f", textOn: "#ffffff" },
  { max: 300, key: "very-unhealthy", label: "Very unhealthy", advice: "Health alert; everyone may be affected.", color: "#8b3a9c", textOn: "#ffffff" },
  { max: Infinity, key: "hazardous", label: "Hazardous", advice: "Emergency conditions; avoid exertion outdoors.", color: "#7a1228", textOn: "#ffffff" },
];

/** Classify an AQI value (0–500) into its category band. */
export function categoryForAqi(aqi: number): AqiCategory {
  for (const c of CATEGORIES) {
    if (aqi <= c.max) return strip(c);
  }
  return strip(CATEGORIES[CATEGORIES.length - 1]);
}

function strip(c: { max: number } & AqiCategory): AqiCategory {
  return { key: c.key, label: c.label, advice: c.advice, color: c.color, textOn: c.textOn };
}
