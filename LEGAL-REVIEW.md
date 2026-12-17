# LEGAL-REVIEW: sourcing promo data for the Benefits Aggregator

Date of review: 2026-12-17. **This is a technical/risk research note, not legal advice.** It is based on reading the public pages, robots.txt files and site terms listed below on the review date, using a headless browser plus plain HTTP fetches. Terms change without notice, several are old PDFs, and I could not locate or read every relevant document (flagged "not found" below). Have an Argentine lawyer (IP / consumer / fintech) review before launch or any monetization. No scraper was built or run; only robots.txt files, term pages and the public landing pages were read.

## 1. Summary table

| # | Source | Promo pages (public) | robots.txt blocks promo pages? | ToS prohibits copying / redistribution / commercial reuse of site content? | Explicit anti-bot / automated-access clause? | Official API / feed / partner route for promo data | Risk |
|---|---|---|---|---|---|---|---|
| 1 | Banco Galicia | galicia.ar/personas/buscador-de-promociones | No (`Allow: /`) | **Yes**: "prohíbe la duplicación, copia, redistribución, comercialización..." even citing sources | No explicit clause | None found | **High** |
| 2 | Santander AR | santander.com.ar/personas/beneficios | Not the current page. Legacy `/banco/online` and `/api/files` are disallowed | **Not found** (no site ToS located; searched, 404s) | Not found | None found | **Medium** (unknown ToS, unusual JS app) |
| 3 | BBVA AR | bbva.com.ar/beneficios/ | No (only `*.content.html` and experience-fragment paths) | **Yes**: same wording as Galicia, "ni aún citando las fuentes" | No explicit clause | None found | **High** |
| 4 | Banco Nación | semananacion.com.ar/semananacion (promos); bna.com.ar | No for the promo site (explicit Allow list, admin paths blocked); bna.com.ar `Allow: /` | **Yes**: only "herramienta de comunicación y/o información"; "cualquier otro uso, incluyendo la reproducción... distribución... estrictamente prohibida" | No explicit clause | None found | **High** |
| 5 | Banco Provincia / Cuenta DNI | bancoprovincia.com.ar/cuentadni/contenidos/cdniBeneficios/ | No (`Disallow:` empty) | **Yes**: copies only for "fines exclusivamente privados y domésticos" | No explicit clause | None found | **High** |
| 6 | Mercado Pago | mostly in-app; some public landing pages | No promo disallow (only checkout/growth/etc.) | Site-content clause not located; service T&C reserve all IP in "contenidos, información" to MP | Not found in what I could read | Developers (payments) and Partners (checkout integrators) programs exist, **neither is a promo feed** | **Medium** |
| 7 | MODO | modo.com.ar/promos/... | No (`/api/`, `/data/`, flows only; AI crawlers explicitly allowed, sitemaps for promos published) | **Yes**: unauthorised "uso, adaptación, reproducción y/o comercialización" of Content penalised; "no ... uso comercial no autorizado" | **Yes, explicit** (cl. 1.5.1) | None found | **High** (contradicts its own robots.txt) |
| 8 | Naranja X | naranjax.com/promociones | Partly: `Disallow: /promociones/*/*/*/*` (deep detail pages); list and level-1 pages allowed | **Yes**: "estrictamente prohibido: modificar, copiar, distribuir... explotar el diseño y contenido de este sitio con fines comerciales o privados" | No explicit clause | None found | **High** |
| 9 | OSDE (Más OSDE) | osde.com.ar/masosde | No (`/hs/`, `/cs/`, `/hubfs` etc. only) | **Not found** (terms-of-use URL guesses 404; only a privacy policy found) | Not found | None found | **Medium** (unknown) |
| 10 | Deel (Deel Card) | No public promo catalogue found | Disallows `/login`, `/partners/`, `/admin/` etc.; nothing promo related | Platform ToS governs logged-in customers; no scraping clause found in the text read; Prohibited Activity List is mostly fraud/AML | "Accounts registered by 'bots' or other automated methods are not permitted" (account creation only) | **Yes**: Deel API (customer data), **affiliate program** (referral fee) | **Low** for public data; **n/a** for logged-in data |

