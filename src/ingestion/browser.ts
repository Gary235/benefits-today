import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium, type Browser as PwBrowser, type BrowserContext, type Page } from "playwright-core";
import { USER_AGENT, type Http } from "./http";

function findChromium(): string {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  const root = join(homedir(), ".cache/ms-playwright");
  const dirs = existsSync(root) ? readdirSync(root).filter((d) => d.startsWith("chromium-")).sort().reverse() : [];
  for (const d of dirs) { const p = join(root, d, "chrome-linux64/chrome"); if (existsSync(p)) return p; }
  throw new Error("No Chromium found; set CHROMIUM_PATH");
}

/** Renders public pages that need JavaScript. Same rules as Http: robots.txt, throttle, identified UA. No login, no stealth. */
export class Browser {
  private b?: PwBrowser;
  private ctx?: BrowserContext;
  private lastNav = 0;
  constructor(private http: Http) {}

  private async context() {
    if (!this.ctx) {
      this.b = await chromium.launch({ executablePath: findChromium(), args: ["--no-sandbox"] });
      this.ctx = await this.b.newContext({ userAgent: USER_AGENT, locale: "es-AR" });
    }
    return this.ctx;
  }

  /** Opens `url`, calls `onResponse` for each JSON response, scrolls `scrolls` times, returns the page for DOM reads. */
  async open(url: string, opts: { scrolls?: number; onJson?: (url: string, body: unknown) => void } = {}): Promise<Page> {
    await this.http.assertAllowed(url);
    const gap = Date.now() - this.lastNav;
    if (gap < 3000) await new Promise((r) => setTimeout(r, 3000 - gap));
    this.lastNav = Date.now();
    this.http.requests++;
    const page = await (await this.context()).newPage();
    if (opts.onJson) {
      page.on("response", async (r) => {
        if (!(r.headers()["content-type"] ?? "").includes("json")) return;
        try { opts.onJson!(r.url(), JSON.parse(await r.text())); } catch { /* ignore non-JSON bodies */ }
      });
    }
    const res = await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
    if (!res || res.status() >= 400) { await page.close(); throw new Error(`HTTP ${res?.status()} for ${url}`); }
    for (let i = 0; i < (opts.scrolls ?? 0); i++) {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(1500);
    }
    return page;
  }

  async close() { await this.b?.close(); }
}
