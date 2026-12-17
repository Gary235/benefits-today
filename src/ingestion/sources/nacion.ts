import type { SourceAdapter, Draft } from "../types";
import { ars, classify, days, isoDay } from "../parse";

const BASE = "https://semananacion.com.ar/buscador?categoria=";
const CATS: { slug: string; fallback: "supermarkets" | "restaurants" }[] = [
  { slug: "supermercados", fallback: "supermarkets" },
  { slug: "gastronomia", fallback: "restaurants" },
];

interface Promo {
  _id: string; name: string; promotionTitle?: string; startDate: string; endDate: string;
  brands: { title?: string; url?: string }[];
  incentive?: { custom?: { value?: string }; discount?: { value?: number; cashbackFrequency?: string; cashbackLimit?: number | null } };
}
/** Source text sometimes embeds raw HTML/CSS; keep plain sentences only. */
const clean = (t: string) => t.replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
const FREQ: Record<string, string> = { weekly: "por semana", monthly: "por mes", daily: "por día" };

/** Reads the promos the public Semana Nación search page loads for each category (page-driven, no direct API calls). */
export const nacion: SourceAdapter = {
  id: "nacion",
  entryUrl: "https://semananacion.com.ar/semananacion",
  async run({ browser, now }) {
    const out: Draft[] = [];
    for (const c of CATS) {
      const url = BASE + c.slug;
      const promos = new Map<string, Promo>();
      const page = await browser.open(url, {
        scrolls: 4,
        onJson: (u, body) => {
          if (!u.includes("/api/brands/with-promotions")) return;
          for (const p of (body as { promotionsData?: Promo[] }).promotionsData ?? []) promos.set(p._id, p);
        },
      });
      await page.close();
      for (const p of promos.values()) {
        const disc = p.incentive?.discount;
        const brand = p.brands[0];
        if (!disc?.value || !brand?.title) continue;
        const text = `${p.promotionTitle ?? ""} ${p.name}`;
        const custom = clean(p.incentive?.custom?.value ?? "");
        const min = ars(custom);
        out.push({
          id: `nacion-${p._id}`, source: "nacion", category: classify(brand.title, p.name) ?? c.fallback, merchant: brand.title.trim(),
          title: `${disc.value}% con Banco Nación${p.promotionTitle ? ` (${p.promotionTitle.trim()})` : ""}`,
          discountPct: disc.value, refundCap: disc.cashbackLimit ?? null, capKnown: disc.cashbackLimit != null,
          capPeriod: disc.cashbackFrequency ? FREQ[disc.cashbackFrequency] : undefined,
          minPurchase: min ?? undefined,
          conditions: ["Pago con tarjeta/QR Banco Nación según la promo", ...(custom ? [custom] : [])],
          daysValid: days(text) ?? [0, 1, 2, 3, 4, 5, 6],
          validFrom: isoDay(p.startDate), validTo: isoDay(p.endDate),
          requires: ["nacion-debit"], url: brand.url ?? "https://semananacion.com.ar/semananacion", sourceUrl: url, method: "browser-render",
        });
      }
    }
    void now;
    return out;
  },
};
