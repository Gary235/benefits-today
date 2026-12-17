import type { Benefit } from "../types";

export const CHAIN_MATCH: Record<string, RegExp> = {
  carrefour: /carrefour/i,
  coto: /\bcoto\b/i,
  dia: /\bd[ií]a\b/i,
  ypf: /\bypf\b/i,
  shell: /\bshell\b/i,
  axion: /\baxion\b/i,
};

/** Which mapped chain (if any) a benefit applies to. Chain-wide promos only: branch-level rules are not in the sources. */
export function chainOf(b: Pick<Benefit, "merchant" | "title">): string | null {
  const t = `${b.merchant} ${b.title}`;
  return Object.keys(CHAIN_MATCH).find((k) => CHAIN_MATCH[k].test(t)) ?? null;
}

export interface Store { id: string; chain: string; category: string; name: string; lat: number; lon: number; addr?: string }
export interface StoresFile { generatedAt: string; attribution: string; chains: { id: string; label: string }[]; stores: Store[] }

export function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const BARRIOS: { name: string; lat: number; lon: number }[] = [
  { name: "Microcentro", lat: -34.6037, lon: -58.3816 }, { name: "Palermo", lat: -34.5889, lon: -58.4306 }, { name: "Recoleta", lat: -34.5875, lon: -58.3974 },
  { name: "Belgrano", lat: -34.5627, lon: -58.4583 }, { name: "Caballito", lat: -34.6186, lon: -58.4419 }, { name: "Almagro", lat: -34.6097, lon: -58.4206 },
  { name: "San Telmo", lat: -34.6217, lon: -58.3719 }, { name: "Villa Urquiza", lat: -34.5736, lon: -58.4864 }, { name: "Flores", lat: -34.6286, lon: -58.4631 },
  { name: "Núñez", lat: -34.5436, lon: -58.4636 }, { name: "Villa Crespo", lat: -34.5989, lon: -58.4381 }, { name: "Barracas", lat: -34.6436, lon: -58.3786 },
];
