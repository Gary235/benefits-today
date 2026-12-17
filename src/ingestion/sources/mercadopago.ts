import * as cheerio from "cheerio";
import { SkipSource, type SourceAdapter } from "../types";

const BASE = "https://www.mercadopago.com.ar/promociones/categorias/";
const CATS = ["indumentaria", "home-deco", "electro", "turismo", "cuponeras", "otros"];

/**
 * The public "Promociones por categoría" pages are static merchant-logo directories (page footer: Copyright 2019).
 * They list merchants that accept Mercado Pago but publish no percentage, cap, days or dates, so they cannot be
 * turned into Benefit records (discountPct is required). The adapter still reads them (robots-checked, 6 requests)
 * to report the live merchant count; the real promos (supermarkets, fuel) live in the logged-in app and are out of scope.
 */
export const mercadopago: SourceAdapter = {
  id: "mercadopago",
  entryUrl: BASE + "indumentaria/",
  async run({ http }) {
    const counts: string[] = [];
    let total = 0, withDiscount = 0;
    for (const c of CATS) {
      const html = await http.get(`${BASE}${c}`);
      const $ = cheerio.load(html);
      const n = $(".category__logo").length;
      total += n; counts.push(`${c}:${n}`);
      if (/\d\s*%\s*(de\s*)?(descuento|off|reintegro|ahorro)/i.test($("body").text())) withDiscount++;
    }
    throw new SkipSource(`Directory only: ${total} merchants (${counts.join(", ")}); no discount/cap/date data on ${CATS.length - withDiscount}/${CATS.length} pages, so 0 benefits. /promociones hub redirects to promociones.mercadopago.com.ar, which does not resolve in DNS.`);
  },
};
