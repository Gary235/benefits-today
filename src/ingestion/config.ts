import { readFileSync, writeFileSync } from "node:fs";
import type { SourceId, TermsStatus } from "../types";

export const CONFIG_PATH = "src/ingestion/sources.config.json";

export interface SourceConfig {
  id: SourceId;
  /** Owner's compliance call: terms-restrict = ToS restricts copying/automation, unknown = no terms found/read, ok = permitted. */
  termsStatus: TermsStatus;
  /** Disabled sources are skipped by ingestion and their data is stripped from benefits.json. */
  enabled: boolean;
  /** Where the status comes from; see LEGAL-REVIEW.md. */
  note: string;
}

export const loadConfig = (): SourceConfig[] => JSON.parse(readFileSync(CONFIG_PATH, "utf8")).sources;
export const saveConfig = (sources: SourceConfig[]) =>
  writeFileSync(CONFIG_PATH, JSON.stringify({ sources }, null, 2) + "\n");
