import { NextResponse } from "next/server";
import { z } from "zod";
import { guardMutation } from "@/lib/security";
import { idFromBriefClarifyToken, saveBriefAnswers } from "@/lib/brief-clarify";

const answer = z.object({
  value: z.union([z.string().max(3000), z.array(z.string().max(200)).max(12)]),
  other: z.string().max(500).optional(),
  unsure: z.boolean().optional(),
});
const body = z.object({
  token: z.string().min(10).max(200),
  answers: z.record(z.string().max(40), answer),
});

/** The client's answers to our clarifying questions. */
export async function POST(req: Request) {
  const { response } = await guardMutation(req, { key: "brief-clarify", limit: 10, windowMs: 60_000 });
  if (response) return response;
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Мэдээлэл дутуу байна" }, { status: 400 });
  const id = idFromBriefClarifyToken(parsed.data.token);
  if (!id) return NextResponse.json({ error: "Холбоос хүчингүй" }, { status: 404 });
  try {
    const saved = await saveBriefAnswers(id, parsed.data.answers);
    if (!saved) return NextResponse.json({ error: "Дор хаяж нэг асуултад хариулна уу" }, { status: 400 });
    return NextResponse.json({ ok: true, saved });
  } catch (err) {
    if ((err as Error).message === "NOT_FOUND") return NextResponse.json({ error: "Хүсэлт олдсонгүй" }, { status: 404 });
    console.error("[brief/clarify]", err);
    return NextResponse.json({ error: "Серверийн алдаа" }, { status: 500 });
  }
}
