import type { SourceAdapter, Draft } from "../types";
import { classify, days, pct } from "../parse";

const SLOTS = ["web-modo-hub-carrousel_principal", "web-modo-hub-destacadas", "web-modo-hub-supermercados", "web-modo-hub-exclusivas-online", "web-modo-hub-promos-financiacion", "web-modo-hub-mas-promos"];
const URL = `https://www.modo.com.ar/promos/api/rewards/v2/slots?ids=${SLOTS.join(",")}&limit=15&page=1&source=web_modo&origin=WEB_MODO&slot_info=true`;

interface Card {
  card: { benefit?: string; validity_place?: string };
  benefit: { id: string; name: string; type: string; status: string;
    publication?: { slug: string };
    conditions?: { schedule?: { start_date?: string; stop_date?: string; days_of_week?: string[] }; payment_flow?: { flows?: string[] } } };
}
const DOW = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

export const modo: SourceAdapter = {
  id: "modo",
  entryUrl: "https://www.modo.com.ar/promos",
  async run({ http, now }) {
    const res = await http.getJson<{ slots: { cards: Card[] }[] }>(URL);
    const seen = new Set<string>();
    const out: Draft[] = [];
    for (const s of res.slots) for (const c of s.cards) {
      const b = c.benefit;
      if (seen.has(b.id) || b.status !== "active") continue;
      seen.add(b.id);
      const d = pct(c.card.benefit ?? b.name);
      const cat = classify(c.card.validity_place, b.name);
      const sch = b.conditions?.schedule;
      if (!d || !cat || !sch?.start_date || !sch?.stop_date || !b.publication?.slug) continue;
      const dv = sch.days_of_week?.length ? sch.days_of_week.map((x) => DOW.indexOf(x)).filter((i) => i >= 0) : days(b.name);
      const flows = b.conditions?.payment_flow?.flows ?? [];
      out.push({
        id: `modo-${b.id.slice(0, 8)}`, source: "modo", category: cat, merchant: (c.card.validity_place ?? b.name).trim(), title: b.name,
        discountPct: d, refundCap: null, capKnown: false,
        conditions: [`Pago con MODO (${flows.map((f) => f.replace("instore_nfc", "NFC").replace("instore", "en local")).join(", ") || "ver condiciones"})`, "Banco/tarjeta habilitada según la promo"],
        daysValid: dv && dv.length ? dv : [0, 1, 2, 3, 4, 5, 6],
        validFrom: sch.start_date, validTo: sch.stop_date,
        requires: ["modo-wallet"], url: `https://www.modo.com.ar/promos/${b.publication.slug}`, sourceUrl: URL, method: "json-api",
      });
    }
    void now;
    return out;
  },
};
