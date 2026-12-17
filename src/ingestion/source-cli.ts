import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { loadConfig, saveConfig } from "./config";

/** `npm run source:disable -- galicia` : sets enabled=false and strips that source's data from public/benefits.json. */
const [cmd, id] = process.argv.slice(2);
const cfg = loadConfig();
const c = cfg.find((x) => x.id === id);
if (!["enable", "disable"].includes(cmd) || !c) {
  console.error(`usage: npm run source:disable|source:enable -- <${cfg.map((x) => x.id).join("|")}>`);
  process.exit(1);
}
c.enabled = cmd === "enable";
saveConfig(cfg);
if (!c.enabled && existsSync("public/benefits.json")) {
  const f = JSON.parse(readFileSync("public/benefits.json", "utf8"));
  const before = f.benefits.length;
  f.benefits = f.benefits.filter((b: { source: string }) => b.source !== id);
  for (const s of f.sources) if (s.id === id) { s.enabled = false; s.status = "disabled"; s.count = 0; }
  writeFileSync("public/benefits.json", JSON.stringify(f, null, 1));
  console.log(`Disabled ${id}: removed ${before - f.benefits.length} benefits from public/benefits.json. Rebuild/redeploy to publish.`);
} else console.log(`${cmd}d ${id}. ${c.enabled ? "Run `npm run ingest` to fetch it." : ""}`);
