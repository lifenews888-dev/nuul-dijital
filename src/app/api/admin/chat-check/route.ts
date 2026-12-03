import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/admin";
import { can } from "@/lib/rbac";
import { ANTHROPIC_MODELS } from "@/lib/chat-models";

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
  }
  return NextResponse.json(out, { headers: { "cache-control": "no-store" } });
}
