import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/admin";
import { can } from "@/lib/rbac";
import { ANTHROPIC_MODELS } from "@/lib/chat-models";
import { licenseKnowledge } from "@/lib/licensing/assistant";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Admin-only diagnosis of the site chat's AI: is a key set, and what does the
 * provider answer for each model. Never returns the key itself.
 */
export async function GET() {
  const user = await getSessionUser();
  if (!user || !can(user.role, "settings", "read")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const key = process.env.ANTHROPIC_API_KEY;
  const out: Record<string, unknown> = {
    anthropicKeySet: Boolean(key),
    anthropicKeyLooksValid: key ? /^sk-ant-/.test(key.trim()) && key === key.trim() : false,
    openaiKeySet: Boolean(process.env.OPENAI_API_KEY),
    models: [] as unknown[],
  };
  if (key) {
    for (const model of [...new Set(ANTHROPIC_MODELS)]) {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model, max_tokens: 5, messages: [{ role: "user", content: "hi" }] }),
      }).catch((e: unknown) => ({ ok: false, status: 0, text: async () => String(e) }) as Response);
      const text = res.ok ? "" : (await res.text().catch(() => "")).slice(0, 300);
      (out.models as unknown[]).push({ model, status: res.status, ok: res.ok, error: text || undefined });
      if (res.ok) break;
    }
    // The real chat sends the licence catalogue + knowledge as the system prompt:
    // test that call too, streamed exactly like /api/chat.
    const system = await licenseKnowledge().catch((e: unknown) => `ERR ${String(e)}`);
    const model = [...new Set(ANTHROPIC_MODELS)][0];
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model,
        max_tokens: 1500,
        system,
        stream: true,
        messages: [{ role: "user", content: "Windows Pro-г жилээр авч болох уу?" }],
      }),
    }).catch((e: unknown) => ({ ok: false, status: 0, text: async () => String(e), body: null }) as unknown as Response);
    const raw = res.ok ? "" : await res.text().catch(() => "");
    // Read the whole stream like /api/chat does and summarise it.
    let firstEvents = "";
    const types: Record<string, number> = {};
    let text = "";
    let stop = "";
    if (res.ok && res.body) {
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = dec.decode(value, { stream: true });
        if (firstEvents.length < 600) firstEvents += chunk;
        buf += chunk;
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          try {
            const j = JSON.parse(line.slice(5).trim());
            const key = j.delta?.type ? `${j.type}:${j.delta.type}` : j.type;
            types[key] = (types[key] ?? 0) + 1;
            if (j.delta?.type === "text_delta") text += j.delta.text;
            if (j.delta?.stop_reason) stop = j.delta.stop_reason;
          } catch {
            /* keep-alive */
          }
        }
      }
    }
    out.fullPrompt = {
      model,
      systemChars: system.length,
      status: res.status,
      ok: res.ok,
      error: raw.slice(0, 400) || undefined,
      eventTypes: types,
      stopReason: stop || undefined,
      text: text.slice(0, 500) || undefined,
      firstEvents: text ? undefined : firstEvents.slice(0, 600) || undefined,
    };
  }
  return NextResponse.json(out, { headers: { "cache-control": "no-store" } });
}
