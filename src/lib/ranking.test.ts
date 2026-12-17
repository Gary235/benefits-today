import { describe, expect, it } from "vitest";
import { rank, valueOf } from "./ranking";
import { SEED_BENEFITS } from "../data/seed";

const thursday = new Date("2026-12-17T12:00:00");

describe("ranking", () => {
  it("applies the refund cap", () => {
    const b = SEED_BENEFITS.find((x) => x.id === "prov-carrefour")!;
    expect(valueOf(b, 100000).value).toBe(6000);
    expect(valueOf(b, 10000).value).toBe(2000);
  });
  it("respects minimum purchase", () => {
    const b = SEED_BENEFITS.find((x) => x.id === "galicia-jumbo")!;
    expect(valueOf(b, 10000).value).toBe(0);
  });
  it("only returns benefits for owned instruments, sorted by value", () => {
    const r = rank(SEED_BENEFITS, { owned: new Set(["mp-wallet", "modo-wallet"]), basket: 50000, date: thursday });
    expect(r.length).toBeGreaterThan(0);
    for (const x of r) expect(x.benefit.requires.some((q) => ["mp-wallet", "modo-wallet"].includes(q))).toBe(true);
    for (let i = 1; i < r.length; i++) expect(r[i - 1].value).toBeGreaterThanOrEqual(r[i].value);
  });
});