Overall: the legal exposure is **real for the 7 Argentine bank/wallet sources**. Nothing found is a criminal "hacking" issue (the pages are public), but the contract/IP position is bad because most sites expressly prohibit copying and redistribution of content, which is exactly what an aggregator does.

## 2. Verdict

**Yes, there is a problem, in the PLAN as written (automated adapters scraping all 10 sources, republished in our own `benefits.json`).** Specifically:

- **Blockers (do not scrape and republish without written permission):** Galicia, BBVA, Banco Nación, Banco Provincia/Cuenta DNI, Naranja X, MODO. Each has an express written prohibition on copying/redistributing/commercially using site content, and MODO also expressly bans bots.
- **Unknown, treat as blockers until resolved:** Santander (no terms found), OSDE (no terms found), Mercado Pago (promo-specific terms not located).
- **Fine:** Deel, because it has no public promo catalogue to scrape; use its affiliate program for referral links, and ask users to enter their own perk.
- robots.txt is **not** the main obstacle: only Naranja X (deep pages) and Santander (legacy paths) restrict anything relevant. The obstacle is the **terms of use and intellectual property clauses**. Being allowed by robots.txt does not make scraping permitted by the ToS.

Practical consequence of ignoring this: most likely a cease-and-desist, IP blocking, or a takedown of the app listing; less likely but possible, civil claims (IP, unfair competition). Low probability at 50 friends, rising if the app grows or monetizes with affiliate links. A product that earns money from their brands' data is the worst fact pattern.

## 3. Evidence per source

