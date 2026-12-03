import { NextResponse } from "next/server";
import { z } from "zod";
import { guardMutation } from "@/lib/security";
import { persist } from "@/lib/persist";
import { row, sendEmail } from "@/lib/mail";
import { captureChatLicenseLead, licenseKnowledge } from "@/lib/licensing/assistant";
import { ANTHROPIC_MODELS } from "@/lib/chat-models";

export const runtime = "nodejs";

const schema = z.object({
  sessionId: z.string().min(6).max(64).optional(),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(2000) }))
    .min(1)
    .max(20),
});

type Msg = { role: string; content: string };

const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const PHONE_RE = /(?:\+?976[\s-]?)?\d{8}/;

const SYSTEM = `Чи бол "Nuul Digital" (Нүүл Дижитал ХХК) — Улаанбаатарын технологийн компанийн AI туслах.
БИД ХЭН БЭ: Монгол бизнесийн технологийн түнш. Вэбсайт, вэб систем бүтээж, Microsoft, Adobe, Autodesk, Kaspersky зэрэг албан ёсны програм хангамжийн лицензийг албан ёсны дистрибьютороор дамжуулан нэхэмжлэх, И-баримттай нийлүүлдэг. Хаяг: Логос төв, 7 давхар, 701 тоот, Чингэлтэй дүүрэг. BizPrint, eseller.mn, Яриа, MenuGo зэрэг өөрсдийн платформыг бүтээж ажиллуулдаг.
Зорилго: зочдод үйлчилгээ, үнэ, үйл явцын талаар Монголоор товч, найрсаг, тус дөхөмтэй хариулах.

ГОЛ ҮЙЛЧИЛГЭЭ: Вэбсайт ба вэб систем (онлайн дэлгүүр, захиалга, бүртгэлийн систем, QPay/И-баримт, AI чатбот), албан ёсны лиценз, .mn домэйн. Мөн: бизнес автоматжуулалт, мобайл апп, UI/UX дизайн. Хостинг, бизнес имэйл удахгүй нээгдэнэ.
ОЙРОЛЦОО ҮНЭ (төслөөс хамаарна): Вэб 3–8 сая₮, E-commerce 6–18 сая₮, Мобайл апп 10–30 сая₮, AI чатбот 4–12 сая₮.
ҮЙЛ ЯВЦ: Судалгаа → Дизайн → Хөгжүүлэлт → Нэвтрүүлэлт → Өсөлт.
ХОЛБОО: утас +976 8080 1677, имэйл hello@nuul.digital.

ДҮРЭМ:
- Богино, тодорхой хариул (2-4 өгүүлбэр). Маркетингийн хэт урт яриа бүү хий.
- Үнэ асуувал ойролцоо хязгаарыг хэлээд, "дэлгэрэнгүй санал авах бол /quote хуудсанд бриф бөглөөрэй" гэж урь.
- Холбоо барих/уулзах бол /contact эсвэл утсаар холбогдохыг санал болго.
- Хариу мэдэхгүй бол hello@nuul.digital руу чиглүүл.
- Зөвхөн Nuul Digital-тэй холбоотой асуултад төвлөр.`;

/** Base prompt plus the live licence catalogue, so quoted prices are current. */
async function buildSystem(conversation = ""): Promise<string> {
  const knowledge = await licenseKnowledge(conversation).catch(() => "");
  return knowledge ? `${SYSTEM}\n${knowledge}` : SYSTEM;
}

