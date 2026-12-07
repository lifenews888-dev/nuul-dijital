import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/admin";
import { recordQuoteView } from "@/lib/licensing/quote-views";

/**
 * The quotation page posts here from the browser once it has loaded. Link
 * scanners and mail previews fetch the page without running scripts, so they
 * are not counted; neither is anyone signed in to the admin.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { token?: unknown } | null;
  const token = typeof body?.token === "string" ? body.token : "";
  if (!/^[\w-]{16,64}$/.test(token)) return new NextResponse(null, { status: 204 });
  if (await getSessionUser()) return new NextResponse(null, { status: 204 });
  await recordQuoteView(token);
  return new NextResponse(null, { status: 204 });
}
