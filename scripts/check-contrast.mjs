// WCAG 2.x contrast check of the design tokens in src/styles.css, for both themes. Exit 1 on any failure.
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
const grab = (re) => Object.fromEntries([...(css.match(re)?.[1] ?? "").matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
const light = grab(/:root\s*\{([^}]*)\}/);
const dark = { ...light, ...grab(/:root\[data-theme="dark"\]\s*\{([^}]*)\}/) };

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// [foreground token, background token, minimum ratio, where it is used]
const PAIRS = [
  ["text", "bg", 4.5, "body text on page"], ["text", "surface", 4.5, "text on tiles/cards"], ["text", "surface-2", 4.5, "text on chips/tracks"],
  ["muted", "bg", 4.5, "secondary text on page"], ["muted", "surface", 4.5, "secondary text on tiles"], ["muted", "surface-2", 4.5, "secondary text on tracks (day chips)"],
  ["brand-ink", "brand", 4.5, "text on brand buttons/answer card"], ["brand", "bg", 4.5, "brand text/links on page"], ["brand", "surface", 4.5, "brand saving numeral on tiles"],
  ["text", "brand-soft", 4.5, "percent badge"], ["bg", "text", 4.5, "selected chips / day chips on"],
  ["secondary", "surface-2", 3, "today ring on day chips (non-text, 3:1)"],
  ["success", "surface", 4.5, "status text success"], ["warn", "surface", 4.5, "status text warning"], ["warn", "bg", 4.5, "warning hint on page"], ["danger", "surface", 4.5, "status text error"],
  ["muted", "surface-2", 3, "unavailable switch (non-text)"], ["line", "bg", 1.1, "hairline (decorative, not required)"],
  ["text", "bg", 3, "focus ring vs page (non-text 3:1)"],
];
let fail = 0;
for (const [name, theme] of [["light", light], ["dark", dark]]) {
  console.log(`\n${name.toUpperCase()}`);
  for (const [f, b, min, use] of PAIRS) {
    const r = ratio(theme[f], theme[b]);
    const ok = r >= min;
    if (!ok) fail++;
    console.log(`${ok ? "PASS" : "FAIL"}  ${r.toFixed(2).padStart(5)}:1 (min ${min})  ${f} on ${b}  ${theme[f]} / ${theme[b]}  - ${use}`);
  }
}
console.log(fail ? `\n${fail} failing pair(s)` : "\nAll pairs pass");
process.exit(fail ? 1 : 0);
