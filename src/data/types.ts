/** A monitored city. */
export interface City {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
}

/** Raw pollutant concentrations (µg/m³) for one city at one time. */
export interface Concentrations {
  pm25: number | null;
  pm10: number | null;
}

/** A city's computed air-quality result. */
export interface CityAir {
  city: City;
  pm25: number | null;
  pm10: number | null;
  /** US EPA AQI (0–500), or null if no pollutant data. */
  aqi: number | null;
  /** Which pollutant drove the AQI ("pm2.5" | "pm10"), or null. */
  dominant: string | null;
  /** Observation time, epoch ms, or null. */
  time: number | null;
}
