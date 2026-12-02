import { NextResponse } from "next/server";
import { sendDigest } from "@/lib/admin-digest";

export const runtime = "nodejs";
export const maxDuration = 30;

/** Daily 09:00 Ulaanbaatar (01:00 UTC) — what is waiting on us, in one email. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await sendDigest();
  return NextResponse.json(result);
}
