import type { SourceAdapter, Draft } from "../types";
import { ars, classify, days, isoDay, pct } from "../parse";

const BFF = "https://loyalty.bff.bancogalicia.com.ar/api/portal/personalizacion/v1";
const PAGE = "https://www.galicia.ar/personas/buscador-de-promociones";
// Public category ids used by the page's own filters (maestro/filtros): 8 = Supermercados, 1 = Gastronomía.
const CATS: { id: number; slug: string; pages: number }[] = [
  { id: 8, slug: "supermercados", pages: 1 },
  { id: 1, slug: "gastronom%C3%ADa", pages: 2 },
  { id: 7, slug: "indumentaria", pages: 1 },
];

interface Raw { id: number; promocion: string; titulo: string; subtitulo: string; leyendaDiasAplicacion?: string; mediosDePago?: string[]; fechaHasta?: string; adicional?: string | null }

export const galicia: SourceAdapter = {
  id: "galicia",
  entryUrl: PAGE,
  async run({ http, now }) {
    const out: Draft[] = [];
    for (const c of CATS) {
      for (let page = 1; page <= c.pages; page++) {
        const url = `${BFF}/promociones/catalogo?criterioDeOrden=Cuotas&idCategoria=${c.id}&page=${page}&pageSize=100`;
        const res = await http.getJson<{ data: { list: Raw[] } }>(url);
        for (const p of res.data.list) {
          const d = pct(p.promocion);
          if (!d || /exterior/i.test(p.promocion)) continue; // installments-only or foreign-purchase promos
          const cat = classify(p.titulo, p.subtitulo) ?? (c.id === 8 ? "supermarkets" : c.id === 7 ? "clothing" : "restaurants");
          const cards = p.mediosDePago ?? [];
          const requires = [
            cards.some((x) => /visa/i.test(x)) ? "galicia-visa" : null,
            cards.some((x) => /master/i.test(x)) ? "galicia-mc" : null,
          ].filter((x): x is string => !!x);
          if (!requires.length) continue; // Amex-only etc.: no matching instrument in the catalog
          out.push({
            id: `galicia-${p.id}`, source: "galicia", category: cat, merchant: p.titulo.trim(), title: p.promocion.trim(),
            discountPct: d, refundCap: null, capKnown: false, minPurchase: undefined,
            conditions: [`Medios: ${[...new Set(cards.map((x) => (/visa/i.test(x) ? "Visa" : /master/i.test(x) ? "Mastercard" : "")).filter(Boolean))].join(", ")}`, ...(p.adicional ? [p.adicional] : [])],
            daysValid: days(p.leyendaDiasAplicacion ?? "") ?? [0, 1, 2, 3, 4, 5, 6],
            validFrom: isoDay(now), validTo: p.fechaHasta ? isoDay(p.fechaHasta) : isoDay(new Date(now.getTime() + 30 * 864e5)),
            requires, url: `${PAGE}?path=filtro/${c.id}%7c${c.slug}`, sourceUrl: url, method: "json-api",
          });
        }
      }
    }
    void ars;
    return out;
  },
};
