import { SEED_BENEFITS } from "../data/seed";
import type { Benefit } from "../types";

export interface SourceStatus { id: string; status: string; count: number; termsStatus: string; enabled: boolean; detail?: string }
export interface Dataset {
  benefits: Benefit[];
  /** ISO time the data was generated; null for the bundled seed. */
  generatedAt: string | null;
  sources: SourceStatus[];
  isSeed: boolean;
}

const SEED: Dataset = { benefits: SEED_BENEFITS, generatedAt: null, sources: [], isSeed: true };

/** Loads public/benefits.json (written by `npm run ingest`); falls back to the illustrative seed. */
export async function loadDataset(): Promise<Dataset> {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}benefits.json`, { cache: "no-cache" });
    if (!res.ok) return SEED;
    const j = (await res.json()) as { generatedAt?: string; sources?: SourceStatus[]; benefits?: Benefit[] };
    if (!Array.isArray(j.benefits) || j.benefits.length === 0 || !j.generatedAt) return SEED;
    return { benefits: j.benefits, generatedAt: j.generatedAt, sources: j.sources ?? [], isSeed: false };
  } catch {
    return SEED;
  }
}

export function formatAge(iso: string | null, now: Date): string {
  if (!iso) return "EJEMPLO";
  const h = (now.getTime() - new Date(iso).getTime()) / 36e5;
  if (h < 1) return `${Math.max(1, Math.round(h * 60))} MIN`;
  if (h < 48) return `${Math.round(h)} H`;
  return `${Math.round(h / 24)} D`;
}
export const ageHoursOf = (iso: string | null, now: Date) => (iso ? (now.getTime() - new Date(iso).getTime()) / 36e5 : Infinity);
