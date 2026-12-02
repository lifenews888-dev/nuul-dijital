-- Licence requests: the buyer's environment and procurement answers.
ALTER TABLE "SoftwareQuote" ADD COLUMN IF NOT EXISTS "requestProfile" JSONB;
