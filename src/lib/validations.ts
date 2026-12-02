import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  company: z.string().optional(),
  message: z.string().min(5),
});

export const quoteSchema = z.object({
  services: z.array(z.string()).min(1),
  budget: z.string().min(1),
  timeline: z.string().min(1),
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  company: z.string().optional(),
  details: z.string().optional(),
});

export const subscribeSchema = z.object({
  email: z.string().email(),
});

export const meetingSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  company: z.string().optional(),
  preferredAt: z.string().min(2),
  topic: z.string().optional(),
  message: z.string().optional(),
});

export const briefSchema = z.object({
  name: z.string().min(2),
  phone: z.string().optional(),
  email: z.string().email(),
  company: z.string().optional(),
  location: z.string().optional(),
  social: z.string().optional(),
  services: z.array(z.string()).default([]),
  projectTypes: z.array(z.string()).default([]),
  domainStatus: z.string().optional(),
  domainName: z.string().optional(),
  hosting: z.boolean().nullable().optional(),
  hasLogo: z.boolean().nullable().optional(),
  about: z.string().optional(),
  goal: z.string().optional(),
  audience: z.string().optional(),
  colors: z.string().optional(),
  pages: z.array(z.string()).default([]),
  features: z.array(z.string()).default([]),
  needsAuth: z.boolean().nullable().optional(),
  references: z.array(z.string()).default([]),
  timeline: z.string().optional(),
  budget: z.string().optional(),
  notes: z.string().optional(),
  journeyId: z.string().cuid().optional(),
});

export const serviceWaitlistSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2).optional(),
  service: z.enum(["hosting", "email", "ssl"]),
  plan: z.string().optional(),
  journeyId: z.string().cuid().optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type QuoteInput = z.infer<typeof quoteSchema>;
export type BriefInput = z.infer<typeof briefSchema>;

/** Treats an empty form value as "not answered" before an enum sees it. */
function emptyToUndefined<T extends z.ZodTypeAny>(schema: T) {
  return z.preprocess((v) => (v === "" ? undefined : v), schema.optional());
}

export const softwareQuoteSchema = z.object({
  company: z.string().min(2),
  regNumber: z.string().optional(),
  contactName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(6),
  vendor: z.string().optional(),
  /** Free-text fallback; filled from `items` when the picker is used. */
  products: z.string().optional(),
  /* Coercion turns "" into 0, which then fails .positive() -- so leaving this
     optional field blank rejected the entire enquiry with a 400. */
  seats: emptyToUndefined(z.coerce.number().int().positive()),
  term: z.string().optional(),
  message: z.string().optional(),
  /* Intake detail. Optional so an enquiry is never blocked on them, but each
     one saves a round trip: a renewal without its licence numbers, or a tender
     mistaken for a direct sale, costs another email either way. */
  /* An unselected <select> posts "" rather than omitting itself, and "" is not
     a member of these enums, so without this the whole submission would 400 on
     a field nobody had to fill in. */
  purchaseType: emptyToUndefined(z.enum(["NEW", "RENEWAL", "BOTH"])),
  existingLicense: z.string().optional(),
  position: z.string().optional(),
  neededBy: z.string().optional(),
  procurement: emptyToUndefined(z.enum(["DIRECT", "TENDER", "RESEARCH"])),
  orgType: emptyToUndefined(z.enum(["COMMERCIAL", "GOVERNMENT", "EDUCATION", "NONPROFIT"])),
  /** Environment and procurement answers (see src/data/license-advisory.ts). */
  requestProfile: z
    .object({
      employees: emptyToUndefined(z.coerce.number().int().positive().max(1000000)),
      current: z.string().max(500).optional(),
      deployment: z.string().max(80).optional(),
      budget: z.string().max(80).optional(),
      documents: z.array(z.string().max(80)).max(12).optional(),
      setupHelp: z.string().max(20).optional(),
      vendor: z.record(z.string().max(60), z.record(z.string().max(60), z.string().max(300))).optional(),
    })
    .optional(),
  /** Structured lines from the product picker (see src/data/license-guide.ts). */
  items: z
    .array(
      z.object({
        vendor: z.string().max(80),
        vendorName: z.string().max(120).optional(),
        product: z.string().max(200),
        edition: z.string().max(200).optional(),
        model: z.string().max(80).optional(),
        qty: emptyToUndefined(z.coerce.number().int().positive().max(100000)),
        purchase: emptyToUndefined(z.enum(["NEW", "RENEWAL"])),
        note: z.string().max(500).optional(),
      })
    )
    .max(20)
    .optional(),
  /** Microsoft tenant details — see MsTenant in src/data/license-guide.ts */
  msTenant: z
    .object({
      has: z.enum(["YES", "NO", "UNKNOWN"]).optional(),
      domain: z.string().max(200).optional(),
      tenantId: z.string().max(60).optional(),
      adminEmail: z.string().email().max(200).optional().or(z.literal("")),
      azureOwners: z.array(z.string().email().max(200)).max(2).optional(),
    })
    .optional(),
  /** Honeypot — accepted by the schema so the route can drop bots quietly. */
  website: z.string().optional(),
});

export type SoftwareQuoteInput = z.infer<typeof softwareQuoteSchema>;
