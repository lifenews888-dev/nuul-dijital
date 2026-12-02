import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/admin";
import { can } from "@/lib/rbac";
import { getVapidKeys, listPushSubscriptions, removePushSubscription, savePushSubscription, sendAdminPush } from "@/lib/push";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const subSchema = z.object({
  endpoint: z.string().url().max(1000),
  keys: z.object({ p256dh: z.string().min(10).max(300), auth: z.string().min(5).max(100) }),
});

async function guard() {
  const user = await getSessionUser();
  if (!user || !can(user.role, "leads", "read")) return null;
  return user;
}

/** Public VAPID key + how many devices are subscribed. */
export async function GET() {
  if (!(await guard())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const [{ publicKey }, subs] = await Promise.all([getVapidKeys(), listPushSubscriptions()]);
  return NextResponse.json({ publicKey, devices: subs.length }, { headers: { "cache-control": "no-store" } });
}

/** Subscribe this device, or ?test=1 to send a test push to every device. */
export async function POST(req: Request) {
  const user = await guard();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (new URL(req.url).searchParams.get("test") === "1") {
    const sent = await sendAdminPush({ title: "Туршилт — push мэдэгдэл ажиллаж байна", body: "Шинэ хүсэлт ирэхэд ингэж мэдэгдэнэ.", url: "/admin/inbox", tag: "nuul-test" });
    return NextResponse.json({ ok: sent > 0, sent });
  }
  const parsed = subSchema.safeParse((await req.json().catch(() => null))?.subscription);
  if (!parsed.success) return NextResponse.json({ error: "Invalid subscription" }, { status: 400 });
  const device = req.headers.get("user-agent")?.slice(0, 160) ?? undefined;
  const devices = await savePushSubscription(parsed.data, { user: user.email ?? undefined, device });
  return NextResponse.json({ ok: true, devices });
}

/** Unsubscribe this device. */
export async function DELETE(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const endpoint = (await req.json().catch(() => null))?.endpoint;
  if (typeof endpoint === "string") await removePushSubscription(endpoint);
  return NextResponse.json({ ok: true });
}
