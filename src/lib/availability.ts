import type { Instrument } from "../types";
import type { Dataset } from "./data";

export const MAX_AGE_HOURS = 24;
export interface Availability { ok: boolean; reason?: string }

/** Source-level availability from the ingestion status written to benefits.json. */
export function sourceAvailability(data: Dataset | null, now: Date, maxAgeHours = MAX_AGE_HOURS): Map<string, Availability> {
  const m = new Map<string, Availability>();
  if (!data || data.isSeed) return m; // seed/example data: nothing to judge, everything stays selectable
  const stale = data.generatedAt ? (now.getTime() - new Date(data.generatedAt).getTime()) / 36e5 > maxAgeHours : true;
  for (const s of data.sources) {
    const withData = data.benefits.filter((b) => b.source === s.id).length;
    let reason: string | undefined;
    if (!s.enabled || s.status === "disabled") reason = "Sin datos: fuente desactivada";
    else if (s.status === "skipped") reason = "Sin datos: fuente no disponible (bloqueada o caída)";
    else if (s.status === "failed") reason = "Sin datos: error al leer la fuente";
    else if (s.status !== "ok" || s.count === 0 || withData === 0) reason = "Sin datos: la fuente no devolvió promos";
    else if (stale) reason = `Sin datos: más de ${maxAgeHours} h de antigüedad`;
    m.set(s.id, reason ? { ok: false, reason } : { ok: true });
  }
  return m;
}

/** Instrument-level: its issuer must be available AND at least one benefit must require this instrument. */
export function instrumentAvailability(inst: Instrument, data: Dataset | null, src: Map<string, Availability>): Availability {
  if (!data || data.isSeed) return { ok: true };
  const s = src.get(inst.source);
  if (!s) return { ok: false, reason: "Sin datos: fuente no disponible" };
  if (!s.ok) return s;
  if (!data.benefits.some((b) => b.requires.includes(inst.id))) return { ok: false, reason: "Sin datos: ninguna promo cargada para esta tarjeta" };
  return { ok: true };
}
