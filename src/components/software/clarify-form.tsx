"use client";

import { useState } from "react";
import { AlertCircle, Check, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LicenseItemsEditor } from "@/components/software/license-items-editor";
import { ORG_TYPES, itemGaps, type RequestedItem } from "@/data/license-guide";

const SELECT =
  "h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 text-sm text-foreground outline-none focus:border-accent";

/** The buyer fills in what the distributor needs, from the link in our email. */
export function ClarifyForm({
  token,
  initialItems,
  initialOrgType,
  initialExisting,
  vendors,
  questions = [],
}: {
  questions?: string[];
  token: string;
  initialItems: RequestedItem[];
  initialOrgType: string;
  initialExisting: string;
  vendors: { slug: string; name: string }[];
}) {
  const [items, setItems] = useState(initialItems);
  const [orgType, setOrgType] = useState(initialOrgType);
  const [existing, setExisting] = useState(initialExisting);
  const [showGaps, setShowGaps] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [answer, setAnswer] = useState("");
  // With a distributor question open, the answer is what matters; the
  // licence lines are optional and tucked away.
  const [editLines, setEditLines] = useState(questions.length === 0);
  const renewal = items.some((i) => i.purchase === "RENEWAL");

  async function submit() {
    if (questions.length && answer.trim().length < 2) {
      setShowGaps(true);
      return;
    }
    if (editLines && (items.some((i) => itemGaps(i).length) || !orgType || (renewal && !existing.trim()))) {
      setShowGaps(true);
      return;
    }
    setState("loading");
    const named = items.map((i) => ({ ...i, vendorName: i.vendorName || vendors.find((v) => v.slug === i.vendor)?.name || "" }));
    try {
      const res = await fetch("/api/software-quote/clarify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          answer: answer.trim() || undefined,
          ...(editLines ? { items: named, orgType, existingLicense: existing } : {}),
        }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-accent/30 bg-accent/10 p-10 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-accent text-white">
          <Check className="size-7" />
        </div>
        <h2 className="text-xl font-semibold">Баярлалаа — мэдээлэл бүрэн боллоо</h2>
        <p className="text-muted-foreground">Дистрибьютороос үнэ авч, албан ёсны үнийн саналыг и-мэйлээр илгээнэ.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {questions.length > 0 && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="answer">Таны хариулт *</Label>
          <Textarea id="answer" rows={5} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Хариултаа энд бичнэ үү" />
          {!editLines && (
            <button type="button" onClick={() => setEditLines(true)} className="w-fit text-sm text-accent hover:underline">
              Лицензийн мэдээллээ засах / нэмэх
            </button>
          )}
        </div>
      )}
      {editLines && (<>
      <div className="flex flex-col gap-2">
        <Label htmlFor="orgType">Байгууллагын төрөл *</Label>
        <select id="orgType" value={orgType} onChange={(e) => setOrgType(e.target.value)} className={SELECT}>
          <option value="">Сонгох…</option>
          {ORG_TYPES.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>
      <LicenseItemsEditor value={items} onChange={setItems} vendors={vendors} showGaps={showGaps} />
      {renewal && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="existing">Сунгах лицензийн дугаар, дуусах огноо *</Label>
          <Textarea id="existing" rows={2} value={existing} onChange={(e) => setExisting(e.target.value)} />
        </div>
      )}
      </>)}
      {showGaps && (
        <p className="flex items-center gap-2 text-sm text-warning">
          <AlertCircle className="size-4" /> Тэмдэглэсэн мэдээллийг бөглөнө үү.
        </p>
      )}
      <Button type="button" variant="gradient" size="lg" onClick={submit} disabled={state === "loading"}>
        {state === "loading" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Илгээх
      </Button>
      {state === "error" && (
        <p className="flex items-center gap-2 text-sm text-error">
          <AlertCircle className="size-4" /> Алдаа гарлаа. Дахин оролдоно уу.
        </p>
      )}
    </div>
  );
}
