# Map of promos near the user: research and prototype

Date: 2026-12-17. Not legal advice. Figures marked (unverified) come from memory, not from a page read today.

## 1. Where promo location data can come from

| Source | What we found | Verdict |
|---|---|---|
| Promo APIs we already call (Galicia BFF, MODO slots, Nación listing, Cuenta DNI HTML) | **No addresses or coordinates.** Galicia list items have brand, %, days, card images; MODO cards have place name, schedule, flows; Provincia has title/days/%. Promos are **chain-wide**, not per branch. | Cannot map from these alone |
| Banco Nación / Semana Nación map view (`semananacion.com.ar/buscador-ia?vista=mapa`) | The page POSTs to a third-party white-label backend (`backend.activx.production.digiventures.la/api/points/search`). The response contains per-point `locationData` (province, city, address, postalCode) and `location.coordinates`. The request is geo-queried, so it takes a position and a campaign list. | **Best branch-level source found**, Nación only. Sending the user's position to a third party breaks our privacy rule, and it is an undocumented API of a vendor; ask Nación/Digiventures before using. Data quality caveat seen once: a point with city "CHABAS" carried Buenos Aires city coordinates, so validate. |
| Merchant store locators (Carrefour, Coto, YPF, Shell, Axion) | Not investigated page by page; they are JS apps with their own terms and usually no public API. | Avoid scraping; ask chains for a feed or use OSM |
| OpenStreetMap via Overpass | Works today. One query for CABA returned **825 branches** (Carrefour 266, Día 274, Coto 71, YPF 93, Shell 85, Axion 36). Addresses present for most, missing for some. | **Used in the prototype** |
| Issuer terminal/merchant lists (bank "comercios adheridos" PDFs, MODO/Cuenta DNI merchant maps) | Not investigated | Worth asking issuers; likely the only authoritative branch-eligibility data |

Data-quality risks:
- **Chain-wide vs branch-specific.** Promos usually apply to a brand, with exclusions (franchise "Express/Market" formats, provincial restrictions, online-only, fuel types). The prototype pins every OSM branch whose name matches the chain, so a pin can be wrong (e.g. Carrefour Express excluded from some promos). The popup says to confirm.
- OSM completeness varies; names are inconsistent ("Coto CICSA", "Supermercados Día", "Dia %"); franchises are mixed with owned stores.
- Staleness: OSM is edited continuously; a monthly rebuild is plenty for stores.
- Matching promos to chains is done by regex on merchant/title (`src/lib/chains.ts`); only 6 chains are mapped, so most promos (e.g. Galicia dining) have no pins.

## 2. Geocoding

We do not need geocoding at runtime for the prototype: OSM already gives coordinates, and the user position comes from the device or a barrio list.

| Option | Terms / cost |
|---|---|
| Nominatim (OSM) public | Policy read today: max 1 request/second; real identifying User-Agent; **no client-side autocomplete**; cache results; bulk geocoding discouraged; attribution required; can be switched off. OK for a one-off batch of addresses, not for an app's per-user lookups. |
| Photon (Komoot) | Public instance is fair-use only, no SLA; self-hosting is possible (needs an OSM planet extract); supports typeahead, unlike Nominatim. (unverified details) |
| Mapbox / Google | Paid after a free tier; Google bills per SKU; both restrict caching/storing results. Costs and quotas change, check current pricing. (unverified) |
| Recommendation | Pre-geocode merchant addresses offline (once, cached) with Nominatim at 1 req/s, or avoid geocoding by using OSM coordinates. For the user's own area use the Geolocation API plus a barrio/locality dropdown. |

## 3. Map rendering

