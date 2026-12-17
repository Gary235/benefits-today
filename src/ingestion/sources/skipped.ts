import { SkipSource, type SourceAdapter } from "../types";
import type { SourceId } from "../../types";

/**
 * Sources that cannot be read politely. They are listed, not worked around: no browser-UA spoofing, no logins, no captchas.
 * Probe once with the identified client so the report shows the live reason.
 */
function probe(id: SourceId, entryUrl: string, hint: string): SourceAdapter {
  return {
    id, entryUrl,
    async run({ http }) {
      try {
        await http.assertAllowed(entryUrl);
        const res = await http.rawFetch(entryUrl);
        if (res.ok) throw new SkipSource(`${hint} (page reachable but no adapter written yet)`);
        throw new SkipSource(`HTTP ${res.status} for the identified client. ${hint}`);
      } catch (e) {
        if (e instanceof SkipSource) throw e;
        throw new SkipSource(`${(e as Error).message}. ${hint}`);
      }
    },
  };
}

export const santander = probe("santander", "https://www.santander.com.ar/personas/beneficios", "Edge rejects non-browser clients; not bypassed. Promo list is a JS app.");
export const bbva = probe("bbva", "https://www.bbva.com.ar/beneficios/", "403 wall for non-browser clients; not bypassed.");
export const naranjax = probe("naranjax", "https://www.naranjax.com/promociones", "Serves a 500 maintenance page to the identified client; not bypassed.");

export const deel: SourceAdapter = { id: "deel", entryUrl: "https://www.deel.com", async run() { throw new SkipSource("No public promo catalogue; logged-in data out of scope."); } };
