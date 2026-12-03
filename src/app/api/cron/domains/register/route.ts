import { cronAuthorized } from "@/lib/cron-auth";
import { NextResponse } from "next/server";
import { processAutoRegistration } from "@/lib/domains/jobs/register";

export const runtime = "nodejs";
export const maxDuration = 60;

/** Periodic cron — NO requireDomainsModule (in-flight auto-register must run). */
export async function GET(req: Request) {
  if (!cronAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await processAutoRegistration();
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("[cron/domains/register]", err);
    return NextResponse.json({ error: "Register job failed" }, { status: 500 });
  }
}