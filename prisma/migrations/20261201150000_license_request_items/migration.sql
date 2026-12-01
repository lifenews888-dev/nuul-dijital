-- Structured licence request lines + organisation type (idempotent)
ALTER TABLE "SoftwareQuote" ADD COLUMN IF NOT EXISTS "orgType" TEXT;
ALTER TABLE "SoftwareQuote" ADD COLUMN IF NOT EXISTS "requestedItems" JSONB;
ALTER TABLE "SoftwareQuote" ADD COLUMN IF NOT EXISTS "clarifySentAt" TIMESTAMP(3);
ALTER TABLE "SoftwareQuote" ADD COLUMN IF NOT EXISTS "msTenant" JSONB;
