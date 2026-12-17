export type Theme = "light" | "dark";
const KEY = "ba.theme.v1";
export function initialTheme(): Theme {
  try { const t = localStorage.getItem(KEY); if (t === "light" || t === "dark") return t; } catch { /* ignore */ }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
export function applyTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "dark" ? "#151412" : "#f6f4ef");
  try { localStorage.setItem(KEY, t); } catch { /* ignore */ }
}
