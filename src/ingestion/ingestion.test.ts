import { describe, expect, it } from "vitest";
import { classify, days, pct, ars } from "./parse";
import { isAllowed, parseRobots } from "./robots";
import { BenefitSchema } from "./schema";

describe("parse", () => {
  it("parses spanish day phrases", () => {
    expect(days("Todos los días")).toHaveLength(7);
    expect(days("Lunes a viernes")).toEqual([1, 2, 3, 4, 5]);
    expect(days("Viernes, sábados y domingos")).toEqual([0, 5, 6]);
    expect(days("Martes y jueves")).toEqual([2, 4]);
    expect(days("sin dias")).toBeNull();
  });
  it("parses pct and pesos", () => {
    expect(pct("25% de ahorro")).toBe(25);
    expect(pct("Hasta 18 cuotas sin interés")).toBeNull();
    expect(ars("Mínimo de compra: $24.000")).toBe(24000);
  });
  it("classifies merchants and ignores out-of-scope text", () => {
    expect(classify("Coto")).toBe("supermarkets");
    expect(classify("YPF")).toBe("fuel");
    expect(classify("Starbucks")).toBe("restaurants");
    expect(classify("comerciosdebarrio")).toBeNull();
    expect(classify("Zara")).toBe("clothing");
    expect(classify("Farmacity")).toBe("pharmacy");
    expect(classify("Cinemark")).toBeNull();
  });
});

describe("robots", () => {
  const rules = parseRobots("User-agent: *\nDisallow: /promociones/*/*/*/*\nDisallow: /api/\nAllow: /api/public", "BenefitsAggregatorBot");
  it("honours wildcard and longest-match rules", () => {
    expect(isAllowed(rules, "/promociones/a")).toBe(true);
    expect(isAllowed(rules, "/promociones/a/b/c/d")).toBe(false);
    expect(isAllowed(rules, "/api/x")).toBe(false);
    expect(isAllowed(rules, "/api/public")).toBe(true);
  });
});

describe("schema", () => {
  const ok = { id: "x-1", source: "galicia", category: "fuel", merchant: "YPF", title: "t", discountPct: 20, refundCap: null, conditions: [], daysValid: [1], validFrom: "2026-12-01", validTo: "2026-12-31", requires: ["galicia-visa"], fetchedAt: "2026-12-17T10:00:00.000Z", url: "https://x.com/a", provenance: { sourceUrl: "https://x.com/a", method: "json-api", termsStatus: "unknown" } };
  it("accepts valid and rejects bad records", () => {
    expect(BenefitSchema.safeParse(ok).success).toBe(true);
    expect(BenefitSchema.safeParse({ ...ok, discountPct: 0 }).success).toBe(false);
    expect(BenefitSchema.safeParse({ ...ok, provenance: undefined }).success).toBe(false);
    expect(BenefitSchema.safeParse({ ...ok, validFrom: "2027-01-01" }).success).toBe(false);
  });
});
