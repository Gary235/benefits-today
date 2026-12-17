import type { Benefit } from "../types";

// ILLUSTRATIVE seed data modelled on typical Argentine promos.
// NOT verified against live sources; the ingestion pipeline replaces it.
const FETCHED = "2026-12-17T06:00:00-03:00";
const FROM = "2026-12-01";
const TO = "2027-01-31";
const ALL = [0, 1, 2, 3, 4, 5, 6];

type Seed = Omit<Benefit, "validFrom" | "validTo" | "fetchedAt" | "provenance">;
const mk = (b: Seed): Benefit => ({
  ...b, validFrom: FROM, validTo: TO, fetchedAt: FETCHED,
  provenance: { sourceUrl: "seed", method: "seed", termsStatus: "seed" },
});

export const SEED_BENEFITS: Benefit[] = [
  // Supermarkets
  mk({ id: "prov-carrefour", source: "provincia", category: "supermarkets", merchant: "Carrefour", title: "20% con Cuenta DNI", discountPct: 20, refundCap: 6000, capPeriod: "por semana", conditions: ["Pago con QR de Cuenta DNI"], daysValid: [4], requires: ["provincia-cuentadni"] }),
  mk({ id: "nacion-coto", source: "nacion", category: "supermarkets", merchant: "Coto", title: "25% con Nación Go", discountPct: 25, refundCap: 8000, capPeriod: "por mes", conditions: ["Pago con QR Nación Go", "Tope por cuenta"], daysValid: [3], requires: ["nacion-debit"] }),
  mk({ id: "galicia-jumbo", source: "galicia", category: "supermarkets", merchant: "Jumbo", title: "30% con Galicia Visa", discountPct: 30, refundCap: 10000, capPeriod: "por mes", minPurchase: 20000, conditions: ["Solo tarjeta de crédito Visa", "Compra mínima $20.000"], daysValid: [6], requires: ["galicia-visa"] }),
  mk({ id: "santander-disco", source: "santander", category: "supermarkets", merchant: "Disco / Vea", title: "20% con Santander", discountPct: 20, refundCap: 7500, capPeriod: "por semana", conditions: ["Débito o crédito Santander", "Una compra por día"], daysValid: [2, 4], requires: ["santander-mc", "santander-visa"] }),
  mk({ id: "bbva-dia", source: "bbva", category: "supermarkets", merchant: "Día", title: "15% con BBVA Visa", discountPct: 15, refundCap: 4000, capPeriod: "por semana", conditions: ["Tarjeta Visa BBVA"], daysValid: [1, 2, 3, 4, 5], requires: ["bbva-visa"] }),
  mk({ id: "mp-carrefour", source: "mercadopago", category: "supermarkets", merchant: "Carrefour", title: "10% pagando con QR", discountPct: 10, refundCap: 5000, capPeriod: "por mes", conditions: ["QR de Mercado Pago", "Reintegro en saldo"], daysValid: ALL, requires: ["mp-wallet"] }),
  mk({ id: "modo-changomas", source: "modo", category: "supermarkets", merchant: "Changomás", title: "20% con MODO", discountPct: 20, refundCap: 6000, capPeriod: "por semana", conditions: ["Pago con MODO desde app bancaria adherida"], daysValid: [4, 5], requires: ["modo-wallet"] }),
  mk({ id: "naranjax-coto", source: "naranjax", category: "supermarkets", merchant: "Coto", title: "15% con Naranja X", discountPct: 15, refundCap: 5000, capPeriod: "por mes", conditions: ["Tarjeta Naranja X en 1 pago"], daysValid: [0, 6], requires: ["naranjax-card"] }),
  mk({ id: "deel-jumbo", source: "deel", category: "supermarkets", merchant: "Jumbo", title: "5% con Deel Card", discountPct: 5, refundCap: 3000, capPeriod: "por mes", conditions: ["Solo compras en pesos con Deel Card"], daysValid: ALL, requires: ["deel-card"] }),

  // Fuel
  mk({ id: "galicia-ypf", source: "galicia", category: "fuel", merchant: "YPF", title: "20% en nafta con Galicia", discountPct: 20, refundCap: 6000, capPeriod: "por mes", conditions: ["Débito Galicia", "Solo combustibles líquidos"], daysValid: [3, 4], requires: ["galicia-debit"] }),
  mk({ id: "mp-ypf", source: "mercadopago", category: "fuel", merchant: "YPF", title: "10% con app YPF + Mercado Pago", discountPct: 10, refundCap: 4000, capPeriod: "por mes", conditions: ["Pagar desde la app YPF con MP"], daysValid: ALL, requires: ["mp-wallet"] }),
  mk({ id: "modo-shell", source: "modo", category: "fuel", merchant: "Shell", title: "15% con MODO", discountPct: 15, refundCap: 5000, capPeriod: "por semana", minPurchase: 15000, conditions: ["Compra mínima $15.000"], daysValid: [4, 5], requires: ["modo-wallet"] }),
  mk({ id: "nacion-ypf", source: "nacion", category: "fuel", merchant: "YPF", title: "Descuento en YPF con Nación Go", discountPct: 12, refundCap: 3500, capPeriod: "por mes", conditions: ["QR Nación Go", "Hasta 2 cargas por mes"], daysValid: [1, 2, 3, 4, 5], requires: ["nacion-debit"] }),
  mk({ id: "osde-axion", source: "osde", category: "fuel", merchant: "Axion", title: "8% para socios OSDE", discountPct: 8, refundCap: 2500, capPeriod: "por mes", conditions: ["Presentar credencial digital OSDE", "Pago en efectivo o débito"], daysValid: ALL, requires: ["osde-member"] }),
  mk({ id: "santander-shell", source: "santander", category: "fuel", merchant: "Shell", title: "15% con Santander", discountPct: 15, refundCap: 4500, capPeriod: "por mes", conditions: ["Crédito Santander"], daysValid: [2], requires: ["santander-mc", "santander-visa"] }),

  // Restaurants
  mk({ id: "galicia-resto", source: "galicia", category: "restaurants", merchant: "Restaurantes adheridos", title: "25% en gastronomía", discountPct: 25, refundCap: 8000, capPeriod: "por mes", conditions: ["Galicia Visa crédito", "Locales adheridos"], daysValid: [4], requires: ["galicia-visa"] }),
  mk({ id: "bbva-resto", source: "bbva", category: "restaurants", merchant: "Mostaza", title: "30% en Mostaza", discountPct: 30, refundCap: 3000, capPeriod: "por semana", conditions: ["Pago en local con BBVA Visa"], daysValid: [4, 5], requires: ["bbva-visa"] }),
  mk({ id: "mp-mcdonalds", source: "mercadopago", category: "restaurants", merchant: "McDonald's", title: "Descuento con Mercado Pago", discountPct: 20, refundCap: 2500, capPeriod: "por semana", conditions: ["QR / app McDonald's con MP"], daysValid: [3, 4], requires: ["mp-wallet"] }),
  mk({ id: "modo-resto", source: "modo", category: "restaurants", merchant: "Starbucks", title: "30% con MODO", discountPct: 30, refundCap: 4000, capPeriod: "por mes", conditions: ["Consumo en local", "Hasta 2 usos por mes"], daysValid: [4], requires: ["modo-wallet"] }),
  mk({ id: "provincia-resto", source: "provincia", category: "restaurants", merchant: "Rapipago Gastro", title: "20% en gastronomía con Cuenta DNI", discountPct: 20, refundCap: 5000, capPeriod: "por semana", conditions: ["QR Cuenta DNI"], daysValid: [4, 5], requires: ["provincia-cuentadni"] }),
  mk({ id: "osde-resto", source: "osde", category: "restaurants", merchant: "Restaurantes OSDE Club", title: "15% para socios", discountPct: 15, refundCap: null, conditions: ["Mostrar credencial", "Solo locales adheridos", "No acumulable"], daysValid: [1, 2, 3, 4], requires: ["osde-member"] }),
  mk({ id: "deel-resto", source: "deel", category: "restaurants", merchant: "Rappi", title: "10% en Rappi con Deel Card", discountPct: 10, refundCap: 2000, capPeriod: "por mes", minPurchase: 8000, conditions: ["Compra mínima $8.000"], daysValid: ALL, requires: ["deel-card"] }),
  mk({ id: "naranjax-resto", source: "naranjax", category: "restaurants", merchant: "Burger King", title: "25% con Naranja X", discountPct: 25, refundCap: 3000, capPeriod: "por semana", conditions: ["Tarjeta Naranja X"], daysValid: [4], requires: ["naranjax-card"] }),
];
