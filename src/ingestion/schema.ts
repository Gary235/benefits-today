import { z } from "zod";

const iso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const BenefitSchema = z.object({
  id: z.string().min(3),
  source: z.enum(["galicia", "santander", "bbva", "nacion", "provincia", "mercadopago", "modo", "naranjax", "osde", "deel"]),
  category: z.enum(["supermarkets", "fuel", "restaurants", "clothing", "pharmacy", "other"]),
  merchant: z.string().min(1).max(80),
  title: z.string().min(1).max(160),
  discountPct: z.number().gt(0).lte(100),
  refundCap: z.number().positive().nullable(),
  capPeriod: z.string().optional(),
  minPurchase: z.number().positive().optional(),
  conditions: z.array(z.string()),
  daysValid: z.array(z.number().int().min(0).max(6)).min(1),
  validFrom: iso,
  validTo: iso,
  requires: z.array(z.string()).min(1),
  fetchedAt: z.string().datetime({ offset: true }),
  url: z.string().url(),
  capKnown: z.boolean().optional(),
  provenance: z.object({
    sourceUrl: z.string().url(),
    method: z.enum(["html", "json-api", "browser-render"]),
    termsStatus: z.enum(["terms-restrict", "unknown", "ok"]),
  }),
}).refine((b) => b.validFrom <= b.validTo, { message: "validFrom after validTo" });

export const FileSchema = z.object({
  generatedAt: z.string().datetime({ offset: true }),
  sources: z.array(z.object({
    id: z.string(), status: z.string(), count: z.number(), termsStatus: z.string(), enabled: z.boolean(), detail: z.string().optional(),
  })),
  benefits: z.array(BenefitSchema),
});
export type BenefitsFile = z.infer<typeof FileSchema>;
