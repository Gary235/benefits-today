import { mkdirSync, writeFileSync } from "node:fs";
import { Browser } from "./browser";
import { loadConfig } from "./config";
import { Http } from "./http";
import { BenefitSchema, type BenefitsFile } from "./schema";
import { ADAPTERS } from "./sources/index";
import { SkipSource, type IngestionResult } from "./types";

const OUT = "public/benefits.json";

async function main() {
  const only = process.argv.slice(2).filter((a) => !a.startsWith("-"));
  const http = new Http();
  const browser = new Browser(http);
  const cfg = loadConfig();
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const benefits: BenefitsFile["benefits"] = [];
  const results: IngestionResult[] = [];

  for (const a of ADAPTERS) {
    if (only.length && !only.includes(a.id)) continue;
    const c = cfg.find((x) => x.id === a.id)!;
    const t0 = Date.now();
    const base = { source: a.id, count: 0, rejected: 0, requests: 0, durationMs: 0 };
    if (!c.enabled) { results.push({ ...base, status: "disabled", detail: c.note }); continue; }
    const r0 = http.requests;
    try {
      const drafts = await a.run({ http, browser, now });
      let rejected = 0;
      const seen = new Set<string>();
      for (const { sourceUrl, method, ...d } of drafts) {
        const parsed = BenefitSchema.safeParse({ ...d, fetchedAt: now.toISOString(), provenance: { sourceUrl, method, termsStatus: c.termsStatus } });
        if (!parsed.success || parsed.data.validTo < today || seen.has(parsed.data.id)) { rejected++; continue; }
        seen.add(parsed.data.id);
        benefits.push(parsed.data);
      }
      results.push({ ...base, status: "ok", count: seen.size, rejected, requests: http.requests - r0, durationMs: Date.now() - t0 });
    } catch (e) {
      const skip = e instanceof SkipSource;
      results.push({ ...base, status: skip ? "skipped" : "failed", requests: http.requests - r0, detail: (e as Error).message.slice(0, 300), durationMs: Date.now() - t0 });
    }
  }
  await browser.close();

  console.table(results.map((r) => ({ ...r, detail: r.detail?.slice(0, 90) })));
  console.log(`Total HTTP/page requests: ${http.requests}`);

  if (only.length) { console.log("Partial run: not writing public/benefits.json (run `npm run ingest` for everything)."); return; }
  const file: BenefitsFile = {
    generatedAt: now.toISOString(),
    sources: cfg.map((c) => {
      const r = results.find((x) => x.source === c.id);
      return { id: c.id, status: r?.status ?? "disabled", count: r?.count ?? 0, termsStatus: c.termsStatus, enabled: c.enabled, detail: r?.detail };
    }),
    benefits,
  };
  mkdirSync("public", { recursive: true });
  writeFileSync(OUT, JSON.stringify(file, null, 1));
  writeFileSync("logs/ingest-report.json", JSON.stringify({ at: now.toISOString(), requests: http.requests, results }, null, 2));
  console.log(`Wrote ${benefits.length} benefits to ${OUT}`);
}
main();
