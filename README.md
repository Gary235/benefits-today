# Benefits Aggregator

Mobile-first web app that collects Argentine discounts (banks, Mercado Pago, MODO, OSDE, Deel) and shows which apply **today** for the cards and memberships you own, sorted by real value. See `PLAN.md` for roadmap.

Status: working ingestion for Galicia, Nación, Provincia/Cuenta DNI, MODO and OSDE; the app loads `public/benefits.json` (seed as fallback). See LEGAL-REVIEW.md before publishing.

## Run
```
npm install
npm run dev       # http://localhost:5173
npm run build     # typecheck + production build
npm test          # ranking tests
npm run ingest    # run the 10 source adapters (stubs, write nothing yet)
```

## Layout
- `src/types.ts`: Benefit, Instrument, Source model
- `src/data/catalog.ts`: 10 sources and selectable cards/memberships
- `src/data/seed.ts`: seed promos (supermarkets, fuel, restaurants)
- `src/lib/ranking.ts`: value = min(basket * pct, cap), min-purchase, weekday/validity filters
- `src/lib/storage.ts`: localStorage persistence of owned cards
- `src/ingestion/`: `SourceAdapter` interface, 10 stub adapters, runner
- `src/App.tsx`: "Hoy" list and "Mis tarjetas" picker


## Ingestion and per-source control
- `npm run ingest` writes `public/benefits.json` (robots.txt honoured, identified UA, 2 s/host throttle, 6 h disk cache in `.cache/ingestion`, zod-validated, `provenance` on every benefit).
- `src/ingestion/sources.config.json`: per source `termsStatus` (`terms-restrict` | `unknown` | `ok`) and `enabled`.
- `npm run source:disable -- <id>` disables a source and strips its data from `public/benefits.json` (`source:enable` reverses).
- Sources that block non-browser clients (Santander, BBVA, Naranja X) are skipped, not bypassed.
- Public preview: `scripts/start-public.sh` (builds, serves, tunnels, starts `watchdog.sh`), `scripts/stop-public.sh`; URL in `logs/public-url.txt`.
