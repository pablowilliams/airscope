import { describe, it, expect } from "vitest";
import { categoryForAqi } from "../src/metrics/category";

describe("categoryForAqi", () => {
  it("maps each AQI band to the right category", () => {
    expect(categoryForAqi(0).key).toBe("good");
    expect(categoryForAqi(50).key).toBe("good");
    expect(categoryForAqi(75).key).toBe("moderate");
    expect(categoryForAqi(125).key).toBe("usg");
    expect(categoryForAqi(175).key).toBe("unhealthy");
    expect(categoryForAqi(250).key).toBe("very-unhealthy");
    expect(categoryForAqi(450).key).toBe("hazardous");
  });

  it("always provides a text label and a paired chip/text colour", () => {
    for (const aqi of [10, 80, 130, 180, 260, 400]) {
      const c = categoryForAqi(aqi);
      expect(c.label.length).toBeGreaterThan(0);
      expect(c.color).toMatch(/^#[0-9a-f]{6}$/i);
      expect(c.textOn).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
});
