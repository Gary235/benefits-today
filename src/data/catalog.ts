import type { Instrument, Source } from "../types";

export const SOURCES: Source[] = [
  { id: "galicia", name: "Banco Galicia", kind: "bank" },
  { id: "santander", name: "Santander", kind: "bank" },
  { id: "bbva", name: "BBVA", kind: "bank" },
  { id: "nacion", name: "Banco Nación", kind: "bank" },
  { id: "provincia", name: "Banco Provincia", kind: "bank" },
  { id: "mercadopago", name: "Mercado Pago", kind: "wallet" },
  { id: "modo", name: "MODO", kind: "wallet" },
  { id: "naranjax", name: "Naranja X", kind: "wallet" },
  { id: "osde", name: "OSDE", kind: "health" },
  { id: "deel", name: "Deel", kind: "work" },
];

export const INSTRUMENTS: Instrument[] = [
  { id: "galicia-visa", label: "Galicia Visa crédito", source: "galicia", type: "credit" },
  { id: "galicia-mc", label: "Galicia Mastercard crédito", source: "galicia", type: "credit" },
  { id: "galicia-debit", label: "Galicia débito", source: "galicia", type: "debit" },
  { id: "santander-mc", label: "Santander Mastercard", source: "santander", type: "credit" },
  { id: "santander-visa", label: "Santander Visa", source: "santander", type: "credit" },
  { id: "bbva-visa", label: "BBVA Visa", source: "bbva", type: "credit" },
  { id: "nacion-debit", label: "Banco Nación débito (Nación Go)", source: "nacion", type: "debit" },
  { id: "provincia-cuentadni", label: "Cuenta DNI (Banco Provincia)", source: "provincia", type: "debit" },
  { id: "mp-wallet", label: "Mercado Pago (saldo / tarjeta)", source: "mercadopago", type: "wallet" },
  { id: "modo-wallet", label: "MODO (con cualquier banco)", source: "modo", type: "wallet" },
  { id: "naranjax-card", label: "Tarjeta Naranja X", source: "naranjax", type: "credit" },
  { id: "osde-member", label: "Socio OSDE", source: "osde", type: "membership" },
  { id: "deel-card", label: "Deel Card", source: "deel", type: "membership" },
];

export const sourceName = (id: string) => SOURCES.find((s) => s.id === id)?.name ?? id;
