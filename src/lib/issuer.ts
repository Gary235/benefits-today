import type { SourceId } from "../types";

/** Small flat swatch next to the issuer name (no logos, no gradients). Decorative: the name is always written out. */
export const ISSUER_COLOR: Record<SourceId, string> = {
  galicia: "#c2410c", santander: "#b91c1c", bbva: "#1e3a8a", nacion: "#0369a1", provincia: "#0f766e",
  mercadopago: "#0284c7", modo: "#6d28d9", naranjax: "#ea580c", osde: "#0e7490", deel: "#475569",
};
