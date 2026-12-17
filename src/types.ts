export type Category = "supermarkets" | "fuel" | "restaurants" | "clothing" | "pharmacy" | "other";

export type SourceId =
  | "galicia" | "santander" | "bbva" | "nacion" | "provincia"
  | "mercadopago" | "modo" | "naranjax" | "osde" | "deel";

export interface Source {
  id: SourceId;
  name: string;
  kind: "bank" | "wallet" | "health" | "work";
}

/** Something the user can own: a card or a membership. */
export interface Instrument {
  id: string;
  label: string;
  source: SourceId;
  type: "credit" | "debit" | "wallet" | "membership";
}

export interface Benefit {
  id: string;
  source: SourceId;
  category: Category;
  merchant: string;
  title: string;
  /** Discount percentage, 0-100. */
  discountPct: number;
  /** Max refund/discount per period in ARS, null = uncapped. */
  refundCap: number | null;
  /** Cap period description, e.g. "por semana". */
  capPeriod?: string;
  /** Minimum purchase in ARS to unlock the promo. */
  minPurchase?: number;
  /** Human-readable conditions. */
  conditions: string[];
  /** Weekdays valid, 0 = Sunday ... 6 = Saturday. */
  daysValid: number[];
  validFrom: string; // ISO date
  validTo: string; // ISO date
  /** User needs ANY ONE of these instrument ids. */
  requires: string[];
  /** ISO timestamp of when this data was last scraped. */
  fetchedAt: string;
  /** Official page where this promo is published (always link users here). */
  url?: string;
  /** False when the source listing does not state a cap (value may be overstated). */
  capKnown?: boolean;
  /** Where this record came from, so each source can be audited or stripped. */
  provenance: Provenance;
}

export type TermsStatus = "terms-restrict" | "unknown" | "ok";

export interface Provenance {
  /** URL of the public page/endpoint the record was read from. */
  sourceUrl: string;
  method: "html" | "json-api" | "browser-render" | "seed";
  termsStatus: TermsStatus | "seed";
}

export interface RankedBenefit {
  benefit: Benefit;
  /** ARS saved on the reference basket. */
  value: number;
  /** value / basket, 0-1. */
  effectiveRate: number;
  capped: boolean;
  /** Reasons the value was reduced or the promo is partial. */
  notes: string[];
}
