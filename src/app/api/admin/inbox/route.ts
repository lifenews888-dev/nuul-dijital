import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/admin";
import { can } from "@/lib/rbac";
import { getInboxItems } from "@/lib/admin-inbox";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Latest incoming requests for the admin bell (polled every ~30s). */
export async function GET() {
  const user = await getSessionUser();
  if (!user || !can(user.role, "leads", "read")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const items = await getInboxItems({ limit: 30, days: 14 });
  return NextResponse.json({ items, now: new Date().toISOString() }, { headers: { "cache-control": "no-store" } });
}
