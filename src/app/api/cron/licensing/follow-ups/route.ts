import { cronAuthorized } from "@/lib/cron-auth";
import { NextResponse } from "next/server";
import { runLicensingFollowUps } from "@/lib/licensing/quotes";

export const runtime = "nodejs";
export const maxDuration = 60;

/** Hourly in the working day — unanswered enquiries, quote nudges, 30-day licence reminders. */
export async function GET(req: Request) {
  if (!cronAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const result = await runLicensingFollowUps();
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("[cron/licensing/follow-ups]", err);
    return NextResponse.json({ error: "Follow-up job failed" }, { status: 500 });
  }
}
