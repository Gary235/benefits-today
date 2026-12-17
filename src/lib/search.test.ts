import { describe, expect, it } from "vitest";
import { matchesQuery } from "./search";
import type { Benefit } from "../types";

const b = (o: Partial<Benefit>) => ({ id: "1", source: "galicia", category: "supermarkets", merchant: "Coto", title: "20% de ahorro", discountPct: 20, refundCap: null, conditions: ["Pago con QR"], daysValid: [1], validFrom: "", validTo: "", requires: [], fetchedAt: "", provenance: {}, ...o } as Benefit);
const q = (text: string, category: "all" | "fuel" | "supermarkets" = "all", minPct = 0) => ({ text, category, minPct });

describe("benefit search", () => {
  it("matches merchant, source and condition text", () => {
    expect(matchesQuery(b({}), q("coto"))).toBe(true);
    expect(matchesQuery(b({}), q("galicia"))).toBe(true);
    expect(matchesQuery(b({}), q("qr"))).toBe(true);
    expect(matchesQuery(b({}), q("jumbo"))).toBe(false);
  });
  it("understands category words and exact percentages", () => {
    expect(matchesQuery(b({}), q("supermercado 20%"))).toBe(true);
    expect(matchesQuery(b({}), q("supermercado 25%"))).toBe(false);
    expect(matchesQuery(b({ category: "fuel", merchant: "YPF" }), q("nafta"))).toBe(true);
    expect(matchesQuery(b({}), q("nafta"))).toBe(false);
  });
  it("ignores accents and applies filters", () => {
    expect(matchesQuery(b({ title: "Reintegro del 20%" }), q("reintégro"))).toBe(true);
    expect(matchesQuery(b({}), q("", "fuel"))).toBe(false);
    expect(matchesQuery(b({}), q("", "all", 25))).toBe(false);
  });
});
