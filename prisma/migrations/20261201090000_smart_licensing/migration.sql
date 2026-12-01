-- Smart licensing: a priced SKU catalogue, licence orders on the existing
-- service-order rails, and automation bookkeeping on licence enquiries.
--
-- Additive only: a new enum value, a new table and nullable columns. No row is
-- rewritten. IF NOT EXISTS keeps the file safe to replay.

-- AlterEnum
ALTER TYPE "ServiceType" ADD VALUE IF NOT EXISTS 'LICENSE';

-- AlterTable
ALTER TABLE "SoftwareQuote"
  ADD COLUMN IF NOT EXISTS "source" TEXT,
  ADD COLUMN IF NOT EXISTS "quoteNumber" TEXT,
  ADD COLUMN IF NOT EXISTS "accessToken" TEXT,
  ADD COLUMN IF NOT EXISTS "quotedItems" JSONB,
  ADD COLUMN IF NOT EXISTS "totalMnt" INTEGER,
  ADD COLUMN IF NOT EXISTS "validUntil" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "ackSentAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "adminAlertedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "followUpSentAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "stage" TEXT,
  ADD COLUMN IF NOT EXISTS "rfqSentAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "rfqAlertedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "distributorRepliedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "distributorItems" JSONB;

CREATE INDEX IF NOT EXISTS "SoftwareQuote_stage_idx" ON "SoftwareQuote"("stage");

CREATE UNIQUE INDEX IF NOT EXISTS "SoftwareQuote_quoteNumber_key" ON "SoftwareQuote"("quoteNumber");
CREATE UNIQUE INDEX IF NOT EXISTS "SoftwareQuote_accessToken_key" ON "SoftwareQuote"("accessToken");

-- CreateTable
CREATE TABLE IF NOT EXISTS "SoftwareProduct" (
    "id" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "vendorSlug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "edition" TEXT,
    "description" TEXT,
    "image" TEXT,
    "termMonths" INTEGER NOT NULL DEFAULT 12,
    "costPrice" DOUBLE PRECISION,
    "costCurrency" TEXT NOT NULL DEFAULT 'USD',
    "marginPct" DOUBLE PRECISION,
    "priceMntOverride" INTEGER,
    "minSeats" INTEGER NOT NULL DEFAULT 1,
    "maxSeats" INTEGER NOT NULL DEFAULT 1000,
    "instantBuy" BOOLEAN NOT NULL DEFAULT true,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "order" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SoftwareProduct_pkey" PRIMARY KEY ("id")
);

-- In case the table was created by an earlier draft of this file.
ALTER TABLE "SoftwareProduct" ADD COLUMN IF NOT EXISTS "image" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "SoftwareProduct_sku_key" ON "SoftwareProduct"("sku");
CREATE INDEX IF NOT EXISTS "SoftwareProduct_vendorSlug_active_order_idx" ON "SoftwareProduct"("vendorSlug", "active", "order");