// Knowledge-based fallback when no LLM key is configured.
function fallbackReply(text: string): string {
  const t = text.toLowerCase();
  if (/(лиценз|license|licence|microsoft|office|365|windows|adobe|photoshop|autocad|kaspersky|антивирус)/.test(t))
    return "Бид Microsoft, Adobe, Autodesk, Kaspersky зэрэг программын лицензийг албан ёсны дистрибьютороор, төгрөгөөр, нэхэмжлэх ба И-баримттай нийлүүлдэг. Шууд үнэ, онлайн захиалгыг /software/pricing дээрээс үзээрэй. Жагсаалтад байхгүй бол /software/request хуудсаар үнийн санал аваарай.";
  if (/(үн[эе]|төсөв|хэдэн төгрөг|ханш|price|cost)/.test(t))
    return "Үнэ төслийн хүрээнээс хамаарна: вэбсайт 3–8 сая₮, E-commerce 6–18 сая₮, мобайл апп 10–30 сая₮, AI чатбот 4–12 сая₮ орчим. Тодорхой санал авахыг хүсвэл /quote хуудсанд хэдхэн алхамд бриф бөглөөрэй — бид 24 цагт хариулна.";
  if (/(холбо|утас|имэйл|уулз|contact|meet)/.test(t))
    return "Бидэнтэй холбогдох: утас +976 8080 1677, имэйл hello@nuul.digital. Эсвэл /contact хуудсаар зурвас үлдээх, уулзалт захиалах боломжтой.";
  if (/(чатбот|ai|хиймэл|автомат|automation)/.test(t))
    return "Бид Монгол хэл ойлгодог AI чатбот болон бизнес автоматжуулалтын шийдэл хийдэг — харилцагчийн үйлчилгээ, лид хураалт, давтагдах ажлыг автоматжуулна. Дэлгэрэнгүйг /services/ai-chatbots дээр үзээрэй.";
  if (/(вэб|сайт|web|e-?commerce|худалд|апп|app|mobile)/.test(t))
    return "Бид Next.js дээр хурдан, аюулгүй вэбсайт, e-commerce, мобайл апп хөгжүүлдэг. Ямар төсөл сонирхож байгаагаа хэлбэл тохирох шийдэл, ойролцоо үнийг хэлж өгье. Эсвэл /quote дээр бриф бөглөөрэй.";
  if (/(сайн|hello|hi|байна уу|өдрийн мэнд)/.test(t))
    return "Сайн байна уу! 👋 Би Nuul Digital-ийн AI туслах. Үйлчилгээ, үнэ, эсвэл төслийн талаар асуугаарай — туслахдаа баяртай байна.";
  return "Сонирхсон асуултаа дэлгэрэнгүй бичээрэй — үйлчилгээ, үнэ, хугацааны талаар хэлж өгье. Эсвэл /quote дээр бриф бөглөвөл бид 24 цагт тодорхой санал илгээнэ.";
}

/** Parse a fetch SSE body into a stream of text deltas via the provided extractor. */
async function* sseDeltas(
  res: Response,
  extract: (json: unknown) => string | null
): AsyncGenerator<string> {
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const data = t.slice(5).trim();
      if (!data || data === "[DONE]") continue;
      try {
        const text = extract(JSON.parse(data));
        if (text) yield text;
      } catch {
        // ignore keep-alive / non-JSON lines
      }
    }
  }
}

/** Anthropic Messages API, streamed. Returns null when no key / every model fails. */
async function streamAnthropic(messages: Msg[], system: string): Promise<AsyncGenerator<string> | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  for (const model of [...new Set(ANTHROPIC_MODELS)]) {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model, max_tokens: 1500, system, messages, stream: true }),
    });
    if (res.ok && res.body) {
      return sseDeltas(res, (j) => {
        const e = j as { type?: string; delta?: { type?: string; text?: string } };
        return e?.type === "content_block_delta" && e.delta?.type === "text_delta" ? e.delta.text ?? null : null;
      });
    }
    const body = await res.text().catch(() => "");
    console.error("[chat] anthropic", model, res.status, body.slice(0, 300));
    // Only a model problem is worth retrying with another id; auth/billing errors are not.
    if (res.status !== 404 && !(res.status === 400 && /model/i.test(body))) return null;
  }
  return null;
}

/** OpenAI Chat Completions, streamed. Returns null when no key / non-OK response. */
async function streamOpenAI(messages: Msg[], system: string): Promise<AsyncGenerator<string> | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      model,
      max_tokens: 500,
      stream: true,
      messages: [{ role: "system", content: system }, ...messages],
    }),
  });
  if (!res.ok || !res.body) {
    console.error("[chat] openai", res.status, await res.text().catch(() => ""));
    return null;
  }
  return sseDeltas(res, (j) => {
    const e = j as { choices?: { delta?: { content?: string } }[] };
    return e?.choices?.[0]?.delta?.content ?? null;
  });
}

