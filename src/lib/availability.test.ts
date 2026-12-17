import { describe, expect, it } from "vitest";
import { instrumentAvailability, sourceAvailability } from "./availability";
import type { Dataset } from "./data";
import type { Benefit } from "../types";

const now = new Date("2026-12-17T12:00:00Z");
const b = (source: string, requires: string[]) => ({ id: source + requires[0], source, requires } as unknown as Benefit);
const mk = (over: Partial<Dataset> = {}): Dataset => ({
  isSeed: false, generatedAt: "2026-12-17T10:00:00Z",
  sources: [
    { id: "galicia", status: "ok", count: 2, termsStatus: "x", enabled: true },
    { id: "bbva", status: "skipped", count: 0, termsStatus: "x", enabled: true },
    { id: "deel", status: "disabled", count: 0, termsStatus: "x", enabled: false },
    { id: "osde", status: "ok", count: 0, termsStatus: "x", enabled: true },
    { id: "nacion", status: "failed", count: 0, termsStatus: "x", enabled: true },
  ],
  benefits: [b("galicia", ["galicia-visa"]), b("galicia", ["galicia-visa"])],
  ...over,
});
const inst = (id: string, source: string) => ({ id, label: id, source, type: "credit" } as never);

describe("availability", () => {
  it("flags skipped, disabled, failed and empty sources with a reason", () => {
    const m = sourceAvailability(mk(), now);
    expect(m.get("galicia")).toEqual({ ok: true });
    expect(m.get("bbva")?.reason).toMatch(/no disponible/);
    expect(m.get("deel")?.reason).toMatch(/desactivada/);
    expect(m.get("nacion")?.reason).toMatch(/error/);
    expect(m.get("osde")?.reason).toMatch(/no devolvió/);
  });
  it("flags stale data", () => {
    const m = sourceAvailability(mk({ generatedAt: "2026-12-15T10:00:00Z" }), now);
    expect(m.get("galicia")?.ok).toBe(false);
    expect(m.get("galicia")?.reason).toMatch(/24 h/);
  });
  it("greys instruments without any benefit even if the issuer is fine", () => {
    const d = mk(); const m = sourceAvailability(d, now);
    expect(instrumentAvailability(inst("galicia-visa", "galicia"), d, m).ok).toBe(true);
    expect(instrumentAvailability(inst("galicia-debit", "galicia"), d, m).ok).toBe(false);
    expect(instrumentAvailability(inst("bbva-visa", "bbva"), d, m).reason).toMatch(/no disponible/);
  });
  it("keeps everything selectable for the example seed data", () => {
    const d = mk({ isSeed: true });
    expect(instrumentAvailability(inst("x", "bbva"), d, sourceAvailability(d, now)).ok).toBe(true);
  });
});
