import type { Benefit, SourceId } from "../types";
import type { Http } from "./http";
import type { Browser } from "./browser";

export interface Ctx {
  http: Http;
  browser: Browser;
  now: Date;
}

/** Thrown by an adapter when the source cannot be read politely (block, login wall, outage). */
export class SkipSource extends Error {}

export interface SourceAdapter {
  id: SourceId;
  /** Public page the data is read from (shown in reports). */
  entryUrl: string;
  /** Returns un-validated benefits; the runner validates with zod. */
  run(ctx: Ctx): Promise<Draft[]>;
}

export type Draft = Omit<Benefit, "provenance" | "fetchedAt"> & { sourceUrl: string; method: Benefit["provenance"]["method"] };

export interface IngestionResult {
  source: SourceId;
  status: "ok" | "skipped" | "failed" | "disabled";
  count: number;
  rejected: number;
  requests: number;
  detail?: string;
  durationMs: number;
}