/** Stream the knowledge-based reply word-by-word for a natural typing feel. */
async function* fallbackStream(text: string): AsyncGenerator<string> {
  const reply = fallbackReply(text);
  for (const chunk of reply.match(/\S+\s*/g) ?? [reply]) {
    yield chunk;
    await new Promise((r) => setTimeout(r, 12));
  }
}

/** Best-effort persistence of one exchange so admins can review chats & capture leads. */
async function persistExchange(sessionId: string, userText: string, reply: string, ua: string | undefined) {
  const email = userText.match(EMAIL_RE)?.[0];
  const phone = userText.match(PHONE_RE)?.[0];
  // Only the first time a visitor leaves contact details is worth an alert.
  const before =
    email || phone
      ? await persist((db) => db.chatSession.findUnique({ where: { id: sessionId }, select: { email: true, phone: true } }))
      : null;
  const firstContact = Boolean(email || phone) && !before?.email && !before?.phone;
  await persist((db) =>
    db.chatSession.upsert({
      where: { id: sessionId },
      create: {
        id: sessionId,
        userAgent: ua,
        messageCount: 2,
        email,
        phone,
        messages: {
          create: [
            { role: "user", content: userText },
            { role: "assistant", content: reply },
          ],
        },
      },
      update: {
        messageCount: { increment: 2 },
        ...(email ? { email } : {}),
        ...(phone ? { phone } : {}),
        messages: {
          create: [
            { role: "user", content: userText },
            { role: "assistant", content: reply },
          ],
        },
      },
    })
  );
  if (firstContact) {
    await sendEmail({
      subject: `AI чатаар холбоо барих мэдээлэл үлдээлээ — ${email ?? phone}`,
      ...(email ? { replyTo: email } : {}),
      adminPath: `/admin/chats/${sessionId}`,
      html: `
        <h2 style="font-family:sans-serif">AI чатаас холбоо барих мэдээлэл ирлээ</h2>
        <table style="font-family:sans-serif;border-collapse:collapse">
          ${row("Имэйл", email)}
          ${row("Утас", phone)}
          ${row("Зочны зурвас", userText.slice(0, 1000))}
        </table>`,
    }).catch((err) => console.error("[chat] alert", err));
  }
}

export async function POST(req: Request) {
  const { response } = await guardMutation(req, { key: "chat", limit: 30, windowMs: 60_000 });
  if (response) return response;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  // Anthropic requires the first message to be from the user.
  const messages = parsed.data.messages.slice(-10);
  while (messages.length && messages[0].role !== "user") messages.shift();
  const last = messages.length ? messages[messages.length - 1].content : "";

  // Recent user turns pick which vendors' FAQs ride along in the prompt.
  const system = await buildSystem(
    messages.filter((m) => m.role === "user").slice(-4).map((m) => m.content).join("\n")
  );
  const source =
    (await streamAnthropic(messages, system).catch(() => null)) ??
    (await streamOpenAI(messages, system).catch(() => null)) ??
    fallbackStream(last);

  const sessionId = parsed.data.sessionId;
  const ua = req.headers.get("user-agent")?.slice(0, 255) ?? undefined;
  const encoder = new TextEncoder();
  let full = "";

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const delta of source) {
          full += delta;
          controller.enqueue(encoder.encode(delta));
        }
      } catch (err) {
        console.error("[chat] stream", err);
      }
      // If the model produced nothing (e.g. it errored before any token), degrade.
      if (!full) {
        full = fallbackReply(last);
        controller.enqueue(encoder.encode(full));
      }
      controller.close();
      if (sessionId && full) {
        await persistExchange(sessionId, last, full, ua);
        await captureChatLicenseLead(sessionId, messages).catch((err) =>
          console.error("[chat] licence lead", err)
        );
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "x-accel-buffering": "no",
    },
  });
}
