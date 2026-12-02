-- Company confidential: whether the end user's identity was disclosed to the distributor.
ALTER TABLE "SoftwareQuote" ADD COLUMN IF NOT EXISTS "endUserDisclosure" JSONB;
