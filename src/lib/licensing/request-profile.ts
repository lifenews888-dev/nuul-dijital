import type { PrismaClient } from "@prisma/client";
import { db } from "@/lib/db";
import { readProfile, type RequestProfile } from "@/data/license-advisory";

/**
 * SoftwareQuote.requestProfile through raw SQL.
 *
 * The column is deliberately not in the Prisma model: Prisma selects every
 * model column on every read, so one unmigrated column takes down the whole
 * licence-request list and drops new enquiries. Raw SQL touches it only here,
 * and both helpers fail soft when the column does not exist yet.
 */
export async function saveRequestProfile(client: PrismaClient, id: string, profile: RequestProfile): Promise<void> {
  await client.$executeRaw`UPDATE "SoftwareQuote" SET "requestProfile" = ${JSON.stringify(profile)}::jsonb WHERE "id" = ${id}`;
}

export async function loadRequestProfile(id: string): Promise<RequestProfile | null> {
  if (!process.env.DATABASE_URL) return null;
  try {
    const rows = await db.$queryRaw<{ requestProfile: unknown }[]>`SELECT "requestProfile" FROM "SoftwareQuote" WHERE "id" = ${id}`;
    return readProfile(rows[0]?.requestProfile);
  } catch {
    return null;
  }
}
