import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { guardMutation } from "@/lib/security";
import { idFromDistributorToken } from "@/lib/licensing/clarify";
import { distributorAsks, distributorPrices, distributorRepliesNuul } from "@/lib/licensing/rfq-thread";
import type { RequestedItem } from "@/data/license-guide";

const body = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("price"),
    token: z.string().min(10).max(200),
    note: z.string().max(2000).optional(),
    /** Answer to our open questions, sent together with the prices. */
    answer: z.string().max(4000).optional(),
    lines: z
      .array(
        z.object({
          name: z.string().min(1).max(200),
          seats: z.coerce.number().int().positive().max(100000),
          termMonths: z.coerce.number().int().positive().max(120),
          cost: z.coerce.number().positive(),
          currency: z.enum(["USD", "MNT"]),
        })
      )
      .min(1)
      .max(30),
  }),
  z.object({
    action: z.literal("reply"),
    token: z.string().min(10).max(200),
    question: z.string().min(2).max(4000),
  }),
  z.object({
    action: z.literal("ask"),
    token: z.string().min(10).max(200),
    question: z.string().min(5).max(4000),
  }),
]);

/** Distributor reply page → price the request, or ask the end customer. */
export async function POST(req: Request) {
  const { response } = await guardMutation(req, { key: "distributor-rfq", limit: 20, windowMs: 60_000 });
  if (response) return response;
  try {
    const parsed = body.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Мэдээлэл дутуу байна" }, { status: 400 });
    const d = parsed.data;
    const id = idFromDistributorToken(d.token);
    if (!id) return NextResponse.json({ error: "Холбоос хүчингүй" }, { status: 404 });
    const q = await db.softwareQuote.findUnique({ where: { id } });
    if (!q) return NextResponse.json({ error: "Хүсэлт олдсонгүй" }, { status: 404 });
    if (["QUOTED", "WON", "LOST"].includes(q.stage ?? "")) {
      return NextResponse.json({ error: "Энэ хүсэлт хаагдсан" }, { status: 409 });
    }

    if (d.action === "reply") {
      await distributorRepliesNuul(id, d.question.trim());
      return NextResponse.json({ ok: true });
    }
    if (d.action === "ask") {
      await distributorAsks(id, d.question.trim());
      return NextResponse.json({ ok: true });
    }
    const items = Array.isArray(q.requestedItems) ? (q.requestedItems as unknown as RequestedItem[]) : [];
    const vendorSlug = items[0]?.vendor || q.vendor?.split(",")[0]?.trim().toLowerCase() || undefined;
    if (d.answer?.trim()) await distributorRepliesNuul(id, d.answer.trim());
    const r = await distributorPrices(id, d.lines.map((l) => ({ ...l, marginPct: null })), d.note, vendorSlug);
    return NextResponse.json({ ok: true, quoted: r.quoted });
  } catch (err) {
    console.error("[distributor/rfq]", err);
    return NextResponse.json({ error: "Серверийн алдаа" }, { status: 500 });
  }
}
