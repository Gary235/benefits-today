import { describe, expect, it } from "vitest";
import { chainOf, distanceKm } from "./chains";

describe("map helpers", () => {
  it("matches chain promos to mapped chains", () => {
    expect(chainOf({ merchant: "Supermercados Dia", title: "20%" })).toBe("dia");
    expect(chainOf({ merchant: "YPF", title: "" })).toBe("ypf");
    expect(chainOf({ merchant: "Jumbo", title: "20% en Jumbo" })).toBeNull();
  });
  it("computes haversine distance", () => {
    const km = distanceKm({ lat: -34.6037, lon: -58.3816 }, { lat: -34.5889, lon: -58.4306 });
    expect(km).toBeGreaterThan(4); expect(km).toBeLessThan(5.5);
  });
});
