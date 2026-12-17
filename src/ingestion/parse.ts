import type { Category } from "../types";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const SUPER = /\b(super|supermercado|hiper|coto|carrefour|jumbo|disco|vea|dia|changomas|mas ?go|masonline|josimar|la anonima|anonima|makro|diarco|nini|mayorista|cooperativa|supercoop|almacor|la gallega|kilbel|cordial|el nene|basualdo|alvear|blowmax|la reina|la banderita|el tunel|granja benedetti|mercado municipal|vital|libertad|walmart|toledo|comodin)\b/;
const FUEL = /\b(ypf|shell|axion|combustible|combustibles|nafta|gnc|estacion de servicio|wico)\b/;
const FOOD = /(gastronom|restaurant|pizz|burger|mcdonald|mostaza|starbucks|rappi|pedidosya|heladeri|parrilla|sushi|cerveceri|fast food)|(resto|restos|bar|bares|cafe|cafeteria|confiteria|helado|comida|delivery|grido|freddo|havanna)/;

const CLOTHING = /(indumentaria|ropa|calzado|zapatill|moda|zara|adidas|nike|puma store|mimo|cheeky|grisino|levis|kevingston|rapsodia|cuesta blanca|dexter|stock center|tienda de ropa)/;
const PHARMA = /(farmacia|farmacity|perfumeria|optica|dr\.? ahorro|selma)/;

/** Maps free text to one of the three app categories, or null if out of scope. */
export function classify(...texts: (string | undefined)[]): Category | null {
  const t = norm(texts.filter(Boolean).join(" | "));
  if (FUEL.test(t)) return "fuel";
  if (PHARMA.test(t)) return "pharmacy";
  if (FOOD.test(t)) return "restaurants";
  if (SUPER.test(t)) return "supermarkets";
  if (CLOTHING.test(t)) return "clothing";
  return null;
}

/** First "NN%" in text -> number, null when absent (e.g. "6 cuotas sin interés"). */
export function pct(text: string): number | null {
  const m = /(\d{1,3}(?:[.,]\d+)?)\s*%/.exec(text);
  if (!m) return null;
  const n = Number(m[1].replace(",", "."));
  return n > 0 && n <= 100 ? n : null;
}

/** ARS amount like "$24.000" / "$ 100.000" -> 24000. */
export function ars(text: string): number | null {
  const m = /\$\s*([\d.]+)(?:,\d+)?/.exec(text);
  if (!m) return null;
  const n = Number(m[1].replace(/\./g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

const DAYS = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

/** Parses Spanish day phrases: "Lunes y martes", "Lunes a viernes", "Todos los días", "Viernes, sábados y domingos". Null when none found. */
export function days(text: string): number[] | null {
  const t = norm(text);
  if (/todos los dias|toda la semana|todos los dias de la semana/.test(t)) return ALL_DAYS;
  const range = new RegExp(`(${DAYS.join("|")}) a (${DAYS.join("|")})`).exec(t);
  if (range) {
    const out: number[] = [];
    let i = DAYS.indexOf(range[1]);
    const end = DAYS.indexOf(range[2]);
    for (let n = 0; n < 7; n++) { out.push(i); if (i === end) break; i = (i + 1) % 7; }
    return out;
  }
  const found = DAYS.map((d, i) => (new RegExp(`\\b${d}s?\\b`).test(t) ? i : -1)).filter((i) => i >= 0);
  return found.length ? found : null;
}

export const isoDay = (d: Date | string) => new Date(d).toISOString().slice(0, 10);