| Option | Notes |
|---|---|
| Leaflet 1.9.4 + OSM raster tiles (prototype) | Small, simple. Policy read today: `tile.openstreetmap.org` allows normal interactive viewing, **no SLA**, may block degrading use, **no offline/pre-fetch**, attribution visible, send Referer, honour caching. Fine for a prototype and a small app; not for scale. Leaflet is installed from npm at a pinned version and bundled (lazy-loaded chunk of about 46 kB gzip with its CSS). |
| MapLibre GL + vector tiles | Better look, rotation, theming (dark map). Tiles from a free host such as OpenFreeMap, or self-hosted **Protomaps PMTiles** on static storage/CDN (a single file, no tile server). (unverified current terms) |
| Paid (Mapbox, Google, MapTiler) | Reliability and SLA, per-load cost. |
| Recommendation | Prototype on Leaflet + OSM. For launch move to MapLibre + PMTiles for Argentina/AMBA on Cloudflare R2/Pages (cost: storage cents/month, egress free on R2) or a commercial tile provider; keep OSM attribution either way. |

## 4. Privacy and Geolocation API
- `navigator.geolocation.getCurrentPosition` only after a user tap ("Cerca mío"), `enableHighAccuracy: false`, 10 s timeout, 60 s max age. Requires HTTPS (the tunnel is HTTPS).
- The position lives in component state only: not persisted, not sent to any server, no analytics event with coordinates. The UI says so.
- Fallback without permission: barrio dropdown (12 CABA neighbourhoods with fixed centroids). Add locality/province for the rest of the country later.
- Distances are computed on device (haversine) against a static `stores.json`, so no server is involved at all.
- If a server-side feature is ever added (alerts "near you"), use coarse geohash (about 1 km) or a city-level region, with explicit opt-in.

## 5. Clustering, filtering, scale
- Filter by **the user's cards and today** using the same `rank()` as the Hoy tab: a store is shown only if its chain has an active, owned-card promo; the pin colour shows relative saving (green = top tier, yellow = lower).
- 825 pins render fine with Leaflet's canvas renderer (`preferCanvas`). For all of Argentina (about 10k+ pins) add clustering (`leaflet.markercluster`, or supercluster with MapLibre) and viewport-based filtering.
- "Near me" sort: nearest 8 stores with distance and the saving for the current basket.

## 6. Android widget angle
- The planned widget (Jetpack Glance) can reuse `benefits.json` + `stores.json` (both static). Distance sorting needs the device's coarse location (`ACCESS_COARSE_LOCATION`), fine for "top 3 near you now"; widgets should not poll GPS, use last known location and WorkManager refresh (about every 15 min minimum).
- Keep cards on device (share/export code, as in PLAN.md); no server needed.

## 7. Recommended architecture and cost
1. Build step (monthly, CI): Overpass query per chain for the target regions, validated, written to a static `stores.json` (extend `src/ingestion/osm.ts`). Be polite to the public Overpass instance: its docs say it is for one-off queries and QA scripts and discourage app usage, so do not call it from the client; consider Overpass mirrors or a Geofabrik extract for national coverage.
2. Static hosting for `benefits.json`, `stores.json` (Cloudflare Pages/R2): effectively free.
3. Client: MapLibre/Leaflet, on-device geolocation, on-device ranking and distance.
4. Optional later: authoritative branch data via partnerships (Nación/MODO/Cuenta DNI merchant lists), which also fixes the chain-wide vs branch-specific problem.
- Estimated run cost at 500 WAU: about 0 with OSM tiles at low volume (but breaching OSM tile policy at scale), or a few USD/month with a commercial tile plan or PMTiles on R2. (estimate, unverified)

## 8. What the prototype does (Mapa tab)
- `public/stores.json`: 825 OSM branches in CABA for Carrefour, Día, Coto, YPF, Shell, Axion, generated by `npm run map:build` (one Overpass request). Credit: © OpenStreetMap contributors (ODbL), shown in the map corner and under it.
- `src/MapTab.tsx`: Leaflet map, pins only for chains with a promo active today for owned cards, popup with address, promo, saving and official link; "Cerca mío" or barrio dropdown; list of the 8 nearest.
- Not done: clustering, regions outside CABA, branch-level promo rules, geocoding, offline tiles, dark map style.

## 9. Unverified
- Real-device Geolocation prompt flow (tested only with Chromium's mocked position).
- Whether every pinned branch honours the chain-wide promo.
- Current pricing/terms of Mapbox, Google, Photon and OpenFreeMap; Overpass behaviour under repeated builds.
- Digiventures API terms and stability.
