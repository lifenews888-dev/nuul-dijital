import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getAutomationSettings, syncUsdRate } from "@/lib/licensing/automation";
import { CONTENT_TAG } from "@/lib/content";
import { SETTINGS_TAG } from "@/lib/settings";

export const runtime = "nodejs";
export const maxDuration = 30;

/** Daily — official Bank of Mongolia USD rate; every USD-costed price follows. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const auto = await getAutomationSettings();
  if (!auto.fxAuto) return NextResponse.json({ ok: true, skipped: "fxAuto off" });

  const result = await syncUsdRate();
  if (result.ok && result.changed) {
    revalidateTag(SETTINGS_TAG);
    revalidateTag(CONTENT_TAG);
  }
  if (!result.ok) console.warn("[cron/licensing/fx-rate]", result.reason);
  return NextResponse.json(result, { status: result.ok ? 200 : 502 });
}
