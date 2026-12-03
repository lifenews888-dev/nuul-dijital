"use client";

import { useState } from "react";
import { AlertCircle, Check, Loader2, MessageSquare, Plus, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Line = { name: string; seats: number; termMonths: number | ""; asked?: string; cost: number | ""; currency: "USD" | "MNT" };

const TERMS: { v: number; label: string }[] = [
  { v: 1, label: "1 сар" },
  { v: 12, label: "1 жил" },
  { v: 24, label: "2 жил" },
  { v: 36, label: "3 жил" },
  { v: 0, label: "Байнгын" },
];

/** The distributor's reply page: enter prices, or ask the end customer something. */
export function DistributorReply({ token, initial, questions = [] }: { token: string; initial: Line[]; questions?: string[] }) {
  const [lines, setLines] = useState<Line[]>(initial);
  const [note, setNote] = useState("");
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState("");
  const [answer, setAnswer] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "priced" | "asked" | "replied" | "error">("idle");
  const [error, setError] = useState("");
  const set = (i: number, patch: Partial<Line>) => setLines(lines.map((l, n) => (n === i ? { ...l, ...patch } : l)));

  async function post(body: object, ok: "priced" | "asked" | "replied") {
    setState("loading");
    setError("");
    try {
      const res = await fetch("/api/distributor/rfq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, ...body }),
      });
      if (res.ok) setState(ok);
      else {
        setError((await res.json().catch(() => ({})))?.error ?? "Алдаа гарлаа");
        setState("error");
      }
    } catch {
      setError("Сүлжээний алдаа");
      setState("error");
    }
  }

  if (state === "priced" || state === "asked" || state === "replied") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border border-accent/30 bg-accent/10 p-10 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-accent text-white"><Check className="size-7" /></div>
        <h2 className="text-xl font-semibold">{state === "priced" ? "Үнэ хүлээн авлаа" : state === "replied" ? "Нүүл Дижиталд илгээлээ" : "Асуултыг эцсийн хэрэглэгч рүү илгээлээ"}</h2>
        <p className="text-muted-foreground">
          {state === "priced" ? "Баярлалаа. Үнийн санал эцсийн хэрэглэгчид бэлтгэгдэж байна." : state === "replied" ? "Баярлалаа." : "Хариулт ирмэгц танд имэйлээр очно."}
        </p>
      </div>
    );
  }

  const valid = lines.length > 0 && lines.every((l) => l.name.trim() && l.seats > 0 && l.termMonths !== "" && Number(l.cost) > 0);

  return (
    <div className="flex flex-col gap-8">
      {questions.length > 0 && (
        <section className="rounded-2xl border border-emerald-400/40 bg-emerald-500/[0.08] p-6">
          <h2 className="mb-1 text-lg font-semibold">Нүүл Дижиталын хариулаагүй асуулт ({questions.length})</h2>
          <p className="mb-3 text-sm text-muted-foreground">Доорх хариултыг үнэтэй хамт илгээж болно, эсвэл «Зөвхөн хариултаа илгээх» товчоор тусад нь илгээнэ.</p>
          <div className="mb-3 space-y-2">
            {questions.map((q, i) => (
              <div key={i} className="whitespace-pre-line rounded-xl border border-fg/10 bg-background/60 p-3 text-sm">{q}</div>
            ))}
          </div>
          <Textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={4} placeholder="Хариулт: хөнгөлөлт, нөхцөл, нийлүүлэх хугацаа …" />
          <Button
            type="button"
            variant="outline"
            className="mt-3"
            disabled={answer.trim().length < 2 || state === "loading"}
            onClick={() => post({ action: "reply", question: answer }, "replied")}
          >
            <MessageSquare className="size-4" /> Зөвхөн хариултаа илгээх
          </Button>
        </section>
      )}

      <section className="rounded-2xl border border-fg/10 bg-card p-6">
        <h2 className="mb-1 text-lg font-semibold">1. Дилерийн үнэ оруулах</h2>
        <p className="mb-4 text-sm text-muted-foreground">Нэг лицензийн (нэг хэрэглэгч/төхөөрөмж) нэг хугацааны дилерийн үнэ, НӨАТ-тэй (порталд харагддаг шиг).</p>
        <div className="flex flex-col gap-3">
          {lines.map((l, i) => (
            <div key={i} className="grid gap-2 rounded-xl border border-fg/10 p-3 sm:grid-cols-[1fr_80px_130px_120px_90px_auto] sm:items-end">
              <label className="flex flex-col gap-1 text-xs">
                <span className="text-muted-foreground">Бүтээгдэхүүн / SKU</span>
                <Input value={l.name} onChange={(e) => set(i, { name: e.target.value })} />
              </label>
              <label className="flex flex-col gap-1 text-xs">
                <span className="text-muted-foreground">Тоо</span>
                <Input type="number" min={1} value={l.seats} onChange={(e) => set(i, { seats: Number(e.target.value) })} />
              </label>
              <label className="flex flex-col gap-1 text-xs">
                <span className="text-muted-foreground">Энэ үнийн хугацаа</span>
                <select
                  value={l.termMonths === "" ? "" : String(l.termMonths)}
                  onChange={(e) => set(i, { termMonths: e.target.value === "" ? "" : Number(e.target.value) })}
                  className={`h-11 rounded-xl border bg-fg/[0.03] px-2 text-sm ${l.termMonths === "" ? "border-warning/60" : "border-fg/10"}`}
                >
                  <option value="">Сонгоно уу</option>
                  {TERMS.map((t) => (
                    <option key={t.v} value={t.v}>{t.label}</option>
                  ))}
                </select>
                {l.asked && <span className="text-[11px] text-muted-foreground">Хүссэн: {l.asked}</span>}
              </label>
              <label className="flex flex-col gap-1 text-xs">
                <span className="text-muted-foreground">Нэгжийн үнэ</span>
                <Input type="number" min={0} step="0.01" value={l.cost} onChange={(e) => set(i, { cost: e.target.value === "" ? "" : Number(e.target.value) })} />
              </label>
              <label className="flex flex-col gap-1 text-xs">
                <span className="text-muted-foreground">Валют</span>
                <select
                  value={l.currency}
                  onChange={(e) => set(i, { currency: e.target.value as Line["currency"] })}
                  className="h-11 rounded-xl border border-fg/10 bg-fg/[0.03] px-2 text-sm"
                >
                  <option value="USD">USD</option>
                  <option value="MNT">MNT</option>
                </select>
              </label>
              {lines.length > 1 && (
                <button type="button" onClick={() => setLines(lines.filter((_, n) => n !== i))} className="h-11 px-2 text-muted-foreground hover:text-error" aria-label="Хасах">
                  <Trash2 className="size-4" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => setLines([...lines, { name: "", seats: 1, termMonths: "", cost: "", currency: "USD" }])}
            className="inline-flex w-fit items-center gap-1.5 text-sm text-accent hover:underline"
          >
            <Plus className="size-4" /> Мөр нэмэх
          </button>
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Хүчинтэй хугацаа, нийлүүлэх хугацаа, нөхцөл (заавал биш)" />
          <Button
            type="button"
            variant="gradient"
            disabled={!valid || state === "loading"}
            onClick={() => post({ action: "price", lines: lines.map(({ asked: _asked, ...l }) => ({ ...l, termMonths: Number(l.termMonths), cost: Number(l.cost) })), note, answer: answer.trim() || undefined }, "priced")}
            className="self-start"
          >
            {state === "loading" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} {answer.trim() ? "Үнэ ба хариултаа илгээх" : "Үнэ илгээх"}
          </Button>
        </div>
      </section>

      <section className="rounded-2xl border border-fg/10 bg-card p-6">
        <h2 className="mb-1 text-lg font-semibold">2. Эсвэл эцсийн хэрэглэгчээс тодруулах</h2>
        <p className="mb-4 text-sm text-muted-foreground">Асуулт тань эцсийн хэрэглэгч рүү шууд очиж, хариулт нь танд имэйлээр ирнэ.</p>
        <Textarea value={question} onChange={(e) => setQuestion(e.target.value)} rows={4} placeholder="Жишээ: Одоо ашиглаж буй лицензийн серийн дугаар? Commercial эсвэл Education үү?" />
        <Button
          type="button"
          variant="outline"
          className="mt-3"
          disabled={question.trim().length < 5 || state === "loading"}
          onClick={() => post({ action: "ask", question }, "asked")}
        >
          <MessageSquare className="size-4" /> Асуулт илгээх
        </Button>
      </section>

      <section className="rounded-2xl border border-fg/10 bg-card p-6">
        <h2 className="mb-1 text-lg font-semibold">3. Нүүл Дижиталд бичих</h2>
        <p className="mb-4 text-sm text-muted-foreground">Бидний асуултад хариулах, эсвэл зөвхөн бидэнд хэлэх зүйл (эцсийн хэрэглэгчид харагдахгүй).</p>
        <Textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={3} placeholder="Жишээ: Үнэд НӨАТ орсон. Upgrade хувилбар нь …" />
        <Button
          type="button"
          variant="outline"
          className="mt-3"
          disabled={reply.trim().length < 2 || state === "loading"}
          onClick={() => post({ action: "reply", question: reply }, "replied")}
        >
          <MessageSquare className="size-4" /> Нүүл Дижиталд илгээх
        </Button>
      </section>

      {state === "error" && (
        <p className="flex items-center gap-2 text-sm text-error"><AlertCircle className="size-4" /> {error}</p>
      )}
    </div>
  );
}
