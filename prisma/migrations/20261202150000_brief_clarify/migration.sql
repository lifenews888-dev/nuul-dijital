-- Clarifying questions for project briefs and the client's answers.
ALTER TABLE "ProjectBrief" ADD COLUMN IF NOT EXISTS "clarify" JSONB;
ALTER TABLE "ProjectBrief" ADD COLUMN IF NOT EXISTS "clarifySentAt" TIMESTAMP(3);
ALTER TABLE "ProjectBrief" ADD COLUMN IF NOT EXISTS "clarifyAnsweredAt" TIMESTAMP(3);
