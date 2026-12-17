import type { Benefit, RankedBenefit } from "../types";

export const DEFAULT_BASKET = 50000;

export function isActiveOn(b: Benefit, date: Date): boolean {
  const iso = date.toISOString().slice(0, 10);
  return b.daysValid.includes(date.getDay()) && iso >= b.validFrom && iso <= b.validTo;
}

/** Hours since the data was fetched. */
export function ageHours(b: Benefit, now: Date): number {
  return (now.getTime() - new Date(b.fetchedAt).getTime()) / 36e5;
}

/**
 * Real value in ARS for a purchase of `basket`:
 * - below minPurchase the promo does not apply (value 0)
 * - otherwise min(basket * pct, cap)
 */
export function valueOf(b: Benefit, basket: number): RankedBenefit {
  const notes: string[] = [];
  if (b.minPurchase && basket < b.minPurchase) {
    return { benefit: b, value: 0, effectiveRate: 0, capped: false, notes: [`Requiere compra mínima de $${b.minPurchase.toLocaleString("es-AR")}`] };
  }
  const raw = (basket * b.discountPct) / 100;
  const capped = b.refundCap !== null && raw > b.refundCap;
  const value = capped ? (b.refundCap as number) : raw;
  if (capped) notes.push(`Tope de $${(b.refundCap as number).toLocaleString("es-AR")} ${b.capPeriod ?? ""}`.trim());
  if (b.capKnown === false) notes.push("Tope no informado en el listado");
  return { benefit: b, value: Math.round(value), effectiveRate: value / basket, capped, notes };
}

/** Sort key: promos whose cap is not published are discounted (x0.6) so unverifiable maximums do not outrank known ones. */
const score = (r: RankedBenefit) => (r.benefit.capKnown === false ? r.value * 0.6 : r.value);

export interface RankOptions {
  owned: Set<string>;
  basket: number;
  date: Date;
  category?: Benefit["category"] | "all";
}

/** Benefits usable today with the user's instruments, best real value first. */
export function rank(benefits: Benefit[], { owned, basket, date, category = "all" }: RankOptions): RankedBenefit[] {
  return benefits
    .filter((b) => category === "all" || b.category === category)
    .filter((b) => isActiveOn(b, date))
    .filter((b) => b.requires.some((r) => owned.has(r)))
    .map((b) => valueOf(b, basket))
    .filter((r) => r.value > 0)
    .sort((a, b) => score(b) - score(a) || b.effectiveRate - a.effectiveRate);
}
