import * as cheerio from "cheerio";
import type { SourceAdapter, Draft } from "../types";
import { classify, days, isoDay, pct } from "../parse";

const NAMES: Record<string, string> = {
  dia: "Día", nini: "Mayorista Nini", josimar: "Josimar", laanonima: "La Anónima", carrefour: "Carrefour", changomas: "Changomás",
  "1317gastronomia": "Gastronomía adherida", especialgastronomia: "Gastronomía adherida", supermercadocoto: "Coto", supercoop: "Supercoop", cooperativaobrera: "Cooperativa Obrera", especialypf: "YPF", farmaciasyperfumerias: "Farmacias y perfumerías",
};
const URL = "https://www.bancoprovincia.com.ar/cuentadni/contenidos/cdniBeneficios/";

export const provincia: SourceAdapter = {
  id: "provincia",
  entryUrl: URL,
  async run({ http, now }) {
    const $ = cheerio.load(await http.get(URL));
    const out: Draft[] = [];
    $(".BEN_filterDiv").each((_, el) => {
      const id = $(el).attr("id") ?? "";
      const title = $(el).find(".tituloBeneficio").text().trim();
      const d = pct($(el).find(".BEN_CON_nro").text() + "%");
      const cat = classify(id.replace(/[-_]\d+$/, ""), title, $(el).find("img.logo_recuadro").attr("src"));
      if (!d || !cat) return;
      const slug = id.replace(/-\d+$/, "").replace(/^beneficio_/, "").replace(/_.*/, "");
      const merchant = NAMES[slug] ?? (/^(supermercados?|especial)/.test(slug) ? "Comercios adheridos" : slug.charAt(0).toUpperCase() + slug.slice(1));
      out.push({
        id: `provincia-${id}`, source: "provincia", category: cat, merchant, title,
        discountPct: d, refundCap: null, capKnown: false,
        conditions: [$(el).find(".verde span").text().trim() || "Con la aplicación Cuenta DNI", "Vigencia y tope: ver condiciones en el sitio"],
        daysValid: days($(el).find(".BEN_CON_dias").text()) ?? [0, 1, 2, 3, 4, 5, 6],
        validFrom: isoDay(now), validTo: isoDay(new Date(now.getTime() + 7 * 864e5)),
        requires: ["provincia-cuentadni"], url: URL, sourceUrl: URL, method: "html",
      });
    });
    return out;
  },
};
