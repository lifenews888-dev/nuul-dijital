import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { getSessionUser } from "@/lib/admin";
import { can } from "@/lib/rbac";
import { buildDeck, deckEntry } from "@/lib/presentations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const PUBLIC_DIR = path.join(process.cwd(), "public");

/**
 * GET /api/admin/presentations/<key> — builds a presentation on the spot from
 * the current catalogue data and returns it as a .pptx download. Admin only.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const user = await getSessionUser();
  if (!user || !can(user.role, "leads", "read")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { key } = await params;
  const entry = deckEntry(key);
  if (!entry) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const origin = req.nextUrl.origin;
  const load = async (publicPath: string) => {
    const safe = path.normalize(publicPath).replace(/^(\.\.[/\\])+/, "");
    const mime = safe.endsWith(".png") ? "image/png" : "image/jpeg";
    let buf: Buffer;
    try {
      buf = await readFile(path.join(PUBLIC_DIR, safe));
    } catch {
      // Not traced into this function — fall back to the deployed static file.
      const res = await fetch(new URL(safe, origin));
      if (!res.ok) throw new Error(`Asset missing: ${safe}`);
      buf = Buffer.from(await res.arrayBuffer());
    }
    return `${mime};base64,${buf.toString("base64")}`;
  };

  const file = await buildDeck(key, load);
  if (!file) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const ascii = `${key}.pptx`;
  return new NextResponse(new Uint8Array(file), {
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "content-disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(entry.fileName)}`,
      "cache-control": "no-store",
    },
  });
}
