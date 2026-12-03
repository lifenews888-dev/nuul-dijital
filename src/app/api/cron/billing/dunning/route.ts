import { cronAuthorized } from "@/lib/cron-auth";
import { NextResponse } from "next/server";
import { runDunning } from "@/lib/billing/renewal";

export const runtime = "nodejs";
export const maxDuration = 60;

/** Daily cron — past-due reminders and OVERDUE transitions. */
export async function GET(req: Request) {
  if (!cronAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runDunning();
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("[cron/billing/dunning]", err);
    return NextResponse.json({ error: "Dunning job failed" }, { status: 500 });
  }
}