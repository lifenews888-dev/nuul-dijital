import { z } from "zod";
import { phoneMnSchema } from "@/lib/validations/phone";

const sku = z.string().min(1).max(80);
const seats = z.coerce.number().int().min(1).max(100_000);

export const licenseOrderSchema = z.object({
  /** Either a catalogue SKU with a seat count… */
  sku: sku.optional(),
  seats: seats.optional(),
  /** …or the token of a quotation to pay as quoted. */
  quoteToken: z.string().min(16).max(64).optional(),
  customerName: z.string().min(2).max(100),
  customerPhone: phoneMnSchema,
  company: z.string().max(200).optional(),
  regNumber: z.string().max(20).optional(),
  paymentMethod: z.enum(["QPAY", "BANK_TRANSFER"]).default("QPAY"),
  /** Microsoft Customer Agreement — required when a Microsoft licence is bought. */
  acceptMca: z.boolean().optional(),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "Үйлчилгээний нөхцөлийг зөвшөөрнө үү" }),
  }),
}).refine((d) => Boolean(d.quoteToken) || (Boolean(d.sku) && d.seats != null), {
  message: "sku+seats эсвэл quoteToken шаардлагатай",
});

export const instantQuoteSchema = z.object({
  items: z.array(z.object({ sku, seats })).min(1).max(20),
  company: z.string().min(2).max(200),
  regNumber: z.string().max(20).optional(),
  contactName: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(6).max(30),
  position: z.string().max(100).optional(),
  message: z.string().max(2000).optional(),
  /** Honeypot. */
  website: z.string().optional(),
});
