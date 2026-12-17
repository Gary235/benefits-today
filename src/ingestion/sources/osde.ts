import type { Draft, SourceAdapter } from "../types";
import type { Category } from "../../types";
import { ars, isoDay, pct } from "../parse";

const URL = "https://www.osde.com.ar/masosde/resultados";

interface Raw {
  id: number; title: string; subtitle?: string; detail?: string; legal?: string; startDate?: string; endDate?: string; isDigital?: boolean; exclusivoPMI?: boolean;
  shop?: { id: number; name: string; site?: string; category?: { id: number; name: string } };
  subCategory?: { name: string };
}

const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function category(r: Raw): Category {
  const cat = r.shop?.category?.name ?? "", sub = r.subCategory?.name ?? "";
  const text = `${r.shop?.name} ${r.detail} ${r.legal}`.toLowerCase();
  if (cat === "Alimentación saludable") return "restaurants";
  if (sub === "Ropa y zapatos") return "clothing";
  if (sub === "Perfumerías" || /farmacia/.test(text)) return "pharmacy";
  return "other";
}

/** Extracts every JSON object {"id":N,"title":...,"shop":...} from the Next.js flight payload embedded in the page. */
export function parseFlight(html: string): Raw[] {
  const chunks = [...html.matchAll(/self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g)].map((m) => JSON.parse(`"${m[1]}"`) as string);
  const txt = chunks.join("");
  const out = new Map<number, Raw>();
  for (const m of txt.matchAll(/\{"id":(\d+),"title":"/g)) {
    const start = m.index!;
    let depth = 0, inStr = false, esc = false, end = -1;
    for (let i = start; i < txt.length; i++) { // balanced-brace scan, string aware
      const c = txt[i];
      if (inStr) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inStr = false; continue; }
      if (c === '"') inStr = true; else if (c === "{") depth++; else if (c === "}" && --depth === 0) { end = i + 1; break; }
    }
    if (end < 0) continue;
    try {
      const o = JSON.parse(txt.slice(start, end)) as Raw;
      if (o.shop && o.title) out.set(o.id, o);
    } catch { /* not a benefit object */ }
  }
  return [...out.values()];
}

/**
 * "Más OSDE" member benefits. The public results page is server-rendered by Next.js and embeds the complete catalogue
 * (all categories, dates, legal text) in its flight payload, so one plain GET is enough: no browser and no extra API calls.
 */
export const osde: SourceAdapter = {
  id: "osde",
  entryUrl: "https://www.osde.com.ar/masosde",
  async run({ http, now }) {
    const raws = parseFlight(await http.get(URL));
    const out: Draft[] = [];
    for (const r of raws) {
      const d = pct(r.title);
      if (!d || d > 50 || !r.shop || !r.endDate) continue; // 2x1 / plan upgrades have no % saving; >50% are subscription offers
      if (/suscripci[oó]n|\bplan\b/i.test(r.detail ?? "")) continue; // discounts on a subscription fee are not purchase discounts
      const cat = category(r);
      const cap = /tope[^$]{0,60}\$\s*[\d.]+/i.exec(r.legal ?? "");
      const capV = cap ? ars(cap[0].slice(cap[0].indexOf("$"))) : null;
      const catId = r.shop.category?.id ?? 0;
      const url = `https://www.osde.com.ar/masosde/categoria/${slug(r.shop.category?.name ?? "beneficios")}-${catId}/comercio/${slug(r.shop.name)}-${r.shop.id}/beneficio/beneficio-${slug(`${r.title} ${r.subtitle ?? ""}`)}-${r.id}`;
      out.push({
        id: `osde-${r.id}`, source: "osde", category: cat, merchant: r.shop.name.trim(),
        title: `${d}% ${(r.subtitle ?? "de descuento").trim().replace(/^\.$/, "de descuento")}`,
        discountPct: d, refundCap: capV, capKnown: capV !== null,
        capPeriod: undefined,
        conditions: [
          "Presentar credencial digital OSDE / cupón de la app Más OSDE",
          ...(r.detail ? [r.detail.replace(/\s+/g, " ").trim().slice(0, 160)] : []),
          ...(r.isDigital ? ["Compra online"] : []),
          ...(r.exclusivoPMI ? ["Exclusivo plan PMI"] : []),
        ],
        daysValid: [0, 1, 2, 3, 4, 5, 6],
        validFrom: r.startDate ? isoDay(r.startDate) : isoDay(now), validTo: isoDay(r.endDate),
        requires: ["osde-member"], url, sourceUrl: URL, method: "html",
      });
    }
    return out;
  },
};
