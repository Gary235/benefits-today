# PLAN: Benefits Aggregator (Argentina)

## Goal
Mobile-first web app + Android widget that answers "I'm about to buy X. What should I pay with?" by aggregating bank, wallet, health-plan and work-platform promos, filtered by the cards/memberships the user owns and ranked by real value.

## Launch targets
- 10 sources, 3 categories (supermarkets, fuel, restaurants), data <= 24h old
- Users pick their cards; ranking by real value (pct, cap, conditions)
- Android widget: top 3 today
- 500 WAU, 30% next-week retention before any monetization
- Then test affiliate links or a premium tier (alerts, unlimited cards)

## Tech stack
- Frontend: Vite + React 18 + TypeScript, mobile-first CSS, PWA-installable (week 3)
- State: localStorage for cards (no accounts in MVP)
- Data: static `benefits.json` produced by the ingestion pipeline, served from a CDN/static host (Cloudflare Pages or Vercel); no backend for MVP
- Ingestion: Node + TypeScript adapters (`src/ingestion`), fetch/cheerio for HTML, Playwright for JS-heavy sites, scheduled via GitHub Actions cron (every 6h) writing JSON to storage
- Validation: zod schema on normalized output; per-source health report; alert when a source is stale (>24h) or yields 0 items
- Tests: Vitest (ranking, normalization fixtures)
- Widget: Android (Kotlin, Jetpack Glance) reading the same `benefits.json` + user cards synced via a share/export code; alternative: PWA only if effort is too high
- Analytics: privacy-friendly (PostHog/Plausible) for WAU and retention
- Later: Supabase/Postgres for accounts, push alerts, affiliate click tracking

## Data model
`Benefit`: source, category, merchant, discountPct, refundCap (+capPeriod), minPurchase, conditions[], daysValid[0-6], validFrom/validTo, requires[] (any-of instrument ids), fetchedAt, url. `Instrument`: card or membership owned by user. See `src/types.ts`.

## Ranking ("real value")
For basket B: value = 0 if B < minPurchase, else min(B * pct, cap). Sort by value, tie-break by effective rate. Filter by today's weekday + validity window + owned instruments. Later: account for remaining monthly cap, stacking rules, installments, and a user-adjustable basket per category.

## MVP feature list
1. Benefits data model + normalization (done in scaffold)
2. Seed dataset (done, illustrative)
3. "My cards & memberships" picker, persisted locally (done)
4. "Today's best" list with basket input and category filter (done)
5. Ingestion interface with 10 source adapter stubs (done)
6. Real adapters for all 10 sources, freshness monitor
7. "What should I pay with?" merchant search (type a merchant, see best instrument)
8. PWA install + offline cache of last data
9. Data freshness badge and "report wrong promo" button
10. Android widget top 3 (plan now, build later)
11. Analytics and retention events

## Roadmap
- Week 1: scaffold, data model, seed, picker, ranking (done); legal/ToS review per source; pick hosting
- Week 2: adapters for 3 easiest sources (e.g. Galicia, Santander, BBVA); zod validation; GitHub Actions cron; freshness monitoring
- Week 3: adapters for Nación, Provincia, Naranja X; merchant search; PWA + offline; deploy to production URL
- Week 4: adapters for Mercado Pago, MODO (headless), manual-feed process for OSDE and Deel; 10/10 sources, <=24h freshness SLA
- Week 5: UX polish, cap/stacking logic, report-wrong-promo, analytics, onboarding; soft launch to ~50 friends
- Week 6: Android widget (Glance) top 3; share/export of cards to widget; beta
- Week 7-8: growth (communities, Reddit r/merval, r/argentina, TikTok), weekly "best of the week" push/email; measure WAU/retention
- Week 9+: once 500 WAU and 30% W1 retention: test affiliate links (card sign-ups, wallets) and premium (alerts, unlimited cards); free tier limited to e.g. 3 cards

## Risks
- Scraping legality/ToS and anti-bot: prefer public pages, respect robots, manual feed fallback, or partnerships
- Stale/incorrect promos erode trust: freshness badge, reporting, per-source health alerts
- Complex conditions (caps per account, per-period) are not fully knowable: show conservative value and state assumptions
- Widget needs user cards on device: local sync design needed
