import { mkdirSync, writeFileSync } from "node:fs";
import { USER_AGENT } from "./http";

/**
 * Builds public/stores.json: branch locations of a few chains from OpenStreetMap (Overpass API), CABA bounding box.
 * One request, run manually (`npm run map:build`), output committed/served statically so users never hit Overpass.
 * Data (c) OpenStreetMap contributors, ODbL: attribution required, shown in the Mapa tab.
 */
const BBOX = "-34.705,-58.531,-34.526,-58.335"; // south,west,north,east (Ciudad de Buenos Aires)
const CHAINS: { id: string; label: string; category: "supermarkets" | "fuel" | "restaurants"; re: string }[] = [
  { id: "carrefour", label: "Carrefour", category: "supermarkets", re: "^Carrefour" },
  { id: "coto", label: "Coto", category: "supermarkets", re: "^Coto" },
  { id: "dia", label: "Día", category: "supermarkets", re: "^(Supermercados )?D[ií]a$|^D[ií]a %" },
  { id: "ypf", label: "YPF", category: "fuel", re: "^YPF" },
  { id: "shell", label: "Shell", category: "fuel", re: "^Shell" },
  { id: "axion", label: "Axion", category: "fuel", re: "^Axion" },
];

interface El { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }

const q = `[out:json][timeout:60];(${CHAINS.flatMap((c) => ["node", "way"].map((t) => `${t}["name"~"${c.re}",i](${BBOX});`)).join("")});out center tags;`;
const res = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", headers: { "user-agent": USER_AGENT, "content-type": "application/x-www-form-urlencoded" }, body: "data=" + encodeURIComponent(q) });
if (!res.ok) throw new Error(`Overpass HTTP ${res.status}`);
const els = ((await res.json()) as { elements: El[] }).elements;

const stores = els.flatMap((e) => {
  const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
  const name = e.tags?.name ?? "";
  const chain = CHAINS.find((c) => new RegExp(c.re, "i").test(name));
  const shopLike = e.tags?.shop || e.tags?.amenity;
  if (!chain || lat == null || lon == null || !shopLike) return [];
  const addr = [e.tags?.["addr:street"], e.tags?.["addr:housenumber"]].filter(Boolean).join(" ");
  return [{ id: `${e.type[0]}${e.id}`, chain: chain.id, category: chain.category, name, lat: +lat.toFixed(5), lon: +lon.toFixed(5), addr: addr || undefined }];
});
mkdirSync("public", { recursive: true });
writeFileSync("public/stores.json", JSON.stringify({ generatedAt: new Date().toISOString(), bbox: BBOX, attribution: "© OpenStreetMap contributors (ODbL)", chains: CHAINS.map(({ id, label, category }) => ({ id, label, category })), stores }));
const by: Record<string, number> = {};
for (const s of stores) by[s.chain] = (by[s.chain] ?? 0) + 1;
console.log(`stores.json: ${stores.length} stores`, by);