### 3.1 Banco Galicia (High)
- robots.txt (https://www.galicia.ar/robots.txt): `User-agent: *  Allow: /  Disallow: */!ut/  Disallow: *?utm` — promo pages allowed.
- ToS "Términos y condiciones del sitio" (https://www.galicia.ar/content/dam/galicia/banco-galicia/legales-compliance/web/TyC%20Galicia.ar.pdf, version of 04/01/2023), clause 8: "Banco Galicia prohíbe la duplicación, copia, redistribución, comercialización o cualquier otra actividad que se pueda realizar con los contenidos de https://www.galicia.ar, aun citando las fuentes, salvo consentimiento expreso y por escrito de Banco Galicia." Clause 3: contents and marks are protected by IP law.
- Promo page: https://www.galicia.ar/personas/buscador-de-promociones. Each promo carries separate legal conditions at https://www.galicia.ar/personas/legales.
- API/partner: none found.
- Note: "aun citando las fuentes" defeats the "we cite the source" defence.

### 3.2 Santander Argentina (Medium, unknown)
- robots.txt (https://www.santander.com.ar/robots.txt): `Disallow: /banco/online` (this covers the old `/banco/online/personas/beneficios` URL), `Disallow: /api/files`, `Disallow: /*?utm`. The current promo page https://www.santander.com.ar/personas/beneficios is not listed. It is a JavaScript app (`#/results?keyWord=...`), so scraping means calling its backend, which I did not probe.
- ToS: I could not find a site terms-of-use page. Footer links point to product PDFs and the collective-process notices; common `/legales/...` guesses return 404. Santander (and others) also use "Sorpresa Santander", a paid subscription program, so some benefits are commercial offers with their own conditions.
- API/partner: none found.
- Action: ask Santander for the terms; until then treat as blocked.

### 3.3 BBVA Argentina (High)
- robots.txt (https://www.bbva.com.ar/robots.txt): only `Disallow: *.content.html` and experience-fragment paths. Note that a plain `curl` got HTTP 403 with a "Algo salió mal" page, so the site actively filters non-browser clients (anti-bot in practice).
- ToS "Aviso legal" (https://www.bbva.com.ar/personas/aviso-legal.html): "El Banco BBVA Argentina S.A. prohíbe la copia, duplicación, redistribución, comercialización o cualquier otra actividad que se pueda realizar con los contenidos de sus páginas Web ni aún citando las fuentes, salvo consentimiento por escrito del Banco BBVA Argentina S.A." and "El hecho de acceder al presente sitio ... implica la aceptación de los términos y condiciones".
- Promo page: https://www.bbva.com.ar/beneficios/. A "Referidos BBVA" referral program exists for customers, not an aggregator feed.

### 3.4 Banco de la Nación Argentina (High)
- robots.txt https://www.bna.com.ar/robots.txt: `Allow: /`. Promos live at https://semananacion.com.ar/semananacion, whose robots.txt allows the promo paths and blocks `/admin*`, `/_sites`.
- ToS https://www.bna.com.ar/Home/TerminosYCondiciones: "Los contenidos podrán ser utilizados como una herramienta de comunicación y/o información; cualquier otro uso, incluyendo la reproducción, modificación, distribución o transmisión sin la expresa autorización del BANCO DE LA NACIÓN ARGENTINA, esta estrictamente prohibida." and "Solo para uso personal y privado se permite descargar los contenidos, copiar o imprimir cualquier página de esta Web. Queda prohibido reproducir, transmitir, modificar o suprimir la información, contenido o advertencias de esta Web sin la previa autorización expresa y por escrito de BANCO DE LA NACIÓN ARGENTINA." Also: logos/denominations are registered marks.
- Mitigating: BNA is a state entity; the info is "informativa". Public-sector information policy (Ley 27.275 access to public information; open-data policy) might help argue for a reuse request, but promos of a commercial banking product are not obviously public information. Ask.
- The promo site (semananacion.com.ar) has its own ToS that I did not read in full; its footer links "Términos y condiciones".

### 3.5 Banco Provincia / Cuenta DNI (High)
- robots.txt https://www.bancoprovincia.com.ar/robots.txt: `User-agent: * Disallow:` (nothing blocked).
- ToS "Términos y Condiciones generales de uso del sitio web" (TCGSWV01, 15.04.2019, https://www.bancoprovincia.com.ar/CDN/Get/Terminos_y_condiciones_Banco_Provincia): "Los usuarios podrán utilizar copias de los documentos, imágenes e información contenidos en este sitio Web con fines exclusivamente privados y domésticos ... Queda expresamente prohibido cualquier reproducción y utilización de copias con fines distintos al mencionado." The Cuenta DNI T&C (https://www.bancoprovincia.com.ar/CDN/Get/TyC_CDNI) is a consumer product contract and did not contain an equivalent site-content clause that I found.
- Promo page: https://www.bancoprovincia.com.ar/cuentadni/contenidos/cdniBeneficios/ (daily percentage savings: very useful, very simple HTML).
- Not much of an alternative: Cuenta DNI benefits are widely published by the provincial government and press, but the same clause covers the site.

### 3.6 Mercado Pago (Medium)
- robots.txt https://www.mercadopago.com.ar/robots.txt: only checkout/growth/registration/help-form paths disallowed. (For reference, the sister site mercadolibre.com.ar explicitly disallows `ClaudeBot`, `GPTBot` etc. and applies many Disallow rules; MP's rules are lighter.)
- Terms (https://www.mercadopago.com.ar/ayuda/terminos-y-politicas_194, service T&C): cl. 4.1 "Todos los derechos intelectuales e industriales sobre las Herramientas de Venta Online, la Plataforma, el Servicio, códigos y todo desarrollo ... logos, emblemas, logotipos, diseños, estructura, contenidos, información, etc. son de propiedad de Mercado Pago..." and "Cualquier otra utilización de tal propiedad intelectual de Mercado Pago queda estrictamente prohibida." Also forbids using payment-brand logos in a way that suggests sponsorship. These are service terms for account holders; I did not locate a separate website-content/scraping clause (the "terminos-y-politicas-del-sitio" guess page loaded but I did not find a scraping clause in it).
- Most MP discounts live in the logged-in app. A public-only scraper would see little and a logged-in scraper would breach the account terms and risk the user's account. Do not do this.
- Programs: Developers (https://www.mercadopago.com.ar/developers/es) is for payments integration; Partners (https://www.mercadopago.com.ar/partners/es) is for checkout integrators. **Neither exposes promotions.**

### 3.7 MODO (High, explicit)
- robots.txt https://www.modo.com.ar/robots.txt: lists many AI crawlers (GPTBot, ClaudeBot, ...) as `Allow: /`; blocks `/api/`, `/data/`, `/pagar/`, etc.; publishes `Sitemap: https://www.modo.com.ar/promos/sitemap-ai.xml`. So robots.txt invites indexing of promos.
- ToS https://www.modo.com.ar/terminos-y-condiciones (updated 11 March 2026), cl. 1.5.1: "El uso o intento de uso de cualquier máquina, software, herramienta, agente u otro mecanismo para navegar o buscar en este Sitio Web que sean distintos a las herramientas de búsqueda provistos por PDSA en este Sitio Web." Cl. 7: "Usted también acepta no realizar ningún uso comercial no autorizado del Sitio Web." Cl. 11: "El uso, adaptación, reproducción y/o comercialización no autorizada del Contenido se encontrarse penado por la legislación argentina." and the Content definition includes "bases de datos".
- This is the clearest bot ban of the ten, despite the permissive robots.txt. A permissive robots.txt is not a licence.
- MODO is also a direct competitor in concept (it already aggregates bank promos), so unfair-competition posture is weaker for us here.
- Promo page: https://www.modo.com.ar/promos

### 3.8 Naranja X (High)
- robots.txt https://www.naranjax.com/robots.txt: for a list of agents (Googlebot, Bingbot, GPTBot, ClaudeBot, ...) `Disallow: /promociones/*/*/*/*`, plus `/ayuda/busqueda`, etc. Promo index pages are allowed, deep pages are not.
- ToS "Términos y condiciones de Uso del Sitio NARANJA X" (PDF, https://assets.ctfassets.net/yxlyq25bynna/2rVHqvpNL5Y5HSjg0wixFb/d4c93cb11e2545ccbed24e9690427743/Terminos_y_Condiciones_Naranja_X_.pdf; file name suggests 04-10-2021, so possibly stale): "El diseño y contenido de este sitio se encuentra debidamente protegido conforme lo dispuesto en la Ley 11.723 de propiedad Intelectual, por lo que queda estrictamente prohibido: modificar, copiar, distribuir, transmitir, desplegar, publicar, editar, vender o de cualquier forma explotar el diseño y contenido de este sitio con fines comerciales o privados." It also threatens "sanciones penales previstas en las Leyes 11.723 y 22.362".
- Promo page: https://www.naranjax.com/promociones. Naranja X belongs to the Galicia group, so Galicia and Naranja X could be approached together.

### 3.9 OSDE / Más OSDE (Medium, unknown)
- robots.txt https://www.osde.com.ar/robots.txt: only `/hs/`, `/hs-fs/`, `/cs/`, `/e3t/`, `/_hcms/`, `/hubfs` blocked; `/masosde` allowed, with its own sitemap.
- Terms: I found only the privacy policy (https://www.osde.com.ar/informacion-adicional/politica-de-privacidad, v1.2, 15/12/2022). I could not locate a website terms-of-use. Absence of findings is not absence of terms.
- Promo page: https://www.osde.com.ar/masosde (public discount listings with end dates, e.g. "Válido hasta el 31/12/..."). OSDE is a health plan (member benefits program), so its promo catalogue is a loyalty perk list and the brand owner may care more about brand misuse than about data copying.

### 3.10 Deel (Low for public data)
- robots.txt https://www.deel.com/robots.txt: `Content-Signal: search=yes, ai-input=yes, ai-train=yes`; Disallow only `/login`, `/partners/`, `/admin/`, `/user-data/`.
- ToS https://www.deel.com/legal/terms-of-service/ (platform terms for customers): cl. 3.3 "Accounts registered by 'bots' or other automated methods are not permitted." cl. 14.1 marks, content and APIs remain Deel's property; no trademarks without consent. The Prohibited Uses list (https://www.deel.com/legal/prohibited-uses-and-activities/) is fraud/AML-oriented. No scraping clause found in the text I read.
- The product ("Deel Card" perks) is B2B/logged-in. There is no public consumer promo catalogue, so there is nothing to scrape. Official routes: Deel API (https://developer.deel.com/home, for customers' own org data) and affiliate program (https://www.deel.com/partner/affiliates/, "earn up to $1,500" per referral), which fits the "affiliate" idea in the PLAN for referral links only.

## 4. Argentine-law angle (brief, not exhaustive)

- **Personal data (Ley 25.326):** not at issue for public promo data, which contains no personal data. It does apply to *your* users' data (which cards they own are financial-profile data; keep it in localStorage as planned, consider registering the database with AAIP if you ever store it server-side, and write a privacy notice).
- **Contract / ToS:** site terms are browse-wrap. Enforceability in Argentina is uncertain, but a written, targeted prohibition plus a cease-and-desist letter makes continued scraping hard to defend. I cannot say how a court would rule.
- **Copyright (Ley 11.723):** individual facts (a "20% on Mondays at Coto") are generally not protectable, but the *texts, layout and images* are, and some sites state that "bases de datos" are protected. From memory (unverified), Ley 11.723 protects databases only as creative compilations and Argentina has no sui generis database right like the EU. This favours *facts-only, own-words, no images* data. It does not remove the contract risk above.
- **Unfair competition (Ley 27.442 de defensa de la competencia, general civil-law abuse-of-rights principles; citations are from memory and unverified, ask counsel):** free-riding on a competitor's investment can be argued, mainly where the aggregator substitutes for the source (e.g. MODO). Lower risk where you drive traffic back to the source.
- **Trademarks (Ley 22.362):** using bank/wallet names to identify them ("Galicia Visa") is generally nominative fair use; using **logos** and brand colours, or implying endorsement, is riskier. Naranja X and Banco Nación explicitly threaten Ley 22.362 sanctions. Use plain-text names, no logos, until you have permission.
- **Consumer law (Ley 24.240 and BCRA/Comunicación "A" rules on advertised conditions):** if the app shows stale or wrong promo conditions, consumers may rely on it and the bank may complain. Keep the "informational only, check the issuer's conditions" disclaimer, show freshness and link to each official promo page.
- **Computer crime (Ley 26.388):** accessing *public* pages is not unauthorised access; logging in with a user's credentials to read promos from their bank or wallet app is a different matter (see MP and Deel; do not do this).
- **Product-side obligations regardless of source:** link back to the official promo page for every item; show "Fuente: <issuer>, consultado <date>"; no impersonation of the issuers or "official" claims; a visible disclaimer that the app is independent and not affiliated; a takedown contact; honour removal requests quickly.

## 5. Recommended sourcing strategy

Principle: **do not scrape-and-republish at scale for now.** Treat each issuer as a relationship and a link target, not as a feed.

| Source | Recommended now | Then |
|---|---|---|
| Galicia | Manual curation by a human from the public page (facts only: merchant, %, cap, days, validity; no copy, no images), each item linking to the official page. Or send a permission request. | Written permission or a partnership; Galicia group also owns Naranja X |
| Santander | Same as above, and first locate its ToS. | Permission request |
| BBVA | Link out only; the Aviso legal is the most explicit. Manual facts-only entries are still a grey area. | Permission request |
| Banco Nación | Manual facts-only entries; link to semananacion.com.ar. State entity: ask formally for authorisation or for an open-data style feed. | Written authorisation |
| Provincia / Cuenta DNI | Manual facts-only entries (the Cuenta DNI daily-savings list is small and stable); link out. | Permission request (provincial entity, may be receptive) |
| Mercado Pago | Do not scrape and do not touch logged-in data. User-submitted entries only, plus link out. | Ask MP business development; no promo API exists today |
| MODO | Do not automate (explicit ban). Link out to modo.com.ar/promos, optionally manual entries for headline offers. | Partnership request: MODO already aggregates bank promos, so it could be an ally or a competitor |
| Naranja X | Manual facts-only; link to /promociones. Respect `Disallow: /promociones/*/*/*/*`. | Permission request together with Galicia |
| OSDE | Manual entries or user-submitted; ask OSDE for its terms. | Permission request |
| Deel | User-entered perk (user says "I have Deel Card") plus Deel affiliate link where relevant. | Affiliate programme; API only for a customer's own data (not applicable) |

Additional approaches, ranked by safety:
1. **Permission-first:** email each issuer's marketing/digital team (a one-page request: what you show, linking back, no logos, how to remove). Keep the replies. Written permission is the only thing that really removes the ToS problem. Ask for a feed, a CSV/JSON, or a partner/affiliate arrangement.
2. **User-submitted data with moderation** ("report/add a promo" with a link to the official source). Users submit facts, which are their own input; still moderate, and keep it fact-only. A real risk is volume and accuracy.
3. **Manual curation** by you, facts-only, rewriting in your own words, a few dozen high-value promos (supermarkets, fuel, restaurants) rather than scraping all. Cheaper than it sounds for 10 sources and 3 categories if you refresh weekly. Note it is still "copying facts from a site with a ToS prohibiting reuse", so it lowers but does not remove risk.
4. **Link-out only** (aggregate "where to look" and let the user input their own cards and basket; the app ranks using *user-confirmed* promos). Lowest risk.
5. **Official promo PDFs/legal notices:** some issuers publish "bases y condiciones" PDFs (e.g. Galicia's /personas/legales). Reading them *with permission* is better than reading web pages; without permission, same ToS issue.
6. **Third-party aggregators/press:** other sites (e.g. press roundups) have their own terms; not a way around the issuer's rights.
7. **Scraping (the PLAN's current approach):** only for sources that grant permission, at low frequency, identified user-agent with contact URL, respecting robots.txt, and stop on request.

## 6. Changes to PLAN.md I recommend (not applied)

- Replace "Real adapters for all 10 sources" in weeks 2-4 with a "permission outreach + curated feed" workstream; make `benefits.json` source-agnostic with a `provenance` field (`manual`, `user`, `licensed`, `scraped-with-permission`), a `sourceUrl` that is always shown in the UI, and a `licenseStatus` per source that a CI check uses to block publishing unlicensed automated data.
- UI: independent-app disclaimer, no logos, plain-text issuer names, "Ver en el sitio oficial" link per promo, freshness badge, report-wrong-promo.
- Hold affiliate monetization until permissions/trademark position are settled (the PLAN's week 9+).
- Keep the data pipeline's design (it is fine); only the *input* policy changes.

## 7. Method and limits

- robots.txt files fetched from each domain on 2026-12-17 (curl; for Santander and BBVA, which rejected plain curl, via a headless Chromium). Terms read from the live pages; PDFs (Galicia, Naranja X, Provincia) text-extracted locally. Quotes are exact text from those documents, but some PDFs are dated (Galicia Jan 2023, Naranja X possibly Oct 2021, Provincia Apr 2019); issuers may have newer versions elsewhere.
- Not found/uncertain: Santander site ToS; OSDE site ToS; Mercado Pago site-content terms and its promo-specific terms; semananacion.com.ar ToS; MODO and Mercado Pago hidden API terms (no probing done); whether any issuer offers a private partner feed (unlikely to be public).
- No requests beyond robots.txt, terms/legal pages and the public landing/promo index pages were made, and nothing was stored or republished.
- This document is not legal advice. Confirm with an Argentine attorney.
