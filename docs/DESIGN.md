# Design system

Goal: a calm, trustworthy savings tool. The earlier looks (dark ink with neon green and yellow, then gradient wallet cards) competed with the content. The numbers are the product, so the interface steps back.

## Principles
1. **One brand colour, used for meaning.** Cobalt blue marks the things you act on or that carry the answer: the "Pagá hoy con" card, saving figures, primary buttons, links, the active tab. Nothing else is blue.
2. **Neutrals do the structure.** A warm paper background and a near-black ink (not pure black or white) give hierarchy through type size and weight, hairline borders and spacing, not decoration.
3. **Semantic colour is only for status.** Green = data fresh, amber = old data or a caution, red = example data/error. They never decorate.
4. **Flat.** No gradients, glows or blobs. Tiles are white surfaces with a 1px hairline; the best option gets a darker border. Shadow appears only on controls floating over the map.
5. **Issuer identity without logos.** A 10px flat swatch next to the issuer name, always accompanied by the name, so colour is never the only signal.

## Palette (tokens in `src/styles.css`)
| Token | Light | Dark | Role |
|---|---|---|---|
| `--bg` | #F6F4EF | #151412 | Page (warm paper / warm near-black) |
| `--surface` | #FFFFFF | #1F1D1A | Tiles, inputs, tab bar |
| `--surface-2` | #ECE8E0 | #2A2723 | Tracks, chips at rest, map background |
| `--line` | #D9D3C7 | #3A3631 | Hairlines |
| `--text` | #1C1B19 | #F2EFE9 | Primary text, selected chips, focus ring |
| `--muted` | #5A564E | #ADA79C | Secondary text |
| `--brand` | #1F3FAE | #9DB1FF | The one brand colour |
| `--brand-ink` | #FFFFFF | #0E1533 | Text on brand |
| `--brand-soft` | #E4E9F8 | #242B4A | Percent badge background |
| `--secondary` | #8F4A2E (clay) | #E3A98F | Muted accent, only the "today" ring on day chips |
| `--success` / `--warn` / `--danger` | #17653A / #7A5200 / #A3231B | #6FCF97 / #E6B85C / #F28B82 | Status only |

Rationale: blue is the conventional colour of financial trust and, unlike green, does not suggest "money" clichés or collide with success/fresh status. Warm neutrals keep it from feeling clinical. In dark mode the brand lightens (it is a different step of the same hue, not a different colour) and text on it flips to dark, keeping contrast. Clay is deliberately low-chroma: it is a secondary cue, never a competitor to the brand.

## Type and spacing
- One family, **Figtree**, weights 500 and 700 only. Falls back to rounded/system sans.
- Scale: 12 / 14 / 16 / 20 / 28 / 40 px. 40 px is reserved for the saving amount; 28 for the answer and page titles.
- Spacing on a 4 px grid: 4, 8, 12, 16, 24, 32. Radius 12 px for surfaces, pill for chips and buttons.
- Numerals are tabular so amounts do not jitter.

## Contrast (WCAG 2.x AA)
`npm run check:contrast` (script: `scripts/check-contrast.mjs`) reads the tokens from the CSS and checks every text/background pair actually used, for both themes: 4.5:1 for text, 3:1 for non-text indicators (focus ring, today ring, disabled switch). Current result: all pairs pass in light and dark. Run it after changing any token.

Not covered by the script: the OpenStreetMap raster tiles and Leaflet's own attribution (third party), and text over the map is always on a surface-coloured control.

## Accessibility behaviours
- Visible 3px focus ring in `--text`; 44px minimum touch targets (48px on map controls).
- Cards/memberships without valid data are disabled with the reason written under the label and linked via `aria-describedby`, not conveyed by colour alone.
- Map: the search box and filters are real inputs; the bottom sheet list is a full keyboard/screen-reader alternative to the pins; the sheet handle is a button (Enter/Space cycles, arrows resize); `role="meter"` on value bars; reduced-motion disables transitions.
- Light and dark follow the system until the user toggles; the choice persists.

## What changed from the previous version
Removed: gradient wallet tiles, yellow value bars, neon green, the saturated navy hero. Added: hairline tiles with a type-led hierarchy, brand-only emphasis, a quieter tab bar with a top indicator rather than a filled pill.
