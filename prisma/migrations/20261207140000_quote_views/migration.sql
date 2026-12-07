-- Licence quotations: when the buyer opened the quotation page, and how often.
ALTER TABLE "SoftwareQuote" ADD COLUMN IF NOT EXISTS "quoteViewCount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "SoftwareQuote" ADD COLUMN IF NOT EXISTS "quoteFirstViewedAt" TIMESTAMP(3);
ALTER TABLE "SoftwareQuote" ADD COLUMN IF NOT EXISTS "quoteLastViewedAt" TIMESTAMP(3);
