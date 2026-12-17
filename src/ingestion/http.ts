import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { isAllowed, parseRobots, type Rule } from "./robots";

export const USER_AGENT = "BenefitsAggregatorBot/0.1 (personal research project; read-only, low volume)";
const CACHE_DIR = ".cache/ingestion";
const CACHE_TTL_MS = 6 * 3600 * 1000;
const MIN_GAP_MS = 2000; // per host

export class BlockedError extends Error {}

/** Polite client: honours robots.txt, throttles per host, caches on disk, identifies itself. */
export class Http {
  requests = 0;
  private last = new Map<string, number>();
  private robots = new Map<string, Rule[]>();

  constructor(private ttlMs = CACHE_TTL_MS) { mkdirSync(CACHE_DIR, { recursive: true }); }

  private async wait(host: string) {
    const gap = Date.now() - (this.last.get(host) ?? 0);
    if (gap < MIN_GAP_MS) await new Promise((r) => setTimeout(r, MIN_GAP_MS - gap));
    this.last.set(host, Date.now());
  }

  async rawFetch(url: string, init: RequestInit = {}): Promise<Response> {
    const host = new URL(url).host;
    await this.wait(host);
    this.requests++;
    return fetch(url, { ...init, headers: { "user-agent": USER_AGENT, accept: "application/json, text/html;q=0.9, */*;q=0.5", "accept-language": "es-AR,es;q=0.9", ...(init.headers ?? {}) }, signal: AbortSignal.timeout(30000) });
  }

  /** Throws BlockedError if robots.txt disallows this URL. A missing/unreadable robots.txt (4xx/5xx) means no rules. */
  async assertAllowed(url: string): Promise<void> {
    const u = new URL(url);
    let rules = this.robots.get(u.host);
    if (!rules) {
      try {
        const res = await this.rawFetch(`${u.protocol}//${u.host}/robots.txt`);
        rules = res.ok ? parseRobots(await res.text(), "BenefitsAggregatorBot") : [];
      } catch { rules = []; }
      this.robots.set(u.host, rules);
    }
    if (!isAllowed(rules, u.pathname + u.search)) throw new BlockedError(`robots.txt disallows ${u.pathname}`);
  }

  /** GET text with cache. Non-2xx throws. */
  async get(url: string): Promise<string> {
    const f = `${CACHE_DIR}/${createHash("sha1").update(url).digest("hex")}.txt`;
    if (existsSync(f) && Date.now() - statSync(f).mtimeMs < this.ttlMs) return readFileSync(f, "utf8");
    await this.assertAllowed(url);
    const res = await this.rawFetch(url);
    if (!res.ok) throw new BlockedError(`HTTP ${res.status} for ${url}`);
    const text = await res.text();
    writeFileSync(f, text);
    return text;
  }

  async getJson<T = unknown>(url: string): Promise<T> { return JSON.parse(await this.get(url)) as T; }
}
