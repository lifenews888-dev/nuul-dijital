import { NextResponse } from "next/server";
import { createInstantQuote, InstantQuoteError } from "@/lib/licensing/quotes";
import { guardMutation } from "@/lib/security";
import { instantQuoteSchema } from "@/lib/validations/licensing";

export const runtime = "nodejs";

/** Price the request, write the quotation, email it — in one round trip. */
export async function POST(req: Request) {
  const { response } = await guardMutation(req, { key: "instant-quote", limit: 5, windowMs: 60_000 });
  if (response) return response;

  const parsed = instantQuoteSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }
  const { website, ...input } = parsed.data;
  if (website) return NextResponse.json({ ok: true });

  try {
    const quote = await createInstantQuote(input);
    return NextResponse.json({
      ok: true,
      quoteNumber: quote.quoteNumber,
      url: `/software/quote/${quote.accessToken}`,
    });
  } catch (err) {
    if (err instanceof InstantQuoteError) {
      return NextResponse.json(
        { error: err.code, message: err.message, unpriced: err.unpriced },
        { status: err.code === "UNPRICED" ? 422 : 503 }
      );
    }
    console.error("[software/instant-quote]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
