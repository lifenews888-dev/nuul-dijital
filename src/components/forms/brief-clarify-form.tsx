"use client";

import { useState } from "react";
import { AlertCircle, Check, HelpCircle, Lightbulb, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type ClarifyQuestionView = {
  id: string;
  topic: string;
  text: string;
  why: string;
  kind: "text" | "choice" | "multi";
  options: string[];
  allowOther: boolean;
  placeholder: string;
  recommend: string;
  initial: { value: string | string[]; other: string; unsure: boolean } | null;
};

type Draft = { value: string | string[]; other: string; unsure: boolean };

const emptyDraft = (q: ClarifyQuestionView): Draft =>
  q.initial ?? { value: q.kind === "multi" ? [] : "", other: "", unsure: false };

const filled = (d: Draft) => d.unsure || d.other.trim() !== "" || (Array.isArray(d.value) ? d.value.length > 0 : d.value.trim() !== "");

/** Our clarifying questions, one card each: what we ask, why, and what we recommend. */
export function BriefClarifyForm({ token, questions }: { token: string; questions: ClarifyQuestionView[] }) {
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() => Object.fromEntries(questions.map((q) => [q.id, emptyDraft(q)])));
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const set = (id: string, patch: Partial<Draft>) => setDrafts((d) => ({ ...d, [id]: { ...d[id], ...patch } }));
  const answered = questions.filter((q) => filled(drafts[q.id])).length;

  async function submit() {
    setState("loading");
    setError("");
    const answers = Object.fromEntries(
      questions.filter((q) => filled(drafts[q.id])).map((q) => {
        const d = drafts[q.id];
        return [q.id, { value: d.value, other: d.other.trim() || undefined, unsure: d.unsure || undefined }];
      })
    );
    try {
      const res = await fetch("/api/brief/clarify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, answers }),
      });
      if (res.ok) setState("done");
      else {
        setError(((await res.json().catch(() => ({}))) as { error?: string }).error ?? "Алдаа гарлаа");
        setState("error");
      }
    } catch {
      setError("Сүлжээний алдаа");
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border border-accent/30 bg-accent/10 p-10 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-accent text-white">
          <Check className="size-7" />
        </div>
        <h2 className="text-xl font-semibold">Баярлалаа, хариултыг тань хүлээн авлаа</h2>
        <p className="max-w-md text-muted-foreground">
          Бид шийдлийн санал, хугацаа, үнэлгээг бэлтгээд ажлын 1–2 өдөрт тантай холбогдоно. «Зөвлөгөө хэрэгтэй» гэж тэмдэглэсэн асуултуудыг
          уулзалтаар хамт шийднэ.
        </p>
      </div>
    );
  }

  let lastTopic = "";
  return (
    <div className="flex flex-col gap-4">
      {questions.map((q, n) => {
        const d = drafts[q.id];
        const showTopic = q.topic !== lastTopic;
        lastTopic = q.topic;
        return (
          <div key={q.id}>
            {showTopic && <div className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wider text-accent">{q.topic}</div>}
            <div className={cn("rounded-2xl border bg-card p-5", filled(d) ? "border-emerald-400/30" : "border-white/10")}>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-semibold">{n + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium leading-snug">{q.text}</p>
                  <p className="mt-1.5 flex gap-1.5 text-xs leading-relaxed text-muted-foreground">
                    <HelpCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                    <span>
                      <span className="font-medium">Яагаад асууж байна: </span>
                      {q.why}
                    </span>
                  </p>
                  {q.recommend && (
                    <p className="mt-1.5 flex gap-1.5 text-xs leading-relaxed text-emerald-300">
                      <Lightbulb className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                      <span>
                        <span className="font-medium">Манай зөвлөмж: </span>
                        {q.recommend}
                      </span>
                    </p>
                  )}

                  <div className={cn("mt-3", d.unsure && "pointer-events-none opacity-40")}>
                    {q.kind === "text" && (
                      <Textarea value={d.value as string} onChange={(e) => set(q.id, { value: e.target.value })} rows={3} placeholder={q.placeholder} />
                    )}
                    {q.kind !== "text" && (
                      <div className="flex flex-wrap gap-2">
                        {q.options.map((o) => {
                          const on = q.kind === "multi" ? (d.value as string[]).includes(o) : d.value === o;
                          return (
                            <button
                              key={o}
                              type="button"
                              onClick={() =>
                                set(q.id, {
                                  value:
                                    q.kind === "multi"
                                      ? on
                                        ? (d.value as string[]).filter((x) => x !== o)
                                        : [...(d.value as string[]), o]
                                      : on
                                        ? ""
                                        : o,
                                })
                              }
                              className={cn(
                                "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                                on ? "border-accent bg-accent/15 text-foreground" : "border-white/15 text-muted-foreground hover:border-white/30 hover:text-foreground"
                              )}
                            >
                              {on && <Check className="-ml-0.5 mr-1 inline size-3.5" />}
                              {o}
                            </button>
                          );
                        })}
                      </div>
                    )}
                    {q.kind !== "text" && q.allowOther && (
                      <Input className="mt-2" value={d.other} onChange={(e) => set(q.id, { other: e.target.value })} placeholder={q.placeholder || "Нэмэлт тайлбар"} />
                    )}
                  </div>

                  <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                    <input type="checkbox" checked={d.unsure} onChange={(e) => set(q.id, { unsure: e.target.checked })} />
                    Мэдэхгүй байна — зөвлөгөө хэрэгтэй
                  </label>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      <div className="sticky bottom-4 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-card/95 p-4 backdrop-blur">
        <span className="text-sm text-muted-foreground">
          {answered} / {questions.length} асуултад хариулсан. Бүгдэд нь хариулах албагүй.
        </span>
        <Button type="button" variant="gradient" disabled={answered === 0 || state === "loading"} onClick={submit}>
          {state === "loading" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Хариулт илгээх
        </Button>
      </div>
      {state === "error" && (
        <p className="flex items-center gap-2 text-sm text-red-400">
          <AlertCircle className="size-4" /> {error}
        </p>
      )}
    </div>
  );
}
