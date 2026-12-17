import type { Benefit, Category } from "../types";
import { sourceName } from "../data/catalog";

export const CATEGORY_LABEL: Record<Category, string> = {
  supermarkets: "Supermercados", fuel: "Nafta y combustible", restaurants: "Comida y restaurantes", clothing: "Ropa e indumentaria", pharmacy: "Farmacia y perfumería", other: "Otros rubros",
};

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Words users type that mean a category (matched on normalised text). */
const SYNONYMS: Record<Category, string[]> = {
  supermarkets: ["supermercado", "supermercados", "super", "hipermercado", "almacen"],
  fuel: ["nafta", "combustible", "combustibles", "estacion", "gnc", "carga"],
  restaurants: ["comida", "restaurante", "restaurantes", "gastronomia", "resto", "bar", "cafe", "delivery"],
  clothing: ["ropa", "indumentaria", "calzado", "moda", "zapatillas"],
  pharmacy: ["farmacia", "farmacias", "perfumeria", "salud"],
  other: ["otros", "otro"],
};

export interface Query { text: string; category: Category | "all"; minPct: number }

/** Free-text + filters. Tokens are ANDed; "20%" means exactly that discount; category words match the category. */
export function matchesQuery(b: Benefit, q: Query, chainLabel?: string): boolean {
  if (q.category !== "all" && b.category !== q.category) return false;
  if (b.discountPct < q.minPct) return false;
  const tokens = norm(q.text).split(/\s+/).filter(Boolean);
  if (!tokens.length) return true;
  const hay = norm([b.merchant, b.title, b.conditions.join(" "), sourceName(b.source), chainLabel ?? "", CATEGORY_LABEL[b.category]].join(" | "));
  return tokens.every((t) => {
    const pct = /^(\d{1,3})%$/.exec(t);
    if (pct) return b.discountPct === Number(pct[1]);
    if (SYNONYMS[b.category].includes(t)) return true;
    return hay.includes(t);
  });
}
